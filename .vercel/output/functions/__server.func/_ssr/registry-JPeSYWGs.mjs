import { c as encodeAbiParameters, d as keccak256, f as toBytes, l as isAddress, p as isHex, u as getAddress } from "../_libs/viem.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/registry-JPeSYWGs.js
/** This viem build returns multi-value reads as tuples. Named objects are accepted too. */
function contractField(value, index, name) {
	if (Array.isArray(value)) return value[index];
	if (value && typeof value === "object" && name in value) return value[name];
	throw new Error(`The contract response did not include ${name}.`);
}
/** Keccak-256 of the raw runtime bytecode. This is not a hash of the hex text. */
function runtimeCodehash(bytecode) {
	if (bytecode === "0x" || bytecode === "0x0") return keccak256("0x");
	return keccak256(bytecode);
}
function bytecodeIsEmpty(bytecode) {
	return !bytecode || bytecode === "0x" || bytecode === "0x0";
}
var REGISTRY_ID = keccak256(toBytes("oakshield.registry.v1"));
function projectIdFor(publisher, namespace) {
	return keccak256(encodeAbiParameters([{ type: "address" }, { type: "bytes32" }], [publisher, keccak256(toBytes(namespace))]));
}
function releaseIdFor(projectId, version) {
	return keccak256(encodeAbiParameters([{ type: "bytes32" }, { type: "bytes32" }], [projectId, keccak256(toBytes(version))]));
}
function normalizeNamespace(input) {
	const value = input.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
	if (!value) return {
		ok: false,
		error: "Enter a project namespace."
	};
	if (value.length > 64) return {
		ok: false,
		error: "Use 64 characters or fewer."
	};
	return {
		ok: true,
		value
	};
}
function normalizeVersion(input) {
	const value = input.trim();
	if (!value) return {
		ok: false,
		error: "Enter a version."
	};
	if (value.length > 32) return {
		ok: false,
		error: "Use 32 characters or fewer."
	};
	if ([...value].some((character) => character.charCodeAt(0) < 32)) return {
		ok: false,
		error: "Version contains unsupported characters."
	};
	return {
		ok: true,
		value
	};
}
function asAddress(value) {
	const trimmed = value.trim();
	if (!isAddress(trimmed)) return null;
	return trimmed;
}
function asBytes32(value) {
	const trimmed = value.trim().toLowerCase();
	if (!isHex(trimmed) || trimmed.length !== 66) return null;
	return trimmed;
}
function canonicalManifest(input) {
	const body = {
		chainId: input.chainId,
		deployment: input.deployment.toLowerCase(),
		namespace: input.namespace,
		publisher: input.publisher.toLowerCase(),
		registry: input.registry.toLowerCase(),
		version: input.version
	};
	return JSON.stringify(body);
}
function manifestHash(input) {
	return keccak256(toBytes(canonicalManifest(input)));
}
/** EIP-1967 implementation slot. keccak256("eip1967.proxy.implementation") - 1 */
var EIP1967_IMPLEMENTATION_SLOT = "0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc";
/** EIP-1967 beacon slot. keccak256("eip1967.proxy.beacon") - 1 */
var EIP1967_BEACON_SLOT = "0xa3f0ad74e5423aebfd80d3ef4346578335a9a72aeaee59ff6cb3582b35133d50";
var EIP1167_PREFIX = "0x363d3d373d3d3d363d73";
function cleanAddress(slot) {
	if (!slot || slot === "0x") return null;
	const body = slot.toLowerCase().replace(/^0x/, "").padStart(64, "0");
	if (!/^0+$/.test(body.slice(0, 24))) return null;
	const address = `0x${body.slice(24)}`;
	if (/^0x0{40}$/.test(address)) return null;
	return address;
}
/**
* Detects EIP-1167 minimal proxies and clean EIP-1967 implementation or beacon slots.
* A negative result does not prove the contract is immutable.
*/
function detectProxy(input) {
	if ((input.bytecode ?? "0x").toLowerCase().startsWith(EIP1167_PREFIX)) return {
		detected: true,
		reason: "Runtime bytecode matches an EIP-1167 minimal proxy."
	};
	if (cleanAddress(input.implementationSlot ?? "0x")) return {
		detected: true,
		reason: "An EIP-1967 implementation slot is set."
	};
	if (cleanAddress(input.beaconSlot ?? "0x")) return {
		detected: true,
		reason: "An EIP-1967 beacon slot is set."
	};
	return {
		detected: false,
		reason: null
	};
}
var oakshieldRegistryAbi = [
	{
		"type": "function",
		"name": "MAX_NAMESPACE_LENGTH",
		"inputs": [],
		"outputs": [{
			"name": "",
			"type": "uint256",
			"internalType": "uint256"
		}],
		"stateMutability": "view"
	},
	{
		"type": "function",
		"name": "MAX_PROJECTS_PER_PUBLISHER",
		"inputs": [],
		"outputs": [{
			"name": "",
			"type": "uint256",
			"internalType": "uint256"
		}],
		"stateMutability": "view"
	},
	{
		"type": "function",
		"name": "MAX_RELEASES_PER_PROJECT",
		"inputs": [],
		"outputs": [{
			"name": "",
			"type": "uint256",
			"internalType": "uint256"
		}],
		"stateMutability": "view"
	},
	{
		"type": "function",
		"name": "MAX_VERSION_LENGTH",
		"inputs": [],
		"outputs": [{
			"name": "",
			"type": "uint256",
			"internalType": "uint256"
		}],
		"stateMutability": "view"
	},
	{
		"type": "function",
		"name": "REGISTRY_ID",
		"inputs": [],
		"outputs": [{
			"name": "",
			"type": "bytes32",
			"internalType": "bytes32"
		}],
		"stateMutability": "view"
	},
	{
		"type": "function",
		"name": "deploymentReleaseCount",
		"inputs": [{
			"name": "deployment",
			"type": "address",
			"internalType": "address"
		}],
		"outputs": [{
			"name": "",
			"type": "uint256",
			"internalType": "uint256"
		}],
		"stateMutability": "view"
	},
	{
		"type": "function",
		"name": "deploymentReleaseIdAt",
		"inputs": [{
			"name": "deployment",
			"type": "address",
			"internalType": "address"
		}, {
			"name": "index",
			"type": "uint256",
			"internalType": "uint256"
		}],
		"outputs": [{
			"name": "",
			"type": "bytes32",
			"internalType": "bytes32"
		}],
		"stateMutability": "view"
	},
	{
		"type": "function",
		"name": "getProject",
		"inputs": [{
			"name": "projectId",
			"type": "bytes32",
			"internalType": "bytes32"
		}],
		"outputs": [
			{
				"name": "publisher",
				"type": "address",
				"internalType": "address"
			},
			{
				"name": "namespaceHash",
				"type": "bytes32",
				"internalType": "bytes32"
			},
			{
				"name": "createdAt",
				"type": "uint64",
				"internalType": "uint64"
			},
			{
				"name": "metadataHash",
				"type": "bytes32",
				"internalType": "bytes32"
			},
			{
				"name": "exists",
				"type": "bool",
				"internalType": "bool"
			},
			{
				"name": "namespace",
				"type": "string",
				"internalType": "string"
			}
		],
		"stateMutability": "view"
	},
	{
		"type": "function",
		"name": "getRelease",
		"inputs": [{
			"name": "releaseId",
			"type": "bytes32",
			"internalType": "bytes32"
		}],
		"outputs": [
			{
				"name": "projectId",
				"type": "bytes32",
				"internalType": "bytes32"
			},
			{
				"name": "publisher",
				"type": "address",
				"internalType": "address"
			},
			{
				"name": "deployment",
				"type": "address",
				"internalType": "address"
			},
			{
				"name": "runtimeCodehash",
				"type": "bytes32",
				"internalType": "bytes32"
			},
			{
				"name": "manifestHash",
				"type": "bytes32",
				"internalType": "bytes32"
			},
			{
				"name": "publishedAt",
				"type": "uint64",
				"internalType": "uint64"
			},
			{
				"name": "revokedAt",
				"type": "uint64",
				"internalType": "uint64"
			},
			{
				"name": "exists",
				"type": "bool",
				"internalType": "bool"
			}
		],
		"stateMutability": "view"
	},
	{
		"type": "function",
		"name": "isReleaseActive",
		"inputs": [{
			"name": "releaseId",
			"type": "bytes32",
			"internalType": "bytes32"
		}],
		"outputs": [{
			"name": "",
			"type": "bool",
			"internalType": "bool"
		}],
		"stateMutability": "view"
	},
	{
		"type": "function",
		"name": "namespaceOf",
		"inputs": [{
			"name": "projectId",
			"type": "bytes32",
			"internalType": "bytes32"
		}],
		"outputs": [{
			"name": "",
			"type": "string",
			"internalType": "string"
		}],
		"stateMutability": "view"
	},
	{
		"type": "function",
		"name": "projectIdFor",
		"inputs": [{
			"name": "publisher",
			"type": "address",
			"internalType": "address"
		}, {
			"name": "namespace",
			"type": "string",
			"internalType": "string"
		}],
		"outputs": [{
			"name": "",
			"type": "bytes32",
			"internalType": "bytes32"
		}],
		"stateMutability": "pure"
	},
	{
		"type": "function",
		"name": "projectReleaseCount",
		"inputs": [{
			"name": "projectId",
			"type": "bytes32",
			"internalType": "bytes32"
		}],
		"outputs": [{
			"name": "",
			"type": "uint256",
			"internalType": "uint256"
		}],
		"stateMutability": "view"
	},
	{
		"type": "function",
		"name": "projectReleaseIdAt",
		"inputs": [{
			"name": "projectId",
			"type": "bytes32",
			"internalType": "bytes32"
		}, {
			"name": "index",
			"type": "uint256",
			"internalType": "uint256"
		}],
		"outputs": [{
			"name": "",
			"type": "bytes32",
			"internalType": "bytes32"
		}],
		"stateMutability": "view"
	},
	{
		"type": "function",
		"name": "publishRelease",
		"inputs": [
			{
				"name": "projectId",
				"type": "bytes32",
				"internalType": "bytes32"
			},
			{
				"name": "version",
				"type": "string",
				"internalType": "string"
			},
			{
				"name": "deployment",
				"type": "address",
				"internalType": "address"
			},
			{
				"name": "manifestHash",
				"type": "bytes32",
				"internalType": "bytes32"
			}
		],
		"outputs": [{
			"name": "releaseId",
			"type": "bytes32",
			"internalType": "bytes32"
		}],
		"stateMutability": "nonpayable"
	},
	{
		"type": "function",
		"name": "publisherProjectCount",
		"inputs": [{
			"name": "publisher",
			"type": "address",
			"internalType": "address"
		}],
		"outputs": [{
			"name": "",
			"type": "uint256",
			"internalType": "uint256"
		}],
		"stateMutability": "view"
	},
	{
		"type": "function",
		"name": "publisherProjectIdAt",
		"inputs": [{
			"name": "publisher",
			"type": "address",
			"internalType": "address"
		}, {
			"name": "index",
			"type": "uint256",
			"internalType": "uint256"
		}],
		"outputs": [{
			"name": "",
			"type": "bytes32",
			"internalType": "bytes32"
		}],
		"stateMutability": "view"
	},
	{
		"type": "function",
		"name": "registerProject",
		"inputs": [{
			"name": "namespace",
			"type": "string",
			"internalType": "string"
		}, {
			"name": "metadataHash",
			"type": "bytes32",
			"internalType": "bytes32"
		}],
		"outputs": [{
			"name": "projectId",
			"type": "bytes32",
			"internalType": "bytes32"
		}],
		"stateMutability": "nonpayable"
	},
	{
		"type": "function",
		"name": "registryId",
		"inputs": [],
		"outputs": [{
			"name": "",
			"type": "bytes32",
			"internalType": "bytes32"
		}],
		"stateMutability": "pure"
	},
	{
		"type": "function",
		"name": "releaseIdFor",
		"inputs": [{
			"name": "projectId",
			"type": "bytes32",
			"internalType": "bytes32"
		}, {
			"name": "version",
			"type": "string",
			"internalType": "string"
		}],
		"outputs": [{
			"name": "",
			"type": "bytes32",
			"internalType": "bytes32"
		}],
		"stateMutability": "pure"
	},
	{
		"type": "function",
		"name": "revokeRelease",
		"inputs": [{
			"name": "releaseId",
			"type": "bytes32",
			"internalType": "bytes32"
		}],
		"outputs": [],
		"stateMutability": "nonpayable"
	},
	{
		"type": "function",
		"name": "versionOf",
		"inputs": [{
			"name": "releaseId",
			"type": "bytes32",
			"internalType": "bytes32"
		}],
		"outputs": [{
			"name": "",
			"type": "string",
			"internalType": "string"
		}],
		"stateMutability": "view"
	},
	{
		"type": "event",
		"name": "ProjectRegistered",
		"inputs": [
			{
				"name": "projectId",
				"type": "bytes32",
				"indexed": true,
				"internalType": "bytes32"
			},
			{
				"name": "publisher",
				"type": "address",
				"indexed": true,
				"internalType": "address"
			},
			{
				"name": "namespace",
				"type": "string",
				"indexed": false,
				"internalType": "string"
			},
			{
				"name": "metadataHash",
				"type": "bytes32",
				"indexed": false,
				"internalType": "bytes32"
			}
		],
		"anonymous": false
	},
	{
		"type": "event",
		"name": "ReleasePublished",
		"inputs": [
			{
				"name": "releaseId",
				"type": "bytes32",
				"indexed": true,
				"internalType": "bytes32"
			},
			{
				"name": "projectId",
				"type": "bytes32",
				"indexed": true,
				"internalType": "bytes32"
			},
			{
				"name": "publisher",
				"type": "address",
				"indexed": true,
				"internalType": "address"
			},
			{
				"name": "deployment",
				"type": "address",
				"indexed": false,
				"internalType": "address"
			},
			{
				"name": "runtimeCodehash",
				"type": "bytes32",
				"indexed": false,
				"internalType": "bytes32"
			},
			{
				"name": "version",
				"type": "string",
				"indexed": false,
				"internalType": "string"
			},
			{
				"name": "manifestHash",
				"type": "bytes32",
				"indexed": false,
				"internalType": "bytes32"
			}
		],
		"anonymous": false
	},
	{
		"type": "event",
		"name": "ReleaseRevoked",
		"inputs": [
			{
				"name": "releaseId",
				"type": "bytes32",
				"indexed": true,
				"internalType": "bytes32"
			},
			{
				"name": "projectId",
				"type": "bytes32",
				"indexed": true,
				"internalType": "bytes32"
			},
			{
				"name": "publisher",
				"type": "address",
				"indexed": true,
				"internalType": "address"
			},
			{
				"name": "revokedAt",
				"type": "uint64",
				"indexed": false,
				"internalType": "uint64"
			}
		],
		"anonymous": false
	},
	{
		"type": "error",
		"name": "AlreadyRevoked",
		"inputs": [{
			"name": "releaseId",
			"type": "bytes32",
			"internalType": "bytes32"
		}]
	},
	{
		"type": "error",
		"name": "EmptyNamespace",
		"inputs": []
	},
	{
		"type": "error",
		"name": "EmptyRuntimeCode",
		"inputs": [{
			"name": "deployment",
			"type": "address",
			"internalType": "address"
		}]
	},
	{
		"type": "error",
		"name": "EmptyVersion",
		"inputs": []
	},
	{
		"type": "error",
		"name": "NamespaceTooLong",
		"inputs": [{
			"name": "length",
			"type": "uint256",
			"internalType": "uint256"
		}]
	},
	{
		"type": "error",
		"name": "NotPublisher",
		"inputs": [{
			"name": "caller",
			"type": "address",
			"internalType": "address"
		}, {
			"name": "publisher",
			"type": "address",
			"internalType": "address"
		}]
	},
	{
		"type": "error",
		"name": "ProjectExists",
		"inputs": [{
			"name": "projectId",
			"type": "bytes32",
			"internalType": "bytes32"
		}]
	},
	{
		"type": "error",
		"name": "ProjectUnknown",
		"inputs": [{
			"name": "projectId",
			"type": "bytes32",
			"internalType": "bytes32"
		}]
	},
	{
		"type": "error",
		"name": "ReleaseExists",
		"inputs": [{
			"name": "releaseId",
			"type": "bytes32",
			"internalType": "bytes32"
		}]
	},
	{
		"type": "error",
		"name": "ReleaseUnknown",
		"inputs": [{
			"name": "releaseId",
			"type": "bytes32",
			"internalType": "bytes32"
		}]
	},
	{
		"type": "error",
		"name": "TooManyProjects",
		"inputs": [{
			"name": "publisher",
			"type": "address",
			"internalType": "address"
		}]
	},
	{
		"type": "error",
		"name": "TooManyReleases",
		"inputs": [{
			"name": "projectId",
			"type": "bytes32",
			"internalType": "bytes32"
		}]
	},
	{
		"type": "error",
		"name": "VersionTooLong",
		"inputs": [{
			"name": "length",
			"type": "uint256",
			"internalType": "uint256"
		}]
	},
	{
		"type": "error",
		"name": "ZeroDeployment",
		"inputs": []
	}
];
var READ_CAP = 25;
/** Fail closed unless the runtime bytecode is the reviewed registry and it reports the registry id. */
function assessRegistryCode(code, registryId) {
	if (!code || code === "0x" || code === "0x0") return {
		ok: false,
		codehash: null,
		reason: "The configured address has no contract bytecode."
	};
	const codehash = runtimeCodehash(code);
	if (!registryId || registryId.toLowerCase() !== REGISTRY_ID) return {
		ok: false,
		codehash,
		reason: "The contract does not identify itself as the Oakshield registry."
	};
	if (codehash.toLowerCase() !== "0x79f1de2ce6da0f355e67394835305b3c2d8fda29aa90cdd5b2c0ff20f3cd84c7") return {
		ok: false,
		codehash,
		reason: "Registry runtime bytecode does not match the reviewed OakshieldRegistry artifact."
	};
	return {
		ok: true,
		codehash,
		reason: "Registry runtime bytecode matches the reviewed artifact."
	};
}
async function inspectRegistry(client, address, blockNumber) {
	if (!address) return {
		ok: false,
		address: null,
		reason: "No registry address is configured for this network."
	};
	const code = await client.getCode({
		address,
		...blockNumber !== void 0 ? { blockNumber } : {}
	});
	let registryId = null;
	if (code && code !== "0x") try {
		registryId = await client.readContract({
			address,
			abi: oakshieldRegistryAbi,
			functionName: "registryId",
			...blockNumber !== void 0 ? { blockNumber } : {}
		});
	} catch {
		registryId = null;
	}
	const assessed = assessRegistryCode(code, registryId);
	return {
		ok: assessed.ok,
		address,
		reason: assessed.reason
	};
}
async function readObservedRelease(client, registry, releaseId, blockNumber) {
	const record = await client.readContract({
		address: registry,
		abi: oakshieldRegistryAbi,
		functionName: "getRelease",
		args: [releaseId],
		blockNumber
	});
	if (!contractField(record, 7, "exists")) return null;
	const projectId = contractField(record, 0, "projectId");
	const [namespace, version] = await Promise.all([client.readContract({
		address: registry,
		abi: oakshieldRegistryAbi,
		functionName: "namespaceOf",
		args: [projectId],
		blockNumber
	}), client.readContract({
		address: registry,
		abi: oakshieldRegistryAbi,
		functionName: "versionOf",
		args: [releaseId],
		blockNumber
	})]);
	return {
		releaseId,
		projectId,
		namespace,
		version,
		publisher: getAddress(contractField(record, 1, "publisher")),
		deployment: getAddress(contractField(record, 2, "deployment")),
		runtimeCodehash: contractField(record, 3, "runtimeCodehash"),
		manifestHash: contractField(record, 4, "manifestHash"),
		publishedAt: Number(contractField(record, 5, "publishedAt")),
		revokedAt: Number(contractField(record, 6, "revokedAt")),
		exists: true
	};
}
async function readDeploymentReleaseIds(client, registry, deployment, blockNumber) {
	const total = Number(await client.readContract({
		address: registry,
		abi: oakshieldRegistryAbi,
		functionName: "deploymentReleaseCount",
		args: [deployment],
		blockNumber
	}));
	const count = Math.min(total, READ_CAP);
	const ids = [];
	for (let index = 0; index < count; index += 1) ids.push(await client.readContract({
		address: registry,
		abi: oakshieldRegistryAbi,
		functionName: "deploymentReleaseIdAt",
		args: [deployment, BigInt(index)],
		blockNumber
	}));
	return {
		ids,
		total,
		truncated: total > count
	};
}
async function readPublisherProjectIds(client, registry, publisher, blockNumber) {
	const total = Number(await client.readContract({
		address: registry,
		abi: oakshieldRegistryAbi,
		functionName: "publisherProjectCount",
		args: [publisher],
		blockNumber
	}));
	const count = Math.min(total, READ_CAP);
	const ids = [];
	for (let index = 0; index < count; index += 1) ids.push(await client.readContract({
		address: registry,
		abi: oakshieldRegistryAbi,
		functionName: "publisherProjectIdAt",
		args: [publisher, BigInt(index)],
		blockNumber
	}));
	return {
		ids,
		total,
		truncated: total > count
	};
}
async function readProjectReleaseIds(client, registry, projectId, blockNumber) {
	const total = Number(await client.readContract({
		address: registry,
		abi: oakshieldRegistryAbi,
		functionName: "projectReleaseCount",
		args: [projectId],
		blockNumber
	}));
	const count = Math.min(total, READ_CAP);
	const ids = [];
	for (let index = 0; index < count; index += 1) ids.push(await client.readContract({
		address: registry,
		abi: oakshieldRegistryAbi,
		functionName: "projectReleaseIdAt",
		args: [projectId, BigInt(index)],
		blockNumber
	}));
	return {
		ids,
		total,
		truncated: total > count
	};
}
async function inspectDeployment(client, deployment, blockNumber) {
	const [bytecode, implementationSlot, beaconSlot] = await Promise.all([
		client.getBytecode({
			address: deployment,
			blockNumber
		}),
		client.getStorageAt({
			address: deployment,
			slot: EIP1967_IMPLEMENTATION_SLOT,
			blockNumber
		}),
		client.getStorageAt({
			address: deployment,
			slot: EIP1967_BEACON_SLOT,
			blockNumber
		})
	]);
	const code = bytecode ?? "0x";
	return {
		bytecode: code,
		proxy: detectProxy({
			bytecode: code,
			implementationSlot,
			beaconSlot
		})
	};
}
//#endregion
export { runtimeCodehash as _, inspectDeployment as a, normalizeNamespace as c, projectIdFor as d, readDeploymentReleaseIds as f, releaseIdFor as g, readPublisherProjectIds as h, contractField as i, normalizeVersion as l, readProjectReleaseIds as m, asBytes32 as n, inspectRegistry as o, readObservedRelease as p, bytecodeIsEmpty as r, manifestHash as s, asAddress as t, oakshieldRegistryAbi as u };
