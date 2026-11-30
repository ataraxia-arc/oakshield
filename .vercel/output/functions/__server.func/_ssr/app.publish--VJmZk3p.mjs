import { i as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, x as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as Button } from "./button-DAi0LVeJ.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { S as withChainClient, f as useChrome, g as configuredRegistry, l as useChainWallet, m as chainIdForMode, s as shortAddress, u as CopyButton, x as useAppMode, y as explorerTxUrl } from "./router-CCLa-b4J.mjs";
import { n as Label, r as TextField, t as FieldError } from "./field-CnXe-jik.mjs";
import { _ as runtimeCodehash, a as inspectDeployment, c as normalizeNamespace, l as normalizeVersion, t as asAddress } from "./registry-JPeSYWGs.mjs";
import { n as publishReleaseOnChain, t as SubmittedNote } from "./actions-sTkI5Lgu.mjs";
import { t as absoluteChainVerificationUrl } from "./links-BhQZKzTR.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/app.publish--VJmZk3p.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PHASE_COPY = {
	"awaiting-approval": "Awaiting approval",
	confirming: "Confirming transaction",
	publishing: "Publishing release",
	revoking: "Revoking release"
};
function ChainPublishPanel() {
	const { mode } = useAppMode();
	const chainId = chainIdForMode(mode) ?? 1983;
	const wallet = useChainWallet();
	const setWalletOpen = useChrome((state) => state.setWalletOpen);
	const registry = configuredRegistry(chainId);
	const [namespace, setNamespace] = (0, import_react.useState)("");
	const [version, setVersion] = (0, import_react.useState)("");
	const [deployment, setDeployment] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [phase, setPhase] = (0, import_react.useState)("");
	const [preview, setPreview] = (0, import_react.useState)("");
	const [success, setSuccess] = (0, import_react.useState)(null);
	const lock = (0, import_react.useRef)(false);
	const [noteKey, setNoteKey] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		setNoteKey((value) => value + 1);
	}, [chainId]);
	const networkName = chainId === 1990 ? "QIE Mainnet" : "QIE Testnet";
	const busy = phase.length > 0;
	const stage = success ? 4 : phase ? 3 : preview ? 2 : namespace && version && deployment ? 1 : 0;
	async function reviewAndPublish() {
		setError("");
		setSuccess(null);
		const name = normalizeNamespace(namespace);
		if (!name.ok) return setError(name.error);
		const releaseVersion = normalizeVersion(version);
		if (!releaseVersion.ok) return setError(releaseVersion.error);
		const address = asAddress(deployment);
		if (!address) return setError("Enter the deployed contract address.");
		if (!registry) return setError("No Oakshield registry is configured for this network.");
		if (!wallet.address || wallet.chainId !== chainId || wallet.status === "wrong-network") return setError("Connect a wallet on this network first.");
		if (lock.current) return;
		lock.current = true;
		setPhase("Reading the deployment");
		try {
			const inspected = await withChainClient(chainId, async (client) => {
				const blockNumber = await client.getBlockNumber();
				return inspectDeployment(client, address, blockNumber);
			});
			if (inspected.proxy.detected) {
				setPhase("");
				setError(inspected.proxy.reason ?? "This deployment is outside the supported scope.");
				return;
			}
			if (!inspected.bytecode || inspected.bytecode === "0x") {
				setPhase("");
				setError("The deployment has no runtime bytecode.");
				return;
			}
			setPreview(runtimeCodehash(inspected.bytecode));
			setPhase(PHASE_COPY["awaiting-approval"]);
			const result = await publishReleaseOnChain({
				chainId,
				namespace: name.value,
				version: releaseVersion.value,
				deployment: address
			}, (next) => setPhase(PHASE_COPY[next]));
			setPhase("");
			if (!result.ok) {
				setError(result.error);
				return;
			}
			setSuccess({
				releaseId: result.releaseId,
				publishHash: result.publishHash,
				registerHash: result.registerHash
			});
			setNoteKey((value) => value + 1);
		} catch (caught) {
			setPhase("");
			setError(caught instanceof Error ? caught.message : "The deployment could not be read.");
		} finally {
			lock.current = false;
		}
	}
	if (success && registry) {
		const link = absoluteChainVerificationUrl(chainId, registry, success.releaseId);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: networkName
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 text-xl font-medium tracking-tight",
					children: "Release published"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-muted",
					children: "The registry read back the record after the transaction receipt succeeded."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-6 text-sm text-muted",
					children: "Release"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 break-all font-mono text-sm",
					children: success.releaseId
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm text-muted",
					children: "Publication transaction"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 break-all font-mono text-sm",
					children: success.publishHash
				}),
				success.registerHash ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm text-muted",
					children: "Project registration"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 break-all font-mono text-sm",
					children: success.registerHash
				})] }) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/verify/$chainId/$registry/$releaseId",
							params: {
								chainId: String(chainId),
								registry,
								releaseId: success.releaseId
							},
							children: "Open verification"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopyButton, {
						value: link,
						label: "Copy verification link"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 break-all text-sm text-muted",
					children: link
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex flex-wrap gap-4",
					children: [explorerTxUrl(chainId, success.publishHash) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						className: "inline-flex h-11 items-center text-sm",
						href: explorerTxUrl(chainId, success.publishHash) ?? void 0,
						children: "View publication"
					}) : null, success.registerHash && explorerTxUrl(chainId, success.registerHash) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						className: "inline-flex h-11 items-center text-sm",
						href: explorerTxUrl(chainId, success.registerHash) ?? void 0,
						children: "View registration"
					}) : null]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "mt-6",
					variant: "secondary",
					onClick: () => {
						setSuccess(null);
						setPreview("");
					},
					children: "Publish another"
				})
			]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: networkName
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 text-xl font-medium tracking-tight",
				children: "Publish a release"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "The registry records your wallet, the deployment address, and the runtime bytecode hash it reads on-chain. Registration and publication are separate transactions when the project is new."
			}),
			!registry ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm text-warn",
				children: chainId === 1990 ? "Mainnet registry not yet deployed." : "No registry address is configured for this network."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 font-mono text-sm text-muted",
				children: shortAddress(registry)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "publish-rail",
				"aria-hidden": "true",
				children: [
					0,
					1,
					2,
					3
				].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { "data-on": stage > item ? "true" : "false" }, item))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "namespace",
							children: "Project namespace"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
							id: "namespace",
							value: namespace,
							autoComplete: "off",
							spellCheck: false,
							disabled: busy,
							onChange: (event) => setNamespace(event.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "version",
							children: "Version"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
							id: "version",
							value: version,
							autoComplete: "off",
							spellCheck: false,
							disabled: busy,
							onChange: (event) => setVersion(event.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "deployment",
							children: "Deployment address"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
							id: "deployment",
							value: deployment,
							autoComplete: "off",
							spellCheck: false,
							disabled: busy,
							placeholder: "0x",
							onChange: (event) => setDeployment(event.target.value)
						})]
					}),
					preview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "break-all font-mono text-sm text-muted",
						children: ["Observed runtime hash ", preview]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, { children: error }),
					phase ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: phase
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubmittedNote, { chainId }, noteKey),
					wallet.address ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						disabled: !registry || busy,
						onClick: () => void reviewAndPublish(),
						children: busy ? phase : "Publish release"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "secondary",
						onClick: () => setWalletOpen(true),
						children: "Connect wallet"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted",
						children: [chainId === 1990 ? "This spends mainnet funds. " : "", "If this page reloads during a wallet prompt, check the wallet before submitting again."]
					})
				]
			})
		]
	});
}
function PublishPage() {
	const { ready } = useAppMode();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		id: "main",
		className: "mx-auto max-w-6xl px-5 py-8",
		children: !ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "skeleton h-48" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChainPublishPanel, {})
	});
}
//#endregion
export { PublishPage as component };
