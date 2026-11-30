import { create } from "zustand";

import { DEMO_WALLET_ADDRESS, resolvePublisherIdentity } from "./networks.ts";
import { buildRelease, createReleaseId } from "./publish.ts";
import { deploymentFieldErrors, projectFieldErrors } from "./schemas.ts";
import { writeDemo, clearDemo, type PersistedDemo } from "./storage.ts";
import type {
  NetworkId,
  PublishDraft,
  Release,
  ReleaseActivity,
  WalletSession,
} from "./types.ts";

export function emptyDraft(): PublishDraft {
  return {
    step: 1,
    projectName: "",
    version: "",
    website: "",
    repository: "",
    description: "",
    networkId: "qie-mainnet",
    contractAddress: "",
    contractType: "standard",
  };
}

export type PublishOutcome =
  | { ok: true; release: Release }
  | { ok: false; error: string };

export type RevokeOutcome = { ok: true } | { ok: false; error: string };

interface OakState {
  hydrated: boolean;
  releases: Release[];
  activities: ReleaseActivity[];
  wallet: WalletSession | null;
  draft: PublishDraft;
  hydrate: () => void;
  connectDemo: () => void;
  disconnect: () => void;
  setWalletNetwork: (networkId: NetworkId) => void;
  updateDraft: (partial: Partial<PublishDraft>) => void;
  resetDraft: () => void;
  publish: () => PublishOutcome;
  revoke: (id: string) => RevokeOutcome;
  logVerification: (releaseId: string, summary: string) => void;
  resetDemo: () => void;
}

function persistFrom(state: Pick<OakState, "releases" | "activities" | "wallet" | "draft">): void {
  const data: PersistedDemo = {
    v: 1,
    releases: state.releases,
    activities: state.activities,
    wallet: state.wallet,
    draft: state.draft,
  };
  writeDemo(data);
}

export const useOakshieldStore = create<OakState>((set, get) => ({
  hydrated: false,
  releases: [],
  activities: [],
  wallet: null,
  draft: emptyDraft(),

  hydrate: () => {
    clearDemo();
    set({ hydrated: true, releases: [], activities: [], wallet: null, draft: emptyDraft() });
  },

  connectDemo: () => {
    const wallet: WalletSession = {
      address: DEMO_WALLET_ADDRESS,
      networkId: get().wallet?.networkId ?? "qie-mainnet",
      demo: true,
      connectedAt: new Date().toISOString(),
    };
    set({ wallet });
    persistFrom(get());
  },

  disconnect: () => {
    set({ wallet: null });
    persistFrom(get());
  },

  setWalletNetwork: (networkId) => {
    const current = get().wallet;
    if (!current) return;
    const wallet = { ...current, networkId };
    set({ wallet });
    persistFrom(get());
  },

  updateDraft: (partial) => {
    set({ draft: { ...get().draft, ...partial } });
    persistFrom(get());
  },

  resetDraft: () => {
    set({ draft: emptyDraft() });
    persistFrom(get());
  },

  publish: () => {
    const state = get();
    if (!state.wallet) return { ok: false, error: "Connect the demo wallet before publishing." };
    if (Object.keys(projectFieldErrors(state.draft)).length > 0) {
      return { ok: false, error: "Project details are incomplete." };
    }
    if (Object.keys(deploymentFieldErrors(state.draft)).length > 0) {
      return { ok: false, error: "Deployment details are incomplete, or the contract type is unsupported." };
    }
    const publishedAt = new Date().toISOString();
    const release = buildRelease(
      createReleaseId(),
      {
        projectName: state.draft.projectName,
        version: state.draft.version,
        website: state.draft.website,
        repository: state.draft.repository,
        description: state.draft.description,
        networkId: state.draft.networkId,
        contractAddress: state.draft.contractAddress,
        contractType: state.draft.contractType,
        publisher: resolvePublisherIdentity(state.wallet.address),
      },
      publishedAt,
    );
    const activity: ReleaseActivity = {
      id: `act_${Date.now().toString(36)}`,
      at: publishedAt,
      kind: "published",
      releaseId: release.id,
      summary: `${release.publisher.name} published ${release.project.name} ${release.version}`,
    };
    const releases = [release, ...state.releases];
    const activities = [activity, ...state.activities].slice(0, 40);
    const draft = emptyDraft();
    set({ releases, activities, draft });
    persistFrom(get());
    return { ok: true, release };
  },

  revoke: (id) => {
    const state = get();
    if (!state.wallet) {
      return { ok: false, error: "Connect the demo wallet. Revocation here changes demo state only." };
    }
    const current = state.releases.find((release) => release.id === id);
    if (!current) return { ok: false, error: "Release not found." };
    if (current.status === "revoked") return { ok: false, error: "This release is already revoked." };
    const at = new Date().toISOString();
    const releases = state.releases.map((release) =>
      release.id === id ? { ...release, status: "revoked" as const, revokedAt: at } : release,
    );
    const activity: ReleaseActivity = {
      id: `act_${Date.now().toString(36)}`,
      at,
      kind: "revoked",
      releaseId: id,
      summary: `${current.project.name} ${current.version} revoked in the demo`,
    };
    const activities = [activity, ...state.activities].slice(0, 40);
    set({ releases, activities });
    persistFrom(get());
    return { ok: true };
  },

  logVerification: (releaseId, summary) => {
    const state = get();
    const activity: ReleaseActivity = {
      id: `act_${Date.now().toString(36)}`,
      at: new Date().toISOString(),
      kind: "verified",
      releaseId,
      summary,
    };
    const activities = [activity, ...state.activities].slice(0, 40);
    set({ activities });
    persistFrom(get());
  },

  resetDemo: () => {
    const draft = emptyDraft();
    set({ releases: [], activities: [], wallet: null, draft });
    clearDemo();
  },
}));
