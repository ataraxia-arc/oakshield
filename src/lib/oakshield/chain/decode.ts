/** This viem build returns multi-value reads as tuples. Named objects are accepted too. */
export function contractField<T>(value: unknown, index: number, name: string): T {
  if (Array.isArray(value)) return value[index] as T;
  if (value && typeof value === "object" && name in value) return (value as Record<string, T>)[name];
  throw new Error(`The contract response did not include ${name}.`);
}
