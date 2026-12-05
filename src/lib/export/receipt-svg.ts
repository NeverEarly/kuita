import { flushSync, mount, unmount } from "svelte";
import {
  templateById,
  type ColorId,
  type ReceiptData,
  type TemplateDefinition,
  type TemplateId,
} from "$lib/templates";

/** Everything needed to draw one receipt: its data plus the chosen design. */
export interface PrintableReceipt extends ReceiptData {
  templateId: TemplateId;
  colorId: ColorId;
}

export const SVG_NS = "http://www.w3.org/2000/svg";

export type ViewBox = TemplateDefinition<string, string>["view"];

/**
 * Draws a receipt off screen with its template, hands the SVG to `use`, then removes it.
 * The template is the same component as the preview, so exports match what the user saw.
 */
export async function withReceiptSvg<T>(
  receipt: PrintableReceipt,
  use: (svg: SVGSVGElement, view: ViewBox) => Promise<T>,
): Promise<T> {
  const template = templateById[receipt.templateId];
  const host = document.createElement("div");
  const instance = mount(template.component, {
    target: host,
    props: { data: receipt, color: receipt.colorId },
  });
  try {
    flushSync();
    const svg = host.querySelector("svg");
    if (!svg) throw new Error(`Template ${receipt.templateId} rendered no SVG`);
    return await use(svg, template.view);
  } finally {
    await unmount(instance);
  }
}
