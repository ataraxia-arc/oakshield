import { getAddress, type Address, type Hex } from "viem";

import type { VerificationResult } from "../types.ts";
import { configuredDeployBlock, configuredRegistry } from "./config.ts";
import { evaluateChainObservation, type ObservedRelease } from "./evaluate.ts";
import { manifestHash } from "./ids.ts";
import { readReleaseTransactions } from "./release-logs.ts";
import { withChainClient, explainChainError } from "./rpc.ts";
import { inspectDeployment, inspectRegistry, readDeploymentReleaseIds, readObservedRelease } from "./registry.ts";

export interface ChainVerifyInput {
  modeChainId: number;
  recordChainId: number;
  releaseId?: Hex | null;
  deployment?: Address | null;
  /** Registry from a link. Ignored unless it equals the configured registry. */
  linkRegistry?: Address | null;
  expectedPublisher?: Address | null;
  candidateDeployment?: Address | null;
  verifiedAt: string;
}

export type ChainVerifyOutcome =
  | { kind: "report"; result: VerificationResult }
  | {
      kind: "choices";
      chainId: number;
      registry: Address;
      deployment: Address;
      releases: ObservedRelease[];
      truncated: boolean;
      total: number;
    };

const ZERO = "0x0000000000000000000000000000000000000000000000000000000000000000" as const;

function unavailable(input: ChainVerifyInput, detail: string): ChainVerifyOutcome {
  const observation = {
    modeChainId: input.modeChainId,
    recordChainId: input.recordChainId,
    configuredRegistry: configuredRegistry(input.recordChainId),
    registryTrusted: false,
    release: null,
    expectedPublisher: input.expectedPublisher ?? null,
    candidateDeployment: input.candidateDeployment ?? null,
    observedBytecode: null,
    proxy: { detected: false, reason: null },
    blockNumber: null,
    rpcError: detail,
    manifestMatches: null,
    verifiedAt: input.verifiedAt,
    transactionHash: null,
  };
  return { kind: "report", result: evaluateChainObservation(observation) };
}

export async function verifyOnChain(input: ChainVerifyInput): Promise<ChainVerifyOutcome> {
  if (input.recordChainId !== input.modeChainId) {
    return {
      kind: "report",
      result: evaluateChainObservation({
        modeChainId: input.modeChainId,
        recordChainId: input.recordChainId,
        configuredRegistry: configuredRegistry(input.modeChainId),
        registryTrusted: false,
        release: null,
        expectedPublisher: input.expectedPublisher ?? null,
        candidateDeployment: input.candidateDeployment ?? null,
        observedBytecode: null,
        proxy: { detected: false, reason: null },
        blockNumber: null,
        rpcError: null,
        manifestMatches: null,
        verifiedAt: input.verifiedAt,
        transactionHash: null,
      }),
    };
  }

  const configured = configuredRegistry(input.recordChainId);
  if (input.linkRegistry && (!configured || input.linkRegistry.toLowerCase() !== configured.toLowerCase())) {
    return unavailable(input, "This link names a registry that is not the configured Oakshield registry. It was not queried.");
  }

  try {
    return await withChainClient(input.recordChainId, async (client) => {
      const blockNumber = await client.getBlockNumber();
      const trust = await inspectRegistry(client, configured, blockNumber);
      if (!trust.ok || !trust.address) {
        return {
          kind: "report" as const,
          result: evaluateChainObservation({
            modeChainId: input.modeChainId,
            recordChainId: input.recordChainId,
            configuredRegistry: configured,
            registryTrusted: false,
            release: null,
            expectedPublisher: input.expectedPublisher ?? null,
            candidateDeployment: input.candidateDeployment ?? null,
            observedBytecode: null,
            proxy: { detected: false, reason: null },
            blockNumber,
            rpcError: null,
            manifestMatches: null,
            verifiedAt: input.verifiedAt,
            transactionHash: null,
          }),
        };
      }

      if (input.deployment && !input.releaseId) {
        const listed = await readDeploymentReleaseIds(client, trust.address, input.deployment, blockNumber);
        const releases: ObservedRelease[] = [];
        for (const id of listed.ids) {
          const release = await readObservedRelease(client, trust.address, id, blockNumber);
          if (release) releases.push(release);
        }
        if (releases.length !== 1) {
          return {
            kind: "choices" as const,
            chainId: input.recordChainId,
            registry: trust.address,
            deployment: input.deployment,
            releases,
            truncated: listed.truncated,
            total: listed.total,
          };
        }
        input = { ...input, releaseId: releases[0]?.releaseId ?? null };
      }

      if (!input.releaseId) {
        return unavailable(input, "Enter a release id or a deployment address.");
      }

      const release = await readObservedRelease(client, trust.address, input.releaseId, blockNumber);
      if (!release) {
        return {
          kind: "report" as const,
          result: evaluateChainObservation({
            modeChainId: input.modeChainId,
            recordChainId: input.recordChainId,
            configuredRegistry: trust.address,
            registryTrusted: true,
            release: null,
            expectedPublisher: input.expectedPublisher ?? null,
            candidateDeployment: input.candidateDeployment ?? null,
            observedBytecode: null,
            proxy: { detected: false, reason: null },
            blockNumber,
            rpcError: null,
            manifestMatches: null,
            verifiedAt: input.verifiedAt,
            transactionHash: null,
          }),
        };
      }

      const subject = input.candidateDeployment ?? release.deployment;
      const inspected = await inspectDeployment(client, subject, blockNumber);
      let manifestMatches: boolean | null = null;
      if (release.manifestHash !== ZERO) {
        const expected = manifestHash({
          chainId: input.recordChainId,
          registry: getAddress(trust.address),
          namespace: release.namespace,
          version: release.version,
          publisher: release.publisher,
          deployment: release.deployment,
        });
        manifestMatches = expected.toLowerCase() === release.manifestHash.toLowerCase();
      }

      const fromBlock = configuredDeployBlock(input.recordChainId);
      let publication: Hex | null = null;
      let revocation: Hex | null = null;
      if (fromBlock != null) {
        try {
          const found = await readReleaseTransactions(client, trust.address, input.releaseId, fromBlock);
          publication = found.publication;
          revocation = found.revocation;
        } catch (error) {
          if (!(error instanceof Error)) throw error;
        }
      }

      return {
        kind: "report" as const,
        result: evaluateChainObservation({
          modeChainId: input.modeChainId,
          recordChainId: input.recordChainId,
          configuredRegistry: trust.address,
          registryTrusted: true,
          release,
          expectedPublisher: input.expectedPublisher ?? null,
          candidateDeployment: input.candidateDeployment ?? null,
          observedBytecode: inspected.bytecode,
          proxy: inspected.proxy,
          blockNumber,
          rpcError: null,
          manifestMatches,
          verifiedAt: input.verifiedAt,
          transactionHash: publication,
          revocationHash: revocation,
        }),
      };
    });
  } catch (error) {
    return unavailable(input, explainChainError(error));
  }
}
