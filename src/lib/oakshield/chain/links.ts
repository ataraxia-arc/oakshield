import { isAddress, type Address, type Hex } from "viem";

import { asBytes32 } from "./ids.ts";
import { QIE_MAINNET_ID, QIE_TESTNET_ID } from "./networks.ts";

export interface ChainVerificationLink {
  chainId: number;
  registry: Address;
  releaseId: Hex;
}

const PATH = /^\/verify\/(1983|1990)\/(0x[a-fA-F0-9]{40})\/(0x[a-fA-F0-9]{64})\/?$/;

export function chainVerificationPath(chainId: number, registry: string, releaseId: string): string {
  return `/verify/${chainId}/${registry.toLowerCase()}/${releaseId.toLowerCase()}`;
}

export function absoluteChainVerificationUrl(chainId: number, registry: string, releaseId: string): string {
  const path = chainVerificationPath(chainId, registry, releaseId);
  if (typeof window === "undefined") return path;
  return `${window.location.origin}${path}`;
}

export function parseChainVerificationLink(raw: string): ChainVerificationLink | null {
  const value = raw.trim();
  if (!value) return null;
  let pathname = value;
  if (value.startsWith("http://") || value.startsWith("https://")) {
    try {
      pathname = new URL(value).pathname;
    } catch {
      return null;
    }
  }
  if (!pathname.startsWith("/")) return null;
  const match = PATH.exec(pathname);
  if (!match) return null;
  const chainId = Number(match[1]);
  const registry = match[2];
  const releaseId = match[3];
  if ((chainId !== QIE_TESTNET_ID && chainId !== QIE_MAINNET_ID) || !registry || !releaseId) return null;
  if (!isAddress(registry)) return null;
  const id = asBytes32(releaseId);
  if (!id) return null;
  return { chainId, registry, releaseId: id };
}
