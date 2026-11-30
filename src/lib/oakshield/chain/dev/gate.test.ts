import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { gateAccepts } from "./gate.server.ts";
import { EXPECTED_REGISTRY_RUNTIME_CODEHASH } from "../registry-build.ts";
import { logRanges } from "../release-logs.ts";

const RETIRED_GATE = "-xJxGKUZSszZLJ74EM7IdAUqCpWDsqhD";

describe("deploy gate", () => {
  it("rejects the retired token and every other value", () => {
    assert.equal(gateAccepts(RETIRED_GATE), false);
    assert.equal(gateAccepts(`${RETIRED_GATE} `), false);
    assert.equal(gateAccepts("x".repeat(RETIRED_GATE.length)), false);
    assert.equal(gateAccepts(""), false);
  });

  it("still names the reviewed runtime fingerprint", () => {
    assert.equal(EXPECTED_REGISTRY_RUNTIME_CODEHASH, "0x79f1de2ce6da0f355e67394835305b3c2d8fda29aa90cdd5b2c0ff20f3cd84c7");
  });
});

describe("log ranges", () => {
  it("splits a long span and keeps a short span intact", () => {
    assert.deepEqual(logRanges(10n, 12n, 10n), [{ from: 10n, to: 12n }]);
    assert.deepEqual(logRanges(0n, 5n, 2n), [
      { from: 0n, to: 1n },
      { from: 2n, to: 3n },
      { from: 4n, to: 5n },
    ]);
    assert.deepEqual(logRanges(5n, 4n, 2n), []);
  });
});

