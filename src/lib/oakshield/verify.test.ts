import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { simulatedFingerprint } from "./fingerprint.ts";
import { buildRelease, createReleaseId } from "./publish.ts";
import { DEMO_PUBLISHER } from "./networks.ts";
import { deploymentFieldErrors, projectFieldErrors } from "./schemas.ts";
import { SEED_RELEASES } from "./seed.ts";
import { emptyDraft } from "./store.ts";
import { evaluateRelease, parseVerificationInput, verifyQuery } from "./verify.ts";

const AT = "2026-11-30T00:00:00.000Z";

describe("parseVerificationInput", () => {
  it("accepts release ids, addresses, and verification links", () => {
    assert.deepEqual(parseVerificationInput("oak_rel_atlas_104"), {
      type: "release",
      id: "oak_rel_atlas_104",
    });
    assert.equal(parseVerificationInput("  ").type, "empty");
    assert.equal(
      parseVerificationInput("0x0A11C00000000000000000000000000000000001").type,
      "address",
    );
    assert.deepEqual(parseVerificationInput("https://oakshield.example/verify?q=oak_rel_keel_021"), {
      type: "release",
      id: "oak_rel_keel_021",
    });
    assert.deepEqual(parseVerificationInput("/releases/oak_rel_harbor_088"), {
      type: "release",
      id: "oak_rel_harbor_088",
    });
    assert.equal(parseVerificationInput("not a release").type, "invalid");
  });
});

describe("verifyQuery", () => {
  it("verifies a matching release", () => {
    const outcome = verifyQuery("oak_rel_atlas_104", SEED_RELEASES, "qie-mainnet", AT);
    assert.equal(outcome.kind, "report");
    if (outcome.kind === "report") assert.equal(outcome.result.verdict, "release_verified");
  });

  it("reports an integrity mismatch", () => {
    const outcome = verifyQuery("oak_rel_harbor_088", SEED_RELEASES, "qie-mainnet", AT);
    assert.equal(outcome.kind, "report");
    if (outcome.kind === "report") assert.equal(outcome.result.verdict, "integrity_mismatch");
  });

  it("reports a revoked release", () => {
    const outcome = verifyQuery("oak_rel_keel_021", SEED_RELEASES, "qie-mainnet", AT);
    assert.equal(outcome.kind, "report");
    if (outcome.kind === "report") assert.equal(outcome.result.verdict, "release_revoked");
  });

  it("reports an unknown release", () => {
    const outcome = verifyQuery("oak_rel_missing_404", SEED_RELEASES, "qie-mainnet", AT);
    assert.equal(outcome.kind, "not_found");
    if (outcome.kind === "not_found") assert.equal(outcome.result.verdict, "release_not_found");
  });

  it("reports an unsupported proxy", () => {
    const outcome = verifyQuery("oak_rel_relay_007", SEED_RELEASES, "qie-mainnet", AT);
    assert.equal(outcome.kind, "report");
    if (outcome.kind === "report") assert.equal(outcome.result.verdict, "unsupported_contract_type");
  });

  it("reports the wrong network, then a match when the target changes", () => {
    const wrong = verifyQuery("oak_rel_drift_002", SEED_RELEASES, "qie-mainnet", AT);
    assert.equal(wrong.kind, "report");
    if (wrong.kind === "report") assert.equal(wrong.result.verdict, "incorrect_network");
    const right = verifyQuery("oak_rel_drift_002", SEED_RELEASES, "other", AT);
    assert.equal(right.kind, "report");
    if (right.kind === "report") assert.equal(right.result.verdict, "release_verified");
  });

  it("does not treat an unestablished publisher as verified", () => {
    const outcome = verifyQuery("oak_rel_signal_014", SEED_RELEASES, "qie-mainnet", AT);
    assert.equal(outcome.kind, "report");
    if (outcome.kind === "report") assert.equal(outcome.result.verdict, "publisher_not_established");
  });

  it("reports verification unavailable", () => {
    const outcome = verifyQuery("oak_rel_quiet_000", SEED_RELEASES, "qie-mainnet", AT);
    assert.equal(outcome.kind, "report");
    if (outcome.kind === "report") assert.equal(outcome.result.verdict, "verification_unavailable");
  });

  it("asks for a publisher when one contract has several releases", () => {
    const outcome = verifyQuery(
      "0x0a11c00000000000000000000000000000000001",
      SEED_RELEASES,
      "qie-mainnet",
      AT,
    );
    assert.equal(outcome.kind, "choices");
    if (outcome.kind === "choices") assert.ok(outcome.releases.length >= 2);
  });

  it("revoking a matching release changes the verdict", () => {
    const original = SEED_RELEASES.find((release) => release.id === "oak_rel_atlas_104");
    assert.ok(original);
    const revoked = { ...original, status: "revoked" as const, revokedAt: AT };
    assert.equal(evaluateRelease(original, "qie-mainnet", AT).verdict, "release_verified");
    assert.equal(evaluateRelease(revoked, "qie-mainnet", AT).verdict, "release_revoked");
  });
});

describe("publishing", () => {
  it("rejects an empty project and an unsupported contract type", () => {
    const draft = emptyDraft();
    assert.ok(projectFieldErrors(draft).projectName);
    assert.ok(
      deploymentFieldErrors({ ...draft, contractType: "proxy", contractAddress: "0x0a11c00000000000000000000000000000000009" })
        .contractType,
    );
  });

  it("builds a simulated release that verifies", () => {
    const id = createReleaseId(1_700_000_000_000);
    const release = buildRelease(
      id,
      {
        projectName: "Field Notes",
        version: "1.0.0",
        website: "",
        repository: "https://example.com/field",
        description: "Demo publish",
        networkId: "qie-mainnet",
        contractAddress: "0x0a11c00000000000000000000000000000000009",
        contractType: "standard",
        publisher: DEMO_PUBLISHER,
      },
      AT,
    );
    assert.equal(release.fingerprint.recorded, release.fingerprint.observed);
    assert.equal(release.simulated, true);
    assert.equal(evaluateRelease(release, "qie-mainnet", AT).verdict, "release_verified");
    assert.match(simulatedFingerprint("same"), /^0x[a-f0-9]{64}$/);
    assert.equal(simulatedFingerprint("same"), simulatedFingerprint("same"));
    assert.notEqual(simulatedFingerprint("same"), simulatedFingerprint("other"));
  });
});
