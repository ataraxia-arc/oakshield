# Deployment

The QIE Testnet registry was deployed by `0x7ccD0278e50E2aB1DD54021AE370f26ECDB210Ef` and checked from the RPC. No mainnet transaction was sent. No private key was used.

| Field | Value |
| --- | --- |
| Registry | `0x0295EB5b01EccB010b784429a28d50E4260D61cA` |
| Transaction | `0xb81a29fdd30ebf1acdff2ccfb36903f931f73e5f8eb001bf74cab1a3800415b4` |
| Block | 10060439 |
| Runtime fingerprint | `0x79f1de2ce6da0f355e67394835305b3c2d8fda29aa90cdd5b2c0ff20f3cd84c7` |

The reviewed build is Solidity 0.8.26, EVM London, optimizer on, 200 runs, via-IR off. The observed runtime hash matches that artifact. The registry source was not modified.

The verified address and block are the testnet fallback in `src/lib/oakshield/chain/testnet-deployment.ts`. They are not stored in `.grok/app-env.json`, which this workspace keeps limited to the auth flag. An explicit `VITE_OAKSHIELD_REGISTRY_TESTNET` or `VITE_OAKSHIELD_DEPLOY_BLOCK_TESTNET` still overrides that fallback. The app refuses the registry unless the runtime bytecode matches. Mainnet variables stay empty.

The public site already reads the testnet registry, including publication and revocation hashes. Mainnet has not been deployed. The publisher mainnet balance read on 2026-11-30 was 0.

## Phase 4 mainnet, not executed

Live reads from `https://rpc1mainnet.qie.digital/` at block 12279092 on 2026-12-01:

| Item | Result |
| --- | --- |
| Chain ID | 1990 |
| Gas price | 1125000000 wei |
| Publisher `0x7ccD0278e50E2aB1DD54021AE370f26ECDB210Ef` | 0 wei, nonce 0 |
| Registry creation estimate | 1094249 gas, 1231030125000000 wei (0.001231030125 QIE) |
| Reviewed runtime fingerprint | `0x79f1de2ce6da0f355e67394835305b3c2d8fda29aa90cdd5b2c0ff20f3cd84c7` |
| Local artifact and development creation bytecode | Same fingerprint. Creation bytecode matches the Foundry artifact. |
| Foundry keystore or funded deployer in this environment | None |
| Documented mainnet faucet or gas sponsor | None. The faucet at https://www.qie.digital/faucet is testnet only. |

The same publisher has testnet QIE. Those tokens cannot pay a mainnet fee. No mainnet transaction was sent. `VITE_OAKSHIELD_REGISTRY_MAINNET` stays empty.

Testnet gas, priced at the current mainnet gas price, is only a planning figure because those calls cannot be estimated before the registry exists:

| Action | Observed testnet gas | Wei at the current price |
| --- | --- | --- |
| Project registration | 184139 | 207156375000000 |
| Release publication | 302246 | 340026750000000 |
| Revocation | 33794 | 38018250000000 |

A practical buffer for creation, one registration, and one publication is three times their combined estimate: 5334639750000000 wei, about 0.005335 at 18 decimals. That does not reserve gas. No mainnet transaction was sent.

The public application will not offer a deployment page. A hidden URL is not an authorization control. Deploy from a computer you control, with Foundry's encrypted keystore. The command prompts for the key and a password. Do not pass `--private-key`, and do not paste either value into chat.

```sh
cast wallet import oakshield-deployer --interactive
cd contracts
OAKSHIELD_EXPECT_CHAIN=1990 forge script script/Deploy.s.sol \
  --rpc-url https://rpc1mainnet.qie.digital/ \
  --account oakshield-deployer \
  --broadcast
```

The script reverts unless the chain id is 1990. After the receipt, confirm the runtime hash above before setting `VITE_OAKSHIELD_REGISTRY_MAINNET` and `VITE_OAKSHIELD_DEPLOY_BLOCK_MAINNET`. Leave both empty until that check passes. Mainnet does not become the default until that configuration exists.

## Public site

The public application is the production build. Testnet reads the verified registry. Mainnet stays empty. Demo is labeled and isolated. `/dev/deploy` does not expose creation bytecode in the public build.

`/ops/d/<gate>` is a closed page. It does not load a deployer or return creation bytecode. `/dev/deploy` exists only in local development.

After a real testnet receipt whose runtime hash matches the value above, set these for the next production build. Do not put a key in either variable.

```sh
VITE_OAKSHIELD_REGISTRY_TESTNET=<registry address>
VITE_OAKSHIELD_DEPLOY_BLOCK_TESTNET=<deployment block>
```

