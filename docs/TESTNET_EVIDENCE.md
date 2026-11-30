# Testnet evidence

Release records and receipts were read from `https://rpc1testnet.qie.digital/` on 2026-11-30. They were not copied from the website.

## Registry

| Field | Value |
| --- | --- |
| Registry | `0x0295EB5b01EccB010b784429a28d50E4260D61cA` |
| Deployment transaction | `0xb81a29fdd30ebf1acdff2ccfb36903f931f73e5f8eb001bf74cab1a3800415b4` |
| Block | 10060439 |
| Deployer | `0x7ccD0278e50E2aB1DD54021AE370f26ECDB210Ef` |
| Receipt | success |
| Gas used | 1094249 at 7 wei |
| Runtime fingerprint | `0x79f1de2ce6da0f355e67394835305b3c2d8fda29aa90cdd5b2c0ff20f3cd84c7` |

## Project and releases

Project `oakshield`, id `0xf1fc341ff551c6126ec6b5a62eb32ef45c27f3685518845d42745f7a82a4e7d1`.

Registration: `0xa2fd3c337d58511b9153e0b465b11488f4c4ce5bff6bdb55efa6cf69922a3808`, block 10060753, success, gas 184139.

Both `oakshield` releases record the registry address itself as the deployment.

| Version | Release id | Status | Publication | Revocation |
| --- | --- | --- | --- | --- |
| 1.0.0 | `0xe41711ba6373f941cc822a79b2e46a0390710b43897a6f5c866a6c1e675ed348` | revoked at 1796024852 | `0x514cff080551467a54a924d583bd2d224a3cd8b6fe41da53380ef697f69d3ae9`, block 10060755, success | `0x79b565b943fab474a719144fc16e872634312062103505795277293b63ef2a97`, block 10060872, success |
| 1.0.1 | `0x4f166188e2474d9b7094826fb7b2928e768b44a4daf452e59112e06bb25fd7ba` | active | `0x739c0adeff236ac7df261ee37e0337e1a844c98180f245bb8cb5bccc15a74a3d`, block 10060919, success | none |

Project `releasenote`, id `0xd2f164383b1851ebb583666d255995629a2799d47d72f17dab097a30c5e8fa4c`.

Registration: `0x1530dbb66a8be5b9de739512a2b5b695001290a48cf6c505e74ac2c4036b1b5f`, block 10061211, success, gas 167063.

| Version | Release id | Deployment | Publication |
| --- | --- | --- | --- |
| 1.0.0 | `0x87fb334c8d7eb3a2baa0f6d13b14729f57ccc9bd54dc079be27bc838197da8e4` | `0xbb3a7614043032ECb25158ece023534bCf7e33a0` | `0x872dcd7b0d27588157df6549ae293fd4c29faf97ae92abc3ce7d21ad79c82dc8`, block 10061213, success, gas 302246 |

## Identical bytecode, different addresses

| Fixture | Address | Creation | Block | Runtime fingerprint |
| --- | --- | --- | --- | --- |
| A | `0xbb3a7614043032ECb25158ece023534bCf7e33a0` | `0xf25d17868a86c02fd22fa33aa53a14d2fc39d1b7045ee9b2f510dc887a4f3a49` | 10061135 | `0x23cf1bc94d7fe640ef5966e43b8dcd41bd811daabb775a8910cd183f79a9dcc6` |
| B | `0xf3f57FB4eE456bb2d0F83c99060fde9c5aF35946` | `0xea38e49d26a246b94ae46c60f2e3616aed36adb39db78aad84da34d52f2be065` | 10061141 | `0x23cf1bc94d7fe640ef5966e43b8dcd41bd811daabb775a8910cd183f79a9dcc6` |

Both creation receipts succeeded. Gas used was 104843 at 7 wei. The runtime hashes match. The addresses do not. Fixture B is not a published release.

On the published verifier, supplying Fixture B as the candidate for the `releasenote` 1.0.0 release produced "Address mismatch". The runtime check said the candidate has the same hash and is still a different deployment. The publication hash shown was `0x872dcd7b0d27588157df6549ae293fd4c29faf97ae92abc3ce7d21ad79c82dc8`.

The same published verifier showed the `oakshield` 1.0.1 publication hash and the 1.0.0 publication and revocation hashes.

## Unauthorized revocation

