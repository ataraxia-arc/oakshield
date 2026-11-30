import type { BlockchainNetwork, NetworkId, Publisher } from "./types.ts";

export const DEMO_WALLET_ADDRESS = "0x51e1d0000000000000000000000000000000a11d";

export const NETWORKS: BlockchainNetwork[] = [
  {
    id: "qie-mainnet",
    name: "QIE Mainnet",
    chainId: 1990,
    provisionalChainId: false,
    intended: true,
  },
  {
    id: "qie-testnet",
    name: "QIE Testnet",
    chainId: 1983,
    provisionalChainId: false,
    intended: false,
  },
  {
    id: "other",
    name: "Other network",
    chainId: 1,
    provisionalChainId: false,
    intended: false,
  },
];

export const DEMO_PUBLISHER: Publisher = {
  id: "pub_demo",
  name: "Oakshield Demo Publisher",
  address: DEMO_WALLET_ADDRESS,
  established: true,
};

export function networkById(id: NetworkId): BlockchainNetwork {
  const found = NETWORKS.find((network) => network.id === id);
  if (!found) return NETWORKS[0];
  return found;
}

const KNOWN: Publisher[] = [
  DEMO_PUBLISHER,
  {
    id: "pub_northline",
    name: "Northline Studio",
    address: "0x000000000000000000000000000000000000a111",
    established: true,
  },
  {
    id: "pub_harbor",
    name: "Harbor Works",
    address: "0x000000000000000000000000000000000000a112",
    established: true,
  },
  {
    id: "pub_keel",
    name: "Keel Assembly",
    address: "0x000000000000000000000000000000000000a113",
    established: true,
  },
  {
    id: "pub_mirror",
    name: "Mirror Desk",
    address: "0x000000000000000000000000000000000000a114",
    established: true,
  },
  {
    id: "pub_relay",
    name: "Relay Kit",
    address: "0x000000000000000000000000000000000000a115",
    established: true,
  },
  {
    id: "pub_drift",
    name: "Drift Collective",
    address: "0x000000000000000000000000000000000000a116",
    established: true,
  },
  {
    id: "pub_signal",
    name: "Unresolved wallet",
    address: "0x000000000000000000000000000000000000a117",
    established: false,
  },
  {
    id: "pub_quiet",
    name: "Quiet Node",
    address: "0x000000000000000000000000000000000000a118",
    established: true,
  },
];

export function knownPublishers(): Publisher[] {
  return KNOWN;
}

export function resolvePublisherIdentity(address: string): Publisher {
  const normalized = address.toLowerCase();
  const known = KNOWN.find((publisher) => publisher.address === normalized);
  if (known) return known;
  return {
    id: `pub_${normalized.slice(2, 10)}`,
    name: "Unresolved wallet",
    address: normalized,
    established: false,
  };
}
