import { create } from "zustand";
import { type Address, type Hex } from "viem";

import { addChainParams } from "./networks.ts";
import { explainChainError } from "./rpc.ts";

export interface Eip1193Provider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, listener: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, listener: (...args: unknown[]) => void) => void;
}

interface Announced {
  info: { rdns?: string; name?: string };
  provider: Eip1193Provider;
}

let provider: Eip1193Provider | null = null;
let providerName: string | null = null;
let listening = false;
let walletEventsBound = false;
let lastTargetChainId: number | null = null;

function hexChain(chainId: number): Hex {
  return `0x${chainId.toString(16)}`;
}

export function activeProvider(): Eip1193Provider | null {
  return provider;
}

export function discoverProvider(): { provider: Eip1193Provider; name: string } | null {
  if (typeof window === "undefined") return null;
  const announced = (window as Window & { __oakshieldProviders?: Announced[] }).__oakshieldProviders ?? [];
  const qie = announced.find((item) => item.info.rdns === "me.qiewallet");
  if (qie) return { provider: qie.provider, name: qie.info.name || "QIE Wallet" };
  const named = window.qie;
  if (named) return { provider: named, name: "QIE Wallet" };
  if (announced[0]) return { provider: announced[0].provider, name: announced[0].info.name || "Injected wallet" };
  if (window.ethereum) return { provider: window.ethereum, name: "Injected wallet" };
  return null;
}

export function rememberAnnouncements() {
  if (typeof window === "undefined" || listening) return;
  listening = true;
  const target = window as Window & { __oakshieldProviders?: Announced[] };
  target.__oakshieldProviders = target.__oakshieldProviders ?? [];
  window.addEventListener("eip6963:announceProvider", ((event: Event) => {
    const detail = (event as CustomEvent<Announced>).detail;
    if (!detail?.provider) return;
    const list = target.__oakshieldProviders ?? [];
    if (!list.some((item) => item.provider === detail.provider)) list.push(detail);
    target.__oakshieldProviders = list;
  }) as EventListener);
  window.dispatchEvent(new Event("eip6963:requestProvider"));
}

interface WalletState {
  status: "disconnected" | "connecting" | "connected" | "rejected" | "unsupported" | "wrong-network";
  address: Address | null;
  chainId: number | null;
  name: string | null;
  error: string | null;
  connect: (targetChainId: number) => Promise<void>;
  disconnect: () => Promise<void>;
  ensureChain: (targetChainId: number) => Promise<boolean>;
  refresh: () => Promise<void>;
}

async function readChain(current: Eip1193Provider): Promise<number> {
  const value = await current.request({ method: "eth_chainId" });
  return Number(value);
}

async function readAccounts(current: Eip1193Provider): Promise<Address[]> {
  const value = await current.request({ method: "eth_accounts" });
  return Array.isArray(value) ? (value as Address[]) : [];
}

export const useChainWallet = create<WalletState>((set, get) => ({
  status: "disconnected",
  address: null,
  chainId: null,
  name: null,
  error: null,
  async refresh() {
    rememberAnnouncements();
    const found = discoverProvider();
    if (!found || !provider) return;
    try {
      const accounts = await readAccounts(provider);
      const chainId = await readChain(provider);
      set({
        address: accounts[0] ?? null,
        chainId,
        name: providerName,
        status: accounts[0] ? "connected" : "disconnected",
        error: null,
      });
    } catch (error) {
      set({ error: explainChainError(error) });
    }
  },
  async connect(targetChainId) {
    rememberAnnouncements();
    lastTargetChainId = targetChainId;
    const found = discoverProvider();
    if (!found) {
      provider = null;
      set({
        status: "unsupported",
        address: null,
        chainId: null,
        name: null,
        error: "No injected wallet was found. Install QIE Wallet or another EIP-1193 wallet.",
      });
      return;
    }
    provider = found.provider;
    providerName = found.name;
    set({ status: "connecting", error: null, name: found.name });
    try {
      const accounts = (await provider.request({ method: "eth_requestAccounts" })) as Address[];
      const address = accounts[0] ?? null;
      if (!address) {
        set({ status: "disconnected", address: null, error: "The wallet did not return an account." });
        return;
      }
      attachListeners();
      const switched = await get().ensureChain(targetChainId);
      set({
        address,
        name: found.name,
        status: switched ? "connected" : "wrong-network",
      });
    } catch (error) {
      const rejected = typeof error === "object" && error !== null && "code" in error && (error as { code?: number }).code === 4001;
      set({
        status: rejected ? "rejected" : "disconnected",
        address: null,
        error: explainChainError(error),
      });
    }
  },
  async ensureChain(targetChainId) {
    if (!provider) return false;
    lastTargetChainId = targetChainId;
    try {
      const current = await readChain(provider);
      if (current === targetChainId) {
        set({ chainId: current, status: get().address ? "connected" : get().status, error: null });
        return true;
      }
      try {
        await provider.request({ method: "wallet_switchEthereumChain", params: [{ chainId: hexChain(targetChainId) }] });
      } catch (error) {
        const code = typeof error === "object" && error !== null && "code" in error ? (error as { code?: number }).code : undefined;
        if (code !== 4902) throw error;
        const params = addChainParams(targetChainId);
        if (!params) throw error;
        await provider.request({ method: "wallet_addEthereumChain", params: [params] });
      }
      const after = await readChain(provider);
      const ok = after === targetChainId;
      set({
        chainId: after,
        status: ok ? "connected" : "wrong-network",
        error: ok ? null : `The wallet is on chain ${after}, not ${targetChainId}.`,
      });
      return ok;
    } catch (error) {
      set({ status: "wrong-network", error: explainChainError(error) });
      return false;
    }
  },
  async disconnect() {
    const current = provider;
    provider = null;
    providerName = null;
    set({ status: "disconnected", address: null, chainId: null, name: null, error: null });
    if (!current) return;
    try {
      await current.request({
        method: "wallet_revokePermissions",
        params: [{ eth_accounts: {} }],
      });
    } catch {
      // Local session cleared. The wallet may still list this site.
    }
  },
}));

function attachListeners() {
  if (!provider?.on || walletEventsBound) return;
  walletEventsBound = true;
  provider.on("accountsChanged", (...args: unknown[]) => {
    const accounts = Array.isArray(args[0]) ? (args[0] as Address[]) : [];
    const address = accounts[0] ?? null;
    const chainId = useChainWallet.getState().chainId;
    const wrong = Boolean(address && lastTargetChainId != null && chainId != null && chainId !== lastTargetChainId);
    useChainWallet.setState({
      address,
      status: !address ? "disconnected" : wrong ? "wrong-network" : "connected",
      error: null,
    });
  });
  provider.on("chainChanged", (...args: unknown[]) => {
    const chainId = Number(args[0]);
    const address = useChainWallet.getState().address;
    const parsed = Number.isNaN(chainId) ? null : chainId;
    const wrong = Boolean(address && lastTargetChainId != null && parsed !== lastTargetChainId);
    useChainWallet.setState({
      chainId: parsed,
      status: !address ? "disconnected" : wrong ? "wrong-network" : "connected",
      error: wrong ? `The wallet is on chain ${parsed}, not ${lastTargetChainId}.` : null,
    });
  });
}

declare global {
  interface Window {
    ethereum?: Eip1193Provider;
    qie?: Eip1193Provider;
  }
}