`revokeRelease` was simulated, not broadcast, from `0x0000000000000000000000000000000000000001`.

Both the revoked 1.0.0 release and the active 1.0.1 release reverted with `NotPublisher`. The rejection is the publisher check. It is not `ReleaseUnknown`.

## Deployment page

The source no longer returns creation bytecode for any gate token. The previously issued URL cannot deploy after the next publish. Until that publish, the already deployed website can still open the old page. No second testnet registry was deployed.

## Earlier live reads

Checked against live endpoints on 2026-11-30, before this registry receipt was verified.

| Check | QIE Testnet `https://rpc1testnet.qie.digital/` | QIE Mainnet `https://rpc1mainnet.qie.digital/` |
| --- | --- | --- |
| `eth_chainId` | `0x7bf` (1983) | `0x7c6` (1990) |
| `eth_blockNumber` | `0x99791a` (10058010) | `0xbb4744` (12273476) |
| `eth_getCode` of the zero address | `0x` | `0x` |
| `eth_gasPrice` | `0x7` (7 wei) | `0x430e2340` (1125000000 wei) |
| `eth_getBalance` of the zero address | `0x6124fee993bc0000` (7 QIE) | `0xde0b6b3a7640000` (1 QIE) |
| `eth_estimateGas` of a 1-wei transfer from `0x…0001` | RPC error: insufficient balance for transfer | Same error |

The estimate response is a live rejection, not a gas number. It shows the endpoint executes estimation and refuses an unfunded value transfer.

Browser CORS: `POST` with `Origin: https://oakshield.example` returned `access-control-allow-origin: *`. `OPTIONS` returned 204 and allowed `POST`. Browser RPC to these endpoints is not blocked by CORS on this check.

`src/lib/oakshield/chain/rpc.test.ts` also reads chain id 1983, chain id 1990, a testnet block, and empty code at the zero address. Those are live reads, not deployments.

## Artifact fingerprint

Recomputed on 2026-11-30 from `contracts/out/OakshieldRegistry.sol/OakshieldRegistry.json` after `forge build` with Solidity 0.8.26, EVM London, optimizer on, 200 runs, via-IR off.

| Check | Result |
| --- | --- |
| `keccak256` of deployed runtime bytecode | `0x79f1de2ce6da0f355e67394835305b3c2d8fda29aa90cdd5b2c0ff20f3cd84c7` |
| Matches the reviewed expected fingerprint | Yes |
| Creation bytecode equals the development deploy constant | Yes |
| Metadata tail | solc `0.8.26` (`64736f6c634300081a0033`) |
| Contract source changed for this check | No |

`ReleaseNote` runtime fingerprint from the same build. Both deployed fixtures match it. Their receipts are in the fixture table above.

## Embedded preview

`src/lib/preview-host-bridge.ts` accepts navigation, history, and connector-token messages. It does not expose an EIP-1193 provider and does not forward `eth_requestAccounts`, `eth_sendTransaction`, or `wallet_switchEthereumChain`. This environment has no injected QIE Wallet. A signature cannot be produced here.

## What was not done

| Category | Status |
| --- | --- |
| Unit tests | Run. See the Phase 3 handoff. |
| Local Anvil integration | Run. Uses the public Anvil development key only on localhost. |
| Live RPC reads | Run, as above. |
| Simulated public-chain calls | `revokeRelease` from an unrelated account reverted with `NotPublisher` on the existing releases. It was not broadcast. |
| Public-chain transactions | Registry creation, two projects, three publications, one revocation, and two ReleaseNote creations. Receipts are above. |
| Browser-wallet signing | The publisher completed the testnet transactions from a wallet browser. This environment did not hold that wallet. |
| Explorer source verification | Not attempted. |

## Currency documents

- Access page, https://docs.qie.digital/getting-started-with-qie-blockchain/4.-access-mainnet-or-testnet : mainnet symbol QIEV3, name QIEMainnet. Testnet symbol QIE.
- Wallet guide, https://docs.qie.digital/qie-wallet-integration-guide-for-websites : mainnet symbol QIE, testnet symbol QIE. Chain ids 1983 and 1990. It warns that `eth_chainId` may be lowercase `0x7c6`.

Both cannot be the single current mainnet symbol. This app’s add-network prompt uses QIEV3 for mainnet, matching the access page, and QIE for testnet, where the pages agree. That is not a claim that the wallet guide is wrong.
