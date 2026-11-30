import { S as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/docs-5tYwZBIk.js
var import_jsx_runtime = require_jsx_runtime();
var SECTIONS = [
	{
		id: "record",
		label: "The record"
	},
	{
		id: "publish",
		label: "Publishing"
	},
	{
		id: "verify",
		label: "Verification"
	},
	{
		id: "binding",
		label: "Address binding"
	},
	{
		id: "revocation",
		label: "Revocation"
	},
	{
		id: "networks",
		label: "Networks"
	},
	{
		id: "links",
		label: "Links"
	},
	{
		id: "limits",
		label: "Limits"
	}
];
function DocsPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		id: "main",
		className: "mx-auto max-w-6xl px-5 py-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-medium tracking-tight",
				children: "Developers"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 max-w-xl text-sm text-muted",
				children: "Oakshield is release verification for QIE. A publisher wallet endorses one deployment. Anyone can read that record back from the registry."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "docs-shell mt-10",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "docs-nav",
					"aria-label": "Documentation",
					children: SECTIONS.map((section) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: `#${section.id}`,
						children: section.label
					}, section.id))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-10 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							id: "record",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-xl font-medium tracking-tight",
								children: "The record"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-muted",
								children: "A release binds five facts: the publisher wallet, the release identity, the deployment address, the Keccak-256 hash of the runtime bytecode, and whether the endorsement is still active."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							id: "publish",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-xl font-medium tracking-tight",
								children: "Publishing"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-muted",
								children: "Connect a wallet on the selected network. Register a project namespace, then publish a version against a deployed address. Oakshield reads that address, rejects empty code and recognized proxy patterns, and asks the wallet to submit the transaction. The release id is shown only after the registry read-back."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							id: "verify",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-xl font-medium tracking-tight",
								children: "Verification"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-muted",
								children: "Enter a release id, a deployment address, or an Oakshield link. The check reads the configured registry and the bytecode at the recorded address. An optional expected publisher is compared only when you supply one. A wallet address in the registry is not a real-world identity."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							id: "binding",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-xl font-medium tracking-tight",
								children: "Address binding"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-muted",
								children: "Two contracts can share a runtime hash and still be different deployments. A matching fingerprint does not override an address mismatch."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							id: "revocation",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-xl font-medium tracking-tight",
								children: "Revocation"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-muted",
								children: "Only the publisher can withdraw an endorsement. Revocation does not delete or stop the deployed contract. The publication transaction remains readable."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							id: "networks",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-xl font-medium tracking-tight",
									children: "Networks"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 text-muted",
									children: [
										"Mainnet is chain 1990 and the default. Registry actions stay disabled until ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "VITE_OAKSHIELD_REGISTRY_MAINNET" }),
										" is an address whose runtime fingerprint is",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
											className: "break-all",
											children: "0x79f1de2ce6da0f355e67394835305b3c2d8fda29aa90cdd5b2c0ff20f3cd84c7"
										}),
										". ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "VITE_OAKSHIELD_DEPLOY_BLOCK_MAINNET" }),
										" names the deployment block used to bound log reads. A failed mainnet read does not fall back to testnet."
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 text-muted",
									children: [
										"Testnet is chain 1983, under Settings. Its registry is ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
											className: "break-all",
											children: "0x0295EB5b01EccB010b784429a28d50E4260D61cA"
										}),
										". It stays available when testnet is selected, or when a verification link names chain 1983."
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							id: "links",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-xl font-medium tracking-tight",
									children: "Links"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-muted",
									children: "A verification link names the chain, the registry, and the release id."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
									className: "mt-3 overflow-x-auto rounded-lg border border-border bg-surface p-4 font-mono text-sm",
									children: `/verify/{chainId}/{registry}/{releaseId}`
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							id: "limits",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-xl font-medium tracking-tight",
								children: "Limits"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-muted",
								children: "This is not an audit, a source review, or a statement that a contract is safe to use with funds. Recognized proxy patterns are rejected. That detection is not exhaustive. There is no public SDK, CLI, or monitoring API."
							})]
						})
					]
				})]
			})
		]
	});
}
//#endregion
export { DocsPage as component };
