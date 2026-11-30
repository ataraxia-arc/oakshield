import { getAddress, isAddress, isHex, type Address, type Hex } from "viem";

export interface DeployAttempt {
  account: Address;
  chainId: 1983;
  hash: Hex | null;
  predicted: Address | null;
}

export interface StoredReceipt {
  hash: Hex | null;
  status: "success" | "reverted";
  blockNumber: string | null;
  address: Address | null;
  codehash: Hex | null;
  registryId: Hex | null;
  matches: boolean;
}

const REGISTRY_ATTEMPT = "oakshield.dev.registryAttempt.v1";
const REGISTRY_RECEIPT = "oakshield.dev.registryReceipt.v1";

const FIXTURE_ATTEMPT = {
  a: "oakshield.dev.fixtureAttempt.a.v1",
  b: "oakshield.dev.fixtureAttempt.b.v1",
} as const;

const FIXTURE_RECEIPT = {
  a: "oakshield.dev.fixtureReceipt.a.v1",
  b: "oakshield.dev.fixtureReceipt.b.v1",
} as const;

export type FixtureSlot = keyof typeof FIXTURE_ATTEMPT;

function memory(): Storage | null {
  try {
    if (typeof localStorage === "undefined") return null;
    return localStorage;
  } catch (error) {
    if (error instanceof Error) return null;
    return null;
  }
}

function isHash(value: unknown): value is Hex {
  return typeof value === "string" && isHex(value, { strict: true }) && value.length === 66;
}

function readJson(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as unknown;
  } catch (error) {
    if (error instanceof SyntaxError) return null;
    return null;
  }
}

export function parseDeployAttempt(raw: string | null): DeployAttempt | null {
  const value = readJson(raw);
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  if (record.chainId !== 1983) return null;
  if (typeof record.account !== "string" || !isAddress(record.account, { strict: false })) return null;
  const hash = isHash(record.hash) ? record.hash : null;
  const predicted =
    typeof record.predicted === "string" && isAddress(record.predicted, { strict: false })
      ? getAddress(record.predicted)
      : null;
  if (!hash && !predicted) return null;
  return { account: getAddress(record.account), chainId: 1983, hash, predicted };
}

export function parseStoredReceipt(raw: string | null): StoredReceipt | null {
  const value = readJson(raw);
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  if (record.status !== "success" && record.status !== "reverted") return null;
  const hash = record.hash == null ? null : isHash(record.hash) ? record.hash : null;
  if (record.hash != null && !hash) return null;
  const address =
    typeof record.address === "string" && isAddress(record.address, { strict: false })
      ? getAddress(record.address)
      : null;
  if (record.address != null && !address) return null;
  const codehash = record.codehash == null ? null : isHash(record.codehash) ? record.codehash : null;
  if (record.codehash != null && !codehash) return null;
  const registryId = record.registryId == null ? null : isHash(record.registryId) ? record.registryId : null;
  if (record.registryId != null && !registryId) return null;
  const blockNumber = typeof record.blockNumber === "string" && /^\d+$/.test(record.blockNumber) ? record.blockNumber : null;
  if (typeof record.matches !== "boolean") return null;
  return { hash, status: record.status, blockNumber, address, codehash, registryId, matches: record.matches };
}

function readAttempt(key: string): DeployAttempt | null {
  return parseDeployAttempt(memory()?.getItem(key) ?? null);
}

function writeAttempt(key: string, attempt: DeployAttempt): void {
  memory()?.setItem(key, JSON.stringify(attempt));
}

function readReceipt(key: string): StoredReceipt | null {
  return parseStoredReceipt(memory()?.getItem(key) ?? null);
}

function writeReceipt(key: string, receipt: StoredReceipt): void {
  memory()?.setItem(key, JSON.stringify(receipt));
}

export function readRegistryAttempt(): DeployAttempt | null {
  return readAttempt(REGISTRY_ATTEMPT);
}

export function writeRegistryAttempt(attempt: DeployAttempt): void {
  writeAttempt(REGISTRY_ATTEMPT, attempt);
}

export function clearRegistryAttempt(): void {
  memory()?.removeItem(REGISTRY_ATTEMPT);
}

export function readRegistryReceipt(): StoredReceipt | null {
  return readReceipt(REGISTRY_RECEIPT);
}

export function writeRegistryReceipt(receipt: StoredReceipt): void {
  writeReceipt(REGISTRY_RECEIPT, receipt);
}

export function readFixtureAttempt(slot: FixtureSlot): DeployAttempt | null {
  return readAttempt(FIXTURE_ATTEMPT[slot]);
}

export function writeFixtureAttempt(slot: FixtureSlot, attempt: DeployAttempt): void {
  writeAttempt(FIXTURE_ATTEMPT[slot], attempt);
}

export function clearFixtureAttempt(slot: FixtureSlot): void {
  memory()?.removeItem(FIXTURE_ATTEMPT[slot]);
}

export function readFixtureReceipt(slot: FixtureSlot): StoredReceipt | null {
  return readReceipt(FIXTURE_RECEIPT[slot]);
}

export function writeFixtureReceipt(slot: FixtureSlot, receipt: StoredReceipt): void {
  writeReceipt(FIXTURE_RECEIPT[slot], receipt);
}
