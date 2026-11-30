import { i as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogOverlay, r as AlertDialogCancel, s as AlertDialogPortal, t as AlertDialog, x as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as cn, t as Button } from "./button-DAi0LVeJ.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { f as useChrome, g as configuredRegistry, l as useChainWallet, m as chainIdForMode, s as shortAddress, u as CopyButton, v as explorerAddressUrl, x as useAppMode } from "./router-CCLa-b4J.mjs";
import { t as loadPublisherHistory } from "./history-Dz7lHfRy.mjs";
import { r as revokeReleaseOnChain, t as SubmittedNote } from "./actions-sTkI5Lgu.mjs";
import { t as absoluteChainVerificationUrl } from "./links-BhQZKzTR.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/app.releases-DIsBHH-t.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Segmented({ label, value, onChange, options }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "radiogroup",
		"aria-label": label,
		className: "flex flex-wrap gap-1 rounded-lg bg-elevated p-1",
		children: options.map((option) => {
			const selected = option.value === value;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				role: "radio",
				"aria-checked": selected,
				onClick: () => onChange(option.value),
				className: cn("h-11 flex-1 rounded-md px-3 text-sm transition-colors duration-150 sm:flex-none", selected ? "bg-float text-foreground" : "text-muted hover:text-foreground"),
				children: option.label
			}, option.value);
		})
	});
}
function ChainReleasePanel() {
	const { mode } = useAppMode();
	const chainId = chainIdForMode(mode) ?? 1983;
	const wallet = useChainWallet();
	const setWalletOpen = useChrome((state) => state.setWalletOpen);
	const registry = configuredRegistry(chainId);
	const [history, setHistory] = (0, import_react.useState)(null);
	const [pending, setPending] = (0, import_react.useState)(false);
	const [phase, setPhase] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [target, setTarget] = (0, import_react.useState)(null);
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [noteKey, setNoteKey] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (!wallet.address) {
			setHistory(null);
			return;
		}
		let cancelled = false;
		setPending(true);
		loadPublisherHistory(chainId, wallet.address).then((next) => {
			if (cancelled) return;
			setHistory(next);
			setPending(false);
		});
		return () => {
			cancelled = true;
		};
	}, [
		chainId,
		wallet.address,
		wallet.chainId
	]);
	async function revoke(releaseId) {
		setError("");
		const labels = {
			"awaiting-approval": "Awaiting approval",
			confirming: "Confirming transaction",
			publishing: "Publishing release",
			revoking: "Revoking release"
		};
		setPhase(labels["awaiting-approval"]);
		const result = await revokeReleaseOnChain(chainId, releaseId, (next) => setPhase(labels[next]));
		setPhase("");
		if (!result.ok) {
			setError(result.error);
			return;
		}
		if (wallet.address) setHistory(await loadPublisherHistory(chainId, wallet.address));
		setNoteKey((value) => value + 1);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "text-xl font-medium tracking-tight",
			children: "Releases"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 max-w-xl text-sm text-muted",
			children: "Projects registered by the connected wallet. This is not a global activity feed."
		}),
		!wallet.address ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			className: "mt-6",
			variant: "secondary",
			onClick: () => setWalletOpen(true),
			children: "Connect wallet"
		}) : null,
		pending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-6 text-sm text-muted",
			children: "Reading registry indexes."
		}) : null,
		history ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-4 text-sm text-muted",
			children: history.detail
		}) : null,
		history?.truncated ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm text-warn",
			children: "The list is capped. Older indexes were not all loaded."
		}) : null,
		phase ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 text-sm text-muted",
			children: phase
		}) : null,
		error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 text-sm text-danger",
			children: error
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubmittedNote, { chainId }, noteKey),
		history && history.releases.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-4 max-w-md",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Segmented, {
				label: "Release status",
				value: filter,
				onChange: setFilter,
				options: [
					{
						value: "all",
						label: "All"
					},
					{
						value: "active",
						label: "Active"
					},
					{
						value: "revoked",
						label: "Revoked"
					}
				]
			})
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-4 divide-y divide-border",
			children: history?.releases.filter((release) => filter === "all" ? true : filter === "revoked" ? Boolean(release.revokedAt) : !release.revokedAt).map((release) => {
				const link = registry ? absoluteChainVerificationUrl(chainId, registry, release.releaseId) : release.releaseId;
				const mine = wallet.address?.toLowerCase() === release.publisher.toLowerCase();
				const deploymentUrl = explorerAddressUrl(chainId, release.deployment);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm",
							children: [
								release.namespace,
								" ",
								release.version
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 font-mono text-sm text-muted",
							children: shortAddress(release.deployment)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: release.revokedAt ? "Revoked" : "Active"
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							registry ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/verify/$chainId/$registry/$releaseId",
								params: {
									chainId: String(chainId),
									registry,
									releaseId: release.releaseId
								},
								className: "inline-flex h-11 items-center px-2 text-sm",
								children: "Verify"
							}) : null,
							deploymentUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								className: "inline-flex h-11 items-center px-2 text-sm",
								href: deploymentUrl,
								children: "Explorer"
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopyButton, {
								value: link,
								label: "Copy verification link"
							}),
							mine && !release.revokedAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "secondary",
								disabled: Boolean(phase),
								onClick: () => setTarget(release.releaseId),
								children: "Revoke"
							}) : null
						]
					})]
				}, release.releaseId);
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
			open: Boolean(target),
			onOpenChange: (open) => !open && setTarget(null),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogOverlay, { className: "modal-overlay" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, {
				className: "modal-content",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, {
						className: "text-xl font-medium tracking-tight",
						children: "Revoke this endorsement?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, {
						className: "mt-2 text-sm text-muted",
						children: "This submits a transaction from the publisher wallet. The target contract keeps running. Revocation is not reversible here."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex justify-end gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "secondary",
								children: "Cancel"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								disabled: Boolean(phase),
								onClick: () => {
									if (target) revoke(target);
									setTarget(null);
								},
								children: phase || "Revoke"
							})
						})]
					})
				]
			})] })
		})
	] });
}
function ReleasesPage() {
	const { ready } = useAppMode();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		id: "main",
		className: "mx-auto max-w-6xl px-5 py-8",
		children: !ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "skeleton h-40" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChainReleasePanel, {})
	});
}
//#endregion
export { ReleasesPage as component };
