import {
  createPublicClient,
  createWalletClient,
  custom,
  getCreateAddress,
  http,
  type Address,
  type Hex,
  type PublicClient,
  type TransactionReceipt,
} from "viem";

import { runtimeCodehash } from "../fingerprint.ts";
import { QIE_TESTNET_ID, qieTestnet, rpcUrlsFor } from "../networks.ts";
import type { Eip1193Provider } from "../wallet.ts";
import { acquireCreation, releaseCreation } from "./lock.ts";
import type { DeployAttempt } from "./pending.ts";

export interface CreationPreview {
  chainId: number;
  account: Address;
  balance: bigint;
  gas: bigint;
  gasPrice: bigint;
  maxFee: bigint;
}

export interface CreationOutcome {
  hash: Hex | null;
  status: "success" | "reverted";
  blockNumber: bigint | null;
  address: Address | null;
  codehash: Hex | null;
}

export function testnetPublicClient(): PublicClient {
  return createPublicClient({
    chain: qieTestnet,
    transport: http(rpcUrlsFor(QIE_TESTNET_ID)[0], { timeout: 20_000 }),
  });
}

async function walletFacts(provider: Eip1193Provider) {
  const chainId = Number(await provider.request({ method: "eth_chainId" }));
  const accounts = (await provider.request({ method: "eth_accounts" })) as string[];
  const account = (accounts[0] ?? null) as Address | null;
  return { chainId, account };
}

async function assertTestnet(client: PublicClient) {
  const reported = await client.getChainId();
  if (reported !== QIE_TESTNET_ID) throw new Error("The testnet RPC did not report chain 1983.");
}

function missingReceipt(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const name = "name" in error ? String((error as { name: string }).name) : "";
  const message = "message" in error ? String((error as { message: string }).message) : "";
  return name.includes("NotFound") || /not found/i.test(message);
}

async function outcomeFromReceipt(
  client: PublicClient,
  receipt: TransactionReceipt,
  predicted: Address | null,
  hash: Hex,
): Promise<CreationOutcome> {
  const address = receipt.contractAddress ?? predicted;
  const code = address ? await client.getBytecode({ address, blockNumber: receipt.blockNumber }) : null;
  const codehash = code && code !== "0x" ? runtimeCodehash(code) : null;
  return {
    hash,
    status: receipt.status,
    blockNumber: receipt.blockNumber,
    address,
    codehash,
  };
}

export async function readAccountBalance(account: Address): Promise<bigint> {
  const client = testnetPublicClient();
  await assertTestnet(client);
  return client.getBalance({ address: account });
}

/** Read-only review. This function does not send a transaction. */
export async function previewCreation(
  provider: Eip1193Provider,
  bytecode: Hex,
): Promise<CreationPreview | { error: string }> {
  const { chainId, account } = await walletFacts(provider);
  if (chainId !== QIE_TESTNET_ID) {
    return { error: `The wallet is on chain ${chainId}. Switch to QIE Testnet (1983) before deploying.` };
  }
  if (!account) return { error: "Connect a wallet before reviewing the deployment." };
  const client = testnetPublicClient();
  await assertTestnet(client);
  const balance = await client.getBalance({ address: account });
  const gas = await client.estimateGas({ account, data: bytecode, value: 0n });
  const gasPrice = await client.getGasPrice();
  return { chainId, account, balance, gas, gasPrice, maxFee: gas * gasPrice };
}

/**
 * Sends one zero-value creation. The attempt is stored before confirmation so a
 * later recovery reads that transaction instead of broadcasting another one.
 */
export async function sendCreation(
  provider: Eip1193Provider,
  expectedAccount: Address,
  bytecode: Hex,
  remember: (attempt: DeployAttempt) => void,
  onPhase?: (phase: "awaiting-approval" | "confirming") => void,
): Promise<CreationOutcome> {
  if (!acquireCreation()) throw new Error("A deployment transaction is already pending.");
  try {
    const { chainId, account } = await walletFacts(provider);
    if (chainId !== QIE_TESTNET_ID) throw new Error("The wallet is no longer on QIE Testnet.");
    if (!account || account.toLowerCase() !== expectedAccount.toLowerCase()) {
      throw new Error("The wallet account changed. Review the deployment again.");
    }
    const client = testnetPublicClient();
    await assertTestnet(client);
    const latest = await client.getTransactionCount({ address: account, blockTag: "latest" });
    const pending = await client.getTransactionCount({ address: account, blockTag: "pending" });
    if (pending !== latest) {
      throw new Error("This wallet already has a pending transaction. Recover it instead of sending another deployment.");
    }
    const predicted = getCreateAddress({ from: account, nonce: BigInt(latest) });
    remember({ account, chainId: 1983, hash: null, predicted });
    const wallet = createWalletClient({ account, chain: qieTestnet, transport: custom(provider) });
    onPhase?.("awaiting-approval");
    const hash = await wallet.sendTransaction({
      account,
      chain: qieTestnet,
      data: bytecode,
      value: 0n,
    });
    remember({ account, chainId: 1983, hash, predicted });
    onPhase?.("confirming");
    const receipt = await client.waitForTransactionReceipt({ hash });
    return outcomeFromReceipt(client, receipt, predicted, hash);
  } finally {
    releaseCreation();
  }
}

/** Reads an existing transaction. Never broadcasts. */
export async function recoverCreation(
  hash: Hex,
  predicted: Address | null,
): Promise<CreationOutcome | { pending: true; hash: Hex }> {
  const client = testnetPublicClient();
  await assertTestnet(client);
  try {
    const receipt = await client.getTransactionReceipt({ hash });
    return outcomeFromReceipt(client, receipt, predicted, hash);
  } catch (error) {
    if (missingReceipt(error)) return { pending: true, hash };
    throw error instanceof Error ? error : new Error("The transaction receipt could not be read.");
  }
}

/** Reads code at an address. Never broadcasts. */
export async function inspectCreation(address: Address): Promise<CreationOutcome | { empty: true; address: Address }> {
  const client = testnetPublicClient();
  await assertTestnet(client);
  const code = await client.getBytecode({ address });
  if (!code || code === "0x") return { empty: true, address };
  return {
    hash: null,
    status: "success",
    blockNumber: null,
    address,
    codehash: runtimeCodehash(code),
  };
}
