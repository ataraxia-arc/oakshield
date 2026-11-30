# QIE Oakshield

Trust the origin. Verify the release.

Oakshield records and checks publisher-authored release endorsements. Demo mode simulates records on this device. QIE Testnet reads the registry at `0x0295EB5b01EccB010b784429a28d50E4260D61cA`. That registry has project `oakshield`, revoked release 1.0.0, and active release 1.0.1. Both releases currently name the registry address as the deployment. Mainnet is not configured. A failed chain read does not use demo records.

Oakshield is not an official QIE product. A matching runtime hash is not an audit.

## Run

```sh
npm install
npm run dev
```

The dev server listens on port 8080. `startup.sh` starts it if it is not already running.

```sh
npm run typecheck
npm test
npm run build
cd contracts && forge test
```

## Routes

| Path | Purpose |
| --- | --- |
| `/` | Public landing page. The three stories stay simulated. |
| `/verify` | Demo verification, or a chain check when that mode is selected |
| `/verify/$chainId/$registry/$releaseId` | Public chain verification link |
| `/releases/$id` | Simulated release record |
| `/app` | Workspace overview |
| `/app/publish` | Publish a simulated or chain release, depending on mode |
| `/app/releases` | Release management and revocation |
| `/app/settings` | Theme, network, and, in development only, registry deployment |
| `/dev/deploy` | Development-only testnet deployment. Absent from the public build's behavior |
| `/docs` | Product limits |

## Modes

Demo is available in Settings and is labeled Demo. Testnet is the default when no mode has been saved on the device. A saved choice is kept. Testnet needs the verified registry above. Mainnet needs `VITE_OAKSHIELD_REGISTRY_MAINNET`, which is empty. The app trusts a configured registry only when its runtime bytecode matches the reviewed artifact (`0x79f1de2ce6da0f355e67394835305b3c2d8fda29aa90cdd5b2c0ff20f3cd84c7`).

See `docs/TESTNET_EVIDENCE.md` for the verified registry receipt and `docs/DEPLOYMENT.md` for what is still not on chain.
