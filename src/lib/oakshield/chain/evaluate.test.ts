import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { keccak256, zeroAddress, type Address, type Hex } from "viem";

import { readFileSync } from "node:fs";

import { evaluateChainObservation, type ChainObservation, type ObservedRelease } from "./evaluate.ts";
import { runtimeCodehash } from "./fingerprint.ts";
import { canonicalManifest, manifestHash, projectIdFor, REGISTRY_ID } from "./ids.ts";
import { parseChainVerificationLink } from "./links.ts";
import { detectProxy } from "./proxy.ts";
import { EXPECTED_REGISTRY_RUNTIME_CODEHASH } from "./registry-build.ts";
import { assessRegistryCode } from "./registry.ts";

const publisher = "0x1111111111111111111111111111111111111111" as Address;
const other = "0x2222222222222222222222222222222222222222" as Address;
const registry = "0x3333333333333333333333333333333333333333" as Address;
const deployment = "0x4444444444444444444444444444444444444444" as Address;
const otherDeployment = "0x5555555555555555555555555555555555555555" as Address;
const bytecode = "0x600160005260206000f3" as Hex;
const codehash = runtimeCodehash(bytecode);

function release(overrides: Partial<ObservedRelease> = {}): ObservedRelease {
  return {
    releaseId: `0x${"ab".repeat(32)}` as Hex,
    projectId: `0x${"cd".repeat(32)}` as Hex,
    namespace: "atlas",
    version: "1.4.0",
    publisher,
    deployment,
    runtimeCodehash: codehash,
    manifestHash: `0x${"00".repeat(32)}` as Hex,
    publishedAt: 1_700_000_000,
    revokedAt: 0,
    exists: true,
    ...overrides,
  };
}

function observation(overrides: Partial<ChainObservation> = {}): ChainObservation {
  return {
    modeChainId: 1983,
    recordChainId: 1983,
    configuredRegistry: registry,
    registryTrusted: true,
    release: release(),
    expectedPublisher: publisher,
    candidateDeployment: null,
    observedBytecode: bytecode,
    proxy: { detected: false, reason: null },
    blockNumber: 10n,
    rpcError: null,
    manifestMatches: null,
    verifiedAt: "2026-11-30T00:00:00.000Z",
    transactionHash: null,
    ...overrides,
  };
}

describe("runtime bytecode hash", () => {
  it("hashes bytes rather than the hex text", () => {
    const fromBytes = runtimeCodehash(bytecode);
    const ascii = `0x${Buffer.from(bytecode, "utf8").toString("hex")}` as Hex;
    assert.notEqual(fromBytes, keccak256(ascii));
    assert.equal(fromBytes, codehash);
  });
});

