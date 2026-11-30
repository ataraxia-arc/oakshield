import { CHAIN_LIMITATIONS } from "../limitations.ts";
import { networkById } from "../networks.ts";
import type { NetworkId, Release, VerificationCheck, VerificationResult, Verdict } from "../types.ts";
import { bytecodeIsEmpty, runtimeCodehash } from "./fingerprint.ts";
import { explorerAddressUrl, explorerTxUrl } from "./networks.ts";
import type { ProxyDetection } from "./proxy.ts";
import { zeroAddress, type Address, type Hex } from "viem";

export interface ObservedRelease {
  releaseId: Hex;
  projectId: Hex;
  namespace: string;
  version: string;
  publisher: Address;
  deployment: Address;
  runtimeCodehash: Hex;
  manifestHash: Hex;
  publishedAt: number;
  revokedAt: number;
  exists: boolean;
}

export interface ChainObservation {
  /** Chain the user selected for this check. */
  modeChainId: number;
  /** Chain named by the verification link or the active workspace mode. */
  recordChainId: number;
  configuredRegistry: Address | null;
  registryTrusted: boolean;
  release: ObservedRelease | null;
  expectedPublisher: Address | null;
  candidateDeployment: Address | null;
  observedBytecode: Hex | null;
  proxy: ProxyDetection;
  blockNumber: bigint | null;
  rpcError: string | null;
  /** null when there is no commitment or the body could not be rebuilt. */
  manifestMatches: boolean | null;
  verifiedAt: string;
  transactionHash: Hex | null;
  revocationHash?: Hex | null;
}

const ZERO_HASH = "0x0000000000000000000000000000000000000000000000000000000000000000";

function networkIdFor(chainId: number): NetworkId {
  if (chainId === 1990) return "qie-mainnet";
  if (chainId === 1983) return "qie-testnet";
  return "other";
}

function check(id: string, label: string, state: VerificationCheck["state"], detail: string): VerificationCheck {
  return { id, label, state, detail };
}

function result(
  verdict: Verdict,
  title: string,
  summary: string,
  observation: ChainObservation,
  checks: VerificationCheck[],
  release: Release | null,
): VerificationResult {
  const registry = observation.configuredRegistry ?? zeroAddress;
  return {
    verdict,
    title,
    summary,
    release,
    checks,
    verifiedAt: observation.verifiedAt,
    simulated: false,
    limitations: [...CHAIN_LIMITATIONS],
    evidence: {
      chainId: observation.recordChainId,
      registry,
      releaseId: observation.release?.releaseId ?? ZERO_HASH,
      blockNumber: observation.blockNumber?.toString() ?? null,
      recordedFingerprint: observation.release?.runtimeCodehash ?? null,
      observedFingerprint: observation.observedBytecode ? runtimeCodehash(observation.observedBytecode) : null,
      explorerUrl: observation.release ? explorerAddressUrl(observation.recordChainId, observation.release.deployment) : null,
      transactionHash: observation.transactionHash,
      revocationHash: observation.revocationHash ?? null,
    },
  };
}

function toRelease(observation: ChainObservation, observed: Hex | null, proxy: boolean): Release | null {
  const record = observation.release;
  if (!record?.exists) return null;
  const network = networkById(networkIdFor(observation.recordChainId));
  return {
    id: record.releaseId,
    project: { id: record.projectId, name: record.namespace || "Unnamed project" },
    publisher: {
      id: record.publisher.toLowerCase(),
      name: "Publisher wallet",
      address: record.publisher.toLowerCase(),
      established: false,
    },
    version: record.version,
    description: "",
    network,
    contractAddress: record.deployment.toLowerCase(),
    contractType: proxy ? "proxy" : "standard",
    fingerprint: {
      algorithm: "keccak256-runtime",
      recorded: record.runtimeCodehash,
      observed: observed ? runtimeCodehash(observed) : record.runtimeCodehash,
    },
    status: record.revokedAt === 0 ? "active" : "revoked",
    publishedAt: new Date(record.publishedAt * 1000).toISOString(),
    ...(record.revokedAt ? { revokedAt: new Date(record.revokedAt * 1000).toISOString() } : {}),
    verificationAvailable: true,
    simulated: false,
  };
}

