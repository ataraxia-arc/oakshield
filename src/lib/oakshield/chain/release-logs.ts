import { parseAbiItem, type Address, type Hash, type Hex, type PublicClient } from "viem";

const publishedEvent = parseAbiItem(
  "event ReleasePublished(bytes32 indexed releaseId, bytes32 indexed projectId, address indexed publisher, address deployment, bytes32 runtimeCodehash, string version, bytes32 manifestHash)",
);
const revokedEvent = parseAbiItem(
  "event ReleaseRevoked(bytes32 indexed releaseId, bytes32 indexed projectId, address indexed publisher, uint64 revokedAt)",
);

export interface ReleaseTransactions {
  publication: Hash | null;
  revocation: Hash | null;
}

export interface LogRange {
  from: bigint;
  to: bigint;
}

/** Inclusive ranges. A span shorter than the distance is split. */
export function logRanges(fromBlock: bigint, toBlock: bigint, span: bigint): LogRange[] {
  if (span < 1n) throw new Error("Log span must be positive.");
  if (toBlock < fromBlock) return [];
  const ranges: LogRange[] = [];
  for (let from = fromBlock; from <= toBlock; from += span) {
    const end = from + span - 1n;
    ranges.push({ from, to: end > toBlock ? toBlock : end });
  }
  return ranges;
}

async function readWindow(
  client: PublicClient,
  registry: Address,
  releaseId: Hex,
  fromBlock: bigint,
  toBlock: bigint,
): Promise<ReleaseTransactions> {
  const [published, revoked] = await Promise.all([
    client.getLogs({ address: registry, event: publishedEvent, args: { releaseId }, fromBlock, toBlock }),
    client.getLogs({ address: registry, event: revokedEvent, args: { releaseId }, fromBlock, toBlock }),
  ]);
  return {
    publication: published[0]?.transactionHash ?? null,
    revocation: revoked[0]?.transactionHash ?? null,
  };
}

/** Reads the release events. A missing log stays null. This does not invent a hash. */
export async function readReleaseTransactions(
  client: PublicClient,
  registry: Address,
  releaseId: Hex,
  fromBlock: bigint,
): Promise<ReleaseTransactions> {
  const latest = await client.getBlockNumber();
  if (latest < fromBlock) return { publication: null, revocation: null };
  try {
    return await readWindow(client, registry, releaseId, fromBlock, latest);
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    const ranges = logRanges(fromBlock, latest, 2_000n);
    if (ranges.length <= 1) throw error;
    let publication: Hash | null = null;
    let revocation: Hash | null = null;
    for (const range of ranges) {
      const found = await readWindow(client, registry, releaseId, range.from, range.to);
      if (!publication && found.publication) publication = found.publication;
      if (!revocation && found.revocation) revocation = found.revocation;
    }
    return { publication, revocation };
  }
}
