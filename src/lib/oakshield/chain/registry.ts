import { getAddress, type Address, type Hex, type PublicClient } from "viem";

import { contractField } from "./decode.ts";
import { runtimeCodehash } from "./fingerprint.ts";
import { REGISTRY_ID } from "./ids.ts";
import { EIP1967_BEACON_SLOT, EIP1967_IMPLEMENTATION_SLOT, detectProxy, type ProxyDetection } from "./proxy.ts";
import { EXPECTED_REGISTRY_RUNTIME_CODEHASH } from "./registry-build.ts";
import { oakshieldRegistryAbi } from "./registry-abi.ts";
import type { ObservedRelease } from "./evaluate.ts";

const READ_CAP = 25;

export interface RegistryTrust {
  ok: boolean;
  address: Address | null;
  reason: string;
}

/** Fail closed unless the runtime bytecode is the reviewed registry and it reports the registry id. */
export function assessRegistryCode(code: Hex | null | undefined, registryId: Hex | null): Omit<RegistryTrust, "address"> & { codehash: Hex | null } {
  if (!code || code === "0x" || code === "0x0") {
    return { ok: false, codehash: null, reason: "The configured address has no contract bytecode." };
  }
  const codehash = runtimeCodehash(code);
  if (!registryId || registryId.toLowerCase() !== REGISTRY_ID) {
    return { ok: false, codehash, reason: "The contract does not identify itself as the Oakshield registry." };
  }
  if (codehash.toLowerCase() !== EXPECTED_REGISTRY_RUNTIME_CODEHASH) {
    return {
      ok: false,
      codehash,
      reason: "Registry runtime bytecode does not match the reviewed OakshieldRegistry artifact.",
    };
  }
  return { ok: true, codehash, reason: "Registry runtime bytecode matches the reviewed artifact." };
}

export async function inspectRegistry(client: PublicClient, address: Address | null, blockNumber?: bigint): Promise<RegistryTrust> {
  if (!address) return { ok: false, address: null, reason: "No registry address is configured for this network." };
  const code = await client.getCode({ address, ...(blockNumber !== undefined ? { blockNumber } : {}) });
  let registryId: Hex | null = null;
  if (code && code !== "0x") {
    try {
      registryId = await client.readContract({
        address,
        abi: oakshieldRegistryAbi,
        functionName: "registryId",
        ...(blockNumber !== undefined ? { blockNumber } : {}),
      });
    } catch {
      registryId = null;
    }
  }
  const assessed = assessRegistryCode(code, registryId);
  return { ok: assessed.ok, address, reason: assessed.reason };
}

export async function readObservedRelease(
  client: PublicClient,
  registry: Address,
  releaseId: Hex,
  blockNumber: bigint,
): Promise<ObservedRelease | null> {
  const record = await client.readContract({
    address: registry,
    abi: oakshieldRegistryAbi,
    functionName: "getRelease",
    args: [releaseId],
    blockNumber,
  });
  const exists = contractField<boolean>(record, 7, "exists");
  if (!exists) return null;
  const projectId = contractField<Hex>(record, 0, "projectId");
  const [namespace, version] = await Promise.all([
    client.readContract({
      address: registry,
      abi: oakshieldRegistryAbi,
      functionName: "namespaceOf",
      args: [projectId],
      blockNumber,
    }),
    client.readContract({
      address: registry,
      abi: oakshieldRegistryAbi,
      functionName: "versionOf",
      args: [releaseId],
      blockNumber,
    }),
  ]);
  return {
    releaseId,
    projectId,
    namespace,
    version,
    publisher: getAddress(contractField<Address>(record, 1, "publisher")),
    deployment: getAddress(contractField<Address>(record, 2, "deployment")),
    runtimeCodehash: contractField<Hex>(record, 3, "runtimeCodehash"),
    manifestHash: contractField<Hex>(record, 4, "manifestHash"),
    publishedAt: Number(contractField<bigint>(record, 5, "publishedAt")),
    revokedAt: Number(contractField<bigint>(record, 6, "revokedAt")),
    exists: true,
  };
}

export async function readDeploymentReleaseIds(
  client: PublicClient,
  registry: Address,
  deployment: Address,
  blockNumber: bigint,
): Promise<{ ids: Hex[]; total: number; truncated: boolean }> {
  const total = Number(
    await client.readContract({
      address: registry,
      abi: oakshieldRegistryAbi,
      functionName: "deploymentReleaseCount",
      args: [deployment],
      blockNumber,
    }),
  );
  const count = Math.min(total, READ_CAP);
  const ids: Hex[] = [];
  for (let index = 0; index < count; index += 1) {
    ids.push(
      await client.readContract({
        address: registry,
        abi: oakshieldRegistryAbi,
        functionName: "deploymentReleaseIdAt",
        args: [deployment, BigInt(index)],
        blockNumber,
      }),
    );
  }
  return { ids, total, truncated: total > count };
}

export async function readPublisherProjectIds(
  client: PublicClient,
  registry: Address,
  publisher: Address,
  blockNumber: bigint,
): Promise<{ ids: Hex[]; total: number; truncated: boolean }> {
  const total = Number(
    await client.readContract({
      address: registry,
      abi: oakshieldRegistryAbi,
      functionName: "publisherProjectCount",
      args: [publisher],
      blockNumber,
    }),
  );
  const count = Math.min(total, READ_CAP);
  const ids: Hex[] = [];
  for (let index = 0; index < count; index += 1) {
    ids.push(
      await client.readContract({
        address: registry,
        abi: oakshieldRegistryAbi,
        functionName: "publisherProjectIdAt",
        args: [publisher, BigInt(index)],
        blockNumber,
      }),
    );
  }
  return { ids, total, truncated: total > count };
}

export async function readProjectReleaseIds(
  client: PublicClient,
  registry: Address,
  projectId: Hex,
  blockNumber: bigint,
): Promise<{ ids: Hex[]; total: number; truncated: boolean }> {
  const total = Number(
    await client.readContract({
      address: registry,
      abi: oakshieldRegistryAbi,
      functionName: "projectReleaseCount",
      args: [projectId],
      blockNumber,
    }),
  );
  const count = Math.min(total, READ_CAP);
  const ids: Hex[] = [];
  for (let index = 0; index < count; index += 1) {
    ids.push(
      await client.readContract({
        address: registry,
        abi: oakshieldRegistryAbi,
        functionName: "projectReleaseIdAt",
        args: [projectId, BigInt(index)],
        blockNumber,
      }),
    );
  }
  return { ids, total, truncated: total > count };
}

export async function readProjectNamespace(
  client: PublicClient,
  registry: Address,
  projectId: Hex,
  blockNumber: bigint,
): Promise<string> {
  return client.readContract({
    address: registry,
    abi: oakshieldRegistryAbi,
    functionName: "namespaceOf",
    args: [projectId],
    blockNumber,
  });
}

export async function inspectDeployment(
  client: PublicClient,
  deployment: Address,
  blockNumber: bigint,
): Promise<{ bytecode: Hex; proxy: ProxyDetection }> {
  const [bytecode, implementationSlot, beaconSlot] = await Promise.all([
    client.getBytecode({ address: deployment, blockNumber }),
    client.getStorageAt({ address: deployment, slot: EIP1967_IMPLEMENTATION_SLOT, blockNumber }),
    client.getStorageAt({ address: deployment, slot: EIP1967_BEACON_SLOT, blockNumber }),
  ]);
  const code = (bytecode ?? "0x") as Hex;
  return {
    bytecode: code,
    proxy: detectProxy({ bytecode: code, implementationSlot, beaconSlot }),
  };
}