describe("evaluateChainObservation", () => {
  it("verifies when the publisher was supplied and the runtime hash matches", () => {
    const result = evaluateChainObservation(observation());
    assert.equal(result.verdict, "release_verified");
    assert.equal(result.simulated, false);
    assert.equal(result.checks.every((check) => check.state !== "fail"), true);
  });

  it("does not treat a matching hash as publisher confirmation", () => {
    const result = evaluateChainObservation(observation({ expectedPublisher: null }));
    assert.equal(result.verdict, "publisher_unconfirmed");
    assert.equal(result.checks.find((check) => check.id === "fingerprint")?.state, "pass");
  });

  it("reports a publisher mismatch without hiding the bytecode check", () => {
    const result = evaluateChainObservation(observation({ expectedPublisher: other }));
    assert.equal(result.verdict, "publisher_mismatch");
    assert.equal(result.checks.find((check) => check.id === "fingerprint")?.state, "pass");
    assert.equal(result.checks.find((check) => check.id === "publisher")?.state, "fail");
  });

  it("does not let a different candidate bytecode override the address failure", () => {
    const result = evaluateChainObservation(
      observation({ candidateDeployment: otherDeployment, observedBytecode: "0x6000" }),
    );
    assert.equal(result.verdict, "address_mismatch");
    assert.equal(result.checks.find((check) => check.id === "fingerprint")?.state, "fail");
    assert.equal(result.checks.find((check) => check.id === "address")?.state, "fail");
    assert.notEqual(result.verdict, "release_verified");
  });

  it("does not treat a shared runtime hash as the endorsed address", () => {
    const result = evaluateChainObservation(observation({ candidateDeployment: otherDeployment }));
    assert.equal(result.verdict, "address_mismatch");
    assert.equal(result.checks.find((check) => check.id === "fingerprint")?.state, "pass");
    assert.equal(result.checks.find((check) => check.id === "address")?.state, "fail");
  });

  it("reports a fingerprint mismatch and a revocation together", () => {
    const result = evaluateChainObservation(
      observation({
        observedBytecode: "0x6000",
        release: release({ revokedAt: 20 }),
      }),
    );
    assert.equal(result.verdict, "integrity_mismatch");
    assert.equal(result.checks.find((check) => check.id === "fingerprint")?.state, "fail");
    assert.equal(result.checks.find((check) => check.id === "status")?.state, "fail");
  });

  it("keeps a retrieved publication transaction on the report", () => {
    const hash = `0x${"ab".repeat(32)}` as Hex;
    const result = evaluateChainObservation(observation({ transactionHash: hash, revocationHash: `0x${"cd".repeat(32)}` }));
    assert.equal(result.evidence?.transactionHash, hash);
    assert.equal(result.evidence?.revocationHash, `0x${"cd".repeat(32)}`);
    assert.equal(result.checks.some((check) => check.id === "transaction" && check.detail === hash), true);
  });

  it("reports revocation when the bytecode still matches", () => {
    const result = evaluateChainObservation(observation({ release: release({ revokedAt: 20 }) }));
    assert.equal(result.verdict, "release_revoked");
  });

  it("rejects a recognized proxy instead of calling it verified", () => {
    const result = evaluateChainObservation(
      observation({ proxy: { detected: true, reason: "An EIP-1967 implementation slot is set." } }),
    );
    assert.equal(result.verdict, "unsupported_contract_type");
  });

  it("does not succeed when the registry is missing or the read fails", () => {
    assert.equal(evaluateChainObservation(observation({ configuredRegistry: null, registryTrusted: false })).verdict, "verification_unavailable");
    assert.equal(
      evaluateChainObservation(observation({ rpcError: "The endpoint did not respond.", release: null, observedBytecode: null })).verdict,
      "verification_unavailable",
    );
    assert.equal(evaluateChainObservation(observation({ recordChainId: 1990 })).verdict, "incorrect_network");
    assert.equal(evaluateChainObservation(observation({ release: null })).verdict, "release_not_found");
  });
});

describe("links and manifest", () => {
  it("accepts a canonical link and rejects an unknown chain", () => {
    const parsed = parseChainVerificationLink(`/verify/1983/${registry}/0x${"ab".repeat(32)}`);
    assert.equal(parsed?.chainId, 1983);
    assert.equal(parseChainVerificationLink("/verify/1/" + registry + "/0x" + "ab".repeat(32)), null);
  });

  it("builds a stable manifest", () => {
    const body = canonicalManifest({
      chainId: 1983,
      registry,
      namespace: "atlas",
      version: "1.4.0",
      publisher,
      deployment,
    });
    assert.equal(body.includes('"namespace":"atlas"'), true);
    assert.equal(manifestHash({ chainId: 1983, registry, namespace: "atlas", version: "1.4.0", publisher, deployment }).length, 66);
  });

  it("keeps project ids separate per publisher", () => {
    assert.notEqual(projectIdFor(publisher, "atlas"), projectIdFor(other, "atlas"));
  });
});

describe("registry authenticity", () => {
  it("accepts only the reviewed runtime bytecode", () => {
    const artifact = JSON.parse(
      readFileSync(new URL("../../../../contracts/out/OakshieldRegistry.sol/OakshieldRegistry.json", import.meta.url), "utf8"),
    ) as { deployedBytecode: { object: Hex } };
    const code = artifact.deployedBytecode.object;
    assert.equal(runtimeCodehash(code), EXPECTED_REGISTRY_RUNTIME_CODEHASH);
    assert.equal(assessRegistryCode(code, REGISTRY_ID).ok, true);
    assert.equal(assessRegistryCode(code, `0x${"11".repeat(32)}` as Hex).ok, false);
    assert.equal(assessRegistryCode("0x60016000f3", REGISTRY_ID).ok, false);
    assert.equal(assessRegistryCode("0x", REGISTRY_ID).ok, false);
  });
});

describe("proxy detection", () => {
  it("recognizes a minimal proxy and a clean implementation slot", () => {
    assert.equal(detectProxy({ bytecode: "0x363d3d373d3d3d363d73abcdef" }).detected, true);
    assert.equal(
      detectProxy({
        bytecode: "0x6000",
        implementationSlot: `0x${"00".repeat(12)}${zeroAddress.slice(2)}` as Hex,
      }).detected,
      false,
    );
    assert.equal(
      detectProxy({
        bytecode: "0x6000",
        implementationSlot: `0x${"00".repeat(12)}1111111111111111111111111111111111111111` as Hex,
      }).detected,
      true,
    );
  });
});
