/** The temporary deployment gate is closed. No token can reopen it. */
export function gateAccepts(_input: string): boolean {
  return false;
}

