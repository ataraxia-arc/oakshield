import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { formatQie } from "./format.ts";

describe("formatQie", () => {
  it("keeps zero at zero and does not round a tiny fee to zero", () => {
    assert.equal(formatQie(0n), "0 QIE");
    assert.equal(formatQie(7_659_743n), "0.000000000007659743 QIE");
    assert.equal(formatQie(1_231_030_125_000_000n), "0.001231 QIE");
    assert.equal(formatQie(10n ** 18n), "1 QIE");
  });
});
