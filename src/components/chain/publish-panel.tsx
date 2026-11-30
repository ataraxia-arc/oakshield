import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { FieldError, Label, TextField } from "@/components/ui/field";
import { chainIdForMode, useAppMode } from "@/components/chain/mode";
import { SubmittedNote } from "@/components/chain/submitted-note";
import { publishReleaseOnChain, type ChainWritePhase } from "@/lib/oakshield/chain/actions";
import { configuredRegistry } from "@/lib/oakshield/chain/config";
import { asAddress, normalizeNamespace, normalizeVersion } from "@/lib/oakshield/chain/ids";
import { absoluteChainVerificationUrl } from "@/lib/oakshield/chain/links";
import { explorerTxUrl } from "@/lib/oakshield/chain/networks";
import { runtimeCodehash } from "@/lib/oakshield/chain/fingerprint";
import { inspectDeployment } from "@/lib/oakshield/chain/registry";
import { withChainClient } from "@/lib/oakshield/chain/rpc";
import { useChainWallet } from "@/lib/oakshield/chain/wallet";
import { useChrome } from "@/lib/oakshield/chrome";
import { shortAddress } from "@/lib/oakshield/format";

const PHASE_COPY: Record<ChainWritePhase, string> = {
  "awaiting-approval": "Awaiting approval",
  confirming: "Confirming transaction",
  publishing: "Publishing release",
  revoking: "Revoking release",
};

