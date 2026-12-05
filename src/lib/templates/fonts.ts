/** Font families used inside receipt SVGs; registered in app.css. */
export const SERIF_FONT = "Noto Serif";
/** Handwriting font for every value the user fills in. */
export const HAND_FONT = "Kalam";

/** CSS font shorthands main.ts loads before the first render, so text fitting measures real glyphs. */
export const RECEIPT_FONT_FACES = [
  `400 16px "${SERIF_FONT}"`,
  `700 16px "${SERIF_FONT}"`,
  `400 16px "${HAND_FONT}"`,
] as const;
