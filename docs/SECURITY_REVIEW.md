# Security review

This is an internal review of `OakshieldRegistry` and the chain verifier. It is not a professional audit. Slither was not installed in this environment and was not run. No third-party analysis script was downloaded.

The deployed testnet registry runtime matches the reviewed artifact. A simulated `revokeRelease` from `0x0000000000000000000000000000000000000001` against the existing 1.0.0 and 1.0.1 records reverted with `NotPublisher`. The call was not broadcast. This is not an audit.

Reviewed source: `contracts/src/OakshieldRegistry.sol` at Solidity 0.8.26, EVM London, optimizer 200 runs. Tests: `contracts/test/OakshieldRegistry.t.sol` and `OakshieldRegistryInvariant.t.sol`.

## Invariants

| # | Invariant | Result |
| --- | --- | --- |
| 1 | Only the project publisher can publish | `msg.sender` must equal `project.publisher`. Fuzzed. |
| 2 | Only that publisher can revoke | Same check. Fuzzed. |
| 3 | Parameters cannot impersonate the publisher | There is no publisher argument. |
| 4 | Shared names do not share control | Project id is `keccak256(abi.encode(publisher, keccak256(namespace)))`. |
| 5 | Deployment addresses stay put | No update function. A later version is a new id. |
| 6 | Runtime hashes stay put | `codehash` is written once. |
| 7 | Release ids cannot overwrite history | `ReleaseExists`, including after revocation. |
| 8 | Revocation is not reversible | `AlreadyRevoked`. No restore function. |
| 9 | Missing records are not present | `exists` defaults to false. `isReleaseActive` is false. |
| 10 | Empty runtime code cannot be published | `code.length == 0` reverts. |
| 11 | Revocation keeps the record | `revokedAt` is set. Address and hash remain. |
| 12 | No administrator can rewrite records | No owner, no upgrade, no setter. |
| 13 | No custody | Functions are non-payable. A value-bearing call reverts. Balance stays 0. |
| 14 | No executing external calls | Publication reads `EXTCODESIZE` / `EXTCODEHASH` only. |
| 15 | Ids are deterministic | ABI encoding, not string concatenation. Names are case-sensitive on purpose. |
| 16 | Inputs are bounded | Namespace 64 bytes, version 32 bytes, 128 projects per publisher, 128 releases per project. |
| 17 | Direct calls revert without the frontend | Fuzz of unauthorized publish and revoke, 256 runs. |
| 18 | A deployment must match this artifact | Not deployed. The frontend refuses a registry whose runtime hash differs. |

## Issues

### High — registry id was treated as authenticity. Fixed.

`inspectRegistry` previously accepted any contract that returned `keccak256("oakshield.registry.v1")`. A different contract can return that value. The verifier now also requires the runtime bytecode hash `0x79f1de2ce6da0f355e67394835305b3c2d8fda29aa90cdd5b2c0ff20f3cd84c7`. A wrong hash, a missing id, or empty code cannot produce a verified release. This was fixed before deployment.

### Low — the per-deployment index is unbounded

`_deploymentReleaseIds` grows by one push per publication. A cap would let an unrelated publisher fill the index and block a later legitimate record of that address. The publisher’s own project and release lists are capped at 128. The frontend reads at most 25 index entries. This is accepted.

### Informational

- `block.timestamp` is display metadata. It is not an authorization check.
- Namespace comparison is case-sensitive. `atlas` and `Atlas` are different projects for the same wallet.
- A contract can be published and later destroyed or replaced where the chain allows it. The registry keeps the original hash. Verification then fails the bytecode check. History is not rewritten.
- There is no publisher recovery. A lost wallet cannot revoke.
- A compromised publisher wallet can publish and revoke for that wallet’s projects only.
- Proxy detection covers the EIP-1167 prefix and clean EIP-1967 implementation and beacon slots. Other proxies are not detected. A negative result is not immutability.
- Mainnet currency documentation disagrees (QIEV3 on the access page, QIE in the wallet guide). The add-network prompt follows the access page and does not resolve the conflict.
- Automated tests, including the invariant that random callers cannot change an endorsed release, are not an independent audit.

No unresolved critical or high issue was left in the registry.
