import { defineChain, type Chain } from "viem";

/** Confirmed with eth_chainId against the documented RPC endpoints on 2026-11-30. */
export const QIE_MAINNET_ID = 1990;
export const QIE_TESTNET_ID = 1983;

const TESTNET_RPC = [
  "https://rpc1testnet.qie.digital/",
  "https://rpc2testnet.qie.digital/",
  "https://rpc3testnet.qie.digital/",
  "https://rpc4testnet.qie.digital/",
  "https://rpc5testnet.qie.digital/",
  "https://rpc6testnet.qie.digital/",
] as const;

const MAINNET_RPC = [
  "https://rpc1mainnet.qie.digital/",
  "https://rpc2mainnet.qie.digital/",
  "https://rpc3mainnet.qie.digital/",
  "https://rpc4mainnet.qie.digital/",
  "https://rpc5mainnet.qie.digital/",
] as const;

export const qieTestnet = defineChain({
  id: QIE_TESTNET_ID,
  name: "QIE Testnet",
  nativeCurrency: { name: "QIE", symbol: "QIE", decimals: 18 },
  rpcUrls: { default: { http: [...TESTNET_RPC] } },
  blockExplorers: { default: { name: "QIE Testnet", url: "https://testnet.qie.digital" } },
});

export const qieMainnet = defineChain({
  id: QIE_MAINNET_ID,
  name: "QIE Mainnet",
  nativeCurrency: { name: "QIE", symbol: "QIEV3", decimals: 18 },
  rpcUrls: { default: { http: [...MAINNET_RPC] } },
  blockExplorers: { default: { name: "QIE Mainnet", url: "https://mainnet.qie.digital" } },
});

export function chainById(chainId: number): Chain | null {
  if (chainId === QIE_TESTNET_ID) return qieTestnet;
  if (chainId === QIE_MAINNET_ID) return qieMainnet;
  return null;
}

export function rpcUrlsFor(chainId: number): readonly string[] {
  if (chainId === QIE_TESTNET_ID) return TESTNET_RPC;
  if (chainId === QIE_MAINNET_ID) return MAINNET_RPC;
  return [];
}

export function explorerOrigin(chainId: number): string | null {
  if (chainId === QIE_TESTNET_ID) return "https://testnet.qie.digital";
  if (chainId === QIE_MAINNET_ID) return "https://mainnet.qie.digital";
  return null;
}

export function explorerAddressUrl(chainId: number, address: string): string | null {
  const origin = explorerOrigin(chainId);
  if (!origin) return null;
  return `${origin}/address/${address}`;
}

export function explorerTxUrl(chainId: number, hash: string): string | null {
  const origin = explorerOrigin(chainId);
  if (!origin) return null;
  return `${origin}/tx/${hash}`;
}

/** Parameters for wallet_addEthereumChain.
 *  Testnet symbol QIE matches both the access page and the wallet guide.
 *  Mainnet symbol is unresolved: the access page says QIEV3, the wallet guide says QIE.
 *  This prompt follows the access page and does not pick a winner.
 */
export function addChainParams(chainId: number) {
  const chain = chainById(chainId);
  if (!chain) return null;
  return {
    chainId: `0x${chainId.toString(16)}`,
    chainName: chain.name,
    nativeCurrency: chain.nativeCurrency,
    rpcUrls: [...rpcUrlsFor(chainId)],
    blockExplorerUrls: chain.blockExplorers?.default.url ? [chain.blockExplorers.default.url] : [],
  };
}
