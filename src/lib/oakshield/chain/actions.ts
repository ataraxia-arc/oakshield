import {
  createWalletClient,
  custom,
  getAddress,
  type Address,
  type Hash,
  type Hex,
} from "viem";

import { configuredRegistry } from "./config.ts";
import { contractField } from "./decode.ts";
import { manifestHash, projectIdFor, releaseIdFor } from "./ids.ts";
import { chainById } from "./networks.ts";
import { oakshieldRegistryAbi } from "./registry-abi.ts";
import { inspectDeployment, inspectRegistry, readObservedRelease } from "./registry.ts";
import { explainChainError, withChainClient } from "./rpc.ts";
import { noteSubmittedWrite } from "./submitted.ts";
import { activeProvider, useChainWallet } from "./wallet.ts";

export interface PublishInput {
  chainId: number;
  namespace: string;
  version: string;
  deployment: Address;
}

export type PublishResult =
  | { ok: true; releaseId: Hex; projectId: Hex; publishHash: Hash; registerHash: Hash | null }
  | { ok: false; error: string };

function friendly(error: unknown): string {
  const message = explainChainError(error);
  if (message.includes("ReleaseExists")) return "That version is already published. Publish a new version instead.";
  if (message.includes("ProjectExists")) return "This wallet already registered that namespace.";
  if (message.includes("NotPublisher")) return "This wallet is not the publisher for that project.";
  if (message.includes("EmptyRuntimeCode")) return "The deployment has no runtime bytecode.";
  if (message.includes("AlreadyRevoked")) return "This release is already revoked.";
  if (message.includes("ZeroDeployment")) return "The deployment address is empty.";
  return message;
}

export type ChainWritePhase = "awaiting-approval" | "confirming" | "publishing" | "revoking";

let writeInFlight = false;

async function freshSigner(chainId: number, disconnected: string) {
  const injected = activeProvider();
  const chain = chainById(chainId);
  if (!injected || !chain) return { ok: false as const, error: disconnected };
  try {
    const accounts = (await injected.request({ method: "eth_accounts" })) as Address[];
    const current = Number(await injected.request({ method: "eth_chainId" }));
    const account = accounts[0] ? getAddress(accounts[0]) : null;
    if (!account) {
      useChainWallet.setState({ address: null, chainId: current, status: "disconnected" });
      return { ok: false as const, error: disconnected };
    }
    if (current !== chainId) {
      useChainWallet.setState({
        address: account,
        chainId: current,
        status: "wrong-network",
        error: `The wallet is on chain ${current}, not ${chainId}.`,
      });
      return { ok: false as const, error: "The wallet is on a different network." };
    }
    useChainWallet.setState({ address: account, chainId: current, status: "connected", error: null });
    return {
      ok: true as const,
      account,
      wallet: createWalletClient({ account, chain, transport: custom(injected) }),
    };
  } catch (error) {
    return { ok: false as const, error: explainChainError(error) };
  }
}

