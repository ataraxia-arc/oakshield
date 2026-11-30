# Threat model

Oakshield is not a security audit of the contracts it records.

## What a passing check means

The configured registry on the selected chain has an active release whose deployment address and runtime bytecode hash match the evidence read at one block. The registry itself matched the reviewed Oakshield runtime. If an expected publisher was supplied, that address matched the publisher on the record. If none was supplied, the result is not “verified”; the publisher is unconfirmed.

## What it does not mean

- The contract is safe, audited, or appropriate for holding funds.
- The publisher deployed the contract or controls it.
- The publisher is a real organization. A wallet address is not an identity. A QIE ID, when resolved, is a name record on mainnet, not a trust score.
- The contract cannot change behavior. Storage, admin functions, and external calls can change behavior without changing runtime bytecode.
- No proxy exists. Detection covers the EIP-1167 prefix and clean EIP-1967 implementation and beacon slots. Other proxy shapes are missed. A miss is not proof of immutability.
- A matching fingerprint identifies the endorsed address. Two deployments of the same bytecode share a hash and remain different releases.
- Revocation stops the target contract. It only withdraws the publisher's endorsement.
- A lost or compromised publisher wallet can be repaired by the registry. It cannot.

## Trust boundaries

| Actor | Can do | Cannot do |
| --- | --- | --- |
| Publisher wallet | Register its own projects, publish, revoke | Change another publisher's records or rewrite a release |
| Anyone | Read records and recompute the runtime hash | Turn a read into an endorsement |
| This app | Submit transactions the wallet approves | Hold a seed phrase, invent a registry, or treat demo storage as chain state |
| QIE ID contracts | Map a documented name to an address on mainnet | Attest reputation. They are not on testnet. Reverse lookup is not treated as organizational proof |

Demo mode is a separate store (`oakshield.demo.v1`). Blockchain mode does not read it as evidence. A failed RPC call, a missing registry, or a registry whose bytecode is not the reviewed artifact does not become a successful verification.

Reads of the registry, the runtime bytecode, and proxy slots use one block number. The report shows that block. There is no cache that can keep showing an active release after a later revocation; the next check reads the chain again.

## Residual risks

- The registry is not upgradeable, so a logic bug needs a new deployment and a new configured address.
- The publisher index is public. It is not access control.
- Verification links are only followed when the registry address matches the configured address for that chain and that address carries the reviewed bytecode.
- Public RPC providers can be unavailable or inconsistent. The app fails closed.
- This implementation has automated tests. Those tests are not a professional audit.
