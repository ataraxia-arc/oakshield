import { z } from "zod";

import type { ContractType, NetworkId, PublishDraft } from "./types.ts";

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || /^https?:\/\/\S+$/.test(value),
    "Enter a full http(s) URL, or leave this blank.",
  );

export const projectSchema = z.object({
  projectName: z.string().trim().min(2, "Enter a project name.").max(64, "Use 64 characters or fewer."),
  version: z
    .string()
    .trim()
    .regex(/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/, "Use a version like 1.4.0."),
  website: optionalUrl,
  repository: optionalUrl,
  description: z.string().trim().max(280, "Use 280 characters or fewer."),
});

export const deploymentSchema = z.object({
  networkId: z.enum(["qie-mainnet", "other"]),
  contractAddress: z
    .string()
    .trim()
    .regex(/^0x[a-fA-F0-9]{40}$/, "Enter a 20-byte contract address."),
  contractType: z.enum(["standard", "proxy", "upgradeable"]),
});

export type FieldErrors = Partial<
  Record<"projectName" | "version" | "website" | "repository" | "description" | "networkId" | "contractAddress" | "contractType", string>
>;

function issuesToFields(issues: { path: PropertyKey[]; message: string }[]): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "") as keyof FieldErrors;
    if (key && !errors[key]) errors[key] = issue.message;
  }
  return errors;
}

export function projectFieldErrors(draft: PublishDraft): FieldErrors {
  const parsed = projectSchema.safeParse({
    projectName: draft.projectName,
    version: draft.version,
    website: draft.website,
    repository: draft.repository,
    description: draft.description,
  });
  if (parsed.success) return {};
  return issuesToFields(parsed.error.issues);
}

export function deploymentFieldErrors(draft: PublishDraft): FieldErrors {
  const parsed = deploymentSchema.safeParse({
    networkId: draft.networkId,
    contractAddress: draft.contractAddress,
    contractType: draft.contractType,
  });
  const errors = parsed.success ? {} : issuesToFields(parsed.error.issues);
  if (!errors.contractType && draft.contractType !== "standard") {
    errors.contractType =
      "Proxy and upgradeable contracts are outside the initial integrity scope.";
  }
  return errors;
}

export function isNetworkId(value: string): value is NetworkId {
  return value === "qie-mainnet" || value === "other";
}

export function isContractType(value: string): value is ContractType {
  return value === "standard" || value === "proxy" || value === "upgradeable";
}
