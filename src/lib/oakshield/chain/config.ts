import { isAddress, type Address } from "viem";

import { QIE_MAINNET_ID, QIE_TESTNET_ID } from "./networks.ts";
import { VERIFIED_TESTNET_REGISTRY } from "./testnet-deployment.ts";

function readAddress(value: string | undefined): Address | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed || !isAddress(trimmed)) return null;
  return trimmed;
}

function readBlock(value: string | undefined): bigint | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  return BigInt(trimmed);
}

/** Public registry addresses. Mainnet stays empty. Testnet falls back to the verified deployment. */
export function configuredRegistry(chainId: number): Address | null {
  if (chainId === QIE_TESTNET_ID) {
    return readAddress(import.meta.env.VITE_OAKSHIELD_REGISTRY_TESTNET) ?? VERIFIED_TESTNET_REGISTRY.address;
  }
  if (chainId === QIE_MAINNET_ID) return readAddress(import.meta.env.VITE_OAKSHIELD_REGISTRY_MAINNET);
  return null;
}

export function configuredDeployBlock(chainId: number): bigint | null {
  if (chainId === QIE_TESTNET_ID) {
    return readBlock(import.meta.env.VITE_OAKSHIELD_DEPLOY_BLOCK_TESTNET) ?? VERIFIED_TESTNET_REGISTRY.deployBlock;
  }
  if (chainId === QIE_MAINNET_ID) return readBlock(import.meta.env.VITE_OAKSHIELD_DEPLOY_BLOCK_MAINNET);
  return null;
}
