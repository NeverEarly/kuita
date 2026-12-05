import kalamUrl from "../../assets/fonts/Kalam-Regular.ttf?url";
import serifBoldUrl from "../../assets/fonts/NotoSerif-Bold.ttf?url";
import serifUrl from "../../assets/fonts/NotoSerif-Regular.ttf?url";

/** Font families used inside receipt SVGs. */
export const SERIF_FONT = "Noto Serif";
/** Handwriting font for every value the user fills in. */
export const HAND_FONT = "Kalam";

export interface ReceiptFont {
  family: string;
  weight: 400 | 700;
  /** TrueType file; PNG and PDF export embed it too. */
  url: string;
}

export const RECEIPT_FONTS: readonly ReceiptFont[] = [
  { family: SERIF_FONT, weight: 400, url: serifUrl },
  { family: SERIF_FONT, weight: 700, url: serifBoldUrl },
  { family: HAND_FONT, weight: 400, url: kalamUrl },
];

/**
 * Registers the receipt fonts with the page and waits until they are ready.
 * Receipt text is sized by measuring it, so main.ts calls this before the first render.
 */
export async function loadReceiptFonts(): Promise<void> {
  await Promise.all(
    RECEIPT_FONTS.map(async ({ family, weight, url }) => {
      const face = new FontFace(family, `url("${url}")`, { weight: String(weight) });
      document.fonts.add(face);
      await face.load();
    }),
  );
}
