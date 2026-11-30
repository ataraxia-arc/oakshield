import { i as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, d as DialogContent, f as DialogDescription, h as DialogTitle, l as Dialog, m as DialogPortal, p as DialogOverlay, u as DialogClose, x as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as cn, t as Button } from "./button-DAi0LVeJ.mjs";
import { i as createPublicClient, l as isAddress, o as formatUnits, s as defineChain, t as http } from "../_libs/viem.mjs";
import { S as useRouter, _ as lazyRouteComponent, b as Link, d as Scripts, f as HeadContent, g as Outlet, h as createRouter, p as useRouterState, v as createFileRoute, x as useNavigate, y as createRootRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as Moon, i as Search, l as Check, n as TriangleAlert, o as Menu, r as Sun, s as Copy, t as X } from "../_libs/lucide-react.mjs";
import { t as _e } from "../_libs/cmdk.mjs";
import { t as create } from "../_libs/zustand.mjs";
import { a as union, i as string, n as number, r as object, t as literal } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/config-BUZ7qUMR.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var MODE_STORAGE_KEY = "oakshield.mode.v1";
var MODE_EVENT = "oakshield-mode";
/** Stored "demo" is retired. Anything other than an explicit testnet choice is mainnet. */
function normalizeMode(value) {
	return value === "testnet" ? "testnet" : "mainnet";
}
function readAppMode() {
	if (typeof localStorage === "undefined") return "mainnet";
	return normalizeMode(localStorage.getItem(MODE_STORAGE_KEY));
}
function writeAppMode(mode) {
	localStorage.setItem(MODE_STORAGE_KEY, mode);
	window.dispatchEvent(new Event(MODE_EVENT));
}
function subscribeAppMode(onStoreChange) {
	window.addEventListener(MODE_EVENT, onStoreChange);
	window.addEventListener("storage", onStoreChange);
	return () => {
		window.removeEventListener(MODE_EVENT, onStoreChange);
		window.removeEventListener("storage", onStoreChange);
	};
}
function useAppMode() {
	const [mode, setMode] = (0, import_react.useState)("mainnet");
	const [ready, setReady] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const apply = () => setMode(readAppMode());
		apply();
		setReady(true);
		return subscribeAppMode(apply);
	}, []);
	return {
		mode,
		ready
	};
}
function chainIdForMode(mode) {
	if (mode === "testnet") return 1983;
	if (mode === "mainnet") return 1990;
	return null;
}
/** Confirmed with eth_chainId against the documented RPC endpoints on 2026-11-30. */
var QIE_MAINNET_ID = 1990;
var QIE_TESTNET_ID = 1983;
var TESTNET_RPC = [
	"https://rpc1testnet.qie.digital/",
	"https://rpc2testnet.qie.digital/",
	"https://rpc3testnet.qie.digital/",
	"https://rpc4testnet.qie.digital/",
	"https://rpc5testnet.qie.digital/",
	"https://rpc6testnet.qie.digital/"
];
var MAINNET_RPC = [
	"https://rpc1mainnet.qie.digital/",
	"https://rpc2mainnet.qie.digital/",
	"https://rpc3mainnet.qie.digital/",
	"https://rpc4mainnet.qie.digital/",
	"https://rpc5mainnet.qie.digital/"
];
var qieTestnet = defineChain({
	id: QIE_TESTNET_ID,
	name: "QIE Testnet",
	nativeCurrency: {
		name: "QIE",
		symbol: "QIE",
		decimals: 18
	},
	rpcUrls: { default: { http: [...TESTNET_RPC] } },
	blockExplorers: { default: {
		name: "QIE Testnet",
		url: "https://testnet.qie.digital"
	} }
});
var qieMainnet = defineChain({
	id: QIE_MAINNET_ID,
	name: "QIE Mainnet",
	nativeCurrency: {
		name: "QIE",
		symbol: "QIEV3",
		decimals: 18
	},
	rpcUrls: { default: { http: [...MAINNET_RPC] } },
	blockExplorers: { default: {
		name: "QIE Mainnet",
		url: "https://mainnet.qie.digital"
	} }
});
function chainById(chainId) {
	if (chainId === 1983) return qieTestnet;
	if (chainId === 1990) return qieMainnet;
	return null;
}
function rpcUrlsFor(chainId) {
	if (chainId === 1983) return TESTNET_RPC;
	if (chainId === 1990) return MAINNET_RPC;
	return [];
}
function explorerOrigin(chainId) {
	if (chainId === 1983) return "https://testnet.qie.digital";
	if (chainId === 1990) return "https://mainnet.qie.digital";
	return null;
}
function explorerAddressUrl(chainId, address) {
	const origin = explorerOrigin(chainId);
	if (!origin) return null;
	return `${origin}/address/${address}`;
}
function explorerTxUrl(chainId, hash) {
	const origin = explorerOrigin(chainId);
	if (!origin) return null;
	return `${origin}/tx/${hash}`;
}
/** Parameters for wallet_addEthereumChain.
*  Testnet symbol QIE matches both the access page and the wallet guide.
*  Mainnet symbol is unresolved: the access page says QIEV3, the wallet guide says QIE.
*  This prompt follows the access page and does not pick a winner.
*/
function addChainParams(chainId) {
	const chain = chainById(chainId);
	if (!chain) return null;
	return {
		chainId: `0x${chainId.toString(16)}`,
		chainName: chain.name,
		nativeCurrency: chain.nativeCurrency,
		rpcUrls: [...rpcUrlsFor(chainId)],
		blockExplorerUrls: chain.blockExplorers?.default.url ? [chain.blockExplorers.default.url] : []
	};
}
var preferred = /* @__PURE__ */ new Map();
function definitive(error) {
	if (!error || typeof error !== "object" || !("name" in error)) return false;
	const name = String(error.name);
	return name.startsWith("ContractFunction") || name === "CallExecutionError" || name === "ExecutionRevertedError";
}
/**
* Calls a QIE JSON-RPC endpoint only after eth_chainId matches.
* A mismatched chain id is rejected. The next endpoint is not allowed to stand in for a different network.
*/
async function withChainClient(chainId, run) {
	const chain = chainById(chainId);
	const urls = rpcUrlsFor(chainId);
	if (!chain || urls.length === 0) throw new Error(`Chain ${chainId} is not a QIE network this app will query.`);
	const cached = preferred.get(chainId);
	const ordered = cached ? [cached, ...urls.filter((url) => url !== cached)] : [...urls];
	let last = /* @__PURE__ */ new Error("No QIE endpoint responded.");
	for (const url of ordered) {
		const client = createPublicClient({
			chain,
			transport: http(url, {
				timeout: 12e3,
				retryCount: 0
			})
		});
		try {
			const reported = await client.getChainId();
			if (reported !== chainId) {
				last = /* @__PURE__ */ new Error(`The endpoint returned chain ${reported} instead of ${chainId}.`);
				if (cached === url) preferred.delete(chainId);
				continue;
			}
		} catch (error) {
			last = error;
			if (cached === url) preferred.delete(chainId);
			continue;
		}
		try {
			const value = await run(client);
			preferred.set(chainId, url);
			return value;
		} catch (error) {
			if (definitive(error)) throw error;
			last = error;
			if (cached === url) preferred.delete(chainId);
		}
	}
	if (last instanceof Error) throw last;
	throw new Error("The QIE request failed.");
}
function explainChainError(error) {
	if (!error || typeof error !== "object") return "The blockchain request failed.";
	const record = error;
	if (record.code === 4001 || record.name === "UserRejectedRequestError") return "The wallet rejected the request.";
	const message = record.shortMessage || record.message || "";
	if (/insufficient funds/i.test(message)) return "The wallet does not have enough native currency for gas.";
	if (message) return message.length > 280 ? `${message.slice(0, 277)}…` : message;
	return "The blockchain request failed.";
}
/**
* QIE Testnet registry verified from the transaction receipt and runtime bytecode.
* Chain 1983. Creation bytecode matched the reviewed artifact. No constructor arguments.
*/
var VERIFIED_TESTNET_REGISTRY = {
	address: "0x0295EB5b01EccB010b784429a28d50E4260D61cA",
	deployBlock: 10060439n,
	transactionHash: "0xb81a29fdd30ebf1acdff2ccfb36903f931f73e5f8eb001bf74cab1a3800415b4",
	deployer: "0x7ccD0278e50E2aB1DD54021AE370f26ECDB210Ef"
};
function readAddress(value) {
	if (!value) return null;
	const trimmed = value.trim();
	if (!trimmed || !isAddress(trimmed)) return null;
	return trimmed;
}
function readBlock(value) {
	if (!value) return null;
	const trimmed = value.trim();
	if (!/^\d+$/.test(trimmed)) return null;
	return BigInt(trimmed);
}
/** Public registry addresses. Mainnet stays empty. Testnet falls back to the verified deployment. */
function configuredRegistry(chainId) {
	if (chainId === 1983) return readAddress(void 0) ?? VERIFIED_TESTNET_REGISTRY.address;
	if (chainId === 1990) return readAddress(void 0);
	return null;
}
function configuredDeployBlock(chainId) {
	if (chainId === 1983) return readBlock(void 0) ?? VERIFIED_TESTNET_REGISTRY.deployBlock;
	if (chainId === 1990) return readBlock(void 0);
	return null;
}
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/router-CCLa-b4J.js
var import_jsx_runtime = require_jsx_runtime();
var __defProp = Object.defineProperty;
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
function NotFound() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		id: "main",
		className: "mx-auto flex min-h-[70vh] max-w-lg flex-col justify-center px-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-xl font-medium tracking-tight",
				children: "Page not found"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "That path is not part of Oakshield."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "/",
				className: "mt-6 inline-flex h-11 items-center text-sm",
				children: "Go to the start"
			})
		]
	});
}
var FALLBACK_MESSAGE = "An unexpected error occurred. Try reloading the page.";
function errorMessage(error) {
	if (error instanceof Error && error.message) return error.message;
	if (typeof error === "string" && error) return error;
	return FALLBACK_MESSAGE;
}
function AppErrorComponent({ error }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		id: "main",
		className: "flex min-h-screen flex-col items-center justify-center gap-3 bg-background px-6 text-center text-foreground",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
				className: "size-8 text-danger",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-lg font-medium",
				children: "Something went wrong"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-md text-sm break-words text-muted",
				children: errorMessage(error)
			})
		]
	});
}
/**
* Path-based preview hosts serve the dev server under `/{port_id}/` and strip
* that prefix before forwarding, so SSR sees `/` while the browser URL keeps the
* prefix. TanStack Start resets `basepath` on hydration, so a `rewrite` keeps
* client routing and generated links aligned with the public URL.
*/
var PATH_BASED_PREVIEW_HOSTS = /* @__PURE__ */ new Set([
	"preview.grok.genai.mil",
	"preview.grok.mil",
	"preview.grokgsac.com"
]);
var PORT_ID_PREFIX = /^\/hds-[a-z0-9]+-\d+-[a-z0-9]+(?=\/|$)/i;
function previewPathPrefix(hostname, pathname) {
	if (!PATH_BASED_PREVIEW_HOSTS.has(hostname.toLowerCase())) return void 0;
	return PORT_ID_PREFIX.exec(pathname)?.[0];
}
function prefixRewrite(prefix) {
	return {
		input: ({ url }) => {
			if (url.pathname === prefix) url.pathname = "/";
			else if (url.pathname.startsWith(`${prefix}/`)) url.pathname = url.pathname.slice(prefix.length);
			return url;
		},
		output: ({ url }) => {
			url.pathname = `${prefix}${url.pathname}`;
			return url;
		}
	};
}
function previewPathRewrite() {
	if (typeof window === "undefined") return void 0;
	const prefix = previewPathPrefix(window.location.hostname, window.location.pathname);
	return prefix ? prefixRewrite(prefix) : void 0;
}
function LogoMark({ className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 32 32",
		className: cn("size-7", className),
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				fill: "currentColor",
				fillRule: "evenodd",
				d: "M16 2.6 26.8 7v9.7c0 6.4-4.5 11.2-10.8 13.6C9.7 27.9 5.2 23.1 5.2 16.7V7L16 2.6Zm0 7.2a4.3 4.3 0 1 0 .01 8.6 4.3 4.3 0 0 0-.01-8.6Z"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "16",
				cy: "14.1",
				r: "1.55",
				fill: "var(--accent)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M16 18.7v5.1",
				stroke: "var(--ok)",
				strokeWidth: "2.1",
				strokeLinecap: "round"
			})
		]
	});
}
function Wordmark({ className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/",
		className: cn("inline-flex items-center gap-2 text-foreground", className),
		"aria-label": "Oakshield home",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogoMark, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-sm font-medium tracking-tight",
			children: "Oakshield"
		})]
	});
}
var useChrome = create((set) => ({
	walletOpen: false,
	commandOpen: false,
	setWalletOpen: (walletOpen) => set({ walletOpen }),
	setCommandOpen: (commandOpen) => set({ commandOpen })
}));
function CommandMenu() {
	const open = useChrome((state) => state.commandOpen);
	const setOpen = useChrome((state) => state.setCommandOpen);
	const navigate = useNavigate();
	(0, import_react.useEffect)(() => {
		function onKey(event) {
			if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
				event.preventDefault();
				const chrome = useChrome.getState();
				chrome.setCommandOpen(!chrome.commandOpen);
			}
		}
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, []);
	function go(to) {
		setOpen(false);
		navigate({ href: to });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(_e.Dialog, {
		open,
		onOpenChange: setOpen,
		label: "Command menu",
		overlayClassName: "command-overlay",
		contentClassName: "command-content",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(_e.Input, { placeholder: "Search pages" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(_e.List, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(_e.Empty, { children: "No matches." }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(_e.Group, {
			heading: "Go to",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(_e.Item, {
					onSelect: () => go("/"),
					children: "Overview"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(_e.Item, {
					onSelect: () => go("/verify"),
					children: "Verify a release"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(_e.Item, {
					onSelect: () => go("/app"),
					children: "Registry"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(_e.Item, {
					onSelect: () => go("/app/releases"),
					children: "Releases"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(_e.Item, {
					onSelect: () => go("/app/publish"),
					children: "Publish a release"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(_e.Item, {
					onSelect: () => go("/docs"),
					children: "Developers"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(_e.Item, {
					onSelect: () => go("/app/settings"),
					children: "Settings"
				})
			]
		})] })]
	});
}
var DEMO_STORAGE_KEY = "oakshield.demo.v1";
var THEME_STORAGE_KEY = "oakshield-theme";
function clearDemo() {
	if (typeof window === "undefined") return;
	window.localStorage.removeItem(DEMO_STORAGE_KEY);
}
function applyTheme(theme) {
	document.documentElement.classList.toggle("dark", theme === "dark");
	window.localStorage.setItem(THEME_STORAGE_KEY, theme);
}
function ThemeToggle() {
	const [theme, setTheme] = (0, import_react.useState)("dark");
	(0, import_react.useEffect)(() => {
		setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
	}, []);
	const next = theme === "dark" ? "light" : "dark";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: "inline-flex size-11 items-center justify-center rounded-md text-foreground hover:bg-elevated",
		"aria-label": next === "light" ? "Use light theme" : "Use dark theme",
		onClick: () => {
			applyTheme(next);
			setTheme(next);
		},
		children: theme === "dark" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sun, {
			className: "size-4",
			"aria-hidden": "true"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Moon, {
			className: "size-4",
			"aria-hidden": "true"
		})
	});
}
function CopyButton({ value, label, className }) {
	const [copied, setCopied] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		className: cn("inline-flex h-11 shrink-0 items-center gap-1.5 rounded-md px-2 text-sm text-muted hover:text-foreground", className),
		"aria-label": copied ? `${label} copied` : label,
		onClick: async () => {
			try {
				await navigator.clipboard.writeText(value);
				setCopied(true);
				window.setTimeout(() => setCopied(false), 1400);
			} catch {
				setCopied(false);
			}
		},
		children: [copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
			className: "size-4",
			"aria-hidden": "true"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {
			className: "size-4",
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copied ? "Copied" : "Copy" })]
	});
}
var provider = null;
var providerName = null;
var listening = false;
var walletEventsBound = false;
var lastTargetChainId = null;
function hexChain(chainId) {
	return `0x${chainId.toString(16)}`;
}
function activeProvider() {
	return provider;
}
function discoverProvider() {
	if (typeof window === "undefined") return null;
	const announced = window.__oakshieldProviders ?? [];
	const qie = announced.find((item) => item.info.rdns === "me.qiewallet");
	if (qie) return {
		provider: qie.provider,
		name: qie.info.name || "QIE Wallet"
	};
	const named = window.qie;
	if (named) return {
		provider: named,
		name: "QIE Wallet"
	};
	if (announced[0]) return {
		provider: announced[0].provider,
		name: announced[0].info.name || "Injected wallet"
	};
	if (window.ethereum) return {
		provider: window.ethereum,
		name: "Injected wallet"
	};
	return null;
}
function rememberAnnouncements() {
	if (typeof window === "undefined" || listening) return;
	listening = true;
	const target = window;
	target.__oakshieldProviders = target.__oakshieldProviders ?? [];
	window.addEventListener("eip6963:announceProvider", ((event) => {
		const detail = event.detail;
		if (!detail?.provider) return;
		const list = target.__oakshieldProviders ?? [];
		if (!list.some((item) => item.provider === detail.provider)) list.push(detail);
		target.__oakshieldProviders = list;
	}));
	window.dispatchEvent(new Event("eip6963:requestProvider"));
}
async function readChain(current) {
	const value = await current.request({ method: "eth_chainId" });
	return Number(value);
}
async function readAccounts(current) {
	const value = await current.request({ method: "eth_accounts" });
	return Array.isArray(value) ? value : [];
}
var useChainWallet = create((set, get) => ({
	status: "disconnected",
	address: null,
	chainId: null,
	name: null,
	error: null,
	async refresh() {
		rememberAnnouncements();
		if (!discoverProvider() || !provider) return;
		try {
			const accounts = await readAccounts(provider);
			const chainId = await readChain(provider);
			set({
				address: accounts[0] ?? null,
				chainId,
				name: providerName,
				status: accounts[0] ? "connected" : "disconnected",
				error: null
			});
		} catch (error) {
			set({ error: explainChainError(error) });
		}
	},
	async connect(targetChainId) {
		rememberAnnouncements();
		lastTargetChainId = targetChainId;
		const found = discoverProvider();
		if (!found) {
			provider = null;
			set({
				status: "unsupported",
				address: null,
				chainId: null,
				name: null,
				error: "No injected wallet was found. Install QIE Wallet or another EIP-1193 wallet."
			});
			return;
		}
		provider = found.provider;
		providerName = found.name;
		set({
			status: "connecting",
			error: null,
			name: found.name
		});
		try {
			const address = (await provider.request({ method: "eth_requestAccounts" }))[0] ?? null;
			if (!address) {
				set({
					status: "disconnected",
					address: null,
					error: "The wallet did not return an account."
				});
				return;
			}
			attachListeners();
			const switched = await get().ensureChain(targetChainId);
			set({
				address,
				name: found.name,
				status: switched ? "connected" : "wrong-network"
			});
		} catch (error) {
			set({
				status: typeof error === "object" && error !== null && "code" in error && error.code === 4001 ? "rejected" : "disconnected",
				address: null,
				error: explainChainError(error)
			});
		}
	},
	async ensureChain(targetChainId) {
		if (!provider) return false;
		lastTargetChainId = targetChainId;
		try {
			const current = await readChain(provider);
			if (current === targetChainId) {
				set({
					chainId: current,
					status: get().address ? "connected" : get().status,
					error: null
				});
				return true;
			}
			try {
				await provider.request({
					method: "wallet_switchEthereumChain",
					params: [{ chainId: hexChain(targetChainId) }]
				});
			} catch (error) {
				if ((typeof error === "object" && error !== null && "code" in error ? error.code : void 0) !== 4902) throw error;
				const params = addChainParams(targetChainId);
				if (!params) throw error;
				await provider.request({
					method: "wallet_addEthereumChain",
					params: [params]
				});
			}
			const after = await readChain(provider);
			const ok = after === targetChainId;
			set({
				chainId: after,
				status: ok ? "connected" : "wrong-network",
				error: ok ? null : `The wallet is on chain ${after}, not ${targetChainId}.`
			});
			return ok;
		} catch (error) {
			set({
				status: "wrong-network",
				error: explainChainError(error)
			});
			return false;
		}
	},
	async disconnect() {
		const current = provider;
		provider = null;
		providerName = null;
		set({
			status: "disconnected",
			address: null,
			chainId: null,
			name: null,
			error: null
		});
		if (!current) return;
		try {
			await current.request({
				method: "wallet_revokePermissions",
				params: [{ eth_accounts: {} }]
			});
		} catch {}
	}
}));
function attachListeners() {
	if (!provider?.on || walletEventsBound) return;
	walletEventsBound = true;
	provider.on("accountsChanged", (...args) => {
		const address = (Array.isArray(args[0]) ? args[0] : [])[0] ?? null;
		const chainId = useChainWallet.getState().chainId;
		const wrong = Boolean(address && lastTargetChainId != null && chainId != null && chainId !== lastTargetChainId);
		useChainWallet.setState({
			address,
			status: !address ? "disconnected" : wrong ? "wrong-network" : "connected",
			error: null
		});
	});
	provider.on("chainChanged", (...args) => {
		const chainId = Number(args[0]);
		const address = useChainWallet.getState().address;
		const parsed = Number.isNaN(chainId) ? null : chainId;
		const wrong = Boolean(address && lastTargetChainId != null && parsed !== lastTargetChainId);
		useChainWallet.setState({
			chainId: parsed,
			status: !address ? "disconnected" : wrong ? "wrong-network" : "connected",
			error: wrong ? `The wallet is on chain ${parsed}, not ${lastTargetChainId}.` : null
		});
	});
}
function shortAddress(value) {
	if (value.length < 12) return value;
	return `${value.slice(0, 6)}…${value.slice(-4)}`;
}
function formatWhen(iso) {
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return iso;
	return new Intl.DateTimeFormat("en-GB", {
		dateStyle: "medium",
		timeStyle: "short",
		timeZone: "UTC"
	}).format(date);
}
function verificationPath(id) {
	return `/verify?q=${encodeURIComponent(id)}`;
}
function absoluteVerificationUrl(id) {
	const path = verificationPath(id);
	if (typeof window === "undefined") return path;
	return `${window.location.origin}${path}`;
}
/** Shows a nonzero fee even when it is smaller than 0.000001 QIE. */
function formatQie(value) {
	if (value <= 0n) return "0 QIE";
	const [whole, fraction = ""] = formatUnits(value, 18).split(".");
	const trimmed = fraction.replace(/0+$/, "");
	if (!trimmed) return `${whole} QIE`;
	if (trimmed.search(/[1-9]/) >= 6) return `${whole}.${trimmed} QIE`;
	return `${whole}.${trimmed.slice(0, 6).replace(/0+$/, "")} QIE`;
}
function ChainWalletButton() {
	const setOpen = useChrome((state) => state.setWalletOpen);
	const wallet = useChainWallet();
	const { mode } = useAppMode();
	const expected = chainIdForMode(mode);
	const wrong = Boolean(wallet.address && expected && wallet.chainId !== expected);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: () => setOpen(true),
		className: "inline-flex h-11 items-center gap-2 rounded-md border border-border bg-surface px-3 text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				className: wallet.address ? wrong ? "size-2 rounded-full bg-warn" : "size-2 rounded-full bg-ok" : "size-2 rounded-full bg-subtle"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: wallet.address ? shortAddress(wallet.address) : "Connect" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sr-only",
				children: wallet.address ? "Wallet connected" : "Wallet disconnected"
			})
		]
	});
}
function ChainWalletDialog() {
	const open = useChrome((state) => state.walletOpen);
	const setOpen = useChrome((state) => state.setWalletOpen);
	const wallet = useChainWallet();
	const { mode } = useAppMode();
	const chainId = chainIdForMode(mode) ?? 1983;
	const networkName = chainId === 1990 ? "QIE Mainnet" : "QIE Testnet";
	const [balance, setBalance] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!open || !wallet.address) {
			setBalance("");
			return;
		}
		let cancelled = false;
		setBalance("");
		withChainClient(chainId, (client) => client.getBalance({ address: wallet.address })).then((value) => {
			if (!cancelled) setBalance(formatQie(value));
		}).catch(() => {
			if (!cancelled) setBalance("Unavailable");
		});
		return () => {
			cancelled = true;
		};
	}, [
		open,
		wallet.address,
		wallet.chainId,
		chainId
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: setOpen,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "modal-overlay" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "modal-content",
			"aria-describedby": "wallet-note",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
						className: "text-xl font-medium tracking-tight",
						children: "Wallet"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
						className: "inline-flex size-11 items-center justify-center rounded-md text-muted hover:text-foreground",
						"aria-label": "Close",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
					id: "wallet-note",
					className: "mt-2 text-sm text-muted",
					children: "Oakshield asks the injected wallet to connect. It never asks for a seed phrase or a private key."
				}),
				wallet.address ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: wallet.name ?? "Wallet"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-1 flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-mono text-sm",
									children: shortAddress(wallet.address)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopyButton, {
									value: wallet.address,
									label: "Copy address"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-mono text-sm text-subtle",
								children: wallet.address
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted",
							children: [
								networkName,
								wallet.chainId ? ` · wallet chain ${wallet.chainId}` : "",
								balance ? ` · ${balance}` : ""
							]
						}),
						wallet.chainId !== chainId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-warn",
							role: "status",
							children: [
								"The wallet is not on ",
								networkName,
								"."
							]
						}) : null,
						wallet.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-danger",
							children: wallet.error
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "secondary",
								onClick: () => {
									wallet.ensureChain(chainId);
								},
								children: "Switch network"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "secondary",
								onClick: () => void wallet.disconnect(),
								children: "Disconnect"
							})]
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted",
							children: [
								"Connect to publish or revoke on ",
								networkName,
								". Verification does not need a wallet.",
								chainId === 1983 ? " Testnet must be enabled in QIE Wallet before a switch will succeed." : ""
							]
						}),
						wallet.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-danger",
							children: wallet.error
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: () => {
								wallet.connect(chainId);
							},
							disabled: wallet.status === "connecting",
							children: wallet.status === "connecting" ? "Waiting for the wallet" : "Connect wallet"
						})
					]
				})
			]
		})] })
	});
}
var LINKS = [
	{
		to: "/",
		label: "Overview"
	},
	{
		to: "/verify",
		label: "Verify"
	},
	{
		to: "/app",
		label: "Registry"
	},
	{
		to: "/docs",
		label: "Developers"
	}
];
function active(pathname, to) {
	if (to === "/") return pathname === "/";
	if (to === "/app") return pathname === "/app" || pathname.startsWith("/app/");
	return pathname === to || pathname.startsWith(`${to}/`);
}
function SiteHeader() {
	const pathname = useRouterState({ select: (state) => state.location.pathname });
	const setCommandOpen = useChrome((state) => state.setCommandOpen);
	const { mode, ready } = useAppMode();
	const [menu, setMenu] = (0, import_react.useState)(false);
	const modeLabel = !ready ? "" : mode === "testnet" ? "Testnet" : "Mainnet";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
			className: "nav-blur sticky top-0 z-30 border-b border-border",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex h-16 max-w-6xl items-center gap-2 px-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wordmark, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						className: "ml-6 hidden items-center gap-1 md:flex",
						"aria-label": "Primary",
						children: LINKS.map((link) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: link.to,
							className: cn("inline-flex h-11 items-center rounded-md px-3 text-sm", active(pathname, link.to) ? "text-foreground" : "text-muted hover:text-foreground"),
							"aria-current": active(pathname, link.to) ? "page" : void 0,
							children: link.label
						}, link.to))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ml-auto flex items-center gap-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "inline-flex size-11 items-center justify-center rounded-md text-foreground hover:bg-elevated",
								"aria-label": "Open command menu",
								onClick: () => setCommandOpen(true),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
									className: "size-4",
									"aria-hidden": "true"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden md:inline-flex",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeToggle, {})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChainWalletButton, {}),
							modeLabel ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm text-muted",
								children: modeLabel
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "inline-flex size-11 items-center justify-center rounded-md md:hidden",
								"aria-label": "Open menu",
								onClick: () => setMenu(true),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "size-4" })
							})
						]
					})
				]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: menu,
			onOpenChange: setMenu,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "modal-overlay md:hidden" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
				className: "sheet-content md:hidden",
				"aria-describedby": void 0,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
							className: "text-sm font-medium",
							children: "Menu"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
							className: "inline-flex size-11 items-center justify-center",
							"aria-label": "Close menu",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
						className: "mt-4 grid",
						"aria-label": "Mobile",
						children: [LINKS.map((link) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: link.to,
							onClick: () => setMenu(false),
							className: "flex h-11 items-center text-sm",
							"aria-current": active(pathname, link.to) ? "page" : void 0,
							children: link.label
						}, link.to)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/app",
							onClick: () => setMenu(false),
							className: "flex h-11 items-center text-sm",
							children: "Open app"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeToggle, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm text-muted",
							children: modeLabel ? `${modeLabel} · Theme` : "Theme"
						})]
					})
				]
			})] })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChainWalletDialog, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommandMenu, {})
	] });
}
function SiteFooter() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
		className: "border-t border-border",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-muted sm:flex-row sm:items-end sm:justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-medium text-foreground",
				children: "Oakshield"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 max-w-md",
				children: "Trust the origin. Verify the release."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "max-w-sm",
				children: [
					"Built on QIE. Not affiliated with or endorsed by QIE.",
					" ",
					configuredRegistry(1990) ? "Mainnet uses its configured registry." : "Mainnet registry not yet deployed."
				]
			})]
		})
	});
}
function WorkspaceNav() {
	const pathname = useRouterState({ select: (state) => state.location.pathname });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "border-b border-border",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
			className: "mx-auto flex max-w-6xl gap-1 overflow-x-auto px-5",
			"aria-label": "Workspace",
			children: [
				{
					to: "/app",
					label: "Overview",
					exact: true
				},
				{
					to: "/app/releases",
					label: "Releases",
					exact: false
				},
				{
					to: "/app/publish",
					label: "Publish",
					exact: false
				},
				{
					to: "/app/settings",
					label: "Settings",
					exact: false
				}
			].map((item) => {
				const current = item.exact ? pathname === item.to : pathname === item.to || pathname.startsWith(`${item.to}/`);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: item.to,
					"aria-current": current ? "page" : void 0,
					className: cn("inline-flex h-11 shrink-0 items-center border-b-2 px-2 text-sm", current ? "border-accent text-foreground" : "border-transparent text-muted"),
					children: item.label
				}, item.to);
			})
		})
	});
}
/** Drops legacy local demonstration records. It does not load them. */
function StoreHydrator() {
	(0, import_react.useEffect)(() => {
		clearDemo();
	}, []);
	return null;
}
var CONNECTOR_TOKEN_READY_EVENT = "grok:connector-token-ready";
function isGrokEmbedderOrigin(origin) {
	try {
		const url = new URL(origin);
		if (url.protocol !== "https:" && url.protocol !== "http:") return false;
		const host = url.hostname.toLowerCase();
		if (host === "grok.com" || host.endsWith(".grok.com")) return true;
		if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return true;
		return false;
	} catch {
		return false;
	}
}
function isSandboxPreviewGuestHost(hostname) {
	const host = hostname.toLowerCase();
	return host === "grok-sandbox.com" || host.endsWith(".grok-sandbox.com");
}
function isRemintPreviewPair(guestHost, parentHost) {
	const guest = guestHost.toLowerCase();
	const parent = parentHost.toLowerCase();
	const i = guest.indexOf(".preview.");
	if (i <= 0) return false;
	const label = guest.slice(0, i);
	const rest = guest.slice(i + 9);
	if (label.includes(".") || !rest.includes(".")) return false;
	return parent === rest || parent === `grok.${rest}`;
}
function resolveParentEmbedderOrigin(parentIsSelf, referrer, ancestorOrigin, guestHostname = "") {
	if (parentIsSelf) return null;
	for (const candidate of [referrer, ancestorOrigin ?? ""].filter(Boolean)) try {
		const url = new URL(candidate.includes("://") ? candidate : `https://${candidate}`);
		if (url.protocol !== "https:" && url.protocol !== "http:") continue;
		if (isGrokEmbedderOrigin(url.origin)) return url.origin;
		if (isSandboxPreviewGuestHost(guestHostname) || isRemintPreviewPair(guestHostname, url.hostname)) return url.origin;
	} catch {}
	return null;
}
/**
* Guest side of the grok-web ↔ sandbox preview postMessage bridge.
*
* Activates only when this page is framed by an allowlisted Grok embedder.
* Top-level runs (download/export, local `npm run dev`, deployed sites) noop.
*/
var PREVIEW_BRIDGE_CHANNEL = "grok-preview-bridge";
var EnvelopeSchema = object({
	channel: literal(PREVIEW_BRIDGE_CHANNEL),
	version: number().int().positive(),
	type: string().min(1)
});
var HelloSchema = EnvelopeSchema.extend({ type: literal("hello") });
var NavigateSchema = EnvelopeSchema.extend({
	type: literal("navigate"),
	path: string().min(1)
});
var HistorySchema = EnvelopeSchema.extend({
	type: literal("history"),
	delta: union([literal(-1), literal(1)])
});
var ConnectorTokenReadySchema = EnvelopeSchema.extend({ type: literal("connector-token-ready") });
function isSafeBridgePath(path) {
	if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return false;
	try {
		return new URL(path, "https://preview.invalid").origin === "https://preview.invalid";
	} catch {
		return false;
	}
}
/**
* Origin of the Grok embedder framing this page, or null when the page runs
* top-level (download/export, local `npm run dev`, deployed sites) or under a
* non-Grok parent. Client-only; null during SSR.
*/
function resolveCurrentEmbedderOrigin() {
	if (typeof window === "undefined") return null;
	const ancestorOrigin = typeof location.ancestorOrigins !== "undefined" && location.ancestorOrigins.length > 0 ? location.ancestorOrigins[0] : null;
	return resolveParentEmbedderOrigin(window.parent === window, document.referrer, ancestorOrigin, window.location.hostname);
}
/**
* Install host↔guest messaging. Returns a dispose function.
* Noops (returns a no-op dispose) when not embedded under a Grok parent.
*/
function installPreviewHostBridge(options = {}) {
	const parentOrigin = resolveCurrentEmbedderOrigin();
	if (parentOrigin === null) return () => {};
	const ROOT_STATE_KEY = "__grokPreviewBridgeRoot";
	const originalPushState = window.history.pushState.bind(window.history);
	const originalReplaceState = window.history.replaceState.bind(window.history);
	const isAtHistoryRoot = () => {
		const state = window.history.state;
		return Boolean(state && typeof state === "object" && state[ROOT_STATE_KEY] === true);
	};
	try {
		const current = window.history.state;
		if (!(current !== null && typeof current === "object" && Object.prototype.hasOwnProperty.call(current, ROOT_STATE_KEY))) {
			const isRoot = window.history.length <= 1;
			originalReplaceState(current && typeof current === "object" ? {
				...current,
				[ROOT_STATE_KEY]: isRoot
			} : { [ROOT_STATE_KEY]: isRoot }, "", window.location.href);
		}
	} catch {}
	const post = (message) => {
		window.parent.postMessage(message, parentOrigin);
	};
	const reportLocation = () => {
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "location",
			path: window.location.pathname || "/",
			search: window.location.search,
			hash: window.location.hash
		});
	};
	const reportRoutes = () => {
		const paths = options.getRoutePaths?.() ?? [];
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "routes",
			paths
		});
	};
	const defaultNavigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		try {
			const url = new URL(path, window.location.origin);
			if (url.origin !== window.location.origin) return;
			const next = `${url.pathname}${url.search}${url.hash}`;
			window.history.pushState(window.history.state, "", next);
			window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
		} catch {}
	};
	const navigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		if (options.navigate) {
			options.navigate(path);
			return;
		}
		defaultNavigate(path);
	};
	const announce = () => {
		reportLocation();
		reportRoutes();
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "ready"
		});
	};
	const onHello = (data) => {
		if (!HelloSchema.safeParse(data).success) return;
		announce();
	};
	const onNavigate = (data) => {
		const parsed = NavigateSchema.safeParse(data);
		if (!parsed.success) return;
		navigate(parsed.data.path);
		queueMicrotask(reportLocation);
	};
	const onHistory = (data) => {
		const parsed = HistorySchema.safeParse(data);
		if (!parsed.success) return;
		if (parsed.data.delta === -1 && isAtHistoryRoot()) return;
		window.history.go(parsed.data.delta);
	};
	const onConnectorTokenReady = (data) => {
		if (!ConnectorTokenReadySchema.safeParse(data).success) return;
		window.dispatchEvent(new Event(CONNECTOR_TOKEN_READY_EVENT));
	};
	const hostMessageHandlers = /* @__PURE__ */ new Map([
		["hello", onHello],
		["navigate", onNavigate],
		["history", onHistory],
		["connector-token-ready", onConnectorTokenReady]
	]);
	const onMessage = (event) => {
		if (event.source !== window.parent) return;
		if (event.origin !== parentOrigin) return;
		const envelope = EnvelopeSchema.safeParse(event.data);
		if (!envelope.success || envelope.data.version !== 1) return;
		hostMessageHandlers.get(envelope.data.type)?.(event.data);
	};
	const onPopState = () => {
		reportLocation();
	};
	const onHashChange = () => {
		reportLocation();
	};
	window.history.pushState = (data, unused, url) => {
		const next = data && typeof data === "object" ? {
			...data,
			[ROOT_STATE_KEY]: false
		} : data;
		originalPushState(next, unused, url);
		reportLocation();
	};
	window.history.replaceState = (data, unused, url) => {
		const next = isAtHistoryRoot() ? {
			...data && typeof data === "object" ? data : {},
			[ROOT_STATE_KEY]: true
		} : data;
		originalReplaceState(next, unused, url);
		reportLocation();
	};
	window.addEventListener("message", onMessage);
	window.addEventListener("popstate", onPopState);
	window.addEventListener("hashchange", onHashChange);
	announce();
	return () => {
		window.removeEventListener("message", onMessage);
		window.removeEventListener("popstate", onPopState);
		window.removeEventListener("hashchange", onHashChange);
		window.history.pushState = originalPushState;
		window.history.replaceState = originalReplaceState;
	};
}
/** Collect static path patterns from a TanStack route tree (best-effort). */
function collectRoutePathsFromTree(routeTree) {
	const paths = /* @__PURE__ */ new Set();
	const walk = (node) => {
		if (!node || typeof node !== "object") return;
		const record = node;
		const full = typeof record.fullPath === "string" ? record.fullPath : typeof record.path === "string" ? record.path : null;
		if (full !== null && full !== "") paths.add(full.startsWith("/") ? full : `/${full}`);
		else if (full === "") paths.add("/");
		const children = record.children;
		if (Array.isArray(children)) for (const child of children) walk(child);
		else if (children && typeof children === "object") for (const child of Object.values(children)) walk(child);
	};
	walk(routeTree);
	return [...paths];
}
/**
* Mount once in `__root.tsx` so the Grok preview chrome can drive navigation
* (and later receive registered routes). Noops when the app is not embedded.
*/
function PreviewHostBridge() {
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		return installPreviewHostBridge({
			navigate: (path) => {
				router.history.push(path);
			},
			getRoutePaths: () => collectRoutePathsFromTree(router.routeTree)
		});
	}, [router]);
	return null;
}
/**
* App-wide client provider mounted once near the root (in `src/routes/__root.tsx`):
*
*   <AuthProvider><Outlet /></AuthProvider>
*
* Better Auth's React client (`@/lib/auth/client`) needs NO context provider —
* its `useSession()` works standalone — so this is a passthrough today. It's
* kept as the single, stable mount point for any future client-side providers
* (e.g. a toast or theme provider) without churning the root shell.
*/
function AuthProvider({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
var styles_default = "/assets/styles-BbpfOOX4.css";
var THEME_SCRIPT = `try{var t=localStorage.getItem("oakshield-theme");if(t==="light"){document.documentElement.classList.remove("dark");}else{document.documentElement.classList.add("dark");}}catch(e){}`;
var Route$13 = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "Oakshield" },
			{
				name: "description",
				content: "Oakshield verifies whether a deployment matches a publisher-endorsed release on QIE."
			},
			{
				name: "theme-color",
				content: "#0C0E0D"
			}
		],
		links: [
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500&family=Geist:wght@400;500;600&display=swap"
			},
			{
				rel: "icon",
				type: "image/svg+xml",
				href: "/favicon.svg"
			},
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "manifest",
				href: "/__grok/manifest.webmanifest"
			},
			{
				rel: "apple-touch-icon",
				href: "/__grok/icon-180.png"
			}
		]
	}),
	component: RootComponent
});
function RootComponent() {
	const pathname = useRouterState({ select: (state) => state.location.pathname });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		className: "dark",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("head", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", { dangerouslySetInnerHTML: { __html: THEME_SCRIPT } }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				className: "skip-link",
				href: "#main",
				children: "Skip to content"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewHostBridge, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AuthProvider, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoreHydrator, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteHeader, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "page-enter",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
				}, pathname),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFooter, {})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})
		] })]
	});
}
var $$splitComponentImporter$12 = () => import("./routes-BZKCd3tm.mjs");
var Route$12 = createFileRoute("/")({
	head: () => ({ meta: [{ title: "Oakshield — Trust the origin. Verify the release." }] }),
	component: lazyRouteComponent($$splitComponentImporter$12, "component")
});
var $$splitComponentImporter$11 = () => import("./app-L8CKkPn3.mjs");
var Route$11 = createFileRoute("/app")({ component: lazyRouteComponent($$splitComponentImporter$11, "component") });
var $$splitComponentImporter$10 = () => import("./docs-5tYwZBIk.mjs");
var Route$10 = createFileRoute("/docs")({
	head: () => ({ meta: [{ title: "Developers — Oakshield" }] }),
	component: lazyRouteComponent($$splitComponentImporter$10, "component")
});
var $$splitComponentImporter$9 = () => import("./verify-DhQ9hD0k.mjs");
var Route$9 = createFileRoute("/verify")({ component: lazyRouteComponent($$splitComponentImporter$9, "component") });
var $$splitComponentImporter$8 = () => import("./app.index-CVjXcxRU.mjs");
var Route$8 = createFileRoute("/app/")({
	head: () => ({ meta: [{ title: "Registry — Oakshield" }] }),
	component: lazyRouteComponent($$splitComponentImporter$8, "component")
});
var $$splitComponentImporter$7 = () => import("./app.publish--VJmZk3p.mjs");
var Route$7 = createFileRoute("/app/publish")({
	head: () => ({ meta: [{ title: "Publish — Oakshield" }] }),
	component: lazyRouteComponent($$splitComponentImporter$7, "component")
});
var $$splitComponentImporter$6 = () => import("./app.releases-DIsBHH-t.mjs");
var Route$6 = createFileRoute("/app/releases")({
	head: () => ({ meta: [{ title: "Releases — Oakshield" }] }),
	component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
var $$splitComponentImporter$5 = () => import("./app.settings-BvYDh3Ey.mjs");
var Route$5 = createFileRoute("/app/settings")({
	head: () => ({ meta: [{ title: "Settings — Oakshield" }] }),
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
var $$splitComponentImporter$4 = () => import("./dev.deploy-DneRrqSF.mjs");
var Route$4 = createFileRoute("/dev/deploy")({
	head: () => ({ meta: [{ title: "Not available — Oakshield" }] }),
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
var $$splitComponentImporter$3 = () => import("./releases._id-Ctz_t3WS.mjs");
var Route$3 = createFileRoute("/releases/$id")({
	head: () => ({ meta: [{ title: "Release — Oakshield" }] }),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./verify.index-D5Oif-Vx.mjs");
var Route$2 = createFileRoute("/verify/")({
	validateSearch: (search) => ({ q: typeof search.q === "string" ? search.q : "" }),
	head: () => ({ meta: [{ title: "Verify a release — Oakshield" }] }),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var $$splitComponentImporter$1 = () => import("./ops.d._gate-DF5DfCeE.mjs");
var Route$1 = createFileRoute("/ops/d/$gate")({
	head: () => ({ meta: [{ title: "Not available — Oakshield" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
var $$splitComponentImporter = () => import("./verify._chainId._registry._releaseId-BAew5jiI.mjs");
var Route = createFileRoute("/verify/$chainId/$registry/$releaseId")({
	head: () => ({ meta: [{ title: "Verify a release — Oakshield" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
var IndexRoute = Route$12.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$13
});
var AppRoute = Route$11.update({
	id: "/app",
	path: "/app",
	getParentRoute: () => Route$13
});
var DocsRoute = Route$10.update({
	id: "/docs",
	path: "/docs",
	getParentRoute: () => Route$13
});
var VerifyRoute = Route$9.update({
	id: "/verify",
	path: "/verify",
	getParentRoute: () => Route$13
});
var AppIndexRoute = Route$8.update({
	id: "/",
	path: "/",
	getParentRoute: () => AppRoute
});
var AppPublishRoute = Route$7.update({
	id: "/publish",
	path: "/publish",
	getParentRoute: () => AppRoute
});
var AppReleasesRoute = Route$6.update({
	id: "/releases",
	path: "/releases",
	getParentRoute: () => AppRoute
});
var AppSettingsRoute = Route$5.update({
	id: "/settings",
	path: "/settings",
	getParentRoute: () => AppRoute
});
var DevDeployRoute = Route$4.update({
	id: "/dev/deploy",
	path: "/dev/deploy",
	getParentRoute: () => Route$13
});
var ReleasesIdRoute = Route$3.update({
	id: "/releases/$id",
	path: "/releases/$id",
	getParentRoute: () => Route$13
});
var VerifyIndexRoute = Route$2.update({
	id: "/",
	path: "/",
	getParentRoute: () => VerifyRoute
});
var OpsDGateRoute = Route$1.update({
	id: "/ops/d/$gate",
	path: "/ops/d/$gate",
	getParentRoute: () => Route$13
});
var VerifyChainIdRegistryReleaseIdRoute = Route.update({
	id: "/$chainId/$registry/$releaseId",
	path: "/$chainId/$registry/$releaseId",
	getParentRoute: () => VerifyRoute
});
var AppRouteChildren = {
	AppPublishRoute,
	AppReleasesRoute,
	AppSettingsRoute,
	AppIndexRoute
};
var AppRouteWithChildren = AppRoute._addFileChildren(AppRouteChildren);
var VerifyRouteChildren = {
	VerifyIndexRoute,
	VerifyChainIdRegistryReleaseIdRoute
};
var rootRouteChildren = {
	IndexRoute,
	AppRoute: AppRouteWithChildren,
	DocsRoute,
	VerifyRoute: VerifyRoute._addFileChildren(VerifyRouteChildren),
	DevDeployRoute,
	ReleasesIdRoute,
	OpsDGateRoute
};
var routeTree = Route$13._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
function getRouter() {
	return createRouter({
		routeTree,
		rewrite: previewPathRewrite(),
		defaultErrorComponent: AppErrorComponent,
		defaultNotFoundComponent: NotFound
	});
}
//#endregion
export { writeAppMode as C, withChainClient as S, explainChainError as _, absoluteVerificationUrl as a, qieMainnet as b, activeProvider as c, ThemeToggle as d, useChrome as f, configuredRegistry as g, configuredDeployBlock as h, WorkspaceNav as i, useChainWallet as l, chainIdForMode as m, Route as n, formatWhen as o, chainById as p, Route$2 as r, shortAddress as s, router_exports as t, CopyButton as u, explorerAddressUrl as v, useAppMode as x, explorerTxUrl as y };
