import { createFileRoute } from "@tanstack/react-router";

import { ChainVerifyPanel } from "@/components/chain/verify-panel";

export const Route = createFileRoute("/verify/")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q : "",
  }),
  head: () => ({ meta: [{ title: "Verify a release — Oakshield" }] }),
  component: VerifyPage,
});

function VerifyPage() {
  const search = Route.useSearch();
  return (
    <main id="main" className="mx-auto max-w-3xl px-5 py-8">
      <ChainVerifyPanel initialQuery={search.q} />
    </main>
  );
}
