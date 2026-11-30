import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { normalizeMode } from "./mode.ts";

describe("network selection", () => {
  it("defaults to mainnet and does not revive demo", () => {
    assert.equal(normalizeMode(null), "mainnet");
    assert.equal(normalizeMode(undefined), "mainnet");
    assert.equal(normalizeMode(""), "mainnet");
    assert.equal(normalizeMode("demo"), "mainnet");
    assert.equal(normalizeMode("mainnet"), "mainnet");
    assert.equal(normalizeMode("testnet"), "testnet");
  });
});
