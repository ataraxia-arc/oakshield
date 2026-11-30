import { useEffect, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Label, TextField } from "@/components/ui/field";
import { VerificationReport } from "@/components/verify/report";
import { chainIdForMode, useAppMode } from "@/components/chain/mode";
import { configuredRegistry } from "@/lib/oakshield/chain/config";
import { asAddress, asBytes32 } from "@/lib/oakshield/chain/ids";
import { resolveQieName } from "@/lib/oakshield/chain/identity";
import { parseChainVerificationLink, type ChainVerificationLink } from "@/lib/oakshield/chain/links";
import { verifyOnChain, type ChainVerifyOutcome } from "@/lib/oakshield/chain/verify-chain";
import { chainVerificationPath } from "@/lib/oakshield/chain/links";
import { useNavigate } from "@tanstack/react-router";

export function ChainVerifyPanel({ preset, initialQuery = "" }: { preset?: ChainVerificationLink | null; initialQuery?: string }) {
  const { mode } = useAppMode();
  const navigate = useNavigate();
  const selectedChain = preset?.chainId ?? chainIdForMode(mode) ?? 1983;
  const [query, setQuery] = useState(preset ? chainVerificationPath(preset.chainId, preset.registry, preset.releaseId) : initialQuery);
  const [expected, setExpected] = useState("");
  const [candidate, setCandidate] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [outcome, setOutcome] = useState<ChainVerifyOutcome | null>(null);
  const request = useRef(0);

  useEffect(() => {
    if (!preset) return;
    void run(chainVerificationPath(preset.chainId, preset.registry, preset.releaseId), "", "");
    // The link itself is the query. Optional fields stay empty until the user edits them.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset?.chainId, preset?.registry, preset?.releaseId]);

  async function run(raw: string, expectedRaw: string, candidateRaw: string) {
    setError("");
    setOutcome(null);
    const link = parseChainVerificationLink(raw);
    const releaseId = asBytes32(raw);
    const deployment = asAddress(raw);
    if (!link && !releaseId && !deployment) {
      setError("Enter a release id, a deployment address, or an Oakshield verification link.");
      return;
    }
    const recordChainId = link?.chainId ?? selectedChain;
    if (!link && recordChainId !== selectedChain) {
      setError("That reference is for a different network.");
      return;
    }
    const candidateDeployment = candidateRaw.trim() ? asAddress(candidateRaw) : null;
    if (candidateRaw.trim() && !candidateDeployment) {
      setError("Candidate deployment must be an address.");
      return;
    }
    const expectedText = expectedRaw.trim();
    if (expectedText && !expectedText.toLowerCase().endsWith(".qie") && !asAddress(expectedText)) {
      setError("Expected publisher must be a wallet address or a .qie name.");
      return;
    }

    const id = ++request.current;
    setPending(true);
    try {
      let expectedPublisher = null as ReturnType<typeof asAddress>;
      if (expectedText.toLowerCase().endsWith(".qie")) {
        const resolved = await resolveQieName(expectedText, recordChainId);
        if (id !== request.current) return;
        if (resolved.status === "unsupported-network") {
          setError("QIE ID is documented on QIE Mainnet only. It is not deployed on testnet.");
          return;
        }
        if (resolved.status === "unavailable") {
          setError("The QIE ID record could not be read. No verification result was produced.");
          return;
        }
        if (resolved.status === "not-found") {
          setError("That QIE ID did not resolve. No address was guessed.");
          return;
        }
        expectedPublisher = resolved.address;
      } else if (expectedText) {
        expectedPublisher = asAddress(expectedText);
      }
      const next = await verifyOnChain({
        modeChainId: link ? link.chainId : selectedChain,
        recordChainId,
        releaseId: link?.releaseId ?? releaseId,
        deployment: releaseId || link ? null : deployment,
        linkRegistry: link?.registry ?? null,
        expectedPublisher,
        candidateDeployment,
        verifiedAt: new Date().toISOString(),
      });
      if (id !== request.current) return;
      setOutcome(next);
    } finally {
      if (id === request.current) setPending(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void run(query, expected, candidate);
  }

  const registryReady = Boolean(configuredRegistry(selectedChain));
  const modeLabel = selectedChain === 1990 ? "QIE Mainnet" : selectedChain === 1983 ? "QIE Testnet" : "Unknown network";

  return (
    <div>
      <p className="text-sm text-muted">{modeLabel}</p>
      <h1 className="mt-1 text-xl font-medium tracking-tight">Verify a release</h1>
      <p className="mt-2 max-w-xl text-sm text-muted">
        {registryReady
          ? "Reads the configured registry. A bytecode match is not an audit."
          : selectedChain === 1990
            ? "Mainnet registry not yet deployed."
            : "No registry is configured for this network."}
      </p>
      {preset && chainIdForMode(mode) !== preset.chainId ? (
        <p className="mt-3 text-sm text-warn">This link selects chain {preset.chainId}. Settings is on a different network.</p>
      ) : null}
      <form className="mt-5 space-y-4" onSubmit={submit}>
        <div className="space-y-2">
          <Label htmlFor="chain-q">Release, address, or link</Label>
          <TextField id="chain-q" className="font-mono" value={query} onChange={(event) => setQuery(event.target.value)} spellCheck={false} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="chain-publisher">Expected publisher</Label>
          <TextField
            id="chain-publisher"
            className="font-mono"
            value={expected}
            onChange={(event) => setExpected(event.target.value)}
            placeholder="Optional address or name.qie"
            spellCheck={false}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="chain-candidate">Candidate deployment</Label>
          <TextField
            id="chain-candidate"
            className="font-mono"
            value={candidate}
            onChange={(event) => setCandidate(event.target.value)}
            placeholder="Optional address"
            spellCheck={false}
          />
        </div>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <Button type="submit" disabled={pending || !registryReady}>
          {pending ? "Reading the registry" : "Verify"}
        </Button>
      </form>
      {pending ? <p className="mt-6 text-sm text-muted">Contacting the network and reading one block.</p> : null}
      {outcome?.kind === "report" ? (
        <div className="mt-6">
          <VerificationReport result={outcome.result} defaultDetails />
        </div>
      ) : null}
      {outcome?.kind === "choices" ? (
        <div className="mt-6">
          <h2 className="text-xl font-medium tracking-tight">Several releases</h2>
          <p className="mt-2 text-sm text-muted">
            {outcome.total === 0
              ? "No release in the configured registry names this deployment."
              : "Choose the publisher and version. The address alone does not decide."}
            {outcome.truncated ? ` Showing ${outcome.releases.length} of ${outcome.total}.` : ""}
          </p>
          <ul className="mt-4 divide-y divide-border">
            {outcome.releases.map((release) => (
              <li key={release.releaseId} className="flex items-center justify-between gap-3 py-3">
                <span>
                  <span className="block text-sm">
                    {release.namespace} {release.version}
                  </span>
                  <span className="block font-mono text-sm text-muted">{release.publisher}</span>
                </span>
                <Button
                  variant="secondary"
                  onClick={() => {
                    const path = chainVerificationPath(outcome.chainId, outcome.registry, release.releaseId);
                    setQuery(path);
                    void navigate({ href: path });
                  }}
                >
                  {release.revokedAt ? "Revoked" : "Check"}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
