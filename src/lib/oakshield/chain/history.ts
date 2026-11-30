import { type Address, type Hex } from "viem";

import { configuredDeployBlock, configuredRegistry } from "./config.ts";
import type { ObservedRelease } from "./evaluate.ts";
import { withChainClient } from "./rpc.ts";
import { inspectRegistry, readObservedRelease, readProjectReleaseIds, readPublisherProjectIds, readProjectNamespace } from "./registry.ts";

export interface PublisherHistory {
  status: "ready" | "unconfigured" | "untrusted" | "unavailable";
  detail: string;
  releases: ObservedRelease[];
  truncated: boolean;
  deployBlock: string | null;
}

export async function loadPublisherHistory(chainId: number, publisher: Address): Promise<PublisherHistory> {
  const registry = configuredRegistry(chainId);
  const deployBlock = configuredDeployBlock(chainId);
  if (!registry) {
    return {
      status: "unconfigured",
      detail: "No Oakshield registry address is configured for this network.",
      releases: [],
      truncated: false,
      deployBlock: null,
    };
  }
  try {
    return await withChainClient(chainId, async (client) => {
      const blockNumber = await client.getBlockNumber();
      const trust = await inspectRegistry(client, registry, blockNumber);
      if (!trust.ok || !trust.address) {
        return {
          status: "untrusted" as const,
          detail: trust.reason,
          releases: [],
          truncated: false,
          deployBlock: deployBlock?.toString() ?? null,
        };
      }
      const projects = await readPublisherProjectIds(client, trust.address, publisher, blockNumber);
      const releases: ObservedRelease[] = [];
      let truncated = projects.truncated;
      for (const projectId of projects.ids) {
        const listed = await readProjectReleaseIds(client, trust.address, projectId, blockNumber);
        truncated = truncated || listed.truncated;
        for (const releaseId of listed.ids) {
          const release = await readObservedRelease(client, trust.address, releaseId, blockNumber);
          if (release) releases.push(release);
        }
      }
      releases.sort((a, b) => b.publishedAt - a.publishedAt);
      const historyNote = deployBlock
        ? `Indexed from registry storage. Deployment block ${deployBlock.toString()} is recorded for log queries.`
        : "Indexed from registry storage. The deployment block is not configured, so historical logs were not scanned.";
      return {
        status: "ready" as const,
        detail: historyNote,
        releases,
        truncated,
        deployBlock: deployBlock?.toString() ?? null,
      };
    });
  } catch (error) {
    return {
      status: "unavailable",
      detail: error instanceof Error ? error.message : "The registry could not be read.",
      releases: [],
      truncated: false,
      deployBlock: deployBlock?.toString() ?? null,
    };
  }
}

export async function projectName(chainId: number, projectId: Hex): Promise<string> {
  const registry = configuredRegistry(chainId);
  if (!registry) return "";
  return withChainClient(chainId, async (client) => {
    const blockNumber = await client.getBlockNumber();
    return readProjectNamespace(client, registry, projectId, blockNumber);
  });
}
