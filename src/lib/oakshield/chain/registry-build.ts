import type { Hex } from "viem";

/**
 * Keccak-256 of OakshieldRegistry deployed runtime bytecode.
 * Compiler 0.8.26, EVM london, optimizer on, 200 runs, via-IR off.
 * Metadata is included. A different build must not be treated as this registry.
 */
export const EXPECTED_REGISTRY_RUNTIME_CODEHASH =
  "0x79f1de2ce6da0f355e67394835305b3c2d8fda29aa90cdd5b2c0ff20f3cd84c7" as Hex;

export const REGISTRY_BUILD = {
  compiler: "0.8.26",
  evm: "london",
  optimizer: true,
  runs: 200,
} as const;
