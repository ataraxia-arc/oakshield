import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/ops/d/$gate")({
  head: () => ({
    meta: [
      { title: "Not available — Oakshield" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ClosedDeployRoute,
});

function ClosedDeployRoute() {
  return (
    <main id="main" className="mx-auto max-w-xl px-5 py-16">
      <h1 className="text-xl font-medium tracking-tight">Not available</h1>
      <p className="mt-3 text-sm text-muted">
        Deployment from this page is closed. The public application does not create contracts.
      </p>
    </main>
  );
}
