import { t } from "$lib/i18n";
import type { ReceiptData } from "./types";

const NO_OFFSET = { dx: 0, dy: 0, scale: 1 };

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
        "M1405 650 C 1420 628, 1440 626, 1428 650 C 1415 680, 1395 712, 1384 726 C 1376 736, 1392 734, 1404 716 " +
        "C 1420 690, 1432 668, 1440 664 C 1444 678, 1436 700, 1446 694 C 1456 686, 1462 672, 1466 676 " +
        "C 1470 690, 1462 706, 1474 698 C 1488 686, 1494 676, 1500 680 C 1504 690, 1500 702, 1512 694 " +
        "C 1540 672, 1560 652, 1582 634",
    },
    signaturePlacement: NO_OFFSET,
    stamp: null,
    stampPlacement: NO_OFFSET,
  };
}
