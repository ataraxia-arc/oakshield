import { networkById, knownPublishers } from "./networks.ts";
import type { Publisher, Release, ReleaseActivity } from "./types.ts";

function publisher(id: string): Publisher {
  const found = knownPublishers().find((item) => item.id === id);
  if (!found) throw new Error(`Missing publisher ${id}`);
  return found;
}

const fp = (token: string) => `0x${token.repeat(16)}`;

export const SEED_RELEASES: Release[] = [
  {
    id: "oak_rel_atlas_104",
    project: {
      id: "proj_atlas",
      name: "Atlas Payments",
      website: "https://example.com/atlas",
      repository: "https://example.com/northline/atlas",
    },
    publisher: publisher("pub_northline"),
    version: "1.4.0",
    description: "Illustrative current release. Fingerprints match.",
    network: networkById("qie-mainnet"),
    contractAddress: "0x0a11c00000000000000000000000000000000001",
    contractType: "standard",
    fingerprint: {
      algorithm: "simulated-sha-256",
      recorded: fp("a104"),
      observed: fp("a104"),
    },
    status: "active",
    publishedAt: "2026-03-12T09:00:00.000Z",
    verificationAvailable: true,
    simulated: true,
  },
  {
    id: "oak_rel_atlas_103",
    project: {
      id: "proj_atlas",
      name: "Atlas Payments",
      website: "https://example.com/atlas",
      repository: "https://example.com/northline/atlas",
    },
    publisher: publisher("pub_northline"),
    version: "1.3.0",
    description: "Previous Atlas release, revoked in the demo set.",
    network: networkById("qie-mainnet"),
    contractAddress: "0x0a11c00000000000000000000000000000000001",
    contractType: "standard",
    fingerprint: {
      algorithm: "simulated-sha-256",
      recorded: fp("a103"),
      observed: fp("a103"),
    },
    status: "revoked",
    publishedAt: "2026-01-20T09:00:00.000Z",
    revokedAt: "2026-03-12T09:05:00.000Z",
    verificationAvailable: true,
    simulated: true,
  },
  {
    id: "oak_rel_mirror_900",
    project: {
      id: "proj_mirror",
      name: "Atlas Mirror",
      website: "https://example.com/mirror",
    },
    publisher: publisher("pub_mirror"),
    version: "9.0.0",
    description: "A second publisher recorded the same contract address.",
    network: networkById("qie-mainnet"),
    contractAddress: "0x0a11c00000000000000000000000000000000001",
    contractType: "standard",
    fingerprint: {
      algorithm: "simulated-sha-256",
      recorded: fp("c900"),
      observed: fp("c900"),
    },
    status: "active",
    publishedAt: "2026-04-02T11:30:00.000Z",
    verificationAvailable: true,
    simulated: true,
  },
  {
    id: "oak_rel_harbor_088",
    project: {
      id: "proj_harbor",
      name: "Harbor Ledger",
      website: "https://example.com/harbor",
      repository: "https://example.com/harbor/ledger",
    },
    publisher: publisher("pub_harbor"),
    version: "0.8.8",
    description: "Observed fingerprint intentionally differs from the record.",
    network: networkById("qie-mainnet"),
    contractAddress: "0x0a11c00000000000000000000000000000000002",
    contractType: "standard",
    fingerprint: {
      algorithm: "simulated-sha-256",
      recorded: fp("b088"),
      observed: fp("b089"),
    },
    status: "active",
    publishedAt: "2026-05-04T15:10:00.000Z",
    verificationAvailable: true,
    simulated: true,
  },
  {
    id: "oak_rel_keel_021",
    project: {
      id: "proj_keel",
      name: "Keel Vault",
      repository: "https://example.com/keel/vault",
    },
    publisher: publisher("pub_keel"),
    version: "2.1.0",
    description: "Revoked endorsement. Fingerprints still match.",
    network: networkById("qie-mainnet"),
    contractAddress: "0x0a11c00000000000000000000000000000000003",
    contractType: "standard",
    fingerprint: {
      algorithm: "simulated-sha-256",
      recorded: fp("c021"),
      observed: fp("c021"),
    },
    status: "revoked",
    publishedAt: "2026-02-11T08:20:00.000Z",
    revokedAt: "2026-06-01T08:20:00.000Z",
    verificationAvailable: true,
    simulated: true,
  },
  {
    id: "oak_rel_relay_007",
    project: { id: "proj_relay", name: "Relay Kit" },
    publisher: publisher("pub_relay"),
    version: "0.7.1",
    description: "Proxy contract. Outside the initial integrity scope.",
    network: networkById("qie-mainnet"),
    contractAddress: "0x0a11c00000000000000000000000000000000004",
    contractType: "proxy",
    fingerprint: {
      algorithm: "simulated-sha-256",
      recorded: fp("d007"),
      observed: fp("d007"),
    },
    status: "active",
    publishedAt: "2026-06-18T12:00:00.000Z",
    verificationAvailable: true,
    simulated: true,
  },
  {
    id: "oak_rel_drift_002",
    project: { id: "proj_drift", name: "Drift Index" },
    publisher: publisher("pub_drift"),
    version: "0.2.0",
    description: "Recorded on a network other than QIE Mainnet.",
    network: networkById("other"),
    contractAddress: "0x0a11c00000000000000000000000000000000005",
    contractType: "standard",
    fingerprint: {
      algorithm: "simulated-sha-256",
      recorded: fp("e002"),
      observed: fp("e002"),
    },
    status: "active",
    publishedAt: "2026-07-09T16:45:00.000Z",
    verificationAvailable: true,
    simulated: true,
  },
  {
    id: "oak_rel_signal_014",
    project: { id: "proj_signal", name: "Signal Box" },
    publisher: publisher("pub_signal"),
    version: "0.1.4",
    description: "The wallet on this record is not an established publisher.",
    network: networkById("qie-mainnet"),
    contractAddress: "0x0a11c00000000000000000000000000000000006",
    contractType: "standard",
    fingerprint: {
      algorithm: "simulated-sha-256",
      recorded: fp("f014"),
      observed: fp("f014"),
    },
    status: "active",
    publishedAt: "2026-08-01T10:00:00.000Z",
    verificationAvailable: true,
    simulated: true,
  },
  {
    id: "oak_rel_quiet_000",
    project: { id: "proj_quiet", name: "Quiet Node" },
    publisher: publisher("pub_quiet"),
    version: "0.0.1",
    description: "Record exists, but the simulated check is unavailable.",
    network: networkById("qie-mainnet"),
    contractAddress: "0x0a11c00000000000000000000000000000000007",
    contractType: "standard",
    fingerprint: {
      algorithm: "simulated-sha-256",
      recorded: fp("aa00"),
      observed: fp("aa00"),
    },
    status: "active",
    publishedAt: "2026-08-22T10:00:00.000Z",
    verificationAvailable: false,
    simulated: true,
  },
];

