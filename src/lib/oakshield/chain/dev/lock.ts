let held = false;

/** One creation transaction at a time. A second call does not broadcast. */
export function acquireCreation(): boolean {
  if (held) return false;
  held = true;
  return true;
}

export function releaseCreation(): void {
  held = false;
}
