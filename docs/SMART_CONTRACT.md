# Oakshield registry

`OakshieldRegistry` is an immutable contract. It does not custody funds, it has no owner, and it cannot be upgraded.

Publishing a release means the transaction sender endorsed a deployment and the runtime bytecode hash the chain reported at that moment. It does not prove that the sender deployed the contract, owns it, or is a trustworthy organization.

## Compiler

| Setting | Value |
| --- | --- |
| Solidity | 0.8.26 |
| EVM | london |
| Optimizer | on, 200 runs |
| via IR | off |
| Toolchain | Foundry forge 1.5.1-stable |

London avoids opcodes that newer EVM targets emit, including `PUSH0`. `address.codehash` is available. QIE does not publish an opcode matrix; this target is a conservative choice, not a claim that QIE has certified it.

## Identifiers

Namespace normalization is an application rule: trim, lowercase, and collapse non-alphanumeric runs to hyphens. The contract stores the exact string it receives and does not case-fold. Two publishers can register the same text. The same publisher can register `atlas` and `Atlas` by calling the contract directly. The app sends the normalized form.

- Project id: `keccak256(abi.encode(publisher, keccak256(bytes(namespace))))`
- Release id: `keccak256(abi.encode(projectId, keccak256(bytes(version))))`

These are not string concatenations.

## Records

A project stores the publisher, namespace hash, creation time, optional metadata hash, and the namespace string.

A release stores the project id, publisher, version hash, deployment address, `deployment.codehash`, optional manifest hash, publication time, and revocation time. The version string is stored separately. Revocation changes only `revokedAt`. The deployment and fingerprint stay readable.

Empty runtime code is rejected. The zero address is rejected. A version cannot be overwritten. A second revocation reverts.

## Authorization

`msg.sender` must be the project publisher to publish or revoke. The contract does not read `tx.origin` and has no admin key. A lost publisher key cannot be recovered by this contract. There is no unrevoke. Publish a new version instead.

## Reads

Project, release, and deployment lists are append-only indexes. Clients read them by index with a cap of 25. There is no unbounded loop in the contract. Event logs are an additional index. This app does not scan logs unless a deployment block is configured, and Phase 2 does not have one because the registry has not been deployed to QIE.

## Manifest

The app commits `keccak256` of a UTF-8 JSON object with this field order and no extra whitespace:

`chainId`, `deployment`, `namespace`, `publisher`, `registry`, `version`

Addresses are lowercase. Websites and descriptions are not in the commitment and are not stored on-chain. A non-zero manifest hash that does not match this canonical body fails the manifest check. A zero hash means no extra commitment.
