# Architecture

## Runtime

The app is a TanStack Start application. Routes live in `src/routes`. Shared UI lives in `src/components`. Domain logic lives in `src/lib/oakshield` and does not import React.

The existing repository is TanStack Start rather than Next.js. Phase 1 stays on that stack so routing, SSR, and the preview contract remain intact.

## Service boundary

`src/lib/oakshield/service.ts` defines `OakshieldService`:

- `getRelease`
- `getReleasesByContract`
- `listPublisherReleases`
- `publishRelease`
- `revokeRelease`
- `verifyRelease`
- `connectWallet`
- `disconnectWallet`
- `resolvePublisherIdentity`
- plus activity listing, wallet network, and demo reset

Screens call this module or the Zustand store behind it. They do not embed the seed list, except the landing demonstration, which evaluates the original seed so those three stories stay stable if demo data changes.

Pure checks live in `verify.ts`, `schemas.ts`, and `publish.ts`. Tests cover those functions without a browser.

## State

| Layer | What it holds | Persistence |
| --- | --- | --- |
| Seed | Original simulated releases and activity | Source code |
| Zustand store | Releases, activity, wallet session, publish draft | `localStorage` key `oakshield.demo.v1` after the first mutation or reset |
| Theme | `dark` or `light` on `<html>` | `oakshield-theme` |
| Chrome | Wallet dialog and command menu open state | Memory only |

The store always initializes from the seed so server render and the first client render match. Saved demo data is applied after mount.

## Chain adapter

`src/lib/oakshield/chain` talks to QIE with viem. Demo code stays in the Zustand store. `OakshieldRegistry` lives in `contracts/` and is not upgradeable.

`verifyOnChain` refuses a link whose registry is not the configured address. `evaluateChainObservation` is pure and covered without a browser. Publication asks the wallet only after a local proxy check, an on-chain simulation, and an explicit click.

The configured registry addresses are public `VITE_` variables. There is no client-side private key.

Demo mode still uses the in-memory service. Chain mode does not go through that service for evidence.

## Decisions that need a human

- Deploy the testnet registry and record its address. No deployment has been made.
- Which injected wallets to support beyond the EIP-1193 path. QIE Wallet was not present in this environment.
- Whether a contract with several active records should rank a current one. The app still asks the user to choose.
