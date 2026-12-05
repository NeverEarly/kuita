import { measureText, textWidth } from "$lib/templates/text-fit";
import { receiptFontsBase64 } from "./font-data";
import { SVG_NS, type ViewBox } from "./receipt-svg";

/** Millimetres per receipt unit; 1752 x 862 units give a 210 x 103.3 mm page (K11.8). */
const MM_PER_UNIT = 210 / 1752;

/** Made on the first PDF, not at start-up: browsers without Intl.Segmenter must still load the app. */
let graphemes: Intl.Segmenter | null | undefined;

/** Splits into user-perceived characters; code points where Intl.Segmenter is missing. */
function splitGraphemes(text: string): string[] {
  graphemes ??=
    typeof Intl.Segmenter === "function"
      ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
      : null;
  return graphemes ? Array.from(graphemes.segment(text), (part) => part.segment) : Array.from(text);
}

/**
 * Builds a one-page PDF the size of the design (K7). jsPDF and svg2pdf.js load on the
 * first PDF only, so they stay out of the start-up bundle.
 */
export async function svgToPdf(svg: SVGSVGElement, view: ViewBox): Promise<Blob> {
  const [{ jsPDF }, { svg2pdf }, fonts] = await Promise.all([
    import("jspdf"),
    import("svg2pdf.js"),
    receiptFontsBase64(),
  ]);
  const width = view.width * MM_PER_UNIT;
  const height = view.height * MM_PER_UNIT;
  // jsPDF swaps the format's sides to match the orientation, so it must follow the design.
  const orientation = width >= height ? "landscape" : "portrait";
  const pdf = new jsPDF({ unit: "mm", format: [width, height], orientation });
  for (const { font, data } of fonts) {
    const file = `${font.family}-${font.weight}.ttf`;
    pdf.addFileToVFS(file, data);
    pdf.addFont(file, font.family, font.weight === 700 ? "bold" : "normal");
  }
  await svg2pdf(forSvg2pdf(svg), pdf, { x: 0, y: 0, width, height });
  return pdf.output("blob");
}

/**
 * svg2pdf.js places each string with the font's plain advances: no kerning, and it ignores
 * `letter-spacing` and `dominant-baseline`. On a copy, every text gets the glyph positions
 * the browser uses, measured with the same fonts as the preview.
 */
function forSvg2pdf(svg: SVGSVGElement): SVGSVGElement {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  for (const text of copy.querySelectorAll("text")) {
    const font = textFont(text);
    const spacing = numberAttr(text, "letter-spacing");
    placeRuns(text, font, spacing);
    if (spacing) {
      // The browser counts the spacing after the last letter when it anchors the text.
      const share = { start: 0, middle: 0.5, end: 1 }[font.anchor] ?? 0;
      text.setAttribute("x", String(numberAttr(text, "x") - spacing * share));
      text.removeAttribute("letter-spacing");
    }
    if (text.getAttribute("dominant-baseline") === "central") {
      // Browsers put "central" halfway between the font's ascent and descent.
      const metrics = measureText(text.textContent, font.family, font.size, font.weight);
      const drop = (metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2;
      text.setAttribute("y", String(numberAttr(text, "y") + drop));
      text.removeAttribute("dominant-baseline");
    }
  }
  return copy;
}

/**
 * Splits the text into runs; each run starts with a `dx` that moves it from where plain
 * advances would put it to where the browser draws it (kerning and letter spacing).
 * A run never starts with a space, since svg2pdf drops leading spaces of a run.
 */
function placeRuns(text: SVGTextElement, font: TextFont, spacing: number): void {
  const chars = splitGraphemes(text.textContent);
  const width = (value: string): number => textWidth(value, font.family, font.size, font.weight);
  const runs: { text: string; dx: number }[] = [];
  let prefix = "";
  let count = 0;
  /** Where svg2pdf will put the next character. */
  let placed = 0;
  for (const char of chars) {
    // Width up to and including this character, minus its own advance: kerning included.
    const target = width(prefix + char) - width(char) + spacing * count;
    const dx = target - placed;
    const last = runs.at(-1);
    if (last && (/\s/.test(char) || Math.abs(dx) < 0.05)) {
      last.text += char;
      placed += width(char);
    } else {
      runs.push({ text: char, dx: last ? dx : 0 });
      placed = target + width(char);
    }
    prefix += char;
    count++;
  }
  if (runs.length < 2) return;
  text.replaceChildren(
    ...runs.map((run) => {
      const span = document.createElementNS(SVG_NS, "tspan");
      if (run.dx) span.setAttribute("dx", String(run.dx));
      span.textContent = run.text;
      return span;
    }),
  );
}

interface TextFont {
  family: string;
  size: number;
  weight: number;
  anchor: string;
}

function textFont(text: SVGTextElement): TextFont {
  const inherited = (name: string): string | null =>
    text.closest(`[${name}]`)?.getAttribute(name) ?? null;
  return {
    family: inherited("font-family") ?? "",
    size: Number(inherited("font-size") ?? 16),
    weight: Number(inherited("font-weight") ?? 400),
    anchor: inherited("text-anchor") ?? "start",
  };
}

const numberAttr = (element: Element, name: string): number =>
  Number(element.getAttribute(name) ?? 0);
