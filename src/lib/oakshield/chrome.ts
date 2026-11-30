import { create } from "zustand";

interface ChromeState {
  walletOpen: boolean;
  commandOpen: boolean;
  setWalletOpen: (open: boolean) => void;
  setCommandOpen: (open: boolean) => void;
}

export const useChrome = create<ChromeState>((set) => ({
  walletOpen: false,
  commandOpen: false,
  setWalletOpen: (walletOpen) => set({ walletOpen }),
  setCommandOpen: (commandOpen) => set({ commandOpen }),
}));
