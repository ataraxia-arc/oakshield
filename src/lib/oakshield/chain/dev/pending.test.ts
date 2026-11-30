import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getAddress } from "viem";

import { parseDeployAttempt, parseStoredReceipt } from "./pending.ts";

const account = "0x1111111111111111111111111111111111111111";
const hash = `0x${"ab".repeat(32)}`;
const predicted = "0x2222222222222222222222222222222222222222";

describe("deployment recovery records", () => {
  it("rejects a record that cannot be recovered without a new deployment", () => {
    assert.equal(parseDeployAttempt(null), null);
    assert.equal(parseDeployAttempt("{"), null);
    assert.equal(parseDeployAttempt(JSON.stringify({ chainId: 1990, account, hash })), null);
    assert.equal(parseDeployAttempt(JSON.stringify({ chainId: 1983, account, hash: "0x1234" })), null);
    assert.equal(parseDeployAttempt(JSON.stringify({ chainId: 1983, account: "not", predicted })), null);
  });

  it("keeps a testnet attempt that has a hash or a predicted address", () => {
    const withHash = parseDeployAttempt(JSON.stringify({ chainId: 1983, account, hash, predicted }));
    assert.equal(withHash?.hash, hash);
    assert.equal(withHash?.account, getAddress(account));
    assert.equal(withHash?.predicted, getAddress(predicted));
    const predictedOnly = parseDeployAttempt(JSON.stringify({ chainId: 1983, account, hash: null, predicted }));
    assert.equal(predictedOnly?.hash, null);
    assert.equal(predictedOnly?.predicted, getAddress(predicted));
  });

  it("keeps a receipt only when the status and addresses are usable", () => {
    const receipt = parseStoredReceipt(
      JSON.stringify({
        hash,
        status: "success",
        blockNumber: "100",
        address: predicted,
        codehash: hash,
        registryId: hash,
        matches: true,
      }),
    );
    assert.equal(receipt?.blockNumber, "100");
    assert.equal(receipt?.matches, true);
    assert.equal(parseStoredReceipt(JSON.stringify({ status: "pending", matches: false })), null);
    assert.equal(parseStoredReceipt(JSON.stringify({ status: "success", matches: "yes" })), null);
  });
});