export const SEED_ACTIVITIES: ReleaseActivity[] = [
  {
    id: "act_atlas_pub",
    at: "2026-03-12T09:00:00.000Z",
    kind: "published",
    releaseId: "oak_rel_atlas_104",
    summary: "Northline Studio published Atlas Payments 1.4.0",
  },
  {
    id: "act_atlas_revoke",
    at: "2026-03-12T09:05:00.000Z",
    kind: "revoked",
    releaseId: "oak_rel_atlas_103",
    summary: "Northline Studio revoked Atlas Payments 1.3.0",
  },
  {
    id: "act_harbor_pub",
    at: "2026-05-04T15:10:00.000Z",
    kind: "published",
    releaseId: "oak_rel_harbor_088",
    summary: "Harbor Works published Harbor Ledger 0.8.8",
  },
  {
    id: "act_keel_revoke",
    at: "2026-06-01T08:20:00.000Z",
    kind: "revoked",
    releaseId: "oak_rel_keel_021",
    summary: "Keel Assembly revoked Keel Vault 2.1.0",
  },
];

export function cloneSeedReleases(): Release[] {
  return structuredClone(SEED_RELEASES);
}

export function cloneSeedActivities(): ReleaseActivity[] {
  return structuredClone(SEED_ACTIVITIES);
}
