import { i as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, x as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as cn, t as Button } from "./button-DAi0LVeJ.mjs";
import { n as parseAbiItem } from "../_libs/abitype.mjs";
import { i as createPublicClient, l as isAddress, t as http, u as getAddress } from "../_libs/viem.mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as ChevronDown } from "../_libs/lucide-react.mjs";
import { S as withChainClient, _ as explainChainError, a as absoluteVerificationUrl, b as qieMainnet, g as configuredRegistry, h as configuredDeployBlock, m as chainIdForMode, o as formatWhen, s as shortAddress, u as CopyButton, v as explorerAddressUrl, x as useAppMode, y as explorerTxUrl } from "./router-CCLa-b4J.mjs";
import { n as Label, r as TextField } from "./field-CnXe-jik.mjs";
import { _ as runtimeCodehash, a as inspectDeployment, f as readDeploymentReleaseIds, n as asBytes32, o as inspectRegistry, p as readObservedRelease, r as bytecodeIsEmpty, s as manifestHash, t as asAddress } from "./registry-JPeSYWGs.mjs";
import { n as chainVerificationPath, r as parseChainVerificationLink, t as absoluteChainVerificationUrl } from "./links-BhQZKzTR.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/verify-panel-DITi_APk.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function tone(verdict) {
	if (verdict === "release_verified") return "verdict-ok text-ok";
	if (verdict === "release_revoked" || verdict === "incorrect_network" || verdict === "publisher_unconfirmed") return "verdict-warn text-warn";
	if (verdict === "release_not_found" || verdict === "invalid_input") return "text-muted";
	return "verdict-danger text-danger";
}
function VerificationReport({ result, defaultDetails = false }) {
	const release = result.release;
	const chainLink = !result.simulated && result.evidence && release ? absoluteChainVerificationUrl(result.evidence.chainId, result.evidence.registry, release.id) : null;
	const transactionUrl = result.evidence?.transactionHash ? explorerTxUrl(result.evidence.chainId, result.evidence.transactionHash) : null;
	const revocationUrl = result.evidence?.revocationHash ? explorerTxUrl(result.evidence.chainId, result.evidence.revocationHash) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-live": "polite",
		className: "rounded-xl border border-border bg-surface p-4 sm:p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: result.simulated ? "Not a chain record" : "On-chain check"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: cn("swap-in mt-3 text-3xl font-medium tracking-tight", tone(result.verdict)),
				children: result.title
			}, result.verdict + (release?.id ?? "none")),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 max-w-xl text-sm text-muted",
				children: result.summary
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-foreground",
				children: "This does not mean the contract was audited or is safe to use."
			}),
			release ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "mt-6 grid gap-4 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
						label: "Project",
						value: `${release.project.name} ${release.version}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
						label: "Status",
						value: release.status === "active" ? "Active" : "Revoked"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-sm text-muted",
							children: "Publisher"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: "mt-1 text-sm",
							children: release.publisher.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", {
							className: "mt-1 flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono text-sm",
								children: shortAddress(release.publisher.address)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopyButton, {
								value: release.publisher.address,
								label: "Copy publisher address"
							})]
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-sm text-muted",
						children: "Contract"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", {
						className: "mt-1 flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "break-all font-mono text-sm",
							children: release.contractAddress
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopyButton, {
							value: release.contractAddress,
							label: "Copy contract address"
						})]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
						label: "Network",
						value: `${release.network.name}${release.network.provisionalChainId ? ` · chain ${release.network.chainId}, provisional` : ` · chain ${release.network.chainId}`}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
						label: "Contract type",
						value: release.contractType
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
						label: "Published",
						value: `${formatWhen(release.publishedAt)} UTC`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
						label: "Checked",
						value: result.verifiedAt ? `${formatWhen(result.verifiedAt)} UTC` : "—"
					})
				]
			}) : null,
			release ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "hash-track",
					"data-match": release.fingerprint.recorded.toLowerCase() === release.fingerprint.observed.toLowerCase() ? "yes" : "no",
					"aria-hidden": "true",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "evidence-spine",
					"aria-label": "Check results",
					children: result.checks.map((check) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						"data-state": check.state,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "evidence-mark",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-sm",
								children: check.label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: check.state === "pass" ? "text-sm text-ok" : check.state === "fail" ? "text-sm text-danger" : "text-sm text-muted",
								children: check.state === "pass" ? "Pass" : check.state === "fail" ? "Fail" : "Info"
							})]
						})]
					}, check.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Disclosure, {
					title: "Fingerprints",
					defaultOpen: defaultDetails,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FingerprintRow, {
							label: "Recorded",
							value: release.fingerprint.recorded
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FingerprintRow, {
							label: "Observed",
							value: release.fingerprint.observed
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted",
							children: release.fingerprint.algorithm === "keccak256-runtime" ? "Algorithm: Keccak-256 of the runtime bytecode. This is not a hash of the hex text, the source, or the creation code." : "Algorithm: simulated-sha-256. These are not chain bytecode hashes."
						})
					]
				}),
				!result.simulated && result.evidence ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Disclosure, {
					title: "Blockchain evidence",
					defaultOpen: defaultDetails,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FingerprintRow, {
							label: "Chain",
							value: String(result.evidence.chainId)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FingerprintRow, {
							label: "Registry",
							value: result.evidence.registry
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FingerprintRow, {
							label: "Release",
							value: release.id
						}),
						result.evidence.blockNumber ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FingerprintRow, {
							label: "Evidence block",
							value: result.evidence.blockNumber
						}) : null,
						result.evidence.transactionHash ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FingerprintRow, {
							label: "Publication",
							value: result.evidence.transactionHash
						}) : null,
						result.evidence.revocationHash ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FingerprintRow, {
							label: "Revocation",
							value: result.evidence.revocationHash
						}) : null,
						result.evidence.explorerUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: "mt-3 inline-flex h-11 items-center text-sm",
							href: result.evidence.explorerUrl,
							children: "View deployment"
						}) : null,
						transactionUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: "mt-3 inline-flex h-11 items-center text-sm",
							href: transactionUrl,
							children: "View publication"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm text-muted",
							children: "No publication transaction was retrieved for this check."
						}),
						revocationUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: "ml-4 inline-flex h-11 items-center text-sm",
							href: revocationUrl,
							children: "View revocation"
						}) : null
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disclosure, {
					title: "Checks",
					defaultOpen: defaultDetails,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-3",
						children: result.checks.map((check) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-medium",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: check.state === "pass" ? "text-ok" : check.state === "fail" ? "text-danger" : "text-muted",
								children: check.state === "pass" ? "Pass" : check.state === "fail" ? "Fail" : "Info"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-foreground",
								children: [" · ", check.label]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: check.detail
						})] }, check.id))
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disclosure, {
					title: "Limitations",
					defaultOpen: defaultDetails,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "list-disc space-y-2 pl-4 text-sm text-muted",
						children: result.limitations.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: item }, item))
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopyButton, {
						value: chainLink ?? absoluteVerificationUrl(release.id),
						label: "Copy verification link"
					}), result.simulated ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/releases/$id",
						params: { id: release.id },
						className: "inline-flex h-11 items-center px-2 text-sm",
						children: "Release details"
					}) : null]
				})
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Disclosure, {
				title: "Limitations",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "list-disc space-y-2 pl-4 text-sm text-muted",
					children: result.limitations.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: item }, item))
				})
			})
		]
	});
}
function Fact({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
		className: "text-sm text-muted",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
		className: "mt-1 text-sm capitalize",
		children: value
	})] });
}
function FingerprintRow({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-1 flex items-start justify-between gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
				className: "break-all font-mono text-sm",
				children: value
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopyButton, {
				value,
				label: `Copy ${label.toLowerCase()} fingerprint`
			})]
		})]
	});
}
function Disclosure({ title, children, defaultOpen = false }) {
	const [open, setOpen] = (0, import_react.useState)(defaultOpen);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-2 border-t border-border",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			className: "flex h-11 w-full items-center justify-between text-sm",
			"aria-expanded": open,
			onClick: () => setOpen((value) => !value),
			children: [title, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
				className: cn("size-4 transition-transform duration-150", open && "rotate-180"),
				"aria-hidden": "true"
			})]
		}), open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "pb-3",
			children
		}) : null]
	});
}
/**
* Forward QIE ID resolution on mainnet, using the record-store proxies documented by QIE.
* QIE ID is not deployed on testnet. A resolved name is not a trust score.
* Reverse lookup contracts are not used: the QIE docs mark them as unverified.
*/
var RECORD_STORES = ["0x8777d01d509D0eA71FB38F88F79867da558d5018", "0xCFBcBCA93c607590b211c81C7DBcdbd7eD6CC6ED"];
var abi = [{
	type: "function",
	name: "resolveCurrency",
	stateMutability: "view",
	inputs: [{
		name: "domain_",
		type: "string"
	}, {
		name: "currency_",
		type: "string"
	}],
	outputs: [{ type: "address" }]
}, {
	type: "function",
	name: "resolveMetadata",
	stateMutability: "view",
	inputs: [{
		name: "domain_",
		type: "string"
	}, {
		name: "key_",
		type: "string"
	}],
	outputs: [{ type: "string" }]
}];
async function resolveQieName(name, chainId) {
	const normalized = name.trim().toLowerCase();
	if (!normalized.endsWith(".qie")) return { status: "not-found" };
	if (chainId !== 1990) return { status: "unsupported-network" };
	const client = createPublicClient({
		chain: qieMainnet,
		transport: http(qieMainnet.rpcUrls.default.http[0], { timeout: 12e3 })
	});
	try {
		for (const address of RECORD_STORES) try {
			const currency = await client.readContract({
				address,
				abi,
				functionName: "resolveCurrency",
				args: [normalized, "qie"]
			});
			if (currency && currency !== "0x0000000000000000000000000000000000000000") return {
				status: "address",
				address: currency
			};
			const evm = await client.readContract({
				address,
				abi,
				functionName: "resolveMetadata",
				args: [normalized, "evm"]
			});
			if (isAddress(evm)) return {
				status: "address",
				address: evm
			};
		} catch {}
		return { status: "not-found" };
	} catch {
		return { status: "unavailable" };
	}
}
var CHAIN_LIMITATIONS = [
	"A matching runtime hash means the deployed bytecode matches the hash the publisher recorded. It does not prove who deployed the contract.",
	"Verification does not mean the contract is secure, audited, legitimate, financially safe, or endorsed by QIE.",
	"Recognized proxy patterns are rejected. That detection is not exhaustive, and ordinary contracts can still change behavior through storage or external calls.",
	"A publisher wallet is not a real-world identity. A QIE ID, when shown, is only a name record.",
	"Revocation withdraws the publisher's endorsement. It does not stop or modify the target contract."
];
var NETWORKS = [
	{
		id: "qie-mainnet",
		name: "QIE Mainnet",
		chainId: 1990,
		provisionalChainId: false,
		intended: true
	},
	{
		id: "qie-testnet",
		name: "QIE Testnet",
		chainId: 1983,
		provisionalChainId: false,
		intended: false
	},
	{
		id: "other",
		name: "Other network",
		chainId: 1,
		provisionalChainId: false,
		intended: false
	}
];
function networkById(id) {
	const found = NETWORKS.find((network) => network.id === id);
	if (!found) return NETWORKS[0];
	return found;
}
var ZERO_HASH = "0x0000000000000000000000000000000000000000000000000000000000000000";
function networkIdFor(chainId) {
	if (chainId === 1990) return "qie-mainnet";
	if (chainId === 1983) return "qie-testnet";
	return "other";
}
function check(id, label, state, detail) {
	return {
		id,
		label,
		state,
		detail
	};
}
function result(verdict, title, summary, observation, checks, release) {
	const registry = observation.configuredRegistry ?? "0x0000000000000000000000000000000000000000";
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
			revocationHash: observation.revocationHash ?? null
		}
	};
}
function toRelease(observation, observed, proxy) {
	const record = observation.release;
	if (!record?.exists) return null;
	const network = networkById(networkIdFor(observation.recordChainId));
	return {
		id: record.releaseId,
		project: {
			id: record.projectId,
			name: record.namespace || "Unnamed project"
		},
		publisher: {
			id: record.publisher.toLowerCase(),
			name: "Publisher wallet",
			address: record.publisher.toLowerCase(),
			established: false
		},
		version: record.version,
		description: "",
		network,
		contractAddress: record.deployment.toLowerCase(),
		contractType: proxy ? "proxy" : "standard",
		fingerprint: {
			algorithm: "keccak256-runtime",
			recorded: record.runtimeCodehash,
			observed: observed ? runtimeCodehash(observed) : record.runtimeCodehash
		},
		status: record.revokedAt === 0 ? "active" : "revoked",
		publishedAt: (/* @__PURE__ */ new Date(record.publishedAt * 1e3)).toISOString(),
		...record.revokedAt ? { revokedAt: (/* @__PURE__ */ new Date(record.revokedAt * 1e3)).toISOString() } : {},
		verificationAvailable: true,
		simulated: false
	};
}
function headline(failed, publisherUnconfirmed) {
	if (failed.has("configuration") || failed.has("rpc")) return {
		verdict: "verification_unavailable",
		title: "Verification unavailable",
		summary: "The check could not be completed against the configured registry."
	};
	if (failed.has("network") || failed.has("registry")) return {
		verdict: "incorrect_network",
		title: "Incorrect network",
		summary: "This reference does not match the network and registry selected for the check."
	};
	if (failed.has("existence")) return {
		verdict: "release_not_found",
		title: "Release not found",
		summary: "No release with this identifier is stored in the configured registry."
	};
	if (failed.has("scope")) return {
		verdict: "unsupported_contract_type",
		title: "Unsupported deployment",
		summary: "A recognized proxy pattern was found. This version does not treat that bytecode as an integrity proof."
	};
	if (failed.has("address")) return {
		verdict: "address_mismatch",
		title: "Address mismatch",
		summary: "The deployment address you supplied is not the address on the release record."
	};
	if (failed.has("fingerprint") || failed.has("manifest")) return {
		verdict: "integrity_mismatch",
		title: "Fingerprint mismatch",
		summary: "The observed runtime bytecode or manifest commitment does not match the release record."
	};
	if (failed.has("status")) return {
		verdict: "release_revoked",
		title: "Release revoked",
		summary: "The publisher revoked this endorsement. The target contract was not modified."
	};
	if (failed.has("publisher")) return {
		verdict: "publisher_mismatch",
		title: "Publisher mismatch",
		summary: "The publisher on the record is not the publisher address you supplied."
	};
	if (publisherUnconfirmed) return {
		verdict: "publisher_unconfirmed",
		title: "Publisher unconfirmed",
		summary: "The runtime bytecode matches this release record. No independent publisher address was supplied, so the intended publisher is unconfirmed."
	};
	return {
		verdict: "release_verified",
		title: "Release integrity verified",
		summary: "The observed runtime bytecode matches the release record, and the publisher matches the address you supplied."
	};
}
function evaluateChainObservation(observation) {
	const failed = /* @__PURE__ */ new Set();
	const checks = [];
	if (!observation.configuredRegistry) {
		failed.add("configuration");
		checks.push(check("configuration", "Registry configuration", "fail", "No Oakshield registry address is configured for this network."));
		return result(headline(failed, false).verdict, headline(failed, false).title, headline(failed, false).summary, observation, checks, null);
	}
	if (observation.recordChainId !== observation.modeChainId) {
		failed.add("network");
		checks.push(check("network", "Network", "fail", `This reference is for chain ${observation.recordChainId}. The selected check is chain ${observation.modeChainId}.`));
	} else checks.push(check("network", "Network", "pass", `Chain ${observation.modeChainId}.`));
	if (!observation.registryTrusted) {
		failed.add("registry");
		checks.push(check("registry", "Registry", "fail", "The registry is missing, or its bytecode is not the Oakshield registry. An untrusted address was not queried."));
	} else checks.push(check("registry", "Registry", "pass", observation.configuredRegistry));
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
	} else checks.push(check("scope", "Deployment scope", "pass", "No EIP-1167 or EIP-1967 proxy pattern was found. That does not prove the contract is immutable."));
	const candidate = observation.candidateDeployment?.toLowerCase();
	const recorded = record.deployment.toLowerCase();
	if (candidate && candidate !== recorded) {
		failed.add("address");
		checks.push(check("address", "Deployment address", "fail", "The candidate address is not the recorded deployment."));
	} else if (candidate) checks.push(check("address", "Deployment address", "pass", "The candidate address matches the recorded deployment."));
	else checks.push(check("address", "Deployment address", "pass", "Runtime bytecode was read from the recorded deployment."));
	if (observation.proxy.detected) checks.push(check("fingerprint", "Runtime bytecode", "info", "Not used as an integrity proof for a recognized proxy."));
	else if (bytecodeIsEmpty(observation.observedBytecode)) {
		failed.add("fingerprint");
		checks.push(check("fingerprint", "Runtime bytecode", "fail", "The recorded deployment has no runtime bytecode at the evidence block."));
	} else if (runtimeCodehash(observation.observedBytecode).toLowerCase() === record.runtimeCodehash.toLowerCase()) checks.push(check("fingerprint", "Runtime bytecode", "pass", candidate && candidate !== recorded ? "The candidate has the same runtime hash. It is still a different deployment." : "The observed Keccak-256 runtime hash matches the record."));
	else {
		failed.add("fingerprint");
		checks.push(check("fingerprint", "Runtime bytecode", "fail", "The observed runtime hash differs from the hash recorded at publication."));
	}
	if (record.manifestHash === ZERO_HASH) checks.push(check("manifest", "Manifest commitment", "info", "No additional manifest hash was recorded."));
	else if (observation.manifestMatches === true) checks.push(check("manifest", "Manifest commitment", "pass", "The commitment matches the canonical on-chain release fields."));
	else if (observation.manifestMatches === false) {
		failed.add("manifest");
		checks.push(check("manifest", "Manifest commitment", "fail", "The recorded manifest hash does not match the canonical release fields."));
	} else checks.push(check("manifest", "Manifest commitment", "info", "A manifest hash is recorded, but it was not recomputed."));
	if (record.revokedAt !== 0) {
		failed.add("status");
		checks.push(check("status", "Endorsement", "fail", "The publisher revoked this release. The deployment itself was not changed."));
	} else checks.push(check("status", "Endorsement", "pass", "The publisher has not revoked this release."));
	const expected = observation.expectedPublisher?.toLowerCase();
	let publisherUnconfirmed = false;
	if (!expected) {
		publisherUnconfirmed = true;
		checks.push(check("publisher", "Publisher", "info", "The record names a wallet. No independent publisher address was supplied, so authenticity against an intended project is unconfirmed."));
	} else if (expected === record.publisher.toLowerCase()) checks.push(check("publisher", "Publisher", "pass", "The supplied publisher matches the wallet that published this release."));
	else {
		failed.add("publisher");
		checks.push(check("publisher", "Publisher", "fail", "The supplied publisher does not match the wallet on the record."));
	}
	if (observation.transactionHash && explorerTxUrl(observation.recordChainId, observation.transactionHash)) checks.push(check("transaction", "Publication transaction", "info", observation.transactionHash));
	const picked = headline(failed, publisherUnconfirmed && failed.size === 0);
	const release = toRelease(observation, observation.observedBytecode, observation.proxy.detected);
	if (release && bytecodeIsEmpty(observation.observedBytecode)) release.fingerprint.observed = runtimeCodehash("0x");
	return result(picked.verdict, picked.title, picked.summary, observation, checks, release);
}
var publishedEvent = parseAbiItem("event ReleasePublished(bytes32 indexed releaseId, bytes32 indexed projectId, address indexed publisher, address deployment, bytes32 runtimeCodehash, string version, bytes32 manifestHash)");
var revokedEvent = parseAbiItem("event ReleaseRevoked(bytes32 indexed releaseId, bytes32 indexed projectId, address indexed publisher, uint64 revokedAt)");
/** Inclusive ranges. A span shorter than the distance is split. */
function logRanges(fromBlock, toBlock, span) {
	if (span < 1n) throw new Error("Log span must be positive.");
	if (toBlock < fromBlock) return [];
	const ranges = [];
	for (let from = fromBlock; from <= toBlock; from += span) {
		const end = from + span - 1n;
		ranges.push({
			from,
			to: end > toBlock ? toBlock : end
		});
	}
	return ranges;
}
async function readWindow(client, registry, releaseId, fromBlock, toBlock) {
	const [published, revoked] = await Promise.all([client.getLogs({
		address: registry,
		event: publishedEvent,
		args: { releaseId },
		fromBlock,
		toBlock
	}), client.getLogs({
		address: registry,
		event: revokedEvent,
		args: { releaseId },
		fromBlock,
		toBlock
	})]);
	return {
		publication: published[0]?.transactionHash ?? null,
		revocation: revoked[0]?.transactionHash ?? null
	};
}
/** Reads the release events. A missing log stays null. This does not invent a hash. */
async function readReleaseTransactions(client, registry, releaseId, fromBlock) {
	const latest = await client.getBlockNumber();
	if (latest < fromBlock) return {
		publication: null,
		revocation: null
	};
	try {
		return await readWindow(client, registry, releaseId, fromBlock, latest);
	} catch (error) {
		if (!(error instanceof Error)) throw error;
		const ranges = logRanges(fromBlock, latest, 2000n);
		if (ranges.length <= 1) throw error;
		let publication = null;
		let revocation = null;
		for (const range of ranges) {
			const found = await readWindow(client, registry, releaseId, range.from, range.to);
			if (!publication && found.publication) publication = found.publication;
			if (!revocation && found.revocation) revocation = found.revocation;
		}
		return {
			publication,
			revocation
		};
	}
}
var ZERO = "0x0000000000000000000000000000000000000000000000000000000000000000";
function unavailable(input, detail) {
	return {
		kind: "report",
		result: evaluateChainObservation({
			modeChainId: input.modeChainId,
			recordChainId: input.recordChainId,
			configuredRegistry: configuredRegistry(input.recordChainId),
			registryTrusted: false,
			release: null,
			expectedPublisher: input.expectedPublisher ?? null,
			candidateDeployment: input.candidateDeployment ?? null,
			observedBytecode: null,
			proxy: {
				detected: false,
				reason: null
			},
			blockNumber: null,
			rpcError: detail,
			manifestMatches: null,
			verifiedAt: input.verifiedAt,
			transactionHash: null
		})
	};
}
async function verifyOnChain(input) {
	if (input.recordChainId !== input.modeChainId) return {
		kind: "report",
		result: evaluateChainObservation({
			modeChainId: input.modeChainId,
			recordChainId: input.recordChainId,
			configuredRegistry: configuredRegistry(input.modeChainId),
			registryTrusted: false,
			release: null,
			expectedPublisher: input.expectedPublisher ?? null,
			candidateDeployment: input.candidateDeployment ?? null,
			observedBytecode: null,
			proxy: {
				detected: false,
				reason: null
			},
			blockNumber: null,
			rpcError: null,
			manifestMatches: null,
			verifiedAt: input.verifiedAt,
			transactionHash: null
		})
	};
	const configured = configuredRegistry(input.recordChainId);
	if (input.linkRegistry && (!configured || input.linkRegistry.toLowerCase() !== configured.toLowerCase())) return unavailable(input, "This link names a registry that is not the configured Oakshield registry. It was not queried.");
	try {
		return await withChainClient(input.recordChainId, async (client) => {
			const blockNumber = await client.getBlockNumber();
			const trust = await inspectRegistry(client, configured, blockNumber);
			if (!trust.ok || !trust.address) return {
				kind: "report",
				result: evaluateChainObservation({
					modeChainId: input.modeChainId,
					recordChainId: input.recordChainId,
					configuredRegistry: configured,
					registryTrusted: false,
					release: null,
					expectedPublisher: input.expectedPublisher ?? null,
					candidateDeployment: input.candidateDeployment ?? null,
					observedBytecode: null,
					proxy: {
						detected: false,
						reason: null
					},
					blockNumber,
					rpcError: null,
					manifestMatches: null,
					verifiedAt: input.verifiedAt,
					transactionHash: null
				})
			};
			if (input.deployment && !input.releaseId) {
				const listed = await readDeploymentReleaseIds(client, trust.address, input.deployment, blockNumber);
				const releases = [];
				for (const id of listed.ids) {
					const release = await readObservedRelease(client, trust.address, id, blockNumber);
					if (release) releases.push(release);
				}
				if (releases.length !== 1) return {
					kind: "choices",
					chainId: input.recordChainId,
					registry: trust.address,
					deployment: input.deployment,
					releases,
					truncated: listed.truncated,
					total: listed.total
				};
				input = {
					...input,
					releaseId: releases[0]?.releaseId ?? null
				};
			}
			if (!input.releaseId) return unavailable(input, "Enter a release id or a deployment address.");
			const release = await readObservedRelease(client, trust.address, input.releaseId, blockNumber);
			if (!release) return {
				kind: "report",
				result: evaluateChainObservation({
					modeChainId: input.modeChainId,
					recordChainId: input.recordChainId,
					configuredRegistry: trust.address,
					registryTrusted: true,
					release: null,
					expectedPublisher: input.expectedPublisher ?? null,
					candidateDeployment: input.candidateDeployment ?? null,
					observedBytecode: null,
					proxy: {
						detected: false,
						reason: null
					},
					blockNumber,
					rpcError: null,
					manifestMatches: null,
					verifiedAt: input.verifiedAt,
					transactionHash: null
				})
			};
			const subject = input.candidateDeployment ?? release.deployment;
			const inspected = await inspectDeployment(client, subject, blockNumber);
			let manifestMatches = null;
			if (release.manifestHash !== ZERO) manifestMatches = manifestHash({
				chainId: input.recordChainId,
				registry: getAddress(trust.address),
				namespace: release.namespace,
				version: release.version,
				publisher: release.publisher,
				deployment: release.deployment
			}).toLowerCase() === release.manifestHash.toLowerCase();
			const fromBlock = configuredDeployBlock(input.recordChainId);
			let publication = null;
			let revocation = null;
			if (fromBlock != null) try {
				const found = await readReleaseTransactions(client, trust.address, input.releaseId, fromBlock);
				publication = found.publication;
				revocation = found.revocation;
			} catch (error) {
				if (!(error instanceof Error)) throw error;
			}
			return {
				kind: "report",
				result: evaluateChainObservation({
					modeChainId: input.modeChainId,
					recordChainId: input.recordChainId,
					configuredRegistry: trust.address,
					registryTrusted: true,
					release,
					expectedPublisher: input.expectedPublisher ?? null,
					candidateDeployment: input.candidateDeployment ?? null,
					observedBytecode: inspected.bytecode,
					proxy: inspected.proxy,
					blockNumber,
					rpcError: null,
					manifestMatches,
					verifiedAt: input.verifiedAt,
					transactionHash: publication,
					revocationHash: revocation
				})
			};
		});
	} catch (error) {
		return unavailable(input, explainChainError(error));
	}
}
function ChainVerifyPanel({ preset, initialQuery = "" }) {
	const { mode } = useAppMode();
	const navigate = useNavigate();
	const selectedChain = preset?.chainId ?? chainIdForMode(mode) ?? 1983;
	const [query, setQuery] = (0, import_react.useState)(preset ? chainVerificationPath(preset.chainId, preset.registry, preset.releaseId) : initialQuery);
	const [expected, setExpected] = (0, import_react.useState)("");
	const [candidate, setCandidate] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [pending, setPending] = (0, import_react.useState)(false);
	const [outcome, setOutcome] = (0, import_react.useState)(null);
	const request = (0, import_react.useRef)(0);
	(0, import_react.useEffect)(() => {
		if (!preset) return;
		run(chainVerificationPath(preset.chainId, preset.registry, preset.releaseId), "", "");
	}, [
		preset?.chainId,
		preset?.registry,
		preset?.releaseId
	]);
	async function run(raw, expectedRaw, candidateRaw) {
		setError("");
		setOutcome(null);
		const link = parseChainVerificationLink(raw);
		const releaseId = asBytes32(raw);
		const deployment = asAddress(raw);
		if (!link && !releaseId && !deployment) {
			setError("Enter a release id, a deployment address, or an Oakshield verification link.");
			return;
		}
		const recordChainId = link?.chainId ?? selectedChain;
		if (!link && recordChainId !== selectedChain) {
			setError("That reference is for a different network.");
			return;
		}
		const candidateDeployment = candidateRaw.trim() ? asAddress(candidateRaw) : null;
		if (candidateRaw.trim() && !candidateDeployment) {
			setError("Candidate deployment must be an address.");
			return;
		}
		const expectedText = expectedRaw.trim();
		if (expectedText && !expectedText.toLowerCase().endsWith(".qie") && !asAddress(expectedText)) {
			setError("Expected publisher must be a wallet address or a .qie name.");
			return;
		}
		const id = ++request.current;
		setPending(true);
		try {
			let expectedPublisher = null;
			if (expectedText.toLowerCase().endsWith(".qie")) {
				const resolved = await resolveQieName(expectedText, recordChainId);
				if (id !== request.current) return;
				if (resolved.status === "unsupported-network") {
					setError("QIE ID is documented on QIE Mainnet only. It is not deployed on testnet.");
					return;
				}
				if (resolved.status === "unavailable") {
					setError("The QIE ID record could not be read. No verification result was produced.");
					return;
				}
				if (resolved.status === "not-found") {
					setError("That QIE ID did not resolve. No address was guessed.");
					return;
				}
				expectedPublisher = resolved.address;
			} else if (expectedText) expectedPublisher = asAddress(expectedText);
			const next = await verifyOnChain({
				modeChainId: link ? link.chainId : selectedChain,
				recordChainId,
				releaseId: link?.releaseId ?? releaseId,
				deployment: releaseId || link ? null : deployment,
				linkRegistry: link?.registry ?? null,
				expectedPublisher,
				candidateDeployment,
				verifiedAt: (/* @__PURE__ */ new Date()).toISOString()
			});
			if (id !== request.current) return;
			setOutcome(next);
		} finally {
			if (id === request.current) setPending(false);
		}
	}
	function submit(event) {
		event.preventDefault();
		run(query, expected, candidate);
	}
	const registryReady = Boolean(configuredRegistry(selectedChain));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted",
			children: selectedChain === 1990 ? "QIE Mainnet" : selectedChain === 1983 ? "QIE Testnet" : "Unknown network"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "mt-1 text-xl font-medium tracking-tight",
			children: "Verify a release"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 max-w-xl text-sm text-muted",
			children: registryReady ? "Reads the configured registry. A bytecode match is not an audit." : selectedChain === 1990 ? "Mainnet registry not yet deployed." : "No registry is configured for this network."
		}),
		preset && chainIdForMode(mode) !== preset.chainId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-3 text-sm text-warn",
			children: [
				"This link selects chain ",
				preset.chainId,
				". Settings is on a different network."
			]
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "mt-5 space-y-4",
			onSubmit: submit,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "chain-q",
						children: "Release, address, or link"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
						id: "chain-q",
						className: "font-mono",
						value: query,
						onChange: (event) => setQuery(event.target.value),
						spellCheck: false
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "chain-publisher",
						children: "Expected publisher"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
						id: "chain-publisher",
						className: "font-mono",
						value: expected,
						onChange: (event) => setExpected(event.target.value),
						placeholder: "Optional address or name.qie",
						spellCheck: false
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "chain-candidate",
						children: "Candidate deployment"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
						id: "chain-candidate",
						className: "font-mono",
						value: candidate,
						onChange: (event) => setCandidate(event.target.value),
						placeholder: "Optional address",
						spellCheck: false
					})]
				}),
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-danger",
					children: error
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					disabled: pending || !registryReady,
					children: pending ? "Reading the registry" : "Verify"
				})
			]
		}),
		pending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-6 text-sm text-muted",
			children: "Contacting the network and reading one block."
		}) : null,
		outcome?.kind === "report" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerificationReport, {
				result: outcome.result,
				defaultDetails: true
			})
		}) : null,
		outcome?.kind === "choices" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-medium tracking-tight",
					children: "Several releases"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm text-muted",
					children: [outcome.total === 0 ? "No release in the configured registry names this deployment." : "Choose the publisher and version. The address alone does not decide.", outcome.truncated ? ` Showing ${outcome.releases.length} of ${outcome.total}.` : ""]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-4 divide-y divide-border",
					children: outcome.releases.map((release) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center justify-between gap-3 py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "block text-sm",
							children: [
								release.namespace,
								" ",
								release.version
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block font-mono text-sm text-muted",
							children: release.publisher
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "secondary",
							onClick: () => {
								const path = chainVerificationPath(outcome.chainId, outcome.registry, release.releaseId);
								setQuery(path);
								navigate({ href: path });
							},
							children: release.revokedAt ? "Revoked" : "Check"
						})]
					}, release.releaseId))
				})
			]
		}) : null
	] });
}
//#endregion
export { ChainVerifyPanel as t };
