import { i as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, x as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as custom, p as isHex, r as createWalletClient, u as getAddress } from "../_libs/viem.mjs";
import { S as withChainClient, _ as explainChainError, c as activeProvider, g as configuredRegistry, l as useChainWallet, p as chainById, y as explorerTxUrl } from "./router-CCLa-b4J.mjs";
import { a as inspectDeployment, d as projectIdFor, g as releaseIdFor, i as contractField, o as inspectRegistry, p as readObservedRelease, s as manifestHash, u as oakshieldRegistryAbi } from "./registry-JPeSYWGs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/actions-sTkI5Lgu.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var KEY = "oakshield.chain.submitted.v1";
function memory() {
	try {
		if (typeof localStorage === "undefined") return null;
		return localStorage;
	} catch (error) {
		if (error instanceof Error) return null;
		return null;
	}
}
function parseSubmittedWrite(raw) {
	if (!raw) return null;
	let value;
	try {
		value = JSON.parse(raw);
	} catch (error) {
		if (error instanceof SyntaxError) return null;
		return null;
	}
	if (!value || typeof value !== "object") return null;
	const record = value;
	if (record.chainId !== 1983 && record.chainId !== 1990) return null;
	if (record.kind !== "register" && record.kind !== "publish" && record.kind !== "revoke") return null;
	if (record.status !== "submitted" && record.status !== "confirmed" && record.status !== "reverted") return null;
	if (typeof record.hash !== "string" || !isHex(record.hash, { strict: true }) || record.hash.length !== 66) return null;
	const releaseId = record.releaseId == null ? null : typeof record.releaseId === "string" && isHex(record.releaseId, { strict: true }) && record.releaseId.length === 66 ? record.releaseId : void 0;
	if (releaseId === void 0) return null;
	return {
		chainId: record.chainId,
		kind: record.kind,
		hash: record.hash,
		releaseId,
		status: record.status
	};
}
function readSubmittedWrite() {
	return parseSubmittedWrite(memory()?.getItem(KEY) ?? null);
}
function rememberSubmittedWrite(value) {
	memory()?.setItem(KEY, JSON.stringify(value));
}
function noteSubmittedWrite(chainId, value) {
	if (chainId !== 1983 && chainId !== 1990) return;
	rememberSubmittedWrite({
		...value,
		chainId
	});
}
var KIND = {
	register: "registration",
	publish: "publication",
	revoke: "revocation"
};
function SubmittedNote({ chainId }) {
	const [record, setRecord] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		setRecord(readSubmittedWrite());
	}, [chainId]);
	if (!record || record.chainId !== chainId) return null;
	const url = explorerTxUrl(chainId, record.hash);
	const sentence = record.status === "confirmed" ? `The last ${KIND[record.kind]} transaction was confirmed in this browser.` : record.status === "reverted" ? `The last ${KIND[record.kind]} transaction reverted.` : `A ${KIND[record.kind]} transaction was submitted. This browser did not record its receipt.`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "mt-3 text-sm text-muted",
		children: [
			sentence,
			" ",
			url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				className: "underline decoration-border underline-offset-4",
				href: url,
				children: "View transaction"
			}) : null
		]
	});
}
function friendly(error) {
	const message = explainChainError(error);
	if (message.includes("ReleaseExists")) return "That version is already published. Publish a new version instead.";
	if (message.includes("ProjectExists")) return "This wallet already registered that namespace.";
	if (message.includes("NotPublisher")) return "This wallet is not the publisher for that project.";
	if (message.includes("EmptyRuntimeCode")) return "The deployment has no runtime bytecode.";
	if (message.includes("AlreadyRevoked")) return "This release is already revoked.";
	if (message.includes("ZeroDeployment")) return "The deployment address is empty.";
	return message;
}
var writeInFlight = false;
async function freshSigner(chainId, disconnected) {
	const injected = activeProvider();
	const chain = chainById(chainId);
	if (!injected || !chain) return {
		ok: false,
		error: disconnected
	};
	try {
		const accounts = await injected.request({ method: "eth_accounts" });
		const current = Number(await injected.request({ method: "eth_chainId" }));
		const account = accounts[0] ? getAddress(accounts[0]) : null;
		if (!account) {
			useChainWallet.setState({
				address: null,
				chainId: current,
				status: "disconnected"
			});
			return {
				ok: false,
				error: disconnected
			};
		}
		if (current !== chainId) {
			useChainWallet.setState({
				address: account,
				chainId: current,
				status: "wrong-network",
				error: `The wallet is on chain ${current}, not ${chainId}.`
			});
			return {
				ok: false,
				error: "The wallet is on a different network."
			};
		}
		useChainWallet.setState({
			address: account,
			chainId: current,
			status: "connected",
			error: null
		});
		return {
			ok: true,
			account,
			wallet: createWalletClient({
				account,
				chain,
				transport: custom(injected)
			})
		};
	} catch (error) {
		return {
			ok: false,
			error: explainChainError(error)
		};
	}
}
async function publishReleaseOnChain(input, onPhase) {
	if (writeInFlight) return {
		ok: false,
		error: "A transaction is already pending."
	};
	const registry = configuredRegistry(input.chainId);
	if (!registry) return {
		ok: false,
		error: "No Oakshield registry is configured for this network."
	};
	const signer = await freshSigner(input.chainId, "Connect a wallet on this network before publishing.");
	if (!signer.ok) return signer;
	const { account, wallet } = signer;
	writeInFlight = true;
	try {
		return await withChainClient(input.chainId, async (client) => {
			const blockNumber = await client.getBlockNumber();
			const trust = await inspectRegistry(client, registry, blockNumber);
			if (!trust.ok || !trust.address) return {
				ok: false,
				error: trust.reason
			};
			const deployment = getAddress(input.deployment);
			const inspected = await inspectDeployment(client, deployment, blockNumber);
			if (inspected.proxy.detected) return {
				ok: false,
				error: inspected.proxy.reason ?? "This deployment is outside the supported scope."
			};
			if (!inspected.bytecode || inspected.bytecode === "0x") return {
				ok: false,
				error: "The deployment has no runtime bytecode."
			};
			const projectId = projectIdFor(account, input.namespace);
			const existing = await client.readContract({
				address: trust.address,
				abi: oakshieldRegistryAbi,
				functionName: "getProject",
				args: [projectId],
				blockNumber
			});
			const projectExists = contractField(existing, 4, "exists");
			const projectPublisher = contractField(existing, 0, "publisher");
			let registerHash = null;
			if (!projectExists) {
				onPhase?.("awaiting-approval");
				await client.simulateContract({
					address: trust.address,
					abi: oakshieldRegistryAbi,
					functionName: "registerProject",
					args: [input.namespace, "0x0000000000000000000000000000000000000000000000000000000000000000"],
					account
				});
				registerHash = await wallet.writeContract({
					address: trust.address,
					abi: oakshieldRegistryAbi,
					functionName: "registerProject",
					args: [input.namespace, "0x0000000000000000000000000000000000000000000000000000000000000000"],
					account,
					chain: wallet.chain
				});
				noteSubmittedWrite(input.chainId, {
					kind: "register",
					hash: registerHash,
					releaseId: null,
					status: "submitted"
				});
				onPhase?.("confirming");
				const receipt = await client.waitForTransactionReceipt({ hash: registerHash });
				noteSubmittedWrite(input.chainId, {
					kind: "register",
					hash: registerHash,
					releaseId: null,
					status: receipt.status === "success" ? "confirmed" : "reverted"
				});
				if (receipt.status !== "success") return {
					ok: false,
					error: "Project registration was reverted."
				};
			} else if (projectPublisher.toLowerCase() !== account.toLowerCase()) return {
				ok: false,
				error: "A different wallet registered this project id."
			};
			const commitment = manifestHash({
				chainId: input.chainId,
				registry: trust.address,
				namespace: input.namespace,
				version: input.version,
				publisher: account,
				deployment
			});
			onPhase?.("publishing");
			await client.simulateContract({
				address: trust.address,
				abi: oakshieldRegistryAbi,
				functionName: "publishRelease",
				args: [
					projectId,
					input.version,
					deployment,
					commitment
				],
				account
			});
			onPhase?.("awaiting-approval");
			const publishHash = await wallet.writeContract({
				address: trust.address,
				abi: oakshieldRegistryAbi,
				functionName: "publishRelease",
				args: [
					projectId,
					input.version,
					deployment,
					commitment
				],
				account,
				chain: wallet.chain
			});
			noteSubmittedWrite(input.chainId, {
				kind: "publish",
				hash: publishHash,
				releaseId: null,
				status: "submitted"
			});
			onPhase?.("confirming");
			const published = await client.waitForTransactionReceipt({ hash: publishHash });
			const releaseId = releaseIdFor(projectId, input.version);
			noteSubmittedWrite(input.chainId, {
				kind: "publish",
				hash: publishHash,
				releaseId,
				status: published.status === "success" ? "confirmed" : "reverted"
			});
			if (published.status !== "success") return {
				ok: false,
				error: "Release publication was reverted."
			};
			if (!(await readObservedRelease(client, trust.address, releaseId, published.blockNumber))?.exists) return {
				ok: false,
				error: "The transaction succeeded, but the release record could not be read back."
			};
			return {
				ok: true,
				releaseId,
				projectId,
				publishHash,
				registerHash
			};
		});
	} catch (error) {
		return {
			ok: false,
			error: friendly(error)
		};
	} finally {
		writeInFlight = false;
	}
}
async function revokeReleaseOnChain(chainId, releaseId, onPhase) {
	if (writeInFlight) return {
		ok: false,
		error: "A transaction is already pending."
	};
	const registry = configuredRegistry(chainId);
	if (!registry) return {
		ok: false,
		error: "No Oakshield registry is configured for this network."
	};
	const signer = await freshSigner(chainId, "Connect the publisher wallet before revoking.");
	if (!signer.ok) return signer;
	const { account, wallet } = signer;
	writeInFlight = true;
	try {
		return await withChainClient(chainId, async (client) => {
			const blockNumber = await client.getBlockNumber();
			const trust = await inspectRegistry(client, registry, blockNumber);
			if (!trust.ok || !trust.address) return {
				ok: false,
				error: trust.reason
			};
			const release = await readObservedRelease(client, trust.address, releaseId, blockNumber);
			if (!release) return {
				ok: false,
				error: "That release is not in the registry."
			};
			if (release.revokedAt !== 0) return {
				ok: false,
				error: "This release is already revoked."
			};
			if (release.publisher.toLowerCase() !== account.toLowerCase()) {
				try {
					await client.simulateContract({
						address: trust.address,
						abi: oakshieldRegistryAbi,
						functionName: "revokeRelease",
						args: [releaseId],
						account
					});
				} catch (error) {
					return {
						ok: false,
						error: friendly(error)
					};
				}
				return {
					ok: false,
					error: "The registry did not reject this caller. The revocation was not sent."
				};
			}
			onPhase?.("revoking");
			await client.simulateContract({
				address: trust.address,
				abi: oakshieldRegistryAbi,
				functionName: "revokeRelease",
				args: [releaseId],
				account
			});
			const hash = await wallet.writeContract({
				address: trust.address,
				abi: oakshieldRegistryAbi,
				functionName: "revokeRelease",
				args: [releaseId],
				account,
				chain: wallet.chain
			});
			noteSubmittedWrite(chainId, {
				kind: "revoke",
				hash,
				releaseId,
				status: "submitted"
			});
			onPhase?.("confirming");
			const receipt = await client.waitForTransactionReceipt({ hash });
			noteSubmittedWrite(chainId, {
				kind: "revoke",
				hash,
				releaseId,
				status: receipt.status === "success" ? "confirmed" : "reverted"
			});
			if (receipt.status !== "success") return {
				ok: false,
				error: "Revocation was reverted."
			};
			const after = await readObservedRelease(client, trust.address, releaseId, receipt.blockNumber);
			if (!after || after.revokedAt === 0) return {
				ok: false,
				error: "The transaction completed, but the release is still active."
			};
			return {
				ok: true,
				hash
			};
		});
	} catch (error) {
		return {
			ok: false,
			error: friendly(error)
		};
	} finally {
		writeInFlight = false;
	}
}
//#endregion
export { publishReleaseOnChain as n, revokeReleaseOnChain as r, SubmittedNote as t };
