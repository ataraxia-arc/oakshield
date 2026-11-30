import type { Address, Hex } from "viem";

import type { Eip1193Provider } from "../wallet.ts";
import { inspectCreation, previewCreation, recoverCreation, sendCreation, type CreationPreview } from "./creation.ts";
import {
  clearFixtureAttempt,
  writeFixtureAttempt,
  writeFixtureReceipt,
  type FixtureSlot,
  type StoredReceipt,
} from "./pending.ts";

/** Reviewed ReleaseNote runtime bytecode. Two deployments share this hash and not an address. */
export const EXPECTED_NOTE_RUNTIME_CODEHASH =
  "0x23cf1bc94d7fe640ef5966e43b8dcd41bd811daabb775a8910cd183f79a9dcc6" as Hex;

let noteCreationBytecode: Hex | null = null;

/** Holds the reviewed ReleaseNote creation bytecode in memory. */
export function armNoteBytecode(bytecode: Hex) {
  if (!/^0x[0-9a-fA-F]+$/.test(bytecode) || bytecode.length < 64) {
    throw new Error("ReleaseNote creation bytecode is not loaded.");
  }
  noteCreationBytecode = bytecode;
}

function requireNoteBytecode(): Hex {
  if (!noteCreationBytecode) throw new Error("ReleaseNote creation bytecode is not loaded.");
  return noteCreationBytecode;
}

export interface FixtureReceipt {
  hash: Hex | null;
  status: "success" | "reverted";
  blockNumber: bigint | null;
  address: Address | null;
  codehash: Hex | null;
  matches: boolean;
}

function finish(outcome: {
  hash: Hex | null;
  status: "success" | "reverted";
  blockNumber: bigint | null;
  address: Address | null;
  codehash: Hex | null;
}): FixtureReceipt {
  return {
    ...outcome,
    matches: outcome.status === "success" && outcome.codehash?.toLowerCase() === EXPECTED_NOTE_RUNTIME_CODEHASH,
  };
}

function remember(slot: FixtureSlot, receipt: FixtureReceipt) {
  if (!receipt.hash) return;
  const stored: StoredReceipt = {
    hash: receipt.hash,
    status: receipt.status,
    blockNumber: receipt.blockNumber == null ? null : receipt.blockNumber.toString(),
    address: receipt.address,
    codehash: receipt.codehash,
    registryId: null,
    matches: receipt.matches,
  };
  writeFixtureReceipt(slot, stored);
  clearFixtureAttempt(slot);
}

export function storedFixture(stored: StoredReceipt): FixtureReceipt {
  return {
    hash: stored.hash,
    status: stored.status,
    blockNumber: stored.blockNumber == null ? null : BigInt(stored.blockNumber),
    address: stored.address,
    codehash: stored.codehash,
    matches: stored.matches,
  };
}

export async function previewReleaseNote(
  provider: Eip1193Provider,
): Promise<CreationPreview | { error: string }> {
  return previewCreation(provider, requireNoteBytecode());
}

/** One zero-value ReleaseNote creation. Call twice, once for each slot. */
export async function sendReleaseNote(
  provider: Eip1193Provider,
  expectedAccount: Address,
  slot: FixtureSlot,
  onPhase?: (phase: "awaiting-approval" | "confirming") => void,
): Promise<FixtureReceipt> {
  const outcome = await sendCreation(
    provider,
    expectedAccount,
    requireNoteBytecode(),
    (attempt) => writeFixtureAttempt(slot, attempt),
    onPhase,
  );
  const receipt = finish(outcome);
  remember(slot, receipt);
  return receipt;
}

export async function recoverReleaseNote(
  slot: FixtureSlot,
  hash: Hex,
  predicted: Address | null = null,
): Promise<FixtureReceipt | { pending: true; hash: Hex }> {
  const outcome = await recoverCreation(hash, predicted);
  if ("pending" in outcome) return outcome;
  const receipt = finish(outcome);
  remember(slot, receipt);
  return receipt;
}

export async function inspectReleaseNote(
  address: Address,
): Promise<FixtureReceipt | { empty: true; address: Address }> {
  const outcome = await inspectCreation(address);
  if ("empty" in outcome) return outcome;
  return finish(outcome);
}
