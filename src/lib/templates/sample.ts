import { t } from "$lib/i18n";
import { NO_OFFSET } from "./placement";
import type { ReceiptData } from "./types";

/** Filled-in receipt for template thumbnails, with a stand-in signature. */
export function sampleReceipt(): ReceiptData {
  return {
    title: t.receipt.defaultTitle,
    number: `023/${t.receipt.defaultCode}/XII/2026`,
    from: t.sample.from,
    amount: 2_500_000,
    purpose: t.sample.purpose,
    city: t.sample.city,
    date: "2026-12-05",
    receiver: t.sample.receiver,
    signature: {
      kind: "path",
      width: 3.2,
      d:
        "M-78 -31 C -63 -53, -43 -55, -55 -31 C -68 -1, -88 31, -99 45 C -107 55, -91 53, -79 35 " +
        "C -63 9, -51 -13, -43 -17 C -39 -3, -47 19, -37 13 C -27 5, -21 -9, -17 -5 " +
        "C -13 9, -21 25, -9 17 C 5 5, 11 -5, 17 -1 C 21 9, 17 21, 29 13 " +
        "C 57 -9, 77 -29, 99 -47",
    },
    signaturePlacement: NO_OFFSET,
    stamp: null,
    stampPlacement: NO_OFFSET,
  };
}
