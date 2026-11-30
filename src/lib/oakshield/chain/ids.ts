import { encodeAbiParameters, isAddress, isHex, keccak256, toBytes, type Address, type Hex } from "viem";

export const REGISTRY_ID = keccak256(toBytes("oakshield.registry.v1"));

export function projectIdFor(publisher: Address, namespace: string): Hex {
  return keccak256(encodeAbiParameters([{ type: "address" }, { type: "bytes32" }], [publisher, keccak256(toBytes(namespace))]));
}

export function releaseIdFor(projectId: Hex, version: string): Hex {
  return keccak256(encodeAbiParameters([{ type: "bytes32" }, { type: "bytes32" }], [projectId, keccak256(toBytes(version))]));
}

export function normalizeNamespace(input: string): { ok: true; value: string } | { ok: false; error: string } {
  const value = input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (!value) return { ok: false, error: "Enter a project namespace." };
  if (value.length > 64) return { ok: false, error: "Use 64 characters or fewer." };
  return { ok: true, value };
}

export function normalizeVersion(input: string): { ok: true; value: string } | { ok: false; error: string } {
  const value = input.trim();
  if (!value) return { ok: false, error: "Enter a version." };
  if (value.length > 32) return { ok: false, error: "Use 32 characters or fewer." };
  if ([...value].some((character) => character.charCodeAt(0) < 32)) return { ok: false, error: "Version contains unsupported characters." };
  return { ok: true, value };
}

export function asAddress(value: string): Address | null {
  const trimmed = value.trim();
  if (!isAddress(trimmed)) return null;
  return trimmed;
}

export function asBytes32(value: string): Hex | null {
  const trimmed = value.trim().toLowerCase();
  if (!isHex(trimmed) || trimmed.length !== 66) return null;
  return trimmed;
}

export function canonicalManifest(input: {
  chainId: number;
  registry: Address;
  namespace: string;
  version: string;
  publisher: Address;
  deployment: Address;
}): string {
  const body = {
    chainId: input.chainId,
    deployment: input.deployment.toLowerCase(),
    namespace: input.namespace,
    publisher: input.publisher.toLowerCase(),
    registry: input.registry.toLowerCase(),
    version: input.version,
  };
  return JSON.stringify(body);
}

export function manifestHash(input: Parameters<typeof canonicalManifest>[0]): Hex {
  return keccak256(toBytes(canonicalManifest(input)));
}
