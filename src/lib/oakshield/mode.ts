export type AppMode = "testnet" | "mainnet";

export const MODE_STORAGE_KEY = "oakshield.mode.v1";
const MODE_EVENT = "oakshield-mode";

/** Stored "demo" is retired. Anything other than an explicit testnet choice is mainnet. */
export function normalizeMode(value: string | null | undefined): AppMode {
  return value === "testnet" ? "testnet" : "mainnet";
}

export function readAppMode(): AppMode {
  if (typeof localStorage === "undefined") return "mainnet";
  return normalizeMode(localStorage.getItem(MODE_STORAGE_KEY));
}

export function writeAppMode(mode: AppMode) {
  localStorage.setItem(MODE_STORAGE_KEY, mode);
  window.dispatchEvent(new Event(MODE_EVENT));
}

export function subscribeAppMode(onStoreChange: () => void) {
  window.addEventListener(MODE_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(MODE_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}
