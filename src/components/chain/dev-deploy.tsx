import { useEffect, useRef, useState } from "react";
import { isHash, type Address, type Hex } from "viem";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { TextField } from "@/components/ui/field";
import {
  inspectRegistryAddress,
  previewRegistryDeployment,
  readTestnetBalance,
  recoverRegistryDeployment,
  sendRegistryDeployment,
  storedToReceipt,
  type DeploymentPreview,
  type DeploymentReceipt,
} from "@/lib/oakshield/chain/dev/deploy";
import type { FixtureReceipt } from "@/lib/oakshield/chain/dev/fixtures";
import {
  clearFixtureAttempt,
  clearRegistryAttempt,
  readFixtureAttempt,
  readFixtureReceipt,
  readRegistryAttempt,
  readRegistryReceipt,
  type DeployAttempt,
  type FixtureSlot,
} from "@/lib/oakshield/chain/dev/pending";
import { explorerAddressUrl, explorerTxUrl } from "@/lib/oakshield/chain/networks";
import { EXPECTED_REGISTRY_RUNTIME_CODEHASH, REGISTRY_BUILD } from "@/lib/oakshield/chain/registry-build";
import { VERIFIED_TESTNET_REGISTRY } from "@/lib/oakshield/chain/testnet-deployment";
import { activeProvider, discoverProvider, rememberAnnouncements, useChainWallet } from "@/lib/oakshield/chain/wallet";
import { formatQie } from "@/lib/oakshield/format";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="break-all text-right">{value}</dd>
    </div>
  );
}

function useInjectedWallet() {
  const [present, setPresent] = useState<boolean | null>(null);
  useEffect(() => {
    rememberAnnouncements();
    const update = () => setPresent(Boolean(discoverProvider()));
    update();
    const timer = window.setTimeout(update, 500);
    window.addEventListener("eip6963:announceProvider", update);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("eip6963:announceProvider", update);
    };
  }, []);
  return present;
}

function Outcome({
  title,
  body,
  addressLabel,
  receipt,
}: {
  title: string;
  body: string;
  addressLabel: string;
  receipt: { status: string; address: Address | null; hash: Hex | null; blockNumber: bigint | null; codehash: Hex | null };
}) {
  const addressUrl = receipt.address ? explorerAddressUrl(1983, receipt.address) : null;
  const txUrl = receipt.hash ? explorerTxUrl(1983, receipt.hash) : null;
  return (
    <div className="mt-8">
      <h2 className="text-sm font-medium">{title}</h2>
      <p className="mt-2 text-sm text-muted">{body}</p>
      <dl className="mt-4 space-y-2 text-sm">
        <Row label="Status" value={receipt.status} />
        <Row label={addressLabel} value={receipt.address ?? "Not recorded"} />
        <Row label="Transaction" value={receipt.hash ?? "Not recorded"} />
        <Row label="Block" value={receipt.blockNumber == null ? "Not recorded" : receipt.blockNumber.toString()} />
        <Row label="Observed runtime fingerprint" value={receipt.codehash ?? "Not recorded"} />
      </dl>
      <div className="mt-3 flex flex-wrap gap-4">
        {addressUrl ? (
          <a className="inline-flex h-11 items-center text-sm" href={addressUrl}>
            View address
          </a>
        ) : null}
        {txUrl ? (
          <a className="inline-flex h-11 items-center text-sm" href={txUrl}>
            View transaction
          </a>
        ) : null}
      </div>
    </div>
  );
}

