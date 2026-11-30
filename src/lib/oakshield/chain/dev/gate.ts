import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Hex } from "viem";

export type DeployGateResult = { ok: false } | { ok: true; bytecode: Hex; noteBytecode: Hex };

export const openDeployGate = createServerFn({ method: "POST" })
  .validator(
    z.object({
      gate: z.string().min(16).max(128),
    }),
  )
  .handler(async (): Promise<DeployGateResult> => {
    return { ok: false };
  });
