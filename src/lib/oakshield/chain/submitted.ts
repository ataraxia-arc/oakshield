import { isHex, type Hex } from "viem";

export interface SubmittedWrite {
  chainId: 1983 | 1990;
  kind: "register" | "publish" | "revoke";
  hash: Hex;
  releaseId: Hex | null;
  status: "submitted" | "confirmed" | "reverted";
}

const KEY = "oakshield.chain.submitted.v1";

function memory(): Storage | null {
  try {
    if (typeof localStorage === "undefined") return null;
    return localStorage;
  } catch (error) {
    if (error instanceof Error) return null;
    return null;
  }
}

export function parseSubmittedWrite(raw: string | null): SubmittedWrite | null {
  if (!raw) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw) as unknown;
  } catch (error) {
    if (error instanceof SyntaxError) return null;
    return null;
  }
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  if (record.chainId !== 1983 && record.chainId !== 1990) return null;
  if (record.kind !== "register" && record.kind !== "publish" && record.kind !== "revoke") return null;
  if (record.status !== "submitted" && record.status !== "confirmed" && record.status !== "reverted") return null;
  if (typeof record.hash !== "string" || !isHex(record.hash, { strict: true }) || record.hash.length !== 66) return null;
  const releaseId =
    record.releaseId == null
      ? null
      : typeof record.releaseId === "string" && isHex(record.releaseId, { strict: true }) && record.releaseId.length === 66
        ? record.releaseId
        : undefined;
  if (releaseId === undefined) return null;
  return {
    chainId: record.chainId,
    kind: record.kind,
    hash: record.hash,
    releaseId,
    status: record.status,
  };
}

export function readSubmittedWrite(): SubmittedWrite | null {
  return parseSubmittedWrite(memory()?.getItem(KEY) ?? null);
}

export function rememberSubmittedWrite(value: SubmittedWrite): void {
  memory()?.setItem(KEY, JSON.stringify(value));
}

export function noteSubmittedWrite(chainId: number, value: Omit<SubmittedWrite, "chainId">): void {
  if (chainId !== 1983 && chainId !== 1990) return;
  rememberSubmittedWrite({ ...value, chainId });
}