function headline(failed: Set<string>, publisherUnconfirmed: boolean): { verdict: Verdict; title: string; summary: string } {
  if (failed.has("configuration") || failed.has("rpc")) {
    return {
      verdict: "verification_unavailable",
      title: "Verification unavailable",
      summary: "The check could not be completed against the configured registry.",
    };
  }
  if (failed.has("network") || failed.has("registry")) {
    return {
      verdict: "incorrect_network",
      title: "Incorrect network",
      summary: "This reference does not match the network and registry selected for the check.",
    };
  }
  if (failed.has("existence")) {
    return {
      verdict: "release_not_found",
      title: "Release not found",
      summary: "No release with this identifier is stored in the configured registry.",
    };
  }
  if (failed.has("scope")) {
    return {
      verdict: "unsupported_contract_type",
      title: "Unsupported deployment",
      summary: "A recognized proxy pattern was found. This version does not treat that bytecode as an integrity proof.",
    };
  }
  if (failed.has("address")) {
    return {
      verdict: "address_mismatch",
      title: "Address mismatch",
      summary: "The deployment address you supplied is not the address on the release record.",
    };
  }
  if (failed.has("fingerprint") || failed.has("manifest")) {
    return {
      verdict: "integrity_mismatch",
      title: "Fingerprint mismatch",
      summary: "The observed runtime bytecode or manifest commitment does not match the release record.",
    };
  }
  if (failed.has("status")) {
    return {
      verdict: "release_revoked",
      title: "Release revoked",
      summary: "The publisher revoked this endorsement. The target contract was not modified.",
    };
  }
  if (failed.has("publisher")) {
    return {
      verdict: "publisher_mismatch",
      title: "Publisher mismatch",
      summary: "The publisher on the record is not the publisher address you supplied.",
    };
  }
  if (publisherUnconfirmed) {
    return {
      verdict: "publisher_unconfirmed",
      title: "Publisher unconfirmed",
      summary: "The runtime bytecode matches this release record. No independent publisher address was supplied, so the intended publisher is unconfirmed.",
    };
  }
  return {
    verdict: "release_verified",
    title: "Release integrity verified",
    summary: "The observed runtime bytecode matches the release record, and the publisher matches the address you supplied.",
  };
}

