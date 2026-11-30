import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { readFileSync } from "node:fs";
import { createServer } from "node:net";
import { homedir } from "node:os";
import { describe, it } from "node:test";
import {
  createPublicClient,
  createWalletClient,
  encodeDeployData,
  getCreateAddress,
  http,
  type Address,
  type Hex,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { foundry } from "viem/chains";

import { contractField } from "./decode.ts";
import { evaluateChainObservation } from "./evaluate.ts";
import { runtimeCodehash } from "./fingerprint.ts";
import { REGISTRY_ID, projectIdFor, releaseIdFor } from "./ids.ts";
import { oakshieldRegistryAbi } from "./registry-abi.ts";
import { EXPECTED_REGISTRY_RUNTIME_CODEHASH } from "./registry-build.ts";
import { assessRegistryCode } from "./registry.ts";

const fixtureAbi = [
  {
    type: "constructor",
    stateMutability: "nonpayable",
    inputs: [{ name: "marker_", type: "uint256" }],
  },
] as const;

const ANVIL = `${homedir()}/.foundry/bin/anvil`;
const PUBLISHER_KEY = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80" as Hex;
const OTHER_KEY = "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d" as Hex;

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      if (!address || typeof address === "string") {
        reject(new Error("No port"));
        return;
      }
      server.close(() => resolve(address.port));
    });
  });
}

async function waitForRpc(url: string) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_chainId", params: [] }),
      });
      if (response.ok) return;
    } catch {
      // Anvil is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("Anvil did not start");
}

