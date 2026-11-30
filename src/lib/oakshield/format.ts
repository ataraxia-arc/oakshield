import { formatUnits } from "viem";

export function shortAddress(value: string): string {
  if (value.length < 12) return value;
  return `${value.slice(0, 6)}…${value.slice(-4)}`;
}

export function formatWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date);
}

export function verificationPath(id: string): string {
  return `/verify?q=${encodeURIComponent(id)}`;
}

export function absoluteVerificationUrl(id: string): string {
  const path = verificationPath(id);
  if (typeof window === "undefined") return path;
  return `${window.location.origin}${path}`;
}

/** Shows a nonzero fee even when it is smaller than 0.000001 QIE. */
export function formatQie(value: bigint): string {
  if (value <= 0n) return "0 QIE";
  const [whole, fraction = ""] = formatUnits(value, 18).split(".");
  const trimmed = fraction.replace(/0+$/, "");
  if (!trimmed) return `${whole} QIE`;
  const first = trimmed.search(/[1-9]/);
  if (first >= 6) return `${whole}.${trimmed} QIE`;
  const shown = trimmed.slice(0, 6).replace(/0+$/, "");
  return `${whole}.${shown} QIE`;
}
