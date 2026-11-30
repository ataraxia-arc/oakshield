import { useEffect, useState } from "react";

import { explorerTxUrl } from "@/lib/oakshield/chain/networks";
import { readSubmittedWrite, type SubmittedWrite } from "@/lib/oakshield/chain/submitted";

const KIND = { register: "registration", publish: "publication", revoke: "revocation" } as const;

export function SubmittedNote({ chainId }: { chainId: number }) {
  const [record, setRecord] = useState<SubmittedWrite | null>(null);

  useEffect(() => {
    setRecord(readSubmittedWrite());
  }, [chainId]);

  if (!record || record.chainId !== chainId) return null;
  const url = explorerTxUrl(chainId, record.hash);
  const sentence =
    record.status === "confirmed"
      ? `The last ${KIND[record.kind]} transaction was confirmed in this browser.`
      : record.status === "reverted"
        ? `The last ${KIND[record.kind]} transaction reverted.`
        : `A ${KIND[record.kind]} transaction was submitted. This browser did not record its receipt.`;

  return (
    <p className="mt-3 text-sm text-muted">
      {sentence}{" "}
      {url ? (
        <a className="underline decoration-border underline-offset-4" href={url}>
          View transaction
        </a>
      ) : null}
    </p>
  );
}
