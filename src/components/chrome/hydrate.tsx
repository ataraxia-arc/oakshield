import { useEffect } from "react";

import { clearDemo } from "@/lib/oakshield/storage";

/** Drops legacy local demonstration records. It does not load them. */
export function StoreHydrator() {
  useEffect(() => {
    clearDemo();
  }, []);
  return null;
}
