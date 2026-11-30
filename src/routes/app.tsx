import { createFileRoute, Outlet } from "@tanstack/react-router";

import { WorkspaceNav } from "@/components/chrome/header";

export const Route = createFileRoute("/app")({
  component: WorkspaceLayout,
});

function WorkspaceLayout() {
  return (
    <div>
      <WorkspaceNav />
      <Outlet />
    </div>
  );
}
