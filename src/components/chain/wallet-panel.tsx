import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useEffect, useState } from "react";

import { chainIdForMode, useAppMode } from "@/components/chain/mode";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { useChrome } from "@/lib/oakshield/chrome";
import { withChainClient } from "@/lib/oakshield/chain/rpc";
import { useChainWallet } from "@/lib/oakshield/chain/wallet";
import { formatQie, shortAddress } from "@/lib/oakshield/format";

export function ChainWalletButton() {
  const setOpen = useChrome((state) => state.setWalletOpen);
  const wallet = useChainWallet();
  const { mode } = useAppMode();
  const expected = chainIdForMode(mode);
  const wrong = Boolean(wallet.address && expected && wallet.chainId !== expected);
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="inline-flex h-11 items-center gap-2 rounded-md border border-border bg-surface px-3 text-sm"
    >
      <span
        aria-hidden="true"
        className={wallet.address ? (wrong ? "size-2 rounded-full bg-warn" : "size-2 rounded-full bg-ok") : "size-2 rounded-full bg-subtle"}
      />
      <span>{wallet.address ? shortAddress(wallet.address) : "Connect"}</span>
      <span className="sr-only">{wallet.address ? "Wallet connected" : "Wallet disconnected"}</span>
    </button>
  );
}

export function ChainWalletDialog() {
  const open = useChrome((state) => state.walletOpen);
  const setOpen = useChrome((state) => state.setWalletOpen);
  const wallet = useChainWallet();
  const { mode } = useAppMode();
  const chainId = chainIdForMode(mode) ?? 1983;
  const networkName = chainId === 1990 ? "QIE Mainnet" : "QIE Testnet";
  const [balance, setBalance] = useState<string>("");

  useEffect(() => {
    if (!open || !wallet.address) {
      setBalance("");
      return;
    }
    let cancelled = false;
    setBalance("");
    void withChainClient(chainId, (client) => client.getBalance({ address: wallet.address as `0x${string}` }))
      .then((value) => {
        if (!cancelled) setBalance(formatQie(value));
      })
      .catch(() => {
        if (!cancelled) setBalance("Unavailable");
      });
    return () => {
      cancelled = true;
    };
  }, [open, wallet.address, wallet.chainId, chainId]);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="modal-overlay" />
        <Dialog.Content className="modal-content" aria-describedby="wallet-note">
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title className="text-xl font-medium tracking-tight">Wallet</Dialog.Title>
            <Dialog.Close className="inline-flex size-11 items-center justify-center rounded-md text-muted hover:text-foreground" aria-label="Close">
              <X className="size-4" />
            </Dialog.Close>
          </div>
          <Dialog.Description id="wallet-note" className="mt-2 text-sm text-muted">
            Oakshield asks the injected wallet to connect. It never asks for a seed phrase or a private key.
          </Dialog.Description>
          {wallet.address ? (
            <div className="mt-6 space-y-5">
              <div>
                <p className="text-sm text-muted">{wallet.name ?? "Wallet"}</p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <p className="font-mono text-sm">{shortAddress(wallet.address)}</p>
                  <CopyButton value={wallet.address} label="Copy address" />
                </div>
                <p className="font-mono text-sm text-subtle">{wallet.address}</p>
              </div>
              <p className="text-sm text-muted">
                {networkName}
                {wallet.chainId ? ` · wallet chain ${wallet.chainId}` : ""}
                {balance ? ` · ${balance}` : ""}
              </p>
              {wallet.chainId !== chainId ? (
                <p className="text-sm text-warn" role="status">
                  The wallet is not on {networkName}.
                </p>
              ) : null}
              {wallet.error ? <p className="text-sm text-danger">{wallet.error}</p> : null}
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  onClick={() => {
                    void wallet.ensureChain(chainId);
                  }}
                >
                  Switch network
                </Button>
                <Button variant="secondary" onClick={() => void wallet.disconnect()}>
                  Disconnect
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              <p className="text-sm text-muted">
                Connect to publish or revoke on {networkName}. Verification does not need a wallet.
                {chainId === 1983 ? " Testnet must be enabled in QIE Wallet before a switch will succeed." : ""}
              </p>
              {wallet.error ? <p className="text-sm text-danger">{wallet.error}</p> : null}
              <Button
                onClick={() => {
                  void wallet.connect(chainId);
                }}
                disabled={wallet.status === "connecting"}
              >
                {wallet.status === "connecting" ? "Waiting for the wallet" : "Connect wallet"}
              </Button>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
