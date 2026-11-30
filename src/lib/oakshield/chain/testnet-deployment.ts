import type { Address, Hex } from "viem";

/**
 * QIE Testnet registry verified from the transaction receipt and runtime bytecode.
 * Chain 1983. Creation bytecode matched the reviewed artifact. No constructor arguments.
 */
export const VERIFIED_TESTNET_REGISTRY = {
  address: "0x0295EB5b01EccB010b784429a28d50E4260D61cA" as Address,
  deployBlock: 10060439n,
  transactionHash: "0xb81a29fdd30ebf1acdff2ccfb36903f931f73e5f8eb001bf74cab1a3800415b4" as Hex,
  deployer: "0x7ccD0278e50E2aB1DD54021AE370f26ECDB210Ef" as Address,
} as const;
