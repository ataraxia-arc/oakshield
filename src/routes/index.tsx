import { createFileRoute } from "@tanstack/react-router";

import { HomePage } from "@/components/landing/home";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [{ title: "Oakshield — Trust the origin. Verify the release." }],
  }),
  component: HomePage,
});
