# Phase 1 handoff

## What shipped

A navigable Oakshield frontend:

- Landing page with a simulated match / mismatch / revoked demonstration
- Verifier with the result states described in the product doc
- Release detail, including other records on the same contract
- Publish wizard with validation, draft retention, and a success state
- Release list with search, status filter, scope filter, copy link, and revoke confirmation
- Demo wallet dialog with connect, copy, disconnect, and a simulated wrong network
- Light and dark themes
- Command menu (Ctrl/Cmd+K)
- Docs and the design system in this folder

## How to run

See the repository README. The preview starts with `npm run dev` through `startup.sh`.

## Tests actually run

- `node --experimental-strip-types --test src/lib/oakshield/verify.test.ts` — 13 tests, all passing. Covers input parsing, every verdict, a contract with several releases, revocation changing a previously verified release, schema rejection of an empty project and a proxy, and a newly built release that verifies.
- `npx tsc --noEmit` — passed.
- `npx eslint` on the Oakshield source — passed with no warnings.
- `npm run build` — passed. Rolldown prints existing `use client` directive notes from dependencies. They are not Oakshield errors.
- `npm test` — the Oakshield file is included and passes. Eight existing injector tests in `scripts/grok-pwa-plugin.test.mjs` fail because `src/lib/og/site.json` now sets the share title to “QIE Oakshield”, and those tests expect a document title of “Hello World” when no site title is present. That is a workspace test assumption, not a broken verifier.
- Browser smoke on the dev server — desktop and mobile, visible content, no console errors, no horizontal overflow.
- Interactive browser checks — matching, mismatch, revoked, not found, proxy, wrong network, unestablished publisher, unavailable, and a shared contract address. A demo wallet connected, a release named Field Notes 1.2.0 was published, it appeared in release management, it was revoked, and verification then reported “Release revoked”. Light theme persisted across a reload.

Production-preview smoke is recorded in the implementation report after the final build.

## Limitations

- No chain reads or writes.
- Fingerprints are `simulated-sha-256`, a deterministic stand-in.
- Chain ID 1990 is provisional.
- The demo wallet can revoke any simulated release. Production should restrict that to the publisher.
- Proxy and upgradeable contracts can be selected in the form but cannot be published.
- Landing stories read the original seed, not the mutable demo store.
- Example.com links on seed projects are placeholders.

## AI assistance

Phase 1 was implemented by Grok Build (xAI) inside the app workspace. No human commits are claimed. Design, copy, and the service boundary should be reviewed by the team that owns QIE integration, especially the chain id, fingerprint definition, and revocation authority.

## Next interface

Keep `OakshieldService`. Swap its implementation for QIE RPC, a release registry, and a real wallet provider. Do not rebuild the verifier or publisher screens to do that.
