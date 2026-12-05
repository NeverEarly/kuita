import { RECEIPT_FONTS } from "$lib/templates/fonts";
import { fontBase64 } from "./font-data";
import { SVG_NS, type ViewBox } from "./receipt-svg";

/** Pixels per receipt unit; 1752 x 862 units give 3504 x 1724 px (K11.8). */
const PNG_SCALE = 2;

/**
 * Rasterises a receipt SVG. An SVG drawn as an image cannot use the page's fonts,
 * so the fonts travel inside it. Outside the frame stays transparent (K7).
 */
export async function svgToPng(svg: SVGSVGElement, view: ViewBox): Promise<Blob> {
  const width = view.width * PNG_SCALE;
  const height = view.height * PNG_SCALE;
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute("width", String(width));
  copy.setAttribute("height", String(height));
  copy.prepend(await embeddedFonts());

  const markup = new XMLSerializer().serializeToString(copy);
  const url = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml" }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas 2D context is not available");
    context.drawImage(image, 0, 0, width, height);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Canvas gave no PNG"));
      }, "image/png");
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function embeddedFonts(): Promise<SVGStyleElement> {
  const rules = await Promise.all(
    RECEIPT_FONTS.map(
      async (font) =>
        `@font-face{font-family:"${font.family}";font-weight:${font.weight};` +
        `src:url(data:font/ttf;base64,${await fontBase64(font)}) format("truetype")}`,
    ),
  );
  const style = document.createElementNS(SVG_NS, "style");
  style.textContent = rules.join("");
  return style;
}
