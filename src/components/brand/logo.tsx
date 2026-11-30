import { Link } from "@tanstack/react-router";

import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-7", className)} aria-hidden="true">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M16 2.6 26.8 7v9.7c0 6.4-4.5 11.2-10.8 13.6C9.7 27.9 5.2 23.1 5.2 16.7V7L16 2.6Zm0 7.2a4.3 4.3 0 1 0 .01 8.6 4.3 4.3 0 0 0-.01-8.6Z"
      />
      <circle cx="16" cy="14.1" r="1.55" fill="var(--accent)" />
      <path d="M16 18.7v5.1" stroke="var(--ok)" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn("inline-flex items-center gap-2 text-foreground", className)} aria-label="Oakshield home">
      <LogoMark />
      <span className="text-sm font-medium tracking-tight">Oakshield</span>
    </Link>
  );
}
