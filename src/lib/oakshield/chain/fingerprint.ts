import { keccak256, type Hex } from "viem";

/** Keccak-256 of the raw runtime bytecode. This is not a hash of the hex text. */
export function runtimeCodehash(bytecode: Hex): Hex {
  if (bytecode === "0x" || bytecode === "0x0") return keccak256("0x");
  return keccak256(bytecode);
}

export function bytecodeIsEmpty(bytecode: Hex | null | undefined): boolean {
  return !bytecode || bytecode === "0x" || bytecode === "0x0";
}
