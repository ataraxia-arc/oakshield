import { createFileRoute } from "@tanstack/react-router";

import { ChainPublishPanel } from "@/components/chain/publish-panel";
import { useAppMode } from "@/components/chain/mode";

export const Route = createFileRoute("/app/publish")({
  head: () => ({ meta: [{ title: "Publish — Oakshield" }] }),
  component: PublishPage,
});

function PublishPage() {
  const { ready } = useAppMode();
  return (
    <main id="main" className="mx-auto max-w-6xl px-5 py-8">
      {!ready ? <div className="skeleton h-48" /> : <ChainPublishPanel />}
    </main>
  );
}
