export const RELEASE_LIMITATIONS = [
  "This result is simulated. It is not a read from QIE or any other network.",
  "A verified result only means the supported checks match this release record.",
  "Verification does not mean the contract is secure, audited, legitimate, or financially safe.",
  "Proxy and upgradeable contracts are outside the initial integrity scope.",
  "Chain IDs 1990 and 1983 match the documented QIE networks. This demo result did not query them.",
] as const;

export const CHAIN_LIMITATIONS = [
  "A matching runtime hash means the deployed bytecode matches the hash the publisher recorded. It does not prove who deployed the contract.",
  "Verification does not mean the contract is secure, audited, legitimate, financially safe, or endorsed by QIE.",
  "Recognized proxy patterns are rejected. That detection is not exhaustive, and ordinary contracts can still change behavior through storage or external calls.",
  "A publisher wallet is not a real-world identity. A QIE ID, when shown, is only a name record.",
  "Revocation withdraws the publisher's endorsement. It does not stop or modify the target contract.",
] as const;