export function evaluateChainObservation(observation: ChainObservation): VerificationResult {
  const failed = new Set<string>();
  const checks: VerificationCheck[] = [];

  if (!observation.configuredRegistry) {
    failed.add("configuration");
    checks.push(check("configuration", "Registry configuration", "fail", "No Oakshield registry address is configured for this network."));
    return result(headline(failed, false).verdict, headline(failed, false).title, headline(failed, false).summary, observation, checks, null);
  }

  if (observation.recordChainId !== observation.modeChainId) {
    failed.add("network");
    checks.push(
      check(
        "network",
        "Network",
        "fail",
        `This reference is for chain ${observation.recordChainId}. The selected check is chain ${observation.modeChainId}.`,
      ),
    );
  } else {
    checks.push(check("network", "Network", "pass", `Chain ${observation.modeChainId}.`));
  }

  if (!observation.registryTrusted) {
    failed.add("registry");
    checks.push(
      check(
        "registry",
        "Registry",
        "fail",
        "The registry is missing, or its bytecode is not the Oakshield registry. An untrusted address was not queried.",
      ),
    );
  } else {
    checks.push(check("registry", "Registry", "pass", observation.configuredRegistry));
  }

  if (observation.rpcError) {
    failed.add("rpc");
    checks.push(check("rpc", "Chain read", "fail", observation.rpcError));
  }

  if (failed.has("network") || failed.has("registry") || failed.has("rpc")) {
    const picked = headline(failed, false);
    return result(picked.verdict, picked.title, picked.summary, observation, checks, null);
  }

  if (!observation.release?.exists) {
    failed.add("existence");
    checks.push(check("existence", "Release record", "fail", "The registry has no release with this identifier."));
    const picked = headline(failed, false);
    return result(picked.verdict, picked.title, picked.summary, observation, checks, null);
  }

  const record = observation.release;
  checks.push(check("existence", "Release record", "pass", `${record.namespace} ${record.version}`));

  if (observation.proxy.detected) {
    failed.add("scope");
    checks.push(check("scope", "Deployment scope", "fail", observation.proxy.reason ?? "A recognized proxy pattern was found."));
  } else {
    checks.push(
      check(
        "scope",
        "Deployment scope",
        "pass",
        "No EIP-1167 or EIP-1967 proxy pattern was found. That does not prove the contract is immutable.",
      ),
    );
  }

  const candidate = observation.candidateDeployment?.toLowerCase();
  const recorded = record.deployment.toLowerCase();
  if (candidate && candidate !== recorded) {
    failed.add("address");
    checks.push(check("address", "Deployment address", "fail", "The candidate address is not the recorded deployment."));
  } else if (candidate) {
    checks.push(check("address", "Deployment address", "pass", "The candidate address matches the recorded deployment."));
  } else {
    checks.push(check("address", "Deployment address", "pass", "Runtime bytecode was read from the recorded deployment."));
  }

  if (observation.proxy.detected) {
    checks.push(check("fingerprint", "Runtime bytecode", "info", "Not used as an integrity proof for a recognized proxy."));
  } else if (bytecodeIsEmpty(observation.observedBytecode)) {
    failed.add("fingerprint");
    checks.push(check("fingerprint", "Runtime bytecode", "fail", "The recorded deployment has no runtime bytecode at the evidence block."));
  } else {
    const observed = runtimeCodehash(observation.observedBytecode as Hex);
    if (observed.toLowerCase() === record.runtimeCodehash.toLowerCase()) {
      checks.push(
        check(
          "fingerprint",
          "Runtime bytecode",
          "pass",
          candidate && candidate !== recorded
            ? "The candidate has the same runtime hash. It is still a different deployment."
            : "The observed Keccak-256 runtime hash matches the record.",
        ),
      );
    } else {
      failed.add("fingerprint");
      checks.push(check("fingerprint", "Runtime bytecode", "fail", "The observed runtime hash differs from the hash recorded at publication."));
    }
  }

  if (record.manifestHash === ZERO_HASH) {
    checks.push(check("manifest", "Manifest commitment", "info", "No additional manifest hash was recorded."));
  } else if (observation.manifestMatches === true) {
    checks.push(check("manifest", "Manifest commitment", "pass", "The commitment matches the canonical on-chain release fields."));
  } else if (observation.manifestMatches === false) {
    failed.add("manifest");
    checks.push(check("manifest", "Manifest commitment", "fail", "The recorded manifest hash does not match the canonical release fields."));
  } else {
    checks.push(check("manifest", "Manifest commitment", "info", "A manifest hash is recorded, but it was not recomputed."));
  }

  if (record.revokedAt !== 0) {
    failed.add("status");
    checks.push(check("status", "Endorsement", "fail", "The publisher revoked this release. The deployment itself was not changed."));
  } else {
    checks.push(check("status", "Endorsement", "pass", "The publisher has not revoked this release."));
  }

  const expected = observation.expectedPublisher?.toLowerCase();
  let publisherUnconfirmed = false;
  if (!expected) {
    publisherUnconfirmed = true;
    checks.push(
      check(
        "publisher",
        "Publisher",
        "info",
        "The record names a wallet. No independent publisher address was supplied, so authenticity against an intended project is unconfirmed.",
      ),
    );
  } else if (expected === record.publisher.toLowerCase()) {
    checks.push(check("publisher", "Publisher", "pass", "The supplied publisher matches the wallet that published this release."));
  } else {
    failed.add("publisher");
    checks.push(check("publisher", "Publisher", "fail", "The supplied publisher does not match the wallet on the record."));
  }

  if (observation.transactionHash && explorerTxUrl(observation.recordChainId, observation.transactionHash)) {
    checks.push(check("transaction", "Publication transaction", "info", observation.transactionHash));
  }

  const picked = headline(failed, publisherUnconfirmed && failed.size === 0);
  const release = toRelease(observation, observation.observedBytecode, observation.proxy.detected);
  if (release && bytecodeIsEmpty(observation.observedBytecode)) {
    release.fingerprint.observed = runtimeCodehash("0x");
  }
  return result(picked.verdict, picked.title, picked.summary, observation, checks, release);
}

export function explorerTransaction(chainId: number, hash: Hex | null): string | null {
  if (!hash) return null;
  return explorerTxUrl(chainId, hash);
}