Leave `VITE_OAKSHIELD_REGISTRY_MAINNET` and `VITE_OAKSHIELD_DEPLOY_BLOCK_MAINNET` empty until a separate mainnet deployment has been checked the same way. Rebuild and publish again. A public verification link has the form `/verify/1983/<registry>/<releaseId>`.

## Where a wallet can sign

The embedded preview does not receive browser wallet extensions. Its host bridge does not provide an EIP-1193 provider. Open a development build in a normal browser window.

From this repository, on a computer you control:

```sh
npm install
npm run dev
```

The development server listens on port 8080. Open `http://127.0.0.1:8080/dev/deploy` in a browser where QIE Wallet, or another EIP-1193 wallet, is installed and allowed for that origin. Fund the account from https://www.qie.digital/faucet if the balance cannot cover gas. Do not paste a private key or seed phrase into the app or into a shell command.

The page does not send a transaction when it loads or when a wallet connects. Review the cost, then choose Deploy registry and approve the single zero-value creation in the wallet. The screen shows the connected account, chain 1983, balance, estimated cost, the creation operation, and value 0 before that approval.

If the wallet confirms the transaction but this page loses the receipt, use Recover an existing transaction and paste the transaction hash. That reads the receipt. It does not deploy a second registry. A saved hash also disables Deploy until the receipt is recovered or the attempt is shown to have no contract code.

## Development wallet

In a development build, Settings links to Deploy registry. That screen:

- Does nothing when it opens or when a wallet connects.
- Requires an explicit Review, then an explicit Deploy.
- Requires chain id 1983.
- Sends one creation transaction with value 0.
- Compares the deployed runtime with the hash above.

It is not part of the public production behavior. The route renders “Not available” when `import.meta.env.DEV` is false, and the creation bytecode is loaded only from that development screen.

After the registry receipt matches, the same page can deploy two `ReleaseNote` fixtures. Each fixture is its own approval. They are not sent together. Expected fixture runtime hash:

`0x23cf1bc94d7fe640ef5966e43b8dcd41bd811daabb775a8910cd183f79a9dcc6`

## Foundry, without a plaintext key

Import a key into Foundry’s encrypted keystore on a machine you control. The command prompts for the key and a password. Do not pass `--private-key`. Do not put a key in `VITE_` variables.

```sh
cast wallet import oakshield-deployer --interactive
cd contracts
forge script script/Deploy.s.sol \
  --rpc-url https://rpc1testnet.qie.digital/ \
  --account oakshield-deployer \
  --broadcast
```

The script reverts unless the chain id is 1983. For a local Anvil rehearsal only:

```sh
OAKSHIELD_EXPECT_CHAIN=31337 forge script script/Deploy.s.sol \
  --rpc-url http://127.0.0.1:8545 \
  --account oakshield-deployer \
  --broadcast
```

A hardware wallet, if Foundry can see it:

```sh
forge script script/Deploy.s.sol \
  --rpc-url https://rpc1testnet.qie.digital/ \
  --ledger \
  --broadcast
```

Do not use an Anvil development key on QIE.

## After a real receipt

Record the address, transaction hash, block, and deployer. Put the address in `VITE_OAKSHIELD_REGISTRY_TESTNET` and the block in `VITE_OAKSHIELD_DEPLOY_BLOCK_TESTNET`. Rebuild. Confirm `registryId()` is `keccak256("oakshield.registry.v1")` and the runtime hash matches the value above. The app does both checks before it will trust the registry.

Test fixtures, only after you mean to publish demo artifacts:

```sh
forge script script/DeployFixtures.s.sol \
  --rpc-url https://rpc1testnet.qie.digital/ \
  --account oakshield-deployer \
  --broadcast
```

`ReleaseNote` has no assets and no admin. Two deployments share runtime bytecode and do not share an address.

## Source verification

Deployment and source verification are separate. Nothing was verified on an explorer because nothing was deployed.

The QIE team’s Foundry guide uses Blockscout:

```sh
forge verify-contract <registry-address> \
  src/OakshieldRegistry.sol:OakshieldRegistry \
  --chain-id 1983 \
  --verifier blockscout \
  --verifier-url https://testnet.qie.digital/api/ \
  --watch
```

Run that from `contracts/` after a successful deployment. A failed verification does not undo the deployment, and a successful one is not a security audit.

## Mainnet

Do not deploy to chain 1990 in this phase. When a separate decision is made, set `OAKSHIELD_EXPECT_CHAIN=1990` and use `https://rpc1mainnet.qie.digital/`. Leave `VITE_OAKSHIELD_REGISTRY_MAINNET` empty until that address exists and its runtime hash has been checked. Mainnet must not fall back to demo data.

The network-access page names the mainnet currency QIEV3. The wallet integration guide names it QIE. This app’s add-network prompt follows the access page and does not claim the conflict is resolved.

Faucet for testnet funds: https://www.qie.digital/faucet
