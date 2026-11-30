import { createPublicClient, http, isAddress, zeroAddress, type Address } from "viem";

import { qieMainnet, QIE_MAINNET_ID } from "./networks.ts";

/**
 * Forward QIE ID resolution on mainnet, using the record-store proxies documented by QIE.
 * QIE ID is not deployed on testnet. A resolved name is not a trust score.
 * Reverse lookup contracts are not used: the QIE docs mark them as unverified.
 */
const RECORD_STORES = [
  "0x8777d01d509D0eA71FB38F88F79867da558d5018",
  "0xCFBcBCA93c607590b211c81C7DBcdbd7eD6CC6ED",
] as const;

const abi = [
  {
    type: "function",
    name: "resolveCurrency",
    stateMutability: "view",
    inputs: [
      { name: "domain_", type: "string" },
      { name: "currency_", type: "string" },
    ],
    outputs: [{ type: "address" }],
  },
  {
    type: "function",
    name: "resolveMetadata",
    stateMutability: "view",
    inputs: [
      { name: "domain_", type: "string" },
      { name: "key_", type: "string" },
    ],
    outputs: [{ type: "string" }],
  },
] as const;

export type NameResolution =
  | { status: "address"; address: Address }
  | { status: "not-found" }
  | { status: "unsupported-network" }
  | { status: "unavailable" };

export async function resolveQieName(name: string, chainId: number): Promise<NameResolution> {
  const normalized = name.trim().toLowerCase();
  if (!normalized.endsWith(".qie")) return { status: "not-found" };
  if (chainId !== QIE_MAINNET_ID) return { status: "unsupported-network" };
  const client = createPublicClient({ chain: qieMainnet, transport: http(qieMainnet.rpcUrls.default.http[0], { timeout: 12_000 }) });
  try {
    for (const address of RECORD_STORES) {
      try {
        const currency = await client.readContract({
          address,
          abi,
          functionName: "resolveCurrency",
          args: [normalized, "qie"],
        });
        if (currency && currency !== zeroAddress) return { status: "address", address: currency };
        const evm = await client.readContract({
          address,
          abi,
          functionName: "resolveMetadata",
          args: [normalized, "evm"],
        });
        if (isAddress(evm)) return { status: "address", address: evm };
      } catch {
        // This store does not have the name, or the record reverted. Try the next store.
      }
    }
    return { status: "not-found" };
  } catch {
    return { status: "unavailable" };
  }
}
