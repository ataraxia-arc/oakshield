import { useEffect, useState } from "react";

import { readAppMode, subscribeAppMode, type AppMode } from "@/lib/oakshield/mode";

export function useAppMode(): { mode: AppMode; ready: boolean } {
  const [mode, setMode] = useState<AppMode>("mainnet");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const apply = () => setMode(readAppMode());
    apply();
    setReady(true);
    return subscribeAppMode(apply);
  }, []);

  return { mode, ready };
}

export function chainIdForMode(mode: AppMode): number | null {
  if (mode === "testnet") return 1983;
  if (mode === "mainnet") return 1990;
  return null;
}
