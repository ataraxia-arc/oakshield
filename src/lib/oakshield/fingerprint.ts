/** Deterministic stand-in for a bytecode fingerprint. Not a chain hash. */
export function simulatedFingerprint(input: string): string {
  let hex = "";
  let x = 0x811c9dc5;
  const source = `oakshield-sim|${input}`;
  for (let i = 0; i < 32; i += 1) {
    x ^= source.charCodeAt(i % source.length) + i * 131;
    x = Math.imul(x, 0x01000193);
    hex += ((x >>> 24) & 0xff).toString(16).padStart(2, "0");
  }
  return `0x${hex}`;
}
