import { l as isAddress } from "../_libs/viem.mjs";
import "./router-CCLa-b4J.mjs";
import { n as asBytes32 } from "./registry-JPeSYWGs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/links-BhQZKzTR.js
var PATH = /^\/verify\/(1983|1990)\/(0x[a-fA-F0-9]{40})\/(0x[a-fA-F0-9]{64})\/?$/;
function chainVerificationPath(chainId, registry, releaseId) {
	return `/verify/${chainId}/${registry.toLowerCase()}/${releaseId.toLowerCase()}`;
}
function absoluteChainVerificationUrl(chainId, registry, releaseId) {
	const path = chainVerificationPath(chainId, registry, releaseId);
	if (typeof window === "undefined") return path;
	return `${window.location.origin}${path}`;
}
function parseChainVerificationLink(raw) {
	const value = raw.trim();
	if (!value) return null;
	let pathname = value;
	if (value.startsWith("http://") || value.startsWith("https://")) try {
		pathname = new URL(value).pathname;
	} catch {
		return null;
	}
	if (!pathname.startsWith("/")) return null;
	const match = PATH.exec(pathname);
	if (!match) return null;
	const chainId = Number(match[1]);
	const registry = match[2];
	const releaseId = match[3];
	if (chainId !== 1983 && chainId !== 1990 || !registry || !releaseId) return null;
	if (!isAddress(registry)) return null;
	const id = asBytes32(releaseId);
	if (!id) return null;
	return {
		chainId,
		registry,
		releaseId: id
	};
}
//#endregion
export { chainVerificationPath as n, parseChainVerificationLink as r, absoluteChainVerificationUrl as t };
