import { createFileRoute } from "@tanstack/react-router";

import { ChainVerifyPanel } from "@/components/chain/verify-panel";
import { parseChainVerificationLink } from "@/lib/oakshield/chain/links";

export const Route = createFileRoute("/verify/$chainId/$registry/$releaseId")({
  head: () => ({ meta: [{ title: "Verify a release — Oakshield" }] }),
  component: ChainLinkPage,
});

function ChainLinkPage() {
  const params = Route.useParams();
  const link = parseChainVerificationLink(`/verify/${params.chainId}/${params.registry}/${params.releaseId}`);
  return (
    <main id="main" className="mx-auto max-w-3xl px-5 py-8">
      {link ? <ChainVerifyPanel preset={link} /> : <p className="text-sm text-danger">This verification link is not in a supported form.</p>}
    </main>
  );
}
