import { type Address, type Hex } from "viem";

/** EIP-1967 implementation slot. keccak256("eip1967.proxy.implementation") - 1 */
export const EIP1967_IMPLEMENTATION_SLOT =
  "0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc" as const;

/** EIP-1967 beacon slot. keccak256("eip1967.proxy.beacon") - 1 */
export const EIP1967_BEACON_SLOT =
  "0xa3f0ad74e5423aebfd80d3ef4346578335a9a72aeaee59ff6cb3582b35133d50" as const;

const EIP1167_PREFIX = "0x363d3d373d3d3d363d73";

export interface ProxyDetection {
  detected: boolean;
  reason: string | null;
}

function cleanAddress(slot: Hex | undefined): Address | null {
  if (!slot || slot === "0x") return null;
  const body = slot.toLowerCase().replace(/^0x/, "").padStart(64, "0");
  if (!/^0+$/.test(body.slice(0, 24))) return null;
  const address = `0x${body.slice(24)}`;
  if (/^0x0{40}$/.test(address)) return null;
  return address as Address;
}

/**
 * Detects EIP-1167 minimal proxies and clean EIP-1967 implementation or beacon slots.
 * A negative result does not prove the contract is immutable.
 */
export function detectProxy(input: {
  bytecode: Hex | null | undefined;
  implementationSlot?: Hex | null;
  beaconSlot?: Hex | null;
}): ProxyDetection {
  const bytecode = (input.bytecode ?? "0x").toLowerCase();
  if (bytecode.startsWith(EIP1167_PREFIX)) {
    return { detected: true, reason: "Runtime bytecode matches an EIP-1167 minimal proxy." };
  }
  if (cleanAddress((input.implementationSlot ?? "0x") as Hex)) {
    return { detected: true, reason: "An EIP-1967 implementation slot is set." };
  }
  if (cleanAddress((input.beaconSlot ?? "0x") as Hex)) {
    return { detected: true, reason: "An EIP-1967 beacon slot is set." };
  }
  return { detected: false, reason: null };
}
