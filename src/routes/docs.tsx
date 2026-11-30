import { createFileRoute } from "@tanstack/react-router";

const SECTIONS = [
  { id: "record", label: "The record" },
  { id: "publish", label: "Publishing" },
  { id: "verify", label: "Verification" },
  { id: "binding", label: "Address binding" },
  { id: "revocation", label: "Revocation" },
  { id: "networks", label: "Networks" },
  { id: "links", label: "Links" },
  { id: "limits", label: "Limits" },
] as const;

export const Route = createFileRoute("/docs")({
  head: () => ({ meta: [{ title: "Developers — Oakshield" }] }),
  component: DocsPage,
});

function DocsPage() {
  return (
    <main id="main" className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-3xl font-medium tracking-tight">Developers</h1>
      <p className="mt-3 max-w-xl text-sm text-muted">
        Oakshield is release verification for QIE. A publisher wallet endorses one deployment. Anyone can read that record back from the registry.
      </p>
      <div className="docs-shell mt-10">
        <nav className="docs-nav" aria-label="Documentation">
          {SECTIONS.map((section) => (
            <a key={section.id} href={`#${section.id}`}>
              {section.label}
            </a>
          ))}
        </nav>
        <div className="space-y-10 text-sm">
          <section id="record">
            <h2 className="text-xl font-medium tracking-tight">The record</h2>
            <p className="mt-2 text-muted">
              A release binds five facts: the publisher wallet, the release identity, the deployment address, the Keccak-256 hash of the runtime bytecode, and whether the endorsement is still active.
            </p>
          </section>
          <section id="publish">
            <h2 className="text-xl font-medium tracking-tight">Publishing</h2>
            <p className="mt-2 text-muted">
              Connect a wallet on the selected network. Register a project namespace, then publish a version against a deployed address. Oakshield reads that address, rejects empty code and recognized proxy patterns, and asks the wallet to submit the transaction. The release id is shown only after the registry read-back.
            </p>
          </section>
          <section id="verify">
            <h2 className="text-xl font-medium tracking-tight">Verification</h2>
            <p className="mt-2 text-muted">
              Enter a release id, a deployment address, or an Oakshield link. The check reads the configured registry and the bytecode at the recorded address. An optional expected publisher is compared only when you supply one. A wallet address in the registry is not a real-world identity.
            </p>
          </section>
          <section id="binding">
            <h2 className="text-xl font-medium tracking-tight">Address binding</h2>
            <p className="mt-2 text-muted">
              Two contracts can share a runtime hash and still be different deployments. A matching fingerprint does not override an address mismatch.
            </p>
          </section>
          <section id="revocation">
            <h2 className="text-xl font-medium tracking-tight">Revocation</h2>
            <p className="mt-2 text-muted">
              Only the publisher can withdraw an endorsement. Revocation does not delete or stop the deployed contract. The publication transaction remains readable.
            </p>
          </section>
          <section id="networks">
            <h2 className="text-xl font-medium tracking-tight">Networks</h2>
            <p className="mt-2 text-muted">
              Mainnet is chain 1990 and the default. Registry actions stay disabled until <code>VITE_OAKSHIELD_REGISTRY_MAINNET</code> is an address whose runtime fingerprint is{" "}
              <code className="break-all">0x79f1de2ce6da0f355e67394835305b3c2d8fda29aa90cdd5b2c0ff20f3cd84c7</code>. <code>VITE_OAKSHIELD_DEPLOY_BLOCK_MAINNET</code> names the deployment block used to bound log reads. A failed mainnet read does not fall back to testnet.
            </p>
            <p className="mt-2 text-muted">
              Testnet is chain 1983, under Settings. Its registry is <code className="break-all">0x0295EB5b01EccB010b784429a28d50E4260D61cA</code>. It stays available when testnet is selected, or when a verification link names chain 1983.
            </p>
          </section>
          <section id="links">
            <h2 className="text-xl font-medium tracking-tight">Links</h2>
            <p className="mt-2 text-muted">A verification link names the chain, the registry, and the release id.</p>
            <pre className="mt-3 overflow-x-auto rounded-lg border border-border bg-surface p-4 font-mono text-sm">{`/verify/{chainId}/{registry}/{releaseId}`}</pre>
          </section>
          <section id="limits">
            <h2 className="text-xl font-medium tracking-tight">Limits</h2>
            <p className="mt-2 text-muted">
              This is not an audit, a source review, or a statement that a contract is safe to use with funds. Recognized proxy patterns are rejected. That detection is not exhaustive. There is no public SDK, CLI, or monitoring API.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
