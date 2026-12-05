import { t } from "$lib/i18n";
import { svgToPdf } from "./pdf";
import { svgToPng } from "./png";
import { withReceiptSvg, type PrintableReceipt } from "./receipt-svg";
import { saveFile } from "./save-file";

export type ExportFormat = "png" | "pdf";

/** File name from the receipt number; characters file systems refuse become dashes. */
export function receiptFileName(number: string, format: ExportFormat): string {
  const safe = number
    .trim()
    .replace(/[\\/:*?"<>|\s]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${[t.receipt.fileName, safe].filter(Boolean).join("-")}.${format}`;
}

/** Draws the receipt as PNG or PDF when asked (U21) and hands the file to the browser. */
export async function downloadReceipt(
  receipt: PrintableReceipt,
  format: ExportFormat,
): Promise<void> {
  const blob = await withReceiptSvg(receipt, (svg, view) =>
    format === "png" ? svgToPng(svg, view) : svgToPdf(svg, view),
  );
  saveFile(blob, receiptFileName(receipt.number, format));
}
