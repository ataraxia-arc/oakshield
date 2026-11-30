import { Command } from "cmdk";
import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { useChrome } from "@/lib/oakshield/chrome";

export function CommandMenu() {
  const open = useChrome((state) => state.commandOpen);
  const setOpen = useChrome((state) => state.setCommandOpen);
  const navigate = useNavigate();

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        const chrome = useChrome.getState();
        chrome.setCommandOpen(!chrome.commandOpen);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function go(to: string) {
    setOpen(false);
    void navigate({ href: to });
  }

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="Command menu"
      overlayClassName="command-overlay"
      contentClassName="command-content"
    >
      <Command.Input placeholder="Search pages" />
      <Command.List>
        <Command.Empty>No matches.</Command.Empty>
        <Command.Group heading="Go to">
          <Command.Item onSelect={() => go("/")}>Overview</Command.Item>
          <Command.Item onSelect={() => go("/verify")}>Verify a release</Command.Item>
          <Command.Item onSelect={() => go("/app")}>Registry</Command.Item>
          <Command.Item onSelect={() => go("/app/releases")}>Releases</Command.Item>
          <Command.Item onSelect={() => go("/app/publish")}>Publish a release</Command.Item>
          <Command.Item onSelect={() => go("/docs")}>Developers</Command.Item>
          <Command.Item onSelect={() => go("/app/settings")}>Settings</Command.Item>
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}
