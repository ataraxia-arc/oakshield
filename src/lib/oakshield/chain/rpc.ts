import { createPublicClient, http, type PublicClient } from "viem";

import { chainById, rpcUrlsFor } from "./networks.ts";

const preferred = new Map<number, string>();

function definitive(error: unknown): boolean {
  if (!error || typeof error !== "object" || !("name" in error)) return false;
  const name = String((error as { name: string }).name);
  return name.startsWith("ContractFunction") || name === "CallExecutionError" || name === "ExecutionRevertedError";
}

/**
 * Calls a QIE JSON-RPC endpoint only after eth_chainId matches.
 * A mismatched chain id is rejected. The next endpoint is not allowed to stand in for a different network.
 */
export async function withChainClient<T>(chainId: number, run: (client: PublicClient) => Promise<T>): Promise<T> {
  const chain = chainById(chainId);
  const urls = rpcUrlsFor(chainId);
  if (!chain || urls.length === 0) {
    throw new Error(`Chain ${chainId} is not a QIE network this app will query.`);
  }
  const cached = preferred.get(chainId);
  const ordered = cached ? [cached, ...urls.filter((url) => url !== cached)] : [...urls];
  let last: unknown = new Error("No QIE endpoint responded.");
  for (const url of ordered) {
    const client = createPublicClient({
      chain,
      transport: http(url, { timeout: 12_000, retryCount: 0 }),
    });
    try {
      const reported = await client.getChainId();
      if (reported !== chainId) {
        last = new Error(`The endpoint returned chain ${reported} instead of ${chainId}.`);
        if (cached === url) preferred.delete(chainId);
        continue;
      }
    } catch (error) {
      last = error;
      if (cached === url) preferred.delete(chainId);
      continue;
    }
    try {
      const value = await run(client);
      preferred.set(chainId, url);
      return value;
    } catch (error) {
      if (definitive(error)) throw error;
      last = error;
      if (cached === url) preferred.delete(chainId);
    }
  }
  if (last instanceof Error) throw last;
  throw new Error("The QIE request failed.");
}

export function explainChainError(error: unknown): string {
  if (!error || typeof error !== "object") return "The blockchain request failed.";
  const record = error as { code?: number; name?: string; shortMessage?: string; message?: string };
  if (record.code === 4001 || record.name === "UserRejectedRequestError") return "The wallet rejected the request.";
  const message = record.shortMessage || record.message || "";
  if (/insufficient funds/i.test(message)) return "The wallet does not have enough native currency for gas.";
  if (message) return message.length > 280 ? `${message.slice(0, 277)}…` : message;
  return "The blockchain request failed.";
}