export function ChainPublishPanel() {
  const { mode } = useAppMode();
  const chainId = chainIdForMode(mode) ?? 1983;
  const wallet = useChainWallet();
  const setWalletOpen = useChrome((state) => state.setWalletOpen);
  const registry = configuredRegistry(chainId);
  const [namespace, setNamespace] = useState("");
  const [version, setVersion] = useState("");
  const [deployment, setDeployment] = useState("");
  const [error, setError] = useState("");
  const [phase, setPhase] = useState("");
  const [preview, setPreview] = useState("");
  const [success, setSuccess] = useState<{ releaseId: string; publishHash: string; registerHash: string | null } | null>(null);
  const lock = useRef(false);
  const [noteKey, setNoteKey] = useState(0);

  useEffect(() => {
    setNoteKey((value) => value + 1);
  }, [chainId]);

  const networkName = chainId === 1990 ? "QIE Mainnet" : "QIE Testnet";
  const busy = phase.length > 0;
  const stage = success ? 4 : phase ? 3 : preview ? 2 : namespace && version && deployment ? 1 : 0;

  async function reviewAndPublish() {
    setError("");
    setSuccess(null);
    const name = normalizeNamespace(namespace);
    if (!name.ok) return setError(name.error);
    const releaseVersion = normalizeVersion(version);
    if (!releaseVersion.ok) return setError(releaseVersion.error);
    const address = asAddress(deployment);
    if (!address) return setError("Enter the deployed contract address.");
    if (!registry) return setError("No Oakshield registry is configured for this network.");
    if (!wallet.address || wallet.chainId !== chainId || wallet.status === "wrong-network") {
      return setError("Connect a wallet on this network first.");
    }
    if (lock.current) return;
    lock.current = true;

    setPhase("Reading the deployment");
    try {
      const inspected = await withChainClient(chainId, async (client) => {
        const blockNumber = await client.getBlockNumber();
        return inspectDeployment(client, address, blockNumber);
      });
      if (inspected.proxy.detected) {
        setPhase("");
        setError(inspected.proxy.reason ?? "This deployment is outside the supported scope.");
        return;
      }
      if (!inspected.bytecode || inspected.bytecode === "0x") {
        setPhase("");
        setError("The deployment has no runtime bytecode.");
        return;
      }
      setPreview(runtimeCodehash(inspected.bytecode));
      setPhase(PHASE_COPY["awaiting-approval"]);
      const result = await publishReleaseOnChain(
        {
          chainId,
          namespace: name.value,
          version: releaseVersion.value,
          deployment: address,
        },
        (next) => setPhase(PHASE_COPY[next]),
      );
      setPhase("");
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSuccess({ releaseId: result.releaseId, publishHash: result.publishHash, registerHash: result.registerHash });
      setNoteKey((value) => value + 1);
    } catch (caught) {
      setPhase("");
      setError(caught instanceof Error ? caught.message : "The deployment could not be read.");
    } finally {
      lock.current = false;
    }
  }

  if (success && registry) {
    const link = absoluteChainVerificationUrl(chainId, registry, success.releaseId);
    return (
      <div className="mx-auto max-w-xl">
        <p className="text-sm text-muted">{networkName}</p>
        <h1 className="mt-2 text-xl font-medium tracking-tight">Release published</h1>
        <p className="mt-3 text-sm text-muted">The registry read back the record after the transaction receipt succeeded.</p>
        <p className="mt-6 text-sm text-muted">Release</p>
        <p className="mt-1 break-all font-mono text-sm">{success.releaseId}</p>
        <p className="mt-4 text-sm text-muted">Publication transaction</p>
        <p className="mt-1 break-all font-mono text-sm">{success.publishHash}</p>
        {success.registerHash ? (
          <>
            <p className="mt-4 text-sm text-muted">Project registration</p>
            <p className="mt-1 break-all font-mono text-sm">{success.registerHash}</p>
          </>
        ) : null}
        <div className="mt-6 flex flex-wrap gap-2">
          <Button asChild>
            <Link to="/verify/$chainId/$registry/$releaseId" params={{ chainId: String(chainId), registry, releaseId: success.releaseId }}>
              Open verification
            </Link>
          </Button>
          <CopyButton value={link} label="Copy verification link" />
        </div>
        <p className="mt-3 break-all text-sm text-muted">{link}</p>
        <div className="mt-4 flex flex-wrap gap-4">
          {explorerTxUrl(chainId, success.publishHash) ? (
            <a className="inline-flex h-11 items-center text-sm" href={explorerTxUrl(chainId, success.publishHash) ?? undefined}>
              View publication
            </a>
          ) : null}
          {success.registerHash && explorerTxUrl(chainId, success.registerHash) ? (
            <a className="inline-flex h-11 items-center text-sm" href={explorerTxUrl(chainId, success.registerHash) ?? undefined}>
              View registration
            </a>
          ) : null}
        </div>
        <Button
          className="mt-6"
          variant="secondary"
          onClick={() => {
            setSuccess(null);
            setPreview("");
          }}
        >
          Publish another
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <p className="text-sm text-muted">{networkName}</p>
      <h1 className="mt-2 text-xl font-medium tracking-tight">Publish a release</h1>
      <p className="mt-3 text-sm text-muted">
        The registry records your wallet, the deployment address, and the runtime bytecode hash it reads on-chain. Registration and publication are separate transactions when the project is new.
      </p>
      {!registry ? (
        <p className="mt-4 text-sm text-warn">
          {chainId === 1990 ? "Mainnet registry not yet deployed." : "No registry address is configured for this network."}
        </p>
      ) : (
        <p className="mt-4 font-mono text-sm text-muted">{shortAddress(registry)}</p>
      )}
      <div className="publish-rail" aria-hidden="true">
        {[0, 1, 2, 3].map((item) => (
          <span key={item} data-on={stage > item ? "true" : "false"} />
        ))}
      </div>
      <div className="mt-6 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="namespace">Project namespace</Label>
          <TextField
            id="namespace"
            value={namespace}
            autoComplete="off"
            spellCheck={false}
            disabled={busy}
            onChange={(event) => setNamespace(event.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="version">Version</Label>
          <TextField
            id="version"
            value={version}
            autoComplete="off"
            spellCheck={false}
            disabled={busy}
            onChange={(event) => setVersion(event.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="deployment">Deployment address</Label>
          <TextField
            id="deployment"
            value={deployment}
            autoComplete="off"
            spellCheck={false}
            disabled={busy}
            placeholder="0x"
            onChange={(event) => setDeployment(event.target.value)}
          />
        </div>
        {preview ? (
          <p className="break-all font-mono text-sm text-muted">Observed runtime hash {preview}</p>
        ) : null}
        <FieldError>{error}</FieldError>
        {phase ? <p className="text-sm text-muted">{phase}</p> : null}
        <SubmittedNote key={noteKey} chainId={chainId} />
        {wallet.address ? (
          <Button disabled={!registry || busy} onClick={() => void reviewAndPublish()}>
            {busy ? phase : "Publish release"}
          </Button>
        ) : (
          <Button variant="secondary" onClick={() => setWalletOpen(true)}>
            Connect wallet
          </Button>
        )}
        <p className="text-sm text-muted">
          {chainId === 1990 ? "This spends mainnet funds. " : ""}
          If this page reloads during a wallet prompt, check the wallet before submitting again.
        </p>
      </div>
    </div>
  );
}
