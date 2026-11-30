import * as Dialog from "@radix-ui/react-dialog";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, Search, X } from "lucide-react";
import { useState } from "react";

import { Wordmark } from "@/components/brand/logo";
import { CommandMenu } from "@/components/chrome/command-menu";
import { ThemeToggle } from "@/components/chrome/theme-toggle";
import { WalletButton, WalletDialog } from "@/components/chrome/wallet-dialog";
import { useAppMode } from "@/components/chain/mode";
import { configuredRegistry } from "@/lib/oakshield/chain/config";
import { useChrome } from "@/lib/oakshield/chrome";
import { cn } from "@/lib/utils";

const LINKS = [
  { to: "/", label: "Overview" },
  { to: "/verify", label: "Verify" },
  { to: "/app", label: "Registry" },
  { to: "/docs", label: "Developers" },
] as const;

function active(pathname: string, to: string) {
  if (to === "/") return pathname === "/";
  if (to === "/app") return pathname === "/app" || pathname.startsWith("/app/");
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function SiteHeader() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const setCommandOpen = useChrome((state) => state.setCommandOpen);
  const { mode, ready } = useAppMode();
  const [menu, setMenu] = useState(false);
  const modeLabel = !ready ? "" : mode === "testnet" ? "Testnet" : "Mainnet";

  return (
    <>
      <header className="nav-blur sticky top-0 z-30 border-b border-border">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-5">
          <Wordmark />
          <nav className="ml-6 hidden items-center gap-1 md:flex" aria-label="Primary">
            {LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={cn(
                  "inline-flex h-11 items-center rounded-md px-3 text-sm",
                  active(pathname, link.to) ? "text-foreground" : "text-muted hover:text-foreground",
                )}
                aria-current={active(pathname, link.to) ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              className="inline-flex size-11 items-center justify-center rounded-md text-foreground hover:bg-elevated"
              aria-label="Open command menu"
              onClick={() => setCommandOpen(true)}
            >
              <Search className="size-4" aria-hidden="true" />
            </button>
            <span className="hidden md:inline-flex">
              <ThemeToggle />
            </span>
            <WalletButton />
            {modeLabel ? <span className="text-sm text-muted">{modeLabel}</span> : null}
            <button
              type="button"
              className="inline-flex size-11 items-center justify-center rounded-md md:hidden"
              aria-label="Open menu"
              onClick={() => setMenu(true)}
            >
              <Menu className="size-4" />
            </button>
          </div>
        </div>
      </header>
      <Dialog.Root open={menu} onOpenChange={setMenu}>
        <Dialog.Portal>
          <Dialog.Overlay className="modal-overlay md:hidden" />
          <Dialog.Content className="sheet-content md:hidden" aria-describedby={undefined}>
            <div className="flex items-center justify-between">
              <Dialog.Title className="text-sm font-medium">Menu</Dialog.Title>
              <Dialog.Close className="inline-flex size-11 items-center justify-center" aria-label="Close menu">
                <X className="size-4" />
              </Dialog.Close>
            </div>
            <nav className="mt-4 grid" aria-label="Mobile">
              {LINKS.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMenu(false)}
                  className="flex h-11 items-center text-sm"
                  aria-current={active(pathname, link.to) ? "page" : undefined}
                >
                  {link.label}
                </Link>
              ))}
              <Link to="/app" onClick={() => setMenu(false)} className="flex h-11 items-center text-sm">
                Open app
              </Link>
            </nav>
            <div className="mt-4 flex items-center gap-2">
              <ThemeToggle />
              <span className="text-sm text-muted">{modeLabel ? `${modeLabel} · Theme` : "Theme"}</span>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <WalletDialog />
      <CommandMenu />
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-muted sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-medium text-foreground">Oakshield</p>
          <p className="mt-1 max-w-md">Trust the origin. Verify the release.</p>
        </div>
        <p className="max-w-sm">
          Built on QIE. Not affiliated with or endorsed by QIE.{" "}
          {configuredRegistry(1990) ? "Mainnet uses its configured registry." : "Mainnet registry not yet deployed."}
        </p>
      </div>
    </footer>
  );
}

export function WorkspaceNav() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const items = [
    { to: "/app", label: "Overview", exact: true },
    { to: "/app/releases", label: "Releases", exact: false },
    { to: "/app/publish", label: "Publish", exact: false },
    { to: "/app/settings", label: "Settings", exact: false },
  ] as const;

  return (
    <div className="border-b border-border">
      <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-5" aria-label="Workspace">
        {items.map((item) => {
          const current = item.exact ? pathname === item.to : pathname === item.to || pathname.startsWith(`${item.to}/`);
          return (
            <Link
              key={item.to}
              to={item.to}
              aria-current={current ? "page" : undefined}
              className={cn(
                "inline-flex h-11 shrink-0 items-center border-b-2 px-2 text-sm",
                current ? "border-accent text-foreground" : "border-transparent text-muted",
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
