# Blockchain integration

## Networks

Confirmed with `eth_chainId` on 2026-11-30:

| Network | Chain id | Result | Primary RPC |
| --- | --- | --- | --- |
| QIE Testnet | 1983 (`0x7bf`) | matched | `https://rpc1testnet.qie.digital/` |
| QIE Mainnet | 1990 (`0x7c6`) | matched | `https://rpc1mainnet.qie.digital/` |

Fallback URLs are the ones listed in the QIE docs. An endpoint is used only after its reported chain id matches. A wrong chain id is discarded. The app does not switch networks to make a call succeed.

The network access page lists mainnet currency as QIEV3. The QIE Wallet guide lists the symbol as QIE. Wallet add-chain uses QIEV3 for mainnet and QIE for testnet, matching the access page. Testnet must be enabled in QIE Wallet before a switch to 1983 succeeds. The official guide says `wallet_addEthereumChain` will not fix that.

Explorers: `https://testnet.qie.digital` and `https://mainnet.qie.digital`. Address and transaction links use `/address/` and `/tx/`. Faucet: `https://www.qie.digital/faucet`.

## Modes

| Mode | Behavior |
| --- | --- |
| Demo | Existing simulated records. No chain reads or writes. Default, because no registry is deployed. |
| Testnet | Chain 1983 and `VITE_OAKSHIELD_REGISTRY_TESTNET`. |
| Mainnet | Chain 1990 and `VITE_OAKSHIELD_REGISTRY_MAINNET`. Real funds if a wallet sends a transaction. |

A missing or unexpected registry is a configuration error. Demo records are not substituted.

## Wallet

Injected EIP-1193 providers. Discovery prefers EIP-6963 `rdns` `me.qiewallet`, then `window.qie`, then another announced provider, then `window.ethereum`. Connection happens on a click. `eth_accounts` restores an existing permission without a popup. Disconnect clears the local session and attempts `wallet_revokePermissions`. The app never asks for a seed phrase.

QIE Wallet itself was not available in the build environment, so this path is implemented from the official guide and not signed against that extension.

Public verification does not need a wallet.

## Identity

Mainnet forward resolution uses the documented record-store proxies:

- `0x8777d01d509D0eA71FB38F88F79867da558d5018`
- `0xCFBcBCA93c607590b211c81C7DBcdbd7eD6CC6ED`

`resolveCurrency(name, "qie")`, then `resolveMetadata(name, "evm")`. Unknown names are not guessed. Testnet returns "not deployed". Reverse lookup contracts are not called.

## Service boundary

Screens call `src/lib/oakshield/chain` for chain mode and `oakshield` in `service.ts` for demo mode. Demo publish and revoke refuse to run while testnet or mainnet is selected.

## Verification link

`/verify/{chainId}/{registry}/{releaseId}`

The registry in the link must equal the configured registry. Any other address is not queried.
