# Phase 3 handoff

Phase 3 evidence is recorded in `docs/TESTNET_EVIDENCE.md`. Phase 4 has not deployed mainnet. The temporary deployment gate is closed in this source tree.

## Verified releases

| Version | Release | Publication | Revocation |
| --- | --- | --- | --- |
| 1.0.0 | `0xe41711ba6373f941cc822a79b2e46a0390710b43897a6f5c866a6c1e675ed348` | `0x514cff080551467a54a924d583bd2d224a3cd8b6fe41da53380ef697f69d3ae9` | `0x79b565b943fab474a719144fc16e872634312062103505795277293b63ef2a97` |
| 1.0.1 | `0x4f166188e2474d9b7094826fb7b2928e768b44a4daf452e59112e06bb25fd7ba` | `0x739c0adeff236ac7df261ee37e0337e1a844c98180f245bb8cb5bccc15a74a3d` | none |

An unrelated caller simulating `revokeRelease` on both ids received `NotPublisher`. Details are in `docs/TESTNET_EVIDENCE.md`.

Next action: publish this build, then on the existing testnet deploy page review the fixture and approve the first ReleaseNote. Do not deploy another registry. Do not use mainnet.

## Verified registry

| Field | Value |
| --- | --- |
| Address | `0x0295EB5b01EccB010b784429a28d50E4260D61cA` |
| Transaction | `0xb81a29fdd30ebf1acdff2ccfb36903f931f73e5f8eb001bf74cab1a3800415b4` |
| Block | 10060439 |
| Deployer | `0x7ccD0278e50E2aB1DD54021AE370f26ECDB210Ef` |
| Chain | 1983 |
| Runtime fingerprint | `0x79f1de2ce6da0f355e67394835305b3c2d8fda29aa90cdd5b2c0ff20f3cd84c7` |

The registry source was not changed. The receipt, creation bytecode, and `registryId()` were read from the testnet RPC.

## What changed in 3.1

- Confirmed creation bytecode, runtime fingerprint, compiler 0.8.26, London, and optimizer 200 against the artifact. No registry edit.
- Deployment review now shows the connected wallet, chain, balance, estimated cost, creation operation, and zero value before an explicit deploy.
- A pending creation is stored before confirmation. Recover reads that transaction or a pasted hash and does not broadcast another registry. Deploy stays disabled while a hash is unrecovered.
- Development-only ReleaseNote fixture deployment is two separate approvals, for the later address-mismatch demonstration. No fixture address was invented.
- Unauthorized revocation simulates `revokeRelease` and returns the registry error without `writeContract`.
- The empty `catch` in `src/lib/app-data/client.server.ts` now treats a corrupt JWT payload as “no subject claim” and falls through to hashing the raw token. Lint is not disabled.

## What changed earlier in Phase 3

- Eight workspace title tests were failing because they read this app’s `site.json` and `public/og.jpg` from the process working directory. They now use an empty directory, so they still test document titles, placeholder cards, and escaping. A separate test asserts that the real workspace identity is “QIE Oakshield” and that it beats a document title of “Hello World”.
- Registry authenticity requires the reviewed runtime bytecode, not only `registryId()`.
- Per-publisher projects and per-project releases are capped at 128. The shared deployment index is intentionally uncapped so a stranger cannot fill it and block a publisher.
- Publish and revoke re-read the wallet account and chain immediately before writing, ignore stale Zustand state, and refuse a second write while one is pending.
- A candidate deployment is hashed itself. A matching hash does not override an address mismatch.
- A development-only deploy screen sends exactly the reviewed creation bytecode, with value 0, and only after Review and Deploy.
- `ReleaseNote` is a non-financial fixture with identical runtime bytecode at two addresses.

## Tests executed

| Command | Result |
| --- | --- |
| `npm test` | Pass, exit 0, on 2026-11-30. The script suite reported 198 passing tests. The TypeScript suite reported 95 passing tests, including Oakshield evaluation, Anvil, live QIE RPC reads, the artifact fingerprint check, and deployment-recovery records. |
| `npx tsc --noEmit` | Pass. |
| `npm run lint` | Pass. The empty `catch` in `src/lib/app-data/client.server.ts` is fixed. No lint rule was disabled. |
| `forge test` in `contracts` | Pass. 22 registry tests, including 256 unauthorized-caller fuzz runs, plus 1 invariant (64 runs, 768 calls). 23 total. |

Slither was not available and was not installed.

## Tests that could not be executed

- A QIE Testnet deployment and the publish / mismatch / unauthorized revoke / authorized revoke lifecycle.
- QIE Wallet connection, rejection, chain switch, and signing. No injected wallet was available. EIP-1193 support is implemented and unproven against that extension.
- Explorer source verification.

## Security

No unresolved critical or high registry defect. The high issue that was fixed is recorded in `docs/SECURITY_REVIEW.md`. Remaining limits are in `docs/THREAT_MODEL.md`.

## Interfaces ready for the next step

- `VITE_OAKSHIELD_REGISTRY_TESTNET`
- `VITE_OAKSHIELD_DEPLOY_BLOCK_TESTNET`
- `VITE_OAKSHIELD_REGISTRY_MAINNET` stays empty
- `assessRegistryCode` / `inspectRegistry`
- `publishReleaseOnChain` / `revokeReleaseOnChain`
- `verifyOnChain` for `/verify/1983/<registry>/<releaseId>`
- `contracts/script/Deploy.s.sol` and `DeployFixtures.s.sol`

Demo mode remains isolated from chain mode. Mainnet does not fall back to demo records.
