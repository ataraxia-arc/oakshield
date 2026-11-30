import type { Address, Hex } from "viem";

import { REGISTRY_ID } from "../ids.ts";
import { oakshieldRegistryAbi } from "../registry-abi.ts";
import { EXPECTED_REGISTRY_RUNTIME_CODEHASH } from "../registry-build.ts";
import type { Eip1193Provider } from "../wallet.ts";
import {
  inspectCreation,
  previewCreation,
  readAccountBalance,
  recoverCreation,
  sendCreation,
  testnetPublicClient,
  type CreationOutcome,
} from "./creation.ts";
import {
  clearRegistryAttempt,
  writeRegistryAttempt,
  writeRegistryReceipt,
  type StoredReceipt,
} from "./pending.ts";

let registryCreationBytecode: Hex | null = null;

/** Holds the reviewed creation bytecode in memory. It is not read from the page source. */
export function armRegistryBytecode(bytecode: Hex) {
  if (!/^0x[0-9a-fA-F]+$/.test(bytecode) || bytecode.length < 64) {
    throw new Error("Registry creation bytecode is not available.");
  }
  registryCreationBytecode = bytecode;
}

function requireRegistryBytecode(): Hex {
  if (!registryCreationBytecode) throw new Error("Registry creation bytecode is not loaded.");
  return registryCreationBytecode;
}

export interface DeploymentPreview {
  chainId: number;
  account: Address;
  balance: bigint;
  gas: bigint;
  gasPrice: bigint;
  maxFee: bigint;
}

export interface DeploymentReceipt {
  hash: Hex | null;
  status: "success" | "reverted";
  blockNumber: bigint | null;
  address: Address | null;
  codehash: Hex | null;
  registryId: Hex | null;
  matches: boolean;
}

export function storedToReceipt(stored: StoredReceipt): DeploymentReceipt {
  return {
    hash: stored.hash,
    status: stored.status,
    blockNumber: stored.blockNumber == null ? null : BigInt(stored.blockNumber),
    address: stored.address,
    codehash: stored.codehash,
    registryId: stored.registryId,
    matches: stored.matches,
  };
}

function rememberReceipt(receipt: DeploymentReceipt) {
  if (!receipt.hash) return;
  writeRegistryReceipt({
    hash: receipt.hash,
    status: receipt.status,
    blockNumber: receipt.blockNumber == null ? null : receipt.blockNumber.toString(),
    address: receipt.address,
    codehash: receipt.codehash,
    registryId: receipt.registryId,
    matches: receipt.matches,
  });
  clearRegistryAttempt();
}

async function withRegistryIdentity(outcome: CreationOutcome): Promise<DeploymentReceipt> {
  let registryId: Hex | null = null;
  if (outcome.address && outcome.codehash && outcome.status === "success") {
    try {
      registryId = await testnetPublicClient().readContract({
        address: outcome.address,
        abi: oakshieldRegistryAbi,
        functionName: "registryId",
        ...(outcome.blockNumber == null ? {} : { blockNumber: outcome.blockNumber }),
      });
    } catch (error) {
      if (error instanceof Error) registryId = null;
      else registryId = null;
    }
  }
  const matches =
    outcome.status === "success" &&
    outcome.codehash?.toLowerCase() === EXPECTED_REGISTRY_RUNTIME_CODEHASH &&
    registryId?.toLowerCase() === REGISTRY_ID;
  return { ...outcome, registryId, matches };
}

export async function readTestnetBalance(account: Address): Promise<bigint> {
  return readAccountBalance(account);
}

/** Read-only review. This function does not send a transaction. */
export async function previewRegistryDeployment(
  provider: Eip1193Provider,
): Promise<DeploymentPreview | { error: string }> {
  return previewCreation(provider, requireRegistryBytecode());
}

/** Sends one zero-value creation transaction for the reviewed OakshieldRegistry bytecode. */
export async function sendRegistryDeployment(
  provider: Eip1193Provider,
  expectedAccount: Address,
  onPhase?: (phase: "awaiting-approval" | "confirming") => void,
): Promise<DeploymentReceipt> {
  const outcome = await sendCreation(
    provider,
    expectedAccount,
    requireRegistryBytecode(),
    writeRegistryAttempt,
    onPhase,
  );
  const receipt = await withRegistryIdentity(outcome);
  rememberReceipt(receipt);
  return receipt;
}

/** Loads a previously broadcast creation. Does not send a transaction. */
export async function recoverRegistryDeployment(
  hash: Hex,
  predicted: Address | null = null,
): Promise<DeploymentReceipt | { pending: true; hash: Hex }> {
  const outcome = await recoverCreation(hash, predicted);
  if ("pending" in outcome) return outcome;
  const receipt = await withRegistryIdentity(outcome);
  rememberReceipt(receipt);
  return receipt;
}

/** Reads whatever code is already at an address. Does not send a transaction. */
export async function inspectRegistryAddress(
  address: Address,
): Promise<DeploymentReceipt | { empty: true; address: Address }> {
  const outcome = await inspectCreation(address);
  if ("empty" in outcome) return outcome;
  return withRegistryIdentity(outcome);
}
