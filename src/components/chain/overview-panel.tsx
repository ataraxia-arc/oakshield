import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { chainIdForMode, useAppMode } from "@/components/chain/mode";
import { configuredRegistry } from "@/lib/oakshield/chain/config";
import { loadPublisherHistory, type PublisherHistory } from "@/lib/oakshield/chain/history";
import { useChainWallet } from "@/lib/oakshield/chain/wallet";
import { shortAddress } from "@/lib/oakshield/format";

export function ChainOverview() {
  const { mode } = useAppMode();
  const chainId = chainIdForMode(mode) ?? 1983;
  const wallet = useChainWallet();
  const registry = configuredRegistry(chainId);
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [history, setHistory] = useState<PublisherHistory | null>(null);
  const networkName = chainId === 1990 ? "QIE Mainnet" : "QIE Testnet";

  useEffect(() => {
    if (!wallet.address) return;
    let cancelled = false;
    void loadPublisherHistory(chainId, wallet.address).then((next) => {
      if (!cancelled) setHistory(next);
    });
    return () => {
      cancelled = true;
    };
  }, [chainId, wallet.address]);

  function submit(event: FormEvent) {
    event.preventDefault();
    const value = query.trim();
    if (!value) return;
    void navigate({ to: "/verify", search: { q: value } });
  }

  return (
    <div>
      <p className="text-sm text-muted">{networkName}</p>
      <h1 className="mt-1 text-xl font-medium tracking-tight">{wallet.address ? shortAddress(wallet.address) : "Wallet not connected"}</h1>
      <p className="mt-3 max-w-xl break-all text-sm text-muted">
        {registry
          ? `Registry ${registry}`
          : chainId === 1990
            ? "Mainnet registry not yet deployed."
            : "No registry address is configured for this network."}
      </p>
      <div className="mt-6">
        <Button asChild>
          <Link to="/app/publish">Publish a release</Link>
        </Button>
      </div>
      <form className="mt-8 max-w-xl" onSubmit={submit}>
        <label htmlFor="quick-chain" className="text-sm font-medium">
          Quick verification
        </label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <TextField
            id="quick-chain"
            className="font-mono"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Release id or address"
          />
          <Button type="submit">Verify</Button>
        </div>
      </form>
      {history ? (
        <section className="mt-10">
          <h2 className="text-sm font-medium">Your releases</h2>
          <p className="mt-2 text-sm text-muted">{history.detail}</p>
          <ul className="mt-3 divide-y divide-border">
            {history.releases.slice(0, 6).map((release) => (
              <li key={release.releaseId}>
                {registry ? (
                  <Link
                    to="/verify/$chainId/$registry/$releaseId"
                    params={{ chainId: String(chainId), registry, releaseId: release.releaseId }}
                    className="flex items-center justify-between gap-4 py-3"
                  >
                    <span className="text-sm">
                      {release.namespace} {release.version}
                    </span>
                    <span className="text-sm text-muted">{release.revokedAt ? "Revoked" : "Active"}</span>
                  </Link>
                ) : (
                  <span className="flex py-3 text-sm">{release.namespace}</span>
                )}
              </li>
            ))}
          </ul>
          {history.releases.length === 0 && history.status === "ready" ? (
            <p className="mt-3 text-sm text-muted">This wallet has no projects in the registry.</p>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
