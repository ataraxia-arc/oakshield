import { createFileRoute } from "@tanstack/react-router";

import { ChainOverview } from "@/components/chain/overview-panel";
import { useAppMode } from "@/components/chain/mode";

export const Route = createFileRoute("/app/")({
  head: () => ({ meta: [{ title: "Registry — Oakshield" }] }),
  component: OverviewPage,
});

function OverviewPage() {
  const { ready } = useAppMode();
  return (
    <main id="main" className="mx-auto max-w-6xl px-5 py-8">
      {!ready ? <div className="skeleton h-40" /> : <ChainOverview />}
    </main>
  );
}
