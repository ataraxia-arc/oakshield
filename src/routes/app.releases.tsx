import { createFileRoute } from "@tanstack/react-router";

import { useAppMode } from "@/components/chain/mode";
import { ChainReleasePanel } from "@/components/chain/releases-panel";

export const Route = createFileRoute("/app/releases")({
  head: () => ({ meta: [{ title: "Releases — Oakshield" }] }),
  component: ReleasesPage,
});

function ReleasesPage() {
  const { ready } = useAppMode();
  return (
    <main id="main" className="mx-auto max-w-6xl px-5 py-8">
      {!ready ? <div className="skeleton h-40" /> : <ChainReleasePanel />}
    </main>
  );
}
