# Phase 4 handoff

The application is mainnet-ready as software. It is not deployed on mainnet.

## Ready now

- Testnet remains the live demonstration, including publication, revocation, public verification, and identical-bytecode address rejection.
- Mainnet chain 1990, RPC, explorer links, wallet switching, and the empty registry configuration are implemented.
- A mainnet write or check says the registry is not configured. It does not read demo or testnet records.
- Project registration, publication, and revocation wait for a wallet receipt and then read the registry back.
- A submitted hash is stored only after the wallet returns it. An unconfirmed hash is not shown as success.
- The public deployment route no longer loads creation bytecode. `/dev/deploy` remains local development only.
- The reviewed runtime fingerprint is still `0x79f1de2ce6da0f355e67394835305b3c2d8fda29aa90cdd5b2c0ff20f3cd84c7`.

## Still required before mainnet is live

1. Fund the publisher wallet with mainnet QIE. The last read was a zero balance. There is no documented mainnet faucet.
2. Deploy the reviewed registry with the Foundry keystore command in `docs/DEPLOYMENT.md`. Do not paste a key into chat.
3. Confirm the runtime fingerprint, then set `VITE_OAKSHIELD_REGISTRY_MAINNET` and `VITE_OAKSHIELD_DEPLOY_BLOCK_MAINNET`.
4. Publish that build.

No mainnet address or transaction hash exists. None was invented.

## Phase 5

Product polish can start on the testnet demonstration. It should not invent a mainnet registry or add tokens, scores, or a second contract.