describe("local registry", () => {
  it("publishes, rejects another wallet, and revokes on Anvil", async () => {
    const port = await freePort();
    const url = `http://127.0.0.1:${port}`;
    const anvil: ChildProcess = spawn(ANVIL, ["--port", String(port), "--silent"], { stdio: "ignore" });
    try {
      await waitForRpc(url);
      const registryArtifact = JSON.parse(
        readFileSync(new URL("../../../../contracts/out/OakshieldRegistry.sol/OakshieldRegistry.json", import.meta.url), "utf8"),
      ) as { bytecode: { object: Hex } };
      const fixtureArtifact = JSON.parse(
        readFileSync(new URL("../../../../contracts/out/FingerprintFixture.sol/FingerprintFixture.json", import.meta.url), "utf8"),
      ) as { abi: readonly unknown[]; bytecode: { object: Hex } };

      const publisher = privateKeyToAccount(PUBLISHER_KEY);
      const other = privateKeyToAccount(OTHER_KEY);
      const transport = http(url);
      const publicClient = createPublicClient({ chain: foundry, transport });
      const publisherWallet = createWalletClient({ account: publisher, chain: foundry, transport });

      async function deploy(data: Hex): Promise<Address> {
        const nonce = await publicClient.getTransactionCount({ address: publisher.address });
        const hash = await publisherWallet.sendTransaction({ data });
        const receipt = await publicClient.waitForTransactionReceipt({ hash });
        assert.equal(receipt.status, "success");
        return getCreateAddress({ from: publisher.address, nonce: BigInt(nonce) });
      }

      const registry = await deploy(registryArtifact.bytecode.object);
      const registryCode = await publicClient.getBytecode({ address: registry });
      assert.ok(registryCode);
      assert.equal(runtimeCodehash(registryCode), EXPECTED_REGISTRY_RUNTIME_CODEHASH);
      const registryId = await publicClient.readContract({
        address: registry,
        abi: oakshieldRegistryAbi,
        functionName: "registryId",
      });
      assert.equal(registryId, REGISTRY_ID);
      assert.equal(assessRegistryCode(registryCode, registryId).ok, true);
      const fixtureData = encodeDeployData({
        abi: fixtureAbi,
        bytecode: fixtureArtifact.bytecode.object,
        args: [1n],
      });
      const first = await deploy(fixtureData);
      const second = await deploy(fixtureData);
      assert.notEqual(first.toLowerCase(), second.toLowerCase());

      const namespace = "atlas";
      const version = "1.4.0";
      const projectId = projectIdFor(publisher.address, namespace);
      const onChainProject = await publicClient.readContract({
        address: registry,
        abi: oakshieldRegistryAbi,
        functionName: "projectIdFor",
        args: [publisher.address, namespace],
      });
      assert.equal(onChainProject, projectId);

      const registerHash = await publisherWallet.writeContract({
        address: registry,
        abi: oakshieldRegistryAbi,
        functionName: "registerProject",
        args: [namespace, `0x${"00".repeat(32)}`],
      });
      assert.equal((await publicClient.waitForTransactionReceipt({ hash: registerHash })).status, "success");

      const publishHash = await publisherWallet.writeContract({
        address: registry,
        abi: oakshieldRegistryAbi,
        functionName: "publishRelease",
        args: [projectId, version, first, `0x${"00".repeat(32)}`],
      });
      const published = await publicClient.waitForTransactionReceipt({ hash: publishHash });
      assert.equal(published.status, "success");

      const releaseId = releaseIdFor(projectId, version);
      const recorded = await publicClient.readContract({
        address: registry,
        abi: oakshieldRegistryAbi,
        functionName: "getRelease",
        args: [releaseId],
      });
      const code = await publicClient.getBytecode({ address: first });
      assert.ok(code);
      const recordedHash = contractField<Hex>(recorded, 3, "runtimeCodehash");
      const recordedDeployment = contractField<Address>(recorded, 2, "deployment");
      assert.equal(runtimeCodehash(code), recordedHash);
      const secondCode = await publicClient.getBytecode({ address: second });
      assert.ok(secondCode);
      assert.equal(runtimeCodehash(secondCode), recordedHash);
      assert.notEqual(recordedDeployment.toLowerCase(), second.toLowerCase());

      const otherWallet = createWalletClient({ account: other, chain: foundry, transport });
      await assert.rejects(() =>
        otherWallet.writeContract({
          address: registry,
          abi: oakshieldRegistryAbi,
          functionName: "revokeRelease",
          args: [releaseId],
        }),
      );

      const active = evaluateChainObservation({
        modeChainId: 31337,
        recordChainId: 31337,
        configuredRegistry: registry,
        registryTrusted: true,
        release: {
          releaseId,
          projectId,
          namespace,
          version,
          publisher: publisher.address,
          deployment: recordedDeployment,
          runtimeCodehash: recordedHash,
          manifestHash: contractField<Hex>(recorded, 4, "manifestHash"),
          publishedAt: Number(contractField<bigint>(recorded, 5, "publishedAt")),
          revokedAt: Number(contractField<bigint>(recorded, 6, "revokedAt")),
          exists: true,
        },
        expectedPublisher: publisher.address,
        candidateDeployment: null,
        observedBytecode: code,
        proxy: { detected: false, reason: null },
        blockNumber: published.blockNumber,
        rpcError: null,
        manifestMatches: null,
        verifiedAt: "2026-11-30T00:00:00.000Z",
        transactionHash: publishHash,
      });
      assert.equal(active.verdict, "release_verified");

      const revokeHash = await publisherWallet.writeContract({
        address: registry,
        abi: oakshieldRegistryAbi,
        functionName: "revokeRelease",
        args: [releaseId],
      });
      assert.equal((await publicClient.waitForTransactionReceipt({ hash: revokeHash })).status, "success");
      const stillThere = await publicClient.readContract({
        address: registry,
        abi: oakshieldRegistryAbi,
        functionName: "getRelease",
        args: [releaseId],
      });
      assert.equal(contractField<boolean>(stillThere, 7, "exists"), true);
      assert.equal(contractField<Address>(stillThere, 2, "deployment").toLowerCase(), first.toLowerCase());
      assert.notEqual(contractField<bigint>(stillThere, 6, "revokedAt"), 0n);
      assert.equal(
        await publicClient.readContract({
          address: registry,
          abi: oakshieldRegistryAbi,
          functionName: "isReleaseActive",
          args: [releaseId],
        }),
        false,
      );
    } finally {
      anvil.kill("SIGTERM");
    }
  });
});
