/*
 * Background removal for uploaded signatures and stamps (U11), done in the browser.
 * The background colour is sampled from the image border; pixels close to it turn transparent,
 * with a soft edge so stamp ink keeps smooth outlines.
 */

type Rgb = readonly [number, number, number];

const SAMPLE_STEP = 4;
/** Colour distance over which alpha fades from 0 to 255. */
const SOFT_EDGE = 26;
/** Alpha above which a pixel counts as kept when trimming. */
const VISIBLE_ALPHA = 24;

/** Average colour of the image border. */
export function borderColour(image: ImageData): Rgb {
  const { width, height, data } = image;
  let r = 0;
  let g = 0;
  let b = 0;
  let count = 0;
  const add = (x: number, y: number): void => {
    const i = (y * width + x) * 4;
    r += data[i] ?? 0;
    g += data[i + 1] ?? 0;
    b += data[i + 2] ?? 0;
    count++;
  };
  for (let x = 0; x < width; x += SAMPLE_STEP) {
    add(x, 0);
    add(x, height - 1);
  }
  for (let y = 0; y < height; y += SAMPLE_STEP) {
    add(0, y);
    add(width - 1, y);
  }
  return [r / count, g / count, b / count];
}

/** Writes `image` with its background made transparent into `output`; sensitivity is 0-100. */
export function removeBackground(
  image: ImageData,
  background: Rgb,
  sensitivity: number,
  output: ImageData,
): void {
  const threshold = 10 + sensitivity * 1.6;
  const source = image.data;
  const target = output.data;
  for (let i = 0; i < source.length; i += 4) {
    const r = source[i] ?? 0;
    const g = source[i + 1] ?? 0;
    const b = source[i + 2] ?? 0;
    const distance = Math.hypot(r - background[0], g - background[1], b - background[2]);
    const alpha =
      distance <= threshold
        ? 0
        : distance >= threshold + SOFT_EDGE
          ? 255
          : ((distance - threshold) / SOFT_EDGE) * 255;
    target[i] = r;
    target[i + 1] = g;
    target[i + 2] = b;
    target[i + 3] = Math.min(source[i + 3] ?? 255, alpha);
  }
}

/** Bounding box of the visible pixels, or null when everything is transparent. */
export function visibleBounds(
  image: ImageData,
): { x: number; y: number; width: number; height: number } | null {
  const { data, width, height } = image;
  let x0 = width;
  let y0 = height;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if ((data[(y * width + x) * 4 + 3] ?? 0) > VISIBLE_ALPHA) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
    }
  }
  return x1 < 0 ? null : { x: x0, y: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
}
