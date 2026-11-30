import { resolvePublisherIdentity } from "./networks.ts";
import { useOakshieldStore, type PublishOutcome, type RevokeOutcome } from "./store.ts";
import type { NetworkId, Publisher, Release, ReleaseActivity, WalletSession } from "./types.ts";
import { verifyQuery, type VerifyOutcome } from "./verify.ts";

/**
 * Frontend service boundary.
 *
 * UI code talks to this interface. Phase 1 implements it with in-memory demo
 * state. A later phase can replace the body with QIE RPC reads, release-registry
 * contract calls, and a wallet provider without rebuilding the screens.
 *
 * This module does not talk to a chain and must not be described as one.
 */
export interface OakshieldService {
  getRelease(id: string): Release | undefined;
  getReleasesByContract(address: string): Release[];
  listPublisherReleases(address?: string): Release[];
  listActivity(): ReleaseActivity[];
  publishRelease(): PublishOutcome;
  revokeRelease(id: string): RevokeOutcome;
  verifyRelease(query: string, targetNetworkId: NetworkId, verifiedAt: string): VerifyOutcome;
  connectWallet(): void;
  disconnectWallet(): void;
  setWalletNetwork(networkId: NetworkId): void;
  wallet(): WalletSession | null;
  resolvePublisherIdentity(address: string): Publisher;
  resetDemoData(): void;
}

function releases(): Release[] {
  return useOakshieldStore.getState().releases;
}

export const oakshield: OakshieldService = {
  getRelease(id) {
    return releases().find((release) => release.id === id.toLowerCase());
  },
  getReleasesByContract(address) {
    const normalized = address.toLowerCase();
    return releases().filter((release) => release.contractAddress === normalized);
  },
  listPublisherReleases(address) {
    const all = [...releases()].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    if (!address) return all;
    const normalized = address.toLowerCase();
    return all.filter((release) => release.publisher.address === normalized);
  },
  listActivity() {
    return useOakshieldStore.getState().activities;
  },
  publishRelease() {
    return { ok: false as const, error: "Publish through the configured registry." };
  },
  revokeRelease() {
    return { ok: false as const, error: "Revoke through the configured registry." };
  },
  verifyRelease(query, targetNetworkId, verifiedAt) {
    return verifyQuery(query, releases(), targetNetworkId, verifiedAt);
  },
  connectWallet() {
    return;
  },
  disconnectWallet() {
    useOakshieldStore.getState().disconnect();
  },
  setWalletNetwork(networkId) {
    useOakshieldStore.getState().setWalletNetwork(networkId);
  },
  wallet() {
    return useOakshieldStore.getState().wallet;
  },
  resolvePublisherIdentity,
  resetDemoData() {
    useOakshieldStore.getState().resetDemo();
  },
};