export async function publishReleaseOnChain(
  input: PublishInput,
  onPhase?: (phase: ChainWritePhase) => void,
): Promise<PublishResult> {
  if (writeInFlight) return { ok: false, error: "A transaction is already pending." };
  const registry = configuredRegistry(input.chainId);
  if (!registry) return { ok: false, error: "No Oakshield registry is configured for this network." };
  const signer = await freshSigner(input.chainId, "Connect a wallet on this network before publishing.");
  if (!signer.ok) return signer;
  const { account, wallet } = signer;

  writeInFlight = true;
  try {
    return await withChainClient(input.chainId, async (client) => {
      const blockNumber = await client.getBlockNumber();
      const trust = await inspectRegistry(client, registry, blockNumber);
      if (!trust.ok || !trust.address) return { ok: false as const, error: trust.reason };

      const deployment = getAddress(input.deployment);
      const inspected = await inspectDeployment(client, deployment, blockNumber);
      if (inspected.proxy.detected) {
        return { ok: false as const, error: inspected.proxy.reason ?? "This deployment is outside the supported scope." };
      }
      if (!inspected.bytecode || inspected.bytecode === "0x") {
        return { ok: false as const, error: "The deployment has no runtime bytecode." };
      }

      const projectId = projectIdFor(account, input.namespace);
      const existing = await client.readContract({
        address: trust.address,
        abi: oakshieldRegistryAbi,
        functionName: "getProject",
        args: [projectId],
        blockNumber,
      });
      const projectExists = contractField<boolean>(existing, 4, "exists");
      const projectPublisher = contractField<Address>(existing, 0, "publisher");

      let registerHash: Hash | null = null;
      if (!projectExists) {
        onPhase?.("awaiting-approval");
        await client.simulateContract({
          address: trust.address,
          abi: oakshieldRegistryAbi,
          functionName: "registerProject",
          args: [input.namespace, "0x0000000000000000000000000000000000000000000000000000000000000000"],
          account,
        });
        registerHash = await wallet.writeContract({
          address: trust.address,
          abi: oakshieldRegistryAbi,
          functionName: "registerProject",
          args: [input.namespace, "0x0000000000000000000000000000000000000000000000000000000000000000"],
          account,
          chain: wallet.chain,
        });
        noteSubmittedWrite(input.chainId, { kind: "register", hash: registerHash, releaseId: null, status: "submitted" });
        onPhase?.("confirming");
        const receipt = await client.waitForTransactionReceipt({ hash: registerHash });
        noteSubmittedWrite(input.chainId, {
          kind: "register",
          hash: registerHash,
          releaseId: null,
          status: receipt.status === "success" ? "confirmed" : "reverted",
        });
        if (receipt.status !== "success") return { ok: false as const, error: "Project registration was reverted." };
      } else if (projectPublisher.toLowerCase() !== account.toLowerCase()) {
        return { ok: false as const, error: "A different wallet registered this project id." };
      }

      const commitment = manifestHash({
        chainId: input.chainId,
        registry: trust.address,
        namespace: input.namespace,
        version: input.version,
        publisher: account,
        deployment,
      });
      onPhase?.("publishing");
      await client.simulateContract({
        address: trust.address,
        abi: oakshieldRegistryAbi,
        functionName: "publishRelease",
        args: [projectId, input.version, deployment, commitment],
        account,
      });
      onPhase?.("awaiting-approval");
      const publishHash = await wallet.writeContract({
        address: trust.address,
        abi: oakshieldRegistryAbi,
        functionName: "publishRelease",
        args: [projectId, input.version, deployment, commitment],
        account,
        chain: wallet.chain,
      });
      noteSubmittedWrite(input.chainId, { kind: "publish", hash: publishHash, releaseId: null, status: "submitted" });
      onPhase?.("confirming");
      const published = await client.waitForTransactionReceipt({ hash: publishHash });
      const releaseId = releaseIdFor(projectId, input.version);
      noteSubmittedWrite(input.chainId, {
        kind: "publish",
        hash: publishHash,
        releaseId,
        status: published.status === "success" ? "confirmed" : "reverted",
      });
      if (published.status !== "success") return { ok: false as const, error: "Release publication was reverted." };
      const confirmed = await readObservedRelease(client, trust.address, releaseId, published.blockNumber);
      if (!confirmed?.exists) return { ok: false as const, error: "The transaction succeeded, but the release record could not be read back." };
      return { ok: true as const, releaseId, projectId, publishHash, registerHash };
    });
  } catch (error) {
    return { ok: false, error: friendly(error) };
  } finally {
    writeInFlight = false;
  }
}

export async function revokeReleaseOnChain(
  chainId: number,
  releaseId: Hex,
  onPhase?: (phase: ChainWritePhase) => void,
): Promise<{ ok: true; hash: Hash } | { ok: false; error: string }> {
  if (writeInFlight) return { ok: false, error: "A transaction is already pending." };
  const registry = configuredRegistry(chainId);
  if (!registry) return { ok: false, error: "No Oakshield registry is configured for this network." };
  const signer = await freshSigner(chainId, "Connect the publisher wallet before revoking.");
  if (!signer.ok) return signer;
  const { account, wallet } = signer;

  writeInFlight = true;
  try {
    return await withChainClient(chainId, async (client) => {
      const blockNumber = await client.getBlockNumber();
      const trust = await inspectRegistry(client, registry, blockNumber);
      if (!trust.ok || !trust.address) return { ok: false as const, error: trust.reason };
      const release = await readObservedRelease(client, trust.address, releaseId, blockNumber);
      if (!release) return { ok: false as const, error: "That release is not in the registry." };
      if (release.revokedAt !== 0) return { ok: false as const, error: "This release is already revoked." };
      if (release.publisher.toLowerCase() !== account.toLowerCase()) {
        try {
          await client.simulateContract({
            address: trust.address,
            abi: oakshieldRegistryAbi,
            functionName: "revokeRelease",
            args: [releaseId],
            account,
          });
        } catch (error) {
          return { ok: false as const, error: friendly(error) };
        }
        return { ok: false as const, error: "The registry did not reject this caller. The revocation was not sent." };
      }
      onPhase?.("revoking");
      await client.simulateContract({
        address: trust.address,
        abi: oakshieldRegistryAbi,
        functionName: "revokeRelease",
        args: [releaseId],
        account,
      });
      const hash = await wallet.writeContract({
        address: trust.address,
        abi: oakshieldRegistryAbi,
        functionName: "revokeRelease",
        args: [releaseId],
        account,
        chain: wallet.chain,
      });
      noteSubmittedWrite(chainId, { kind: "revoke", hash, releaseId, status: "submitted" });
      onPhase?.("confirming");
      const receipt = await client.waitForTransactionReceipt({ hash });
      noteSubmittedWrite(chainId, {
        kind: "revoke",
        hash,
        releaseId,
        status: receipt.status === "success" ? "confirmed" : "reverted",
      });
      if (receipt.status !== "success") return { ok: false as const, error: "Revocation was reverted." };
      const after = await readObservedRelease(client, trust.address, releaseId, receipt.blockNumber);
      if (!after || after.revokedAt === 0) return { ok: false as const, error: "The transaction completed, but the release is still active." };
      return { ok: true as const, hash };
    });
  } catch (error) {
    return { ok: false, error: friendly(error) };
  } finally {
    writeInFlight = false;
  }
}
