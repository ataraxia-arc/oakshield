import { i as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, x as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as Button } from "./button-DAi0LVeJ.mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { g as configuredRegistry, l as useChainWallet, m as chainIdForMode, s as shortAddress, x as useAppMode } from "./router-CCLa-b4J.mjs";
import { r as TextField } from "./field-CnXe-jik.mjs";
import { t as loadPublisherHistory } from "./history-Dz7lHfRy.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/app.index-CVjXcxRU.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ChainOverview() {
	const { mode } = useAppMode();
	const chainId = chainIdForMode(mode) ?? 1983;
	const wallet = useChainWallet();
	const registry = configuredRegistry(chainId);
	const navigate = useNavigate();
	const [query, setQuery] = (0, import_react.useState)("");
	const [history, setHistory] = (0, import_react.useState)(null);
	const networkName = chainId === 1990 ? "QIE Mainnet" : "QIE Testnet";
	(0, import_react.useEffect)(() => {
		if (!wallet.address) return;
		let cancelled = false;
		loadPublisherHistory(chainId, wallet.address).then((next) => {
			if (!cancelled) setHistory(next);
		});
		return () => {
			cancelled = true;
		};
	}, [chainId, wallet.address]);
	function submit(event) {
		event.preventDefault();
		const value = query.trim();
		if (!value) return;
		navigate({
			to: "/verify",
			search: { q: value }
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted",
			children: networkName
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "mt-1 text-xl font-medium tracking-tight",
			children: wallet.address ? shortAddress(wallet.address) : "Wallet not connected"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 max-w-xl break-all text-sm text-muted",
			children: registry ? `Registry ${registry}` : chainId === 1990 ? "Mainnet registry not yet deployed." : "No registry address is configured for this network."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/app/publish",
					children: "Publish a release"
				})
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "mt-8 max-w-xl",
			onSubmit: submit,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				htmlFor: "quick-chain",
				className: "text-sm font-medium",
				children: "Quick verification"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 flex flex-col gap-2 sm:flex-row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
					id: "quick-chain",
					className: "font-mono",
					value: query,
					onChange: (event) => setQuery(event.target.value),
					placeholder: "Release id or address"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					children: "Verify"
				})]
			})]
		}),
		history ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mt-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-medium",
					children: "Your releases"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: history.detail
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 divide-y divide-border",
					children: history.releases.slice(0, 6).map((release) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: registry ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/verify/$chainId/$registry/$releaseId",
						params: {
							chainId: String(chainId),
							registry,
							releaseId: release.releaseId
						},
						className: "flex items-center justify-between gap-4 py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-sm",
							children: [
								release.namespace,
								" ",
								release.version
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm text-muted",
							children: release.revokedAt ? "Revoked" : "Active"
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex py-3 text-sm",
						children: release.namespace
					}) }, release.releaseId))
				}),
				history.releases.length === 0 && history.status === "ready" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-muted",
					children: "This wallet has no projects in the registry."
				}) : null
			]
		}) : null
	] });
}
function OverviewPage() {
	const { ready } = useAppMode();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		id: "main",
		className: "mx-auto max-w-6xl px-5 py-8",
		children: !ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "skeleton h-40" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChainOverview, {})
	});
}
//#endregion
export { OverviewPage as component };
