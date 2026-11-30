import { RELEASE_LIMITATIONS } from "./limitations.ts";
import type {
  NetworkId,
  Release,
  VerificationCheck,
  VerificationResult,
  Verdict,
} from "./types.ts";

export type ParsedInput =
  | { type: "empty" }
  | { type: "invalid" }
  | { type: "release"; id: string }
  | { type: "address"; address: string };

export type VerifyOutcome =
  | { kind: "invalid"; message: string; result: VerificationResult }
  | { kind: "not_found"; query: string; result: VerificationResult }
  | { kind: "choices"; address: string; releases: Release[] }
  | { kind: "report"; result: VerificationResult };

const RELEASE_ID = /^oak_rel_[a-z0-9_]{3,80}$/;
const ADDRESS = /^0x[a-f0-9]{40}$/;

export function parseVerificationInput(raw: string): ParsedInput {
  const value = raw.trim();
  if (!value) return { type: "empty" };

  let candidate = value;
  if (value.startsWith("http://") || value.startsWith("https://") || value.startsWith("/")) {
    try {
      const url = value.startsWith("/")
        ? new URL(value, "https://oakshield.local")
        : new URL(value);
      const query = url.searchParams.get("q");
      if (query) {
        candidate = query.trim();
      } else {
        const parts = url.pathname.split("/").filter(Boolean);
        const releaseIndex = parts.indexOf("releases");
        if (releaseIndex >= 0 && parts[releaseIndex + 1]) {
          candidate = decodeURIComponent(parts[releaseIndex + 1] ?? "");
        }
      }
    } catch {
      return { type: "invalid" };
    }
  }

  const normalized = candidate.trim().toLowerCase();
  if (RELEASE_ID.test(normalized)) return { type: "release", id: normalized };
  if (ADDRESS.test(normalized)) return { type: "address", address: normalized };
  return { type: "invalid" };
}

function emptyResult(
  verdict: Verdict,
  title: string,
  summary: string,
  verifiedAt: string,
): VerificationResult {
  return {
    verdict,
    title,
    summary,
    release: null,
    checks: [],
    verifiedAt,
    simulated: true,
    limitations: [...RELEASE_LIMITATIONS],
  };
}

export function evaluateRelease(
  release: Release,
  targetNetworkId: NetworkId,
  verifiedAt: string,
): VerificationResult {
  const limitations = [...RELEASE_LIMITATIONS];
  if (!release.verificationAvailable) {
    return {
      verdict: "verification_unavailable",
      title: "Verification unavailable",
      summary: "The release record was found, but this check cannot be completed.",
      release,
      verifiedAt,
      simulated: true,
      limitations,
      checks: [
        {
          id: "availability",
          label: "Verification service",
          state: "fail",
          detail: "Simulated verification is marked unavailable for this record.",
        },
      ],
    };
  }

  const publisherOk = release.publisher.established;
  const typeOk = release.contractType === "standard";
  const networkOk = release.network.id === targetNetworkId;
  const fingerprintOk = release.fingerprint.recorded === release.fingerprint.observed;
  const active = release.status === "active";

  const checks: VerificationCheck[] = [
    {
      id: "publisher",
      label: "Publisher identity",
      state: publisherOk ? "pass" : "fail",
      detail: publisherOk
        ? `${release.publisher.name} is an established publisher in this demo.`
        : "The wallet on this record is not an established publisher. A contract address does not prove who published it.",
    },
    {
      id: "contract_type",
      label: "Contract type",
      state: typeOk ? "pass" : "fail",
      detail: typeOk
        ? "Standard, non-upgradeable contract. Inside the initial integrity scope."
        : "Proxy and upgradeable contracts are not covered by the initial integrity check.",
    },
    {
      id: "network",
      label: "Network",
      state: networkOk ? "pass" : "fail",
      detail: networkOk
        ? `Recorded on ${release.network.name}.`
        : `Recorded on ${release.network.name}, not the network selected for this check.`,
    },
    {
      id: "fingerprint",
      label: "Deployment fingerprint",
      state: !typeOk ? "info" : fingerprintOk ? "pass" : "fail",
      detail: !typeOk
        ? "Not used for the verdict. This contract type is outside the initial scope."
        : fingerprintOk
          ? "Recorded and observed fingerprints match."
          : "Recorded and observed fingerprints differ.",
    },
    {
      id: "status",
      label: "Release status",
      state: active ? "pass" : "fail",
      detail: active
        ? "The publisher currently endorses this release."
        : "The publisher revoked this release. It is not the current endorsement.",
    },
  ];

  let verdict: Verdict = "release_verified";
  let title = "Release verified";
  let summary = "The supported checks match this release record.";

  if (!publisherOk) {
    verdict = "publisher_not_established";
    title = "Publisher not established";
    summary = "This record names a wallet, but that wallet is not an established publisher.";
  } else if (!typeOk) {
    verdict = "unsupported_contract_type";
    title = "Unsupported contract type";
    summary = "Integrity verification currently covers standard, non-upgradeable contracts only.";
  } else if (!networkOk) {
    verdict = "incorrect_network";
    title = "Incorrect network";
    summary = "This release was recorded on a different network from the one selected for this check.";
  } else if (!active) {
    verdict = "release_revoked";
    title = "Release revoked";
    summary = "The publisher no longer endorses this release.";
  } else if (!fingerprintOk) {
    verdict = "integrity_mismatch";
    title = "Integrity mismatch";
    summary = "The observed deployment fingerprint does not match the release record.";
  }

  return {
    verdict,
    title,
    summary,
    release,
    checks,
    verifiedAt,
    simulated: true,
    limitations,
  };
}

export function releasesForContract(releases: Release[], address: string): Release[] {
  const normalized = address.toLowerCase();
  return releases
    .filter((release) => release.contractAddress === normalized)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function verifyQuery(
  query: string,
  releases: Release[],
  targetNetworkId: NetworkId,
  verifiedAt: string,
): VerifyOutcome {
  const parsed = parseVerificationInput(query);
  if (parsed.type === "empty") {
    const result = emptyResult(
      "invalid_input",
      "Enter a release to check",
      "Use a release ID, a verification link, or a contract address.",
      verifiedAt,
    );
    return { kind: "invalid", message: result.summary, result };
  }
  if (parsed.type === "invalid") {
    const result = emptyResult(
      "invalid_input",
      "Input not recognized",
      "That does not look like a release ID, verification link, or contract address.",
      verifiedAt,
    );
    return { kind: "invalid", message: result.summary, result };
  }
  if (parsed.type === "release") {
    const release = releases.find((item) => item.id === parsed.id);
    if (!release) {
      const result = emptyResult(
        "release_not_found",
        "Release not found",
        "No simulated release record matches that identifier.",
        verifiedAt,
      );
      return { kind: "not_found", query: parsed.id, result };
    }
    return { kind: "report", result: evaluateRelease(release, targetNetworkId, verifiedAt) };
  }

  const matches = releasesForContract(releases, parsed.address);
  if (matches.length === 0) {
    const result = emptyResult(
      "release_not_found",
      "Release not found",
      "No simulated release record matches that contract address.",
      verifiedAt,
    );
    return { kind: "not_found", query: parsed.address, result };
  }
  if (matches.length > 1) return { kind: "choices", address: parsed.address, releases: matches };
  const only = matches[0];
  if (!only) {
    const result = emptyResult(
      "release_not_found",
      "Release not found",
      "No simulated release record matches that contract address.",
      verifiedAt,
    );
    return { kind: "not_found", query: parsed.address, result };
  }
  return { kind: "report", result: evaluateRelease(only, targetNetworkId, verifiedAt) };
}
