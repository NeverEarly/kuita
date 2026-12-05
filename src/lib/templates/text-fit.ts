let context: CanvasRenderingContext2D | null = null;

export function measureText(text: string, family: string, size: number, weight = 400): TextMetrics {
  context ??= document.createElement("canvas").getContext("2d");
  if (!context) throw new Error("Canvas 2D context is not available");
  context.font = `${weight} ${size}px "${family}"`;
  return context.measureText(text);
}

export function textWidth(text: string, family: string, size: number, weight = 400): number {
  return measureText(text, family, size, weight).width;
}

/** Shrinks a single line until it fits maxWidth, never below minSize. */
export function fitLine(
  text: string,
  family: string,
  size: number,
  minSize: number,
  maxWidth: number,
  weight = 400,
): number {
  let fitted = size;
  while (fitted > minSize && textWidth(text, family, fitted, weight) > maxWidth) fitted -= 0.5;
  return fitted;
}

/**
 * Greedy word wrap with a width per line (the last width repeats).
 * A word wider than its line is split by characters.
 */
function wrap(text: string, family: string, size: number, widths: number[]): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  const widthAt = (line: number) => widths[Math.min(line, widths.length - 1)] ?? 0;
  const fits = (candidate: string) => textWidth(candidate, family, size) <= widthAt(lines.length);
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (fits(candidate)) {
      current = candidate;
      continue;
    }
    if (current) lines.push(current);
    let rest = word;
    while (!fits(rest)) {
      let cut = rest.length - 1;
      while (cut > 1 && !fits(rest.slice(0, cut))) cut--;
      lines.push(rest.slice(0, cut));
      rest = rest.slice(cut);
    }
    current = rest;
  }
  if (current) lines.push(current);
  return lines;
}

/** Largest size (not below minSize) at which text wraps into widths.length lines or fewer. */
export function fitWrapped(
  text: string,
  family: string,
  size: number,
  minSize: number,
  widths: number[],
): { size: number; lines: string[] } {
  let fitted = size;
  let lines = wrap(text, family, fitted, widths);
  while (fitted > minSize && lines.length > widths.length) {
    fitted -= 0.5;
    lines = wrap(text, family, fitted, widths);
  }
  return { size: fitted, lines: lines.slice(0, widths.length) };
}
