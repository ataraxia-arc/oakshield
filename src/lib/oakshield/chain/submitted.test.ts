import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseSubmittedWrite } from "./submitted.ts";

const hash = "0x739c0adeff236ac7df261ee37e0337e1a844c98180f245bb8cb5bccc15a74a3d";

describe("submitted writes", () => {
  it("keeps a real hash and rejects a receipt that was not recorded", () => {
    const parsed = parseSubmittedWrite(JSON.stringify({ chainId: 1983, kind: "publish", hash, releaseId: null, status: "submitted" }));
    assert.equal(parsed?.status, "submitted");
    assert.equal(parsed?.hash, hash);
    assert.equal(parseSubmittedWrite(JSON.stringify({ chainId: 1990, kind: "revoke", hash, releaseId: hash, status: "confirmed" }))?.chainId, 1990);
    assert.equal(parseSubmittedWrite(JSON.stringify({ chainId: 1, kind: "publish", hash, releaseId: null, status: "confirmed" })), null);
    assert.equal(parseSubmittedWrite(JSON.stringify({ chainId: 1983, kind: "publish", hash: "0x1234", releaseId: null, status: "confirmed" })), null);
    assert.equal(parseSubmittedWrite("{"), null);
  });
});
