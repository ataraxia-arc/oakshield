import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { resolveQieName } from "./identity.ts";
import { withChainClient } from "./rpc.ts";

describe("QIE endpoints", () => {
  it("returns the documented chain ids and a block", async () => {
    const testnet = await withChainClient(1983, async (client) => ({
      id: await client.getChainId(),
      block: await client.getBlockNumber(),
      code: await client.getCode({ address: "0x0000000000000000000000000000000000000000" }),
    }));
    assert.equal(testnet.id, 1983);
    assert.ok(testnet.block > 0n);
    assert.ok(testnet.code === undefined || testnet.code === "0x");

    const mainnet = await withChainClient(1990, async (client) => client.getChainId());
    assert.equal(mainnet, 1990);
  });

  it("does not invent a QIE ID for an unknown name", async () => {
    const testnet = await resolveQieName("oakshield.qie", 1983);
    assert.equal(testnet.status, "unsupported-network");
    const missing = await resolveQieName("oakshield-phase2-missing-name.qie", 1990);
    assert.notEqual(missing.status, "address");
  });
});
