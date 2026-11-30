import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type ComponentType } from "react";

export const Route = createFileRoute("/dev/deploy")({
  head: () => ({
    meta: [{ title: import.meta.env.DEV ? "Deploy registry — Oakshield" : "Not available — Oakshield" }],
  }),
  component: DeployRoute,
});

function DeployRoute() {
  const [Panel, setPanel] = useState<ComponentType | null>(null);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    let cancelled = false;
    void (async () => {
      const [panel, creation, notes, deploy, fixtures] = await Promise.all([
        import("@/components/chain/dev-deploy"),
        import("@/lib/oakshield/chain/dev/registry-creation"),
        import("@/lib/oakshield/chain/dev/note-creation"),
        import("@/lib/oakshield/chain/dev/deploy"),
        import("@/lib/oakshield/chain/dev/fixtures"),
      ]);
      deploy.armRegistryBytecode(creation.REGISTRY_CREATION_BYTECODE);
      fixtures.armNoteBytecode(notes.NOTE_CREATION_BYTECODE);
      if (!cancelled) setPanel(() => panel.DevDeploy);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!import.meta.env.DEV) {
    return (
      <main id="main" className="mx-auto max-w-xl px-5 py-16">
        <h1 className="text-xl font-medium tracking-tight">Not available</h1>
        <p className="mt-3 text-sm text-muted">Registry deployment is not part of the public application.</p>
      </main>
    );
  }

  return (
    <main id="main" className="mx-auto max-w-3xl px-5 py-8">
      {Panel ? <Panel /> : <p className="text-sm text-muted">Loading</p>}
    </main>
  );
}
