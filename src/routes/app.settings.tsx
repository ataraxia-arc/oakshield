import { createFileRoute, Link } from "@tanstack/react-router";

import { ThemeToggle } from "@/components/chrome/theme-toggle";
import { useAppMode } from "@/components/chain/mode";
import { configuredRegistry } from "@/lib/oakshield/chain/config";
import { useChainWallet } from "@/lib/oakshield/chain/wallet";
import { writeAppMode, type AppMode } from "@/lib/oakshield/mode";

export const Route = createFileRoute("/app/settings")({
  head: () => ({ meta: [{ title: "Settings — Oakshield" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { mode, ready } = useAppMode();
  const testnetRegistry = configuredRegistry(1983);
  const mainnetRegistry = configuredRegistry(1990);
  const wallet = useChainWallet();

  return (
    <main id="main" className="mx-auto max-w-2xl px-5 py-8">
      <h1 className="text-xl font-medium tracking-tight">Settings</h1>
      <section className="mt-8">
        <h2 className="text-sm font-medium">Appearance</h2>
        <div className="mt-3 flex items-center gap-2">
          <ThemeToggle />
          <p className="text-sm text-muted">Saved on this device.</p>
        </div>
      </section>
      <section className="mt-8">
        <h2 className="text-sm font-medium">Network</h2>
        <p className="mt-2 text-sm text-muted">
          Mainnet is the production network. Testnet is a separate developer network. Neither falls back to the other.
        </p>
        <div className="mt-3 space-y-2">
          <ModeChoice id="mode-mainnet" mode="mainnet" current={ready ? mode : "mainnet"} title="QIE Mainnet" detail={mainnetRegistry ? "Chain 1990. Registry configured." : "Chain 1990. Registry not yet deployed."} onSelect={wallet.ensureChain} />
        </div>
        <details className="mt-4">
          <summary className="cursor-pointer text-sm text-muted">Developer network</summary>
          <div className="mt-2">
            <ModeChoice id="mode-testnet" mode="testnet" current={ready ? mode : "mainnet"} title="QIE Testnet" detail="Chain 1983. Separate from mainnet." onSelect={wallet.ensureChain} />
          </div>
        </details>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Testnet registry</dt>
            <dd className="break-all text-right font-mono">{testnetRegistry ?? "Not configured"}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Mainnet registry</dt>
            <dd className="break-all text-right font-mono">{mainnetRegistry ?? "Not configured"}</dd>
          </div>
        </dl>
      </section>
      {import.meta.env.DEV ? (
        <section className="mt-8">
          <h2 className="text-sm font-medium">Development</h2>
          <p className="mt-2 text-sm text-muted">
            Deploy the reviewed registry from your own wallet. This action is not included in the public build.
          </p>
          <Link to="/dev/deploy" className="mt-3 inline-flex h-11 items-center text-sm">
            Deploy registry
          </Link>
        </section>
      ) : null}
    </main>
  );
}

function ModeChoice({
  id,
  mode,
  current,
  title,
  detail,
  onSelect,
}: {
  id: string;
  mode: AppMode;
  current: AppMode;
  title: string;
  detail: string;
  onSelect: (chainId: number) => Promise<boolean>;
}) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-3 rounded-lg border border-border px-3 py-3">
      <input
        id={id}
        type="radio"
        name="oakshield-mode"
        className="mt-1"
        checked={current === mode}
        onChange={() => {
          writeAppMode(mode);
          if (mode === "testnet") void onSelect(1983);
          if (mode === "mainnet") void onSelect(1990);
        }}
      />
      <span>
        <span className="block text-sm font-medium">{title}</span>
        <span className="block text-sm text-muted">{detail}</span>
      </span>
    </label>
  );
}
