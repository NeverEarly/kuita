import { classicTemplate } from "./classic";

export type { Artwork, Placement, ReceiptData, TemplateDefinition } from "./types";
export { NO_OFFSET, clampPlacement } from "./placement";
export { sampleReceipt } from "./sample";
export { loadReceiptFonts } from "./fonts";

/** Every template the app offers, in display order. */
export const templates = [classicTemplate] as const;

export type AnyTemplate = (typeof templates)[number];
export type TemplateId = AnyTemplate["id"];
export type ColorId = AnyTemplate["colors"][number]["id"];

export const templateById = Object.fromEntries(
  templates.map((template) => [template.id, template]),
) as Record<TemplateId, AnyTemplate>;
