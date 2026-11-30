# Phase 2 handoff

## What shipped

An immutable `OakshieldRegistry` and a chain adapter behind the existing Oakshield screens.

- Project registration, release publication, and publisher-only revocation are enforced in Solidity.
- Runtime fingerprints are `address.codehash` at publication and Keccak-256 of `eth_getCode` at verification.
- QIE Testnet (1983) and QIE Mainnet (1990) were read with `eth_chainId` and `eth_blockNumber`.
- Wallet connection uses an injected EIP-1193 provider. Verification still works without one.
- Demo mode is unchanged and isolated. Testnet and mainnet do not read `oakshield.demo.v1`.
- Verification links are `/verify/{chainId}/{registry}/{releaseId}`.
- The visual system is the Phase 1 system.

## What did not ship

- No testnet or mainnet registry address. Deployment is blocked on a funded deployer key. See `docs/DEPLOYMENT.md`.
- No session against QIE Wallet. The integration follows the published wallet guide and was not signed by that extension.
- No claim of a professional audit.

## Tests that were run

- `forge test` in `contracts`: 15 tests passed, including 256 fuzz runs of unauthorized publish and revoke.
- `node --experimental-strip-types --test src/lib/oakshield/chain/evaluate.test.ts`: verdicts, manifest, proxy detection, and byte-versus-text hashing.
- `src/lib/oakshield/chain/anvil.test.ts`: local Anvil deploy, identical bytecode at two addresses, unauthorized revoke rejected, publisher revoke preserved the record, and the TypeScript hash matched the contract.
- `src/lib/oakshield/chain/rpc.test.ts`: live chain ids 1983 and 1990, a testnet block, empty code at the zero address, testnet QIE ID refused, and an unknown mainnet name not resolved to an address.
- `src/lib/oakshield/verify.test.ts`: existing demo verifier, still passing.
- `npx tsc --noEmit`: passed after the route split.
- `npx eslint` on the Oakshield sources: passed after the control-character lint fix.

`npm test` also runs older workspace injector tests. Those can still fail because the share title is "QIE Oakshield" rather than "Hello World". That failure is not a registry failure.

## Decisions that need a person

- Deploy the registry to QIE Testnet and set the public address.
- Confirm the mainnet wallet currency symbol. The access page says QIEV3. The wallet guide says QIE.
- Decide whether demo should remain the default after a testnet address exists.
- Review the london EVM target against any newer QIE opcode guidance.
- Commission an audit before mainnet use. Passing these tests is not one.

## Next interface

Keep the registry immutable. A new version should be a new address, not an upgrade. QIE ID reverse lookup stays out until those contracts are verified. Proxy implementation verification stays out of this version.
