import { Link } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

import { CopyButton } from "@/components/ui/copy-button";
import { absoluteVerificationUrl, formatWhen, shortAddress } from "@/lib/oakshield/format";
import { absoluteChainVerificationUrl } from "@/lib/oakshield/chain/links";
import { explorerTxUrl } from "@/lib/oakshield/chain/networks";
import type { Verdict, VerificationResult } from "@/lib/oakshield/types";
import { cn } from "@/lib/utils";

function tone(verdict: Verdict) {
  if (verdict === "release_verified") return "verdict-ok text-ok";
  if (verdict === "release_revoked" || verdict === "incorrect_network" || verdict === "publisher_unconfirmed") {
    return "verdict-warn text-warn";
  }
  if (verdict === "release_not_found" || verdict === "invalid_input") return "text-muted";
  return "verdict-danger text-danger";
}

export function VerificationReport({
  result,
  defaultDetails = false,
}: {
  result: VerificationResult;
  defaultDetails?: boolean;
}) {
  const release = result.release;
  const chainLink =
    !result.simulated && result.evidence && release
      ? absoluteChainVerificationUrl(result.evidence.chainId, result.evidence.registry, release.id)
      : null;
  const transactionUrl =
    result.evidence?.transactionHash ? explorerTxUrl(result.evidence.chainId, result.evidence.transactionHash as `0x${string}`) : null;
  const revocationUrl =
    result.evidence?.revocationHash ? explorerTxUrl(result.evidence.chainId, result.evidence.revocationHash as `0x${string}`) : null;
  return (
    <section aria-live="polite" className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <p className="text-sm text-muted">{result.simulated ? "Not a chain record" : "On-chain check"}</p>
      <h2 className={cn("swap-in mt-3 text-3xl font-medium tracking-tight", tone(result.verdict))} key={result.verdict + (release?.id ?? "none")}>
        {result.title}
      </h2>
      <p className="mt-2 max-w-xl text-sm text-muted">{result.summary}</p>
      <p className="mt-3 text-sm text-foreground">This does not mean the contract was audited or is safe to use.</p>

      {release ? (
        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          <Fact label="Project" value={`${release.project.name} ${release.version}`} />
          <Fact label="Status" value={release.status === "active" ? "Active" : "Revoked"} />
          <div>
            <dt className="text-sm text-muted">Publisher</dt>
            <dd className="mt-1 text-sm">{release.publisher.name}</dd>
            <dd className="mt-1 flex items-center justify-between gap-2">
              <span className="font-mono text-sm">{shortAddress(release.publisher.address)}</span>
              <CopyButton value={release.publisher.address} label="Copy publisher address" />
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Contract</dt>
            <dd className="mt-1 flex items-center justify-between gap-2">
              <span className="break-all font-mono text-sm">{release.contractAddress}</span>
              <CopyButton value={release.contractAddress} label="Copy contract address" />
            </dd>
          </div>
          <Fact
            label="Network"
            value={`${release.network.name}${release.network.provisionalChainId ? ` · chain ${release.network.chainId}, provisional` : ` · chain ${release.network.chainId}`}`}
          />
          <Fact label="Contract type" value={release.contractType} />
          <Fact label="Published" value={`${formatWhen(release.publishedAt)} UTC`} />
          <Fact label="Checked" value={result.verifiedAt ? `${formatWhen(result.verifiedAt)} UTC` : "—"} />
        </dl>
      ) : null}

      {release ? (
        <>
          <div className="hash-track" data-match={release.fingerprint.recorded.toLowerCase() === release.fingerprint.observed.toLowerCase() ? "yes" : "no"} aria-hidden="true">
            <span />
            <span />
          </div>
          <ul className="evidence-spine" aria-label="Check results">
            {result.checks.map((check) => (
              <li key={check.id} data-state={check.state}>
                <span className="evidence-mark" aria-hidden="true" />
                <span className="py-2">
                  <span className="block text-sm">{check.label}</span>
                  <span className={check.state === "pass" ? "text-sm text-ok" : check.state === "fail" ? "text-sm text-danger" : "text-sm text-muted"}>
                    {check.state === "pass" ? "Pass" : check.state === "fail" ? "Fail" : "Info"}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <Disclosure title="Fingerprints" defaultOpen={defaultDetails}>
            <FingerprintRow label="Recorded" value={release.fingerprint.recorded} />
            <FingerprintRow label="Observed" value={release.fingerprint.observed} />
            <p className="mt-2 text-sm text-muted">
              {release.fingerprint.algorithm === "keccak256-runtime"
                ? "Algorithm: Keccak-256 of the runtime bytecode. This is not a hash of the hex text, the source, or the creation code."
                : "Algorithm: simulated-sha-256. These are not chain bytecode hashes."}
            </p>
          </Disclosure>
          {!result.simulated && result.evidence ? (
            <Disclosure title="Blockchain evidence" defaultOpen={defaultDetails}>
              <FingerprintRow label="Chain" value={String(result.evidence.chainId)} />
              <FingerprintRow label="Registry" value={result.evidence.registry} />
              <FingerprintRow label="Release" value={release.id} />
              {result.evidence.blockNumber ? <FingerprintRow label="Evidence block" value={result.evidence.blockNumber} /> : null}
              {result.evidence.transactionHash ? <FingerprintRow label="Publication" value={result.evidence.transactionHash} /> : null}
              {result.evidence.revocationHash ? <FingerprintRow label="Revocation" value={result.evidence.revocationHash} /> : null}
              {result.evidence.explorerUrl ? (
                <a className="mt-3 inline-flex h-11 items-center text-sm" href={result.evidence.explorerUrl}>
                  View deployment
                </a>
              ) : null}
              {transactionUrl ? (
                <a className="mt-3 inline-flex h-11 items-center text-sm" href={transactionUrl}>
                  View publication
                </a>
              ) : (
                <p className="mt-3 text-sm text-muted">No publication transaction was retrieved for this check.</p>
              )}
              {revocationUrl ? (
                <a className="ml-4 inline-flex h-11 items-center text-sm" href={revocationUrl}>
                  View revocation
                </a>
              ) : null}
            </Disclosure>
          ) : null}
          <Disclosure title="Checks" defaultOpen={defaultDetails}>
            <ul className="space-y-3">
              {result.checks.map((check) => (
                <li key={check.id}>
                  <p className="text-sm font-medium">
                    <span className={check.state === "pass" ? "text-ok" : check.state === "fail" ? "text-danger" : "text-muted"}>
                      {check.state === "pass" ? "Pass" : check.state === "fail" ? "Fail" : "Info"}
                    </span>
                    <span className="text-foreground"> · {check.label}</span>
                  </p>
                  <p className="mt-1 text-sm text-muted">{check.detail}</p>
                </li>
              ))}
            </ul>
          </Disclosure>
          <Disclosure title="Limitations" defaultOpen={defaultDetails}>
            <ul className="list-disc space-y-2 pl-4 text-sm text-muted">
              {result.limitations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Disclosure>
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
            <CopyButton value={chainLink ?? absoluteVerificationUrl(release.id)} label="Copy verification link" />
            {result.simulated ? (
              <Link to="/releases/$id" params={{ id: release.id }} className="inline-flex h-11 items-center px-2 text-sm">
                Release details
              </Link>
            ) : null}
          </div>
        </>
      ) : (
        <Disclosure title="Limitations">
          <ul className="list-disc space-y-2 pl-4 text-sm text-muted">
            {result.limitations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Disclosure>
      )}
    </section>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 text-sm capitalize">{value}</dd>
    </div>
  );
}

function FingerprintRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="mt-3">
      <p className="text-sm text-muted">{label}</p>
      <div className="mt-1 flex items-start justify-between gap-2">
        <code className="break-all font-mono text-sm">{value}</code>
        <CopyButton value={value} label={`Copy ${label.toLowerCase()} fingerprint`} />
      </div>
    </div>
  );
}

function Disclosure({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="mt-2 border-t border-border">
      <button
        type="button"
        className="flex h-11 w-full items-center justify-between text-sm"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {title}
        <ChevronDown className={cn("size-4 transition-transform duration-150", open && "rotate-180")} aria-hidden="true" />
      </button>
      {open ? <div className="pb-3">{children}</div> : null}
    </div>
  );
}
