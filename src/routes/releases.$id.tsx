import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/releases/$id")({
  head: () => ({ meta: [{ title: "Release — Oakshield" }] }),
  component: ReleasePage,
});

function ReleasePage() {
  return (
    <main id="main" className="mx-auto max-w-xl px-5 py-16">
      <h1 className="text-xl font-medium tracking-tight">Use a verification link</h1>
      <p className="mt-3 text-sm text-muted">
        Release records are read from the selected registry. This address is not a chain verification link.
      </p>
      <Link to="/verify" search={{ q: "" }} className="mt-6 inline-flex h-11 items-center text-sm">
        Verify a release
      </Link>
    </main>
  );
}
