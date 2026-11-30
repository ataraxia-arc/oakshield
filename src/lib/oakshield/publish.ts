import { simulatedFingerprint } from "./fingerprint.ts";
import { networkById } from "./networks.ts";
import type { PublishingRequest, Release } from "./types.ts";

export function createReleaseId(now = Date.now()): string {
  return `oak_rel_${now.toString(36)}`;
}

export function buildRelease(id: string, request: PublishingRequest, publishedAt: string): Release {
  const recorded = simulatedFingerprint(
    [
      request.projectName.trim(),
      request.version.trim(),
      request.contractAddress.trim().toLowerCase(),
      request.networkId,
      request.publisher.address,
    ].join("|"),
  );
  const website = request.website.trim();
  const repository = request.repository.trim();
  return {
    id,
    project: {
      id: `proj_${id}`,
      name: request.projectName.trim(),
      ...(website ? { website } : {}),
      ...(repository ? { repository } : {}),
    },
    publisher: request.publisher,
    version: request.version.trim(),
    description: request.description.trim(),
    network: networkById(request.networkId),
    contractAddress: request.contractAddress.trim().toLowerCase(),
    contractType: request.contractType,
    fingerprint: {
      algorithm: "simulated-sha-256",
      recorded,
      observed: recorded,
    },
    status: "active",
    publishedAt,
    verificationAvailable: true,
    simulated: true,
  };
}
