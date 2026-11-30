import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Segmented } from "@/components/ui/segmented";
import { chainIdForMode, useAppMode } from "@/components/chain/mode";
import { SubmittedNote } from "@/components/chain/submitted-note";
import { revokeReleaseOnChain, type ChainWritePhase } from "@/lib/oakshield/chain/actions";
import { loadPublisherHistory, type PublisherHistory } from "@/lib/oakshield/chain/history";
import { absoluteChainVerificationUrl } from "@/lib/oakshield/chain/links";
import { explorerAddressUrl } from "@/lib/oakshield/chain/networks";
import { configuredRegistry } from "@/lib/oakshield/chain/config";
import { useChainWallet } from "@/lib/oakshield/chain/wallet";
import { useChrome } from "@/lib/oakshield/chrome";
import { shortAddress } from "@/lib/oakshield/format";

export function ChainReleasePanel() {
  const { mode } = useAppMode();
  const chainId = chainIdForMode(mode) ?? 1983;
  const wallet = useChainWallet();
  const setWalletOpen = useChrome((state) => state.setWalletOpen);
  const registry = configuredRegistry(chainId);
  const [history, setHistory] = useState<PublisherHistory | null>(null);
  const [pending, setPending] = useState(false);
  const [phase, setPhase] = useState("");
  const [error, setError] = useState("");
  const [target, setTarget] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "active" | "revoked">("all");
  const [noteKey, setNoteKey] = useState(0);

  useEffect(() => {
    if (!wallet.address) {
      setHistory(null);
      return;
    }
    let cancelled = false;
    setPending(true);
    void loadPublisherHistory(chainId, wallet.address).then((next) => {
      if (cancelled) return;
      setHistory(next);
      setPending(false);
    });
    return () => {
      cancelled = true;
    };
  }, [chainId, wallet.address, wallet.chainId]);

  async function revoke(releaseId: `0x${string}`) {
    setError("");
    const labels: Record<ChainWritePhase, string> = {
      "awaiting-approval": "Awaiting approval",
      confirming: "Confirming transaction",
      publishing: "Publishing release",
      revoking: "Revoking release",
    };
    setPhase(labels["awaiting-approval"]);
    const result = await revokeReleaseOnChain(chainId, releaseId, (next) => setPhase(labels[next]));
    setPhase("");
    if (!result.ok) {
      setError(result.error);
      return;
    }
    if (wallet.address) setHistory(await loadPublisherHistory(chainId, wallet.address));
    setNoteKey((value) => value + 1);
  }

  return (
    <div>
      <h1 className="text-xl font-medium tracking-tight">Releases</h1>
      <p className="mt-2 max-w-xl text-sm text-muted">
        Projects registered by the connected wallet. This is not a global activity feed.
      </p>
      {!wallet.address ? (
        <Button className="mt-6" variant="secondary" onClick={() => setWalletOpen(true)}>
          Connect wallet
        </Button>
      ) : null}
      {pending ? <p className="mt-6 text-sm text-muted">Reading registry indexes.</p> : null}
      {history ? <p className="mt-4 text-sm text-muted">{history.detail}</p> : null}
      {history?.truncated ? <p className="mt-2 text-sm text-warn">The list is capped. Older indexes were not all loaded.</p> : null}
      {phase ? <p className="mt-3 text-sm text-muted">{phase}</p> : null}
      {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
      <SubmittedNote key={noteKey} chainId={chainId} />
      {history && history.releases.length > 0 ? (
        <div className="mt-4 max-w-md">
          <Segmented
            label="Release status"
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "All" },
              { value: "active", label: "Active" },
              { value: "revoked", label: "Revoked" },
            ]}
          />
        </div>
      ) : null}
      <ul className="mt-4 divide-y divide-border">
        {history?.releases
          .filter((release) => (filter === "all" ? true : filter === "revoked" ? Boolean(release.revokedAt) : !release.revokedAt))
          .map((release) => {
          const link = registry ? absoluteChainVerificationUrl(chainId, registry, release.releaseId) : release.releaseId;
          const mine = wallet.address?.toLowerCase() === release.publisher.toLowerCase();
          const deploymentUrl = explorerAddressUrl(chainId, release.deployment);
          return (
            <li key={release.releaseId} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm">
                  {release.namespace} {release.version}
                </p>
                <p className="mt-1 font-mono text-sm text-muted">{shortAddress(release.deployment)}</p>
                <p className="mt-1 text-sm text-muted">{release.revokedAt ? "Revoked" : "Active"}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {registry ? (
                  <Link
                    to="/verify/$chainId/$registry/$releaseId"
                    params={{ chainId: String(chainId), registry, releaseId: release.releaseId }}
                    className="inline-flex h-11 items-center px-2 text-sm"
                  >
                    Verify
                  </Link>
                ) : null}
                {deploymentUrl ? (
                  <a className="inline-flex h-11 items-center px-2 text-sm" href={deploymentUrl}>
                    Explorer
                  </a>
                ) : null}
                <CopyButton value={link} label="Copy verification link" />
                {mine && !release.revokedAt ? (
                  <Button variant="secondary" disabled={Boolean(phase)} onClick={() => setTarget(release.releaseId)}>
                    Revoke
                  </Button>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
      <AlertDialog.Root open={Boolean(target)} onOpenChange={(open) => !open && setTarget(null)}>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="modal-overlay" />
          <AlertDialog.Content className="modal-content">
            <AlertDialog.Title className="text-xl font-medium tracking-tight">Revoke this endorsement?</AlertDialog.Title>
            <AlertDialog.Description className="mt-2 text-sm text-muted">
              This submits a transaction from the publisher wallet. The target contract keeps running. Revocation is not reversible here.
            </AlertDialog.Description>
            <div className="mt-6 flex justify-end gap-2">
              <AlertDialog.Cancel asChild>
                <Button variant="secondary">Cancel</Button>
              </AlertDialog.Cancel>
              <AlertDialog.Action asChild>
                <Button
                  disabled={Boolean(phase)}
                  onClick={() => {
                    if (target) void revoke(target as `0x${string}`);
                    setTarget(null);
                  }}
                >
                  {phase || "Revoke"}
                </Button>
              </AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </div>
  );
}
