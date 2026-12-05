import { classicTemplate } from "./classic";

export type { Artwork, Placement, ReceiptData, TemplateDefinition } from "./types";
export { sampleReceipt } from "./sample";
export { RECEIPT_FONT_FACES } from "./fonts";

/** Every template the app offers, in display order. */
export const templates = [classicTemplate] as const;
