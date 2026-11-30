import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { keccak256, type Hex } from "viem";

import { EXPECTED_REGISTRY_RUNTIME_CODEHASH, REGISTRY_BUILD } from "../registry-build.ts";
import { EXPECTED_NOTE_RUNTIME_CODEHASH } from "./fixtures.ts";
import { NOTE_CREATION_BYTECODE } from "./note-creation.ts";
import { REGISTRY_CREATION_BYTECODE } from "./registry-creation.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../../../..");

function artifact(name: string) {
  return JSON.parse(readFileSync(resolve(root, "contracts/out", name), "utf8")) as {
    bytecode: { object: Hex };
    deployedBytecode: { object: Hex };
    metadata: {
      compiler: { version: string };
      settings: { evmVersion: string; optimizer: { enabled: boolean; runs: number }; viaIR?: boolean };
    };
  };
}

describe("reviewed registry artifact", () => {
  it("matches the creation bytecode and runtime fingerprint used by the deploy screen", () => {
    const registry = artifact("OakshieldRegistry.sol/OakshieldRegistry.json");
    assert.equal(registry.metadata.compiler.version.startsWith("0.8.26"), true);
    assert.equal(registry.metadata.settings.evmVersion, "london");
    assert.equal(registry.metadata.settings.optimizer.enabled, true);
    assert.equal(registry.metadata.settings.optimizer.runs, 200);
    assert.equal(registry.metadata.settings.viaIR ?? false, false);
    assert.equal(REGISTRY_BUILD.compiler, "0.8.26");
    assert.equal(REGISTRY_BUILD.evm, "london");
    assert.equal(registry.bytecode.object, REGISTRY_CREATION_BYTECODE);
    assert.equal(keccak256(registry.deployedBytecode.object), EXPECTED_REGISTRY_RUNTIME_CODEHASH);
    assert.equal(registry.deployedBytecode.object.endsWith("736f6c634300081a0033"), true);
  });

  it("gives both ReleaseNote deployments the same runtime fingerprint", () => {
    const note = artifact("ReleaseNote.sol/ReleaseNote.json");
    assert.equal(keccak256(note.deployedBytecode.object), EXPECTED_NOTE_RUNTIME_CODEHASH);
    assert.equal(note.bytecode.object, NOTE_CREATION_BYTECODE);
    assert.equal(note.metadata.compiler.version.startsWith("0.8.26"), true);
    assert.equal(note.metadata.settings.evmVersion, "london");
  });
});
