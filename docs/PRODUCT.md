# Product

## Purpose

Oakshield lets a publisher attach their identity to a software release, and lets someone else check that record.

It answers a narrow question: does this deployment match an active release record published by an identified wallet?

It does not answer whether the contract is safe, audited, legitimate as a business, or worth using with money.

## Phase 1 experience

- A public page that shows what a check looks like, using three simulated stories: a match, an integrity mismatch, and a revoked release.
- A verifier that accepts a release ID, a verification link, or a contract address.
- A publisher workspace for publishing, listing, and revoking simulated releases.
- A demo wallet session. It is not a real wallet connection.

## Verification results

| Result | Meaning |
| --- | --- |
| Release verified | The supported checks match the record. |
| Integrity mismatch | Recorded and observed fingerprints differ. |
| Release revoked | The publisher no longer endorses the release. |
| Release not found | No simulated record matches the input. |
| Publisher not established | The wallet on the record is not an established publisher. |
| Unsupported contract type | The record is a proxy or upgradeable contract. |
| Incorrect network | The record is on a different network from the one selected for the check. |
| Verification unavailable | The record exists, but the check cannot be completed. |

If several releases share a contract address, the verifier asks which publisher and release to check. The address alone does not establish identity.

## Blockchain mode

Settings can select Demo, QIE Testnet, or QIE Mainnet. Demo never reads the chain. Testnet reads the verified registry at `0x0295EB5b01EccB010b784429a28d50E4260D61cA`. Mainnet reads `VITE_OAKSHIELD_REGISTRY_MAINNET` only. That variable is empty, so mainnet checks and writes say the registry is not configured. They do not fall back to demo or testnet records.

A chain check can say: release integrity verified, publisher unconfirmed, publisher mismatch, address mismatch, fingerprint mismatch, revoked, unsupported deployment, incorrect network, release not found, or verification unavailable. Integrity verified requires an expected publisher that matches. A bytecode match without that address is publisher unconfirmed. A matching runtime hash does not override a different deployment address.

## What this product does not do

- No token, payment, or custody function.
- No claim of an official relationship with QIE.
- No security audit of the contracts people verify.
- No real user counts, volumes, or partnerships.
- No mainnet registry in this build. The reviewed contract is unchanged. Testnet is the live demonstration.

## Demo records

The original set includes Atlas Payments (current and revoked, plus a second publisher on the same address), Harbor Ledger (fingerprint mismatch), Keel Vault (revoked), Relay Kit (proxy), Drift Index (other network), Signal Box (publisher not established), and Quiet Node (verification unavailable).

Websites on those records use `example.com` and are illustrative only.