export function DevDeploy({ purpose = "development" }: { purpose?: "development" | "temporary" }) {
  const wallet = useChainWallet();
  const injected = useInjectedWallet();
  const [embedded, setEmbedded] = useState(false);
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState("");
  const [error, setError] = useState("");
  const [balance, setBalance] = useState<bigint | null>(null);
  const [preview, setPreview] = useState<DeploymentPreview | null>(null);
  const [receipt, setReceipt] = useState<DeploymentReceipt | null>(null);
  const [attempt, setAttempt] = useState<DeployAttempt | null>(null);
  const [hashInput, setHashInput] = useState("");
  const [showRecover, setShowRecover] = useState(false);
  const [allowAnother, setAllowAnother] = useState(false);
  const [predictedEmpty, setPredictedEmpty] = useState(false);
  const [showFixtures, setShowFixtures] = useState(purpose === "temporary");

  useEffect(() => {
    setEmbedded(window.parent !== window);
    const savedAttempt = readRegistryAttempt();
    const savedReceipt = readRegistryReceipt();
    if (savedAttempt) {
      setAttempt(savedAttempt);
      setShowRecover(true);
    }
    if (savedReceipt) setReceipt(storedToReceipt(savedReceipt));
  }, []);

  useEffect(() => {
    if (!wallet.address || wallet.chainId !== 1983) {
      setBalance(null);
      return;
    }
    let cancelled = false;
    void readTestnetBalance(wallet.address)
      .then((next) => {
        if (!cancelled) setBalance(next);
      })
      .catch(() => {
        if (!cancelled) setBalance(null);
      });
    return () => {
      cancelled = true;
    };
  }, [wallet.address, wallet.chainId]);

  async function run(task: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await task();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The request failed.");
    } finally {
      lock.current = false;
      setBusy(false);
      setPhase("");
    }
  }

  function requireProvider() {
    const provider = activeProvider();
    if (!provider || !wallet.address) {
      setError("Connect a wallet on QIE Testnet first.");
      return null;
    }
    return provider;
  }

  async function review() {
    const provider = requireProvider();
    if (!provider) return;
    await run(async () => {
      setPhase("Reading balance");
      const next = await previewRegistryDeployment(provider);
      if ("error" in next) {
        setPreview(null);
        setError(next.error);
        return;
      }
      setPreview(next);
      setBalance(next.balance);
    });
  }

  async function deploy() {
    if (!preview || lock.current) return;
    const provider = requireProvider();
    if (!provider) return;
    if (attempt?.hash) {
      setError("A deployment transaction is already recorded. Recover it instead of sending another one.");
      return;
    }
    if (preview.balance < preview.maxFee) {
      setError("The wallet does not have enough QIE for gas.");
      return;
    }
    await run(async () => {
      setPhase("Awaiting approval");
      try {
        const next = await sendRegistryDeployment(provider, preview.account, (nextPhase) => {
          setPhase(nextPhase === "awaiting-approval" ? "Awaiting approval" : "Confirming transaction");
        });
        setAttempt(null);
        setReceipt(next);
        setAllowAnother(false);
      } catch (caught) {
        const saved = readRegistryAttempt();
        setAttempt(saved);
        if (saved) setShowRecover(true);
        throw caught;
      }
    });
  }

  async function recover(hash: Hex) {
    await run(async () => {
      setPhase("Recovering receipt");
      const next = await recoverRegistryDeployment(hash, attempt?.predicted ?? null);
      if ("pending" in next) {
        setError("That transaction is not confirmed yet. Wait, then recover it. Do not deploy again.");
        return;
      }
      setReceipt(next);
      setAttempt(null);
    });
  }

  async function checkPredicted() {
    if (!attempt?.predicted) return;
    await run(async () => {
      setPhase("Checking predicted address");
      const next = await inspectRegistryAddress(attempt.predicted as Address);
      if ("empty" in next) {
        setPredictedEmpty(true);
        setError("No contract is at the predicted address. If the wallet shows no pending transaction, dismiss this attempt.");
        return;
      }
      setPredictedEmpty(false);
      setReceipt(next);
      if (next.matches) {
        clearRegistryAttempt();
        setAttempt(null);
      }
    });
  }

  const wrongChain = wallet.chainId != null && wallet.chainId !== 1983;
  const registrySettled = purpose === "temporary" && !allowAnother;
  const deployBlocked =
    busy || !preview || Boolean(attempt?.hash) || preview.balance < preview.maxFee || (Boolean(receipt?.matches) && !allowAnother);
  const configuration =
    receipt?.matches && receipt.address && receipt.blockNumber != null
      ? `VITE_OAKSHIELD_REGISTRY_TESTNET=${receipt.address}\nVITE_OAKSHIELD_DEPLOY_BLOCK_TESTNET=${receipt.blockNumber.toString()}`
      : null;
  const details = receipt
    ? [
        "chainId=1983",
        `registry=${receipt.address ?? ""}`,
        `block=${receipt.blockNumber == null ? "" : receipt.blockNumber.toString()}`,
        `transaction=${receipt.hash ?? ""}`,
        `runtimeFingerprint=${receipt.codehash ?? ""}`,
        `reviewedFingerprint=${EXPECTED_REGISTRY_RUNTIME_CODEHASH}`,
        `matches=${receipt.matches ? "yes" : "no"}`,
        `registryId=${receipt.registryId ?? ""}`,
      ].join("\n")
    : null;

  return (
    <div className="mx-auto max-w-xl">
      <p className="text-sm text-muted">{purpose === "temporary" ? "Temporary · QIE Testnet" : "Development only"}</p>
      <h1 className="mt-2 text-xl font-medium tracking-tight">{registrySettled ? "Release fixtures" : "Deploy registry"}</h1>
      <p className="mt-3 text-sm text-muted">
        {registrySettled
          ? `The reviewed registry is already at ${VERIFIED_TESTNET_REGISTRY.address}. Do not create another. The two fixtures below are separate zero-value transactions.`
          : "One zero-value creation of the reviewed OakshieldRegistry on QIE Testnet. Nothing is sent when this page opens or when a wallet connects. Mainnet is not available here. Oakshield never asks for a seed phrase or a private key."}
      </p>
      {injected === false && embedded ? (
        <p className="mt-4 text-sm text-muted">
          No injected wallet is available in this window. Extensions do not connect inside the embedded preview. On a computer you control, run npm run dev in this repository, then open http://127.0.0.1:8080/dev/deploy in a browser with QIE Wallet or another EIP-1193 wallet. Fund the account from the QIE faucet if needed.
        </p>
      ) : null}
      {injected === false && !embedded ? (
        <p className="mt-4 text-sm text-muted">
          No injected wallet was found. Install QIE Wallet or another EIP-1193 wallet, allow it for this site, and reload. Nothing is sent until you choose Deploy.
        </p>
      ) : null}
      <dl className="mt-6 space-y-2 text-sm">
        <Row label="Connected wallet" value={wallet.address ?? "Not connected"} />
        <Row label="Wallet chain" value={wallet.chainId == null ? "Not connected" : String(wallet.chainId)} />
        <Row label="Required chain" value="1983" />
        <Row label="Value" value="0 QIE" />
        <Row label="Compiler" value={`${REGISTRY_BUILD.compiler} ${REGISTRY_BUILD.evm}`} />
        <Row label="Available balance" value={balance == null ? "Not read" : formatQie(balance)} />
      </dl>
      {!wallet.address ? (
        <Button className="mt-6" variant="secondary" onClick={() => void wallet.connect(1983)}>
          Connect wallet
        </Button>
      ) : null}
      {wrongChain ? (
        <Button className="mt-4" variant="secondary" disabled={busy} onClick={() => void wallet.ensureChain(1983)}>
          Switch to QIE Testnet
        </Button>
      ) : null}
      {wallet.address && !wrongChain && !registrySettled ? (
        <div className="mt-6 flex flex-wrap gap-2">
          <Button variant="secondary" disabled={busy} onClick={() => void review()}>
            Review deployment
          </Button>
          <Button disabled={deployBlocked} onClick={() => void deploy()}>
            Deploy registry
          </Button>
        </div>
      ) : null}
      {phase ? (
        <p className="mt-4 text-sm text-muted" role="status">
          {phase}
        </p>
      ) : null}
      {phase === "Awaiting approval" ? (
        <p className="mt-2 text-sm text-muted">Approve this one transaction in the wallet. The value is 0. The chain must stay 1983.</p>
      ) : null}
      {error ? (
        <p className="mt-3 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
      {preview && !registrySettled ? (
        <dl className="mt-6 space-y-2 text-sm">
          <Row label="Estimated deployment cost" value={formatQie(preview.maxFee)} />
          <Row label="Gas estimate" value={preview.gas.toString()} />
        </dl>
      ) : null}
      {attempt ? (
        <div className="mt-6">
          <h2 className="text-sm font-medium">Unfinished deployment</h2>
          <p className="mt-2 text-sm text-muted">
            {attempt.hash
              ? "A creation was already submitted. Recover that transaction. Deploy stays off so a second registry is not created."
              : "An attempt was prepared and no transaction hash was saved. Check the predicted address before deploying again."}
          </p>
          {attempt.hash ? <p className="mt-3 break-all font-mono text-sm">{attempt.hash}</p> : null}
          {attempt.predicted ? <p className="mt-2 break-all font-mono text-sm text-muted">{attempt.predicted}</p> : null}
          <div className="mt-4 flex flex-wrap gap-2">
            {attempt.hash ? (
              <Button disabled={busy} onClick={() => void recover(attempt.hash as Hex)}>
                Recover receipt
              </Button>
            ) : (
              <Button variant="secondary" disabled={busy} onClick={() => void checkPredicted()}>
                Check predicted address
              </Button>
            )}
            {predictedEmpty && !attempt.hash ? (
              <Button
                variant="ghost"
                disabled={busy}
                onClick={() => {
                  clearRegistryAttempt();
                  setAttempt(null);
                  setPredictedEmpty(false);
                  setError("");
                }}
              >
                Dismiss rejected attempt
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}
      {!attempt && !registrySettled ? (
        <div className="mt-6">
          <button type="button" className="text-sm text-muted" onClick={() => setShowRecover((open) => !open)}>
            {showRecover ? "Hide receipt recovery" : "Recover an existing transaction"}
          </button>
          {showRecover ? (
            <form
              className="mt-3 flex flex-col gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                const hash = hashInput.trim();
                if (!isHash(hash)) {
                  setError("Enter the deployment transaction hash.");
                  return;
                }
                void recover(hash);
              }}
            >
              <TextField
                aria-label="Deployment transaction hash"
                value={hashInput}
                placeholder="0x transaction hash"
                onChange={(event) => setHashInput(event.target.value)}
              />
              <Button type="submit" variant="secondary" disabled={busy}>
                Recover receipt
              </Button>
            </form>
          ) : null}
        </div>
      ) : null}
      {receipt ? (
        <Outcome
          title={receipt.matches ? "Registry deployed" : "Deployment needs review"}
          body={
            receipt.matches
              ? "The deployed runtime matches the reviewed artifact."
              : "This receipt does not match the reviewed runtime. Do not configure this address."
          }
          addressLabel="Registry address"
          receipt={receipt}
        />
      ) : null}
      {details ? (
        <div className="mt-4">
          <CopyButton value={details} label="Copy deployment details" />
        </div>
      ) : null}
      {configuration ? (
        <div className="mt-4">
          <p className="text-sm">Rebuild configuration</p>
          <pre className="mt-2 overflow-x-auto font-mono text-sm">{configuration}</pre>
          <CopyButton value={configuration} label="Copy configuration" />
          <p className="mt-2 text-sm text-muted">These values are not applied until the application is rebuilt. Mainnet stays unconfigured.</p>
        </div>
      ) : null}
      {receipt?.matches && !allowAnother ? (
        <button type="button" className="mt-4 text-sm text-muted" onClick={() => setAllowAnother(true)}>
          I need to deploy a second registry
        </button>
      ) : null}
      {registrySettled && !receipt?.matches ? (
        <button type="button" className="mt-4 text-sm text-muted" onClick={() => setAllowAnother(true)}>
          I need to deploy a second registry
        </button>
      ) : null}
      {import.meta.env.DEV || purpose === "temporary" ? (
        <section className="mt-10 border-t border-border pt-8">
          <h2 className="text-sm font-medium">Release fixtures</h2>
          <p className="mt-2 text-sm text-muted">
            Two ReleaseNote deployments. They share runtime bytecode and have different addresses. Each one is a separate zero-value transaction. They hold no assets.
          </p>
          <button type="button" className="mt-3 text-sm text-muted" onClick={() => setShowFixtures((open) => !open)}>
            {showFixtures ? "Hide fixture deployment" : "Prepare fixture deployment"}
          </button>
          {showFixtures ? (
            <FixtureDeploy busy={busy} account={wallet.address} wrongChain={wrongChain} run={run} setPhase={setPhase} setError={setError} />
          ) : null}
        </section>
      ) : null}
    </div>
  );
}

function FixtureDeploy({
  busy,
  account,
  wrongChain,
  run,
  setPhase,
  setError,
}: {
  busy: boolean;
  account: Address | null;
  wrongChain: boolean;
  run: (task: () => Promise<void>) => Promise<void>;
  setPhase: (value: string) => void;
  setError: (value: string) => void;
}) {
  const [preview, setPreview] = useState<DeploymentPreview | null>(null);
  const [api, setApi] = useState<typeof import("@/lib/oakshield/chain/dev/fixtures") | null>(null);
  const [first, setFirst] = useState<FixtureReceipt | null>(null);
  const [second, setSecond] = useState<FixtureReceipt | null>(null);
  const [attemptA, setAttemptA] = useState<DeployAttempt | null>(null);
  const [attemptB, setAttemptB] = useState<DeployAttempt | null>(null);
  const [emptyA, setEmptyA] = useState(false);
  const [emptyB, setEmptyB] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void import("@/lib/oakshield/chain/dev/fixtures").then((mod) => {
      if (!cancelled) setApi(mod);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!api) return;
    const savedA = readFixtureAttempt("a");
    const savedB = readFixtureAttempt("b");
    const receiptA = readFixtureReceipt("a");
    const receiptB = readFixtureReceipt("b");
    if (savedA) setAttemptA(savedA);
    if (savedB) setAttemptB(savedB);
    if (receiptA) setFirst(api.storedFixture(receiptA));
    if (receiptB) setSecond(api.storedFixture(receiptB));
  }, [api]);

  async function review() {
    const provider = activeProvider();
    if (!provider || !account || !api) {
      setError("Connect a wallet on QIE Testnet first.");
      return;
    }
    await run(async () => {
      setPhase("Reading fixture cost");
      const next = await api.previewReleaseNote(provider);
      if ("error" in next) {
        setPreview(null);
        setError(next.error);
        return;
      }
      setPreview(next);
    });
  }

  async function deploy(slot: FixtureSlot) {
    const provider = activeProvider();
    if (!provider || !account || !preview || !api) return;
    if (preview.balance < preview.maxFee) {
      setError("The wallet does not have enough QIE for gas.");
      return;
    }
    await run(async () => {
      setPhase(slot === "a" ? "Awaiting approval for the first fixture" : "Awaiting approval for the second fixture");
      try {
        const next = await api.sendReleaseNote(provider, preview.account, slot, (nextPhase) => {
          setPhase(nextPhase === "awaiting-approval" ? "Awaiting approval" : "Confirming transaction");
        });
        if (slot === "a") {
          setFirst(next);
          setAttemptA(null);
        } else {
          setSecond(next);
          setAttemptB(null);
        }
      } catch (caught) {
        setAttemptA(readFixtureAttempt("a"));
        setAttemptB(readFixtureAttempt("b"));
        throw caught;
      }
    });
  }

  async function recover(slot: FixtureSlot, hash: Hex, predicted: Address | null) {
    if (!api) return;
    await run(async () => {
      setPhase("Recovering fixture receipt");
      const next = await api.recoverReleaseNote(slot, hash, predicted);
      if ("pending" in next) {
        setError("That fixture transaction is not confirmed yet. Do not deploy it again.");
        return;
      }
      if (slot === "a") {
        setFirst(next);
        setAttemptA(null);
      } else {
        setSecond(next);
        setAttemptB(null);
      }
    });
  }

  async function check(slot: FixtureSlot, predicted: Address) {
    if (!api) return;
    await run(async () => {
      setPhase("Checking predicted address");
      const next = await api.inspectReleaseNote(predicted);
      if ("empty" in next) {
        if (slot === "a") setEmptyA(true);
        else setEmptyB(true);
        setError("No fixture code is at the predicted address. If the wallet has no pending transaction, dismiss this attempt.");
        return;
      }
      if (slot === "a") setFirst(next);
      else setSecond(next);
      if (next.matches) {
        clearFixtureAttempt(slot);
        if (slot === "a") setAttemptA(null);
        else setAttemptB(null);
      }
    });
  }

  if (!api) return <p className="mt-3 text-sm text-muted">Loading</p>;

  return (
    <div className="mt-4">
      <p className="break-all font-mono text-sm text-muted">{api.EXPECTED_NOTE_RUNTIME_CODEHASH}</p>
      {account && !wrongChain ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="secondary" disabled={busy} onClick={() => void review()}>
            Review fixture
          </Button>
          <Button disabled={busy || !preview || Boolean(attemptA?.hash) || Boolean(first?.matches)} onClick={() => void deploy("a")}>
            Deploy first ReleaseNote
          </Button>
          <Button
            disabled={busy || !preview || !first?.matches || Boolean(attemptB?.hash) || Boolean(second?.matches)}
            onClick={() => void deploy("b")}
          >
            Deploy second ReleaseNote
          </Button>
        </div>
      ) : (
        <p className="mt-3 text-sm text-muted">Connect the same wallet on chain 1983 before deploying a fixture.</p>
      )}
      {preview ? <p className="mt-3 text-sm text-muted">Estimated cost for one fixture: {formatQie(preview.maxFee)}. Value 0.</p> : null}
      <Attempt
        label="First fixture"
        attempt={attemptA}
        busy={busy}
        onRecover={(hash) => void recover("a", hash, attemptA?.predicted ?? null)}
        onCheck={(predicted) => void check("a", predicted)}
        canDismiss={emptyA}
        onDismiss={() => {
          clearFixtureAttempt("a");
          setAttemptA(null);
          setEmptyA(false);
        }}
      />
      <Attempt
        label="Second fixture"
        attempt={attemptB}
        busy={busy}
        onRecover={(hash) => void recover("b", hash, attemptB?.predicted ?? null)}
        onCheck={(predicted) => void check("b", predicted)}
        canDismiss={emptyB}
        onDismiss={() => {
          clearFixtureAttempt("b");
          setAttemptB(null);
          setEmptyB(false);
        }}
      />
      {first ? (
        <Outcome
          title={first.matches ? "First ReleaseNote deployed" : "First fixture needs review"}
          body={first.matches ? "Runtime bytecode matches the reviewed ReleaseNote artifact." : "Do not use this address as a release fixture."}
          addressLabel="First address"
          receipt={first}
        />
      ) : null}
      {second ? (
        <Outcome
          title={second.matches ? "Second ReleaseNote deployed" : "Second fixture needs review"}
          body={
            second.matches && first?.matches && first.address && second.address && first.address !== second.address && first.codehash === second.codehash
              ? "The runtime fingerprints match. The addresses do not."
              : second.matches
                ? "Runtime bytecode matches the reviewed ReleaseNote artifact."
                : "Do not use this address as a release fixture."
          }
          addressLabel="Second address"
          receipt={second}
        />
      ) : null}
    </div>
  );
}

function Attempt({
  label,
  attempt,
  busy,
  onRecover,
  onCheck,
  canDismiss,
  onDismiss,
}: {
  label: string;
  attempt: DeployAttempt | null;
  busy: boolean;
  onRecover: (hash: Hex) => void;
  onCheck: (predicted: Address) => void;
  canDismiss: boolean;
  onDismiss: () => void;
}) {
  if (!attempt) return null;
  return (
    <div className="mt-4">
      <p className="text-sm">{label} was not confirmed in this window.</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {attempt.hash ? (
          <Button variant="secondary" disabled={busy} onClick={() => onRecover(attempt.hash as Hex)}>
            Recover {label.toLowerCase()}
          </Button>
        ) : attempt.predicted ? (
          <>
            <Button variant="secondary" disabled={busy} onClick={() => onCheck(attempt.predicted as Address)}>
              Check predicted address
            </Button>
            {canDismiss ? (
              <Button variant="ghost" disabled={busy} onClick={onDismiss}>
                Dismiss rejected attempt
              </Button>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}
