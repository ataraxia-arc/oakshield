import type { PublishDraft, Release, ReleaseActivity, WalletSession } from "./types.ts";

export const DEMO_STORAGE_KEY = "oakshield.demo.v1";
export const THEME_STORAGE_KEY = "oakshield-theme";

export interface PersistedDemo {
  v: 1;
  releases: Release[];
  activities: ReleaseActivity[];
  wallet: WalletSession | null;
  draft: PublishDraft;
}

function isRelease(value: unknown): value is Release {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<Release>;
  return typeof record.id === "string" && !!record.project && !!record.publisher && !!record.fingerprint;
}

export function readDemo(): PersistedDemo | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedDemo>;
    if (parsed.v !== 1 || !Array.isArray(parsed.releases) || !parsed.releases.every(isRelease)) {
      return null;
    }
    if (!Array.isArray(parsed.activities) || !parsed.draft) return null;
    return {
      v: 1,
      releases: parsed.releases,
      activities: parsed.activities,
      wallet: parsed.wallet ?? null,
      draft: parsed.draft,
    };
  } catch {
    return null;
  }
}

export function writeDemo(data: PersistedDemo): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(data));
}

export function clearDemo(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(DEMO_STORAGE_KEY);
}
