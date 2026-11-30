import { S as withChainClient, g as configuredRegistry, h as configuredDeployBlock } from "./router-CCLa-b4J.mjs";
import { h as readPublisherProjectIds, m as readProjectReleaseIds, o as inspectRegistry, p as readObservedRelease } from "./registry-JPeSYWGs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/history-Dz7lHfRy.js
async function loadPublisherHistory(chainId, publisher) {
	const registry = configuredRegistry(chainId);
	const deployBlock = configuredDeployBlock(chainId);
	if (!registry) return {
		status: "unconfigured",
		detail: "No Oakshield registry address is configured for this network.",
		releases: [],
		truncated: false,
		deployBlock: null
	};
	try {
		return await withChainClient(chainId, async (client) => {
			const blockNumber = await client.getBlockNumber();
			const trust = await inspectRegistry(client, registry, blockNumber);
			if (!trust.ok || !trust.address) return {
				status: "untrusted",
				detail: trust.reason,
				releases: [],
				truncated: false,
				deployBlock: deployBlock?.toString() ?? null
			};
			const projects = await readPublisherProjectIds(client, trust.address, publisher, blockNumber);
			const releases = [];
			let truncated = projects.truncated;
			for (const projectId of projects.ids) {
				const listed = await readProjectReleaseIds(client, trust.address, projectId, blockNumber);
				truncated = truncated || listed.truncated;
				for (const releaseId of listed.ids) {
					const release = await readObservedRelease(client, trust.address, releaseId, blockNumber);
					if (release) releases.push(release);
				}
			}
			releases.sort((a, b) => b.publishedAt - a.publishedAt);
			return {
				status: "ready",
				detail: deployBlock ? `Indexed from registry storage. Deployment block ${deployBlock.toString()} is recorded for log queries.` : "Indexed from registry storage. The deployment block is not configured, so historical logs were not scanned.",
				releases,
				truncated,
				deployBlock: deployBlock?.toString() ?? null
			};
		});
	} catch (error) {
		return {
			status: "unavailable",
			detail: error instanceof Error ? error.message : "The registry could not be read.",
			releases: [],
			truncated: false,
			deployBlock: deployBlock?.toString() ?? null
		};
	}
}
//#endregion
export { loadPublisherHistory as t };
