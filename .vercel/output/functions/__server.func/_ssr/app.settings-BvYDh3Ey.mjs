import { S as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { C as writeAppMode, d as ThemeToggle, g as configuredRegistry, l as useChainWallet, x as useAppMode } from "./router-CCLa-b4J.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/app.settings-BvYDh3Ey.js
var import_jsx_runtime = require_jsx_runtime();
function SettingsPage() {
	const { mode, ready } = useAppMode();
	const testnetRegistry = configuredRegistry(1983);
	const mainnetRegistry = configuredRegistry(1990);
	const wallet = useChainWallet();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		id: "main",
		className: "mx-auto max-w-2xl px-5 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-xl font-medium tracking-tight",
				children: "Settings"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-medium",
					children: "Appearance"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeToggle, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Saved on this device."
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-medium",
						children: "Network"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: "Mainnet is the production network. Testnet is a separate developer network. Neither falls back to the other."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 space-y-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModeChoice, {
							id: "mode-mainnet",
							mode: "mainnet",
							current: ready ? mode : "mainnet",
							title: "QIE Mainnet",
							detail: mainnetRegistry ? "Chain 1990. Registry configured." : "Chain 1990. Registry not yet deployed.",
							onSelect: wallet.ensureChain
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
						className: "mt-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
							className: "cursor-pointer text-sm text-muted",
							children: "Developer network"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModeChoice, {
								id: "mode-testnet",
								mode: "testnet",
								current: ready ? mode : "mainnet",
								title: "QIE Testnet",
								detail: "Chain 1983. Separate from mainnet.",
								onSelect: wallet.ensureChain
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
						className: "mt-4 space-y-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-muted",
								children: "Testnet registry"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "break-all text-right font-mono",
								children: testnetRegistry ?? "Not configured"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-muted",
								children: "Mainnet registry"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "break-all text-right font-mono",
								children: mainnetRegistry ?? "Not configured"
							})]
						})]
					})
				]
			}),
			null
		]
	});
}
function ModeChoice({ id, mode, current, title, detail, onSelect }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		htmlFor: id,
		className: "flex cursor-pointer items-start gap-3 rounded-lg border border-border px-3 py-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			id,
			type: "radio",
			name: "oakshield-mode",
			className: "mt-1",
			checked: current === mode,
			onChange: () => {
				writeAppMode(mode);
				if (mode === "testnet") onSelect(1983);
				if (mode === "mainnet") onSelect(1990);
			}
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "block text-sm font-medium",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "block text-sm text-muted",
			children: detail
		})] })]
	});
}
//#endregion
export { SettingsPage as component };
