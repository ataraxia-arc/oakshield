import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

const PUBLIC = [
  "src/components/landing/home.tsx",
  "src/components/chrome/header.tsx",
  "src/components/chrome/command-menu.tsx",
  "src/components/chain/verify-panel.tsx",
  "src/components/chain/overview-panel.tsx",
  "src/components/chain/publish-panel.tsx",
  "src/routes/docs.tsx",
  "src/routes/app.settings.tsx",
  "src/routes/index.tsx",
];

describe("public product surface", () => {
  it("does not present a demo, a sample release, or a simulated check", () => {
    const banned = [/demo mode/i, /demo wallet/i, /atlas payments/i, /simulated check/i, /publish simulated/i, /open a testnet record/i];
    for (const file of PUBLIC) {
      const text = readFileSync(new URL(`../../../${file}`, import.meta.url), "utf8");
      for (const pattern of banned) {
        assert.equal(pattern.test(text), false, `${file} matches ${pattern}`);
      }
    }
  });

  it("keeps mainnet as the honest default", () => {
    const home = readFileSync(new URL("../../../src/components/landing/home.tsx", import.meta.url), "utf8");
    const verify = readFileSync(new URL("../../../src/components/chain/verify-panel.tsx", import.meta.url), "utf8");
    assert.match(home, /QIE Mainnet/);
    assert.match(home, /Mainnet registry not yet deployed/);
    assert.match(verify, /Mainnet registry not yet deployed/);
    assert.doesNotMatch(home, /0x0295EB5b01EccB010b784429a28d50E4260D61cA/);
  });
});
