export type ReleaseStatus = "active" | "revoked";

export type ContractType = "standard" | "proxy" | "upgradeable";

export type NetworkId = "qie-mainnet" | "qie-testnet" | "other";

export type Verdict =
  | "release_verified"
  | "integrity_mismatch"
  | "release_revoked"
  | "release_not_found"
  | "publisher_not_established"
  | "publisher_unconfirmed"
  | "publisher_mismatch"
  | "address_mismatch"
  | "unsupported_contract_type"
  | "incorrect_network"
  | "verification_unavailable"
  | "invalid_input";

export interface Publisher {
  id: string;
  name: string;
  address: string;
  established: boolean;
}

export interface Project {
  id: string;
  name: string;
  website?: string;
  repository?: string;
}

export interface BlockchainNetwork {
  id: NetworkId;
  name: string;
  chainId: number;
  /** True when the chain id has not been confirmed against official documentation. */
  provisionalChainId: boolean;
  intended: boolean;
}

export interface DeploymentFingerprint {
  algorithm: "simulated-sha-256" | "keccak256-runtime";
  recorded: string;
  observed: string;
}

/** Canonical simulated release record. This is the release manifest for Phase 1. */
export interface Release {
  id: string;
  project: Project;
  publisher: Publisher;
  version: string;
  description: string;
  network: BlockchainNetwork;
  contractAddress: string;
  contractType: ContractType;
  fingerprint: DeploymentFingerprint;
  status: ReleaseStatus;
  publishedAt: string;
  revokedAt?: string;
  verificationAvailable: boolean;
  simulated: boolean;
}

export interface ChainEvidenceView {
  chainId: number;
  registry: string;
  releaseId: string;
  blockNumber: string | null;
  recordedFingerprint: string | null;
  observedFingerprint: string | null;
  explorerUrl: string | null;
  transactionHash: string | null;
  revocationHash: string | null;
}

export type ReleaseManifest = Release;

export interface WalletSession {
  address: string;
  networkId: NetworkId;
  demo: true;
  connectedAt: string;
}

export interface VerificationCheck {
  id: string;
  label: string;
  state: "pass" | "fail" | "info";
  detail: string;
}

export interface VerificationResult {
  verdict: Verdict;
  title: string;
  summary: string;
  release: Release | null;
  checks: VerificationCheck[];
  verifiedAt: string;
  simulated: boolean;
  limitations: string[];
  evidence?: ChainEvidenceView;
}

export interface ReleaseActivity {
  id: string;
  at: string;
  kind: "published" | "revoked" | "verified";
  releaseId: string;
  summary: string;
}

export interface PublishingRequest {
  projectName: string;
  version: string;
  website: string;
  repository: string;
  description: string;
  networkId: NetworkId;
  contractAddress: string;
  contractType: ContractType;
  publisher: Publisher;
}

export interface PublishDraft {
  step: 1 | 2 | 3;
  projectName: string;
  version: string;
  website: string;
  repository: string;
  description: string;
  networkId: NetworkId;
  contractAddress: string;
  contractType: ContractType;
}
