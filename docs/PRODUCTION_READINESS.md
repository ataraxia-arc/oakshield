# Production readiness

Mainnet deployment was not performed and must not be implied.

| Check | Status |
| --- | --- |
| Registry source reviewed | Done in `docs/SECURITY_REVIEW.md`. Not an external audit. |
| No open critical or high registry defect | Yes, after the bytecode authenticity fix. |
| Regression suite | Frontend `npm test`, `tsc`, and `forge test` were run in this phase. |
| Compiler settings recorded | 0.8.26, London, optimizer 200, via-IR off. |
| Testnet release lifecycle | Registry, `oakshield` 1.0.0 revoked, `oakshield` 1.0.1 active, and `releasenote` 1.0.0 on Fixture A. Fixture B has the same runtime hash and was rejected as a substitute. |
| Supported wallet signing | EIP-1193 signing was used on the published testnet site. This environment cannot see that wallet. |
| Mainnet gas estimation | Block 12277531, gas price 1125000000 wei, creation 1094249 gas, publisher balance 0. Not broadcast. |
| Mainnet wallet configuration | Chain 1990 is coded. Access-page symbol QIEV3 and wallet-guide symbol QIE both use 18 decimals. Neither was overwritten. |
| User-controlled deployment authorization | Development screen and Foundry keystore / ledger commands. No automatic deploy. |
| Canonical mainnet registry | Empty. Must stay empty until a checked deployment exists. |
| Public frontend hosting | The existing TanStack Start build. Deep links are server-rendered routes, not a static host that 404s unknown paths. |
| Public verification links | `/verify/{chainId}/{registry}/{releaseId}` for chains 1983 and 1990. The registry must equal the configured address. |
| Accurate explorer links | `https://testnet.qie.digital` and `https://mainnet.qie.digital`. |
| No mock fallback | Testnet reads the verified registry. A failed read does not use demo records. Mainnet has no registry and stays unavailable. |
| No deployment secrets in the build | The public deployment route is a closed page and does not return bytecode. No key or seed is in the repository. |

## Before mainnet

1. Finish the testnet lifecycle in `docs/PHASE_3_HANDOFF.md`.
2. Re-read the registry source and re-run `forge test`.
3. Have the publisher fund a mainnet wallet they control.
4. Deploy with `OAKSHIELD_EXPECT_CHAIN=1990` only after an explicit decision.
5. Check the runtime hash against the reviewed artifact.
6. Set `VITE_OAKSHIELD_REGISTRY_MAINNET` and `VITE_OAKSHIELD_DEPLOY_BLOCK_MAINNET`.
7. Verify source on the explorer as a separate step.
8. Confirm a public link works without a wallet, including after revocation.
9. Do not describe the result as audited.
