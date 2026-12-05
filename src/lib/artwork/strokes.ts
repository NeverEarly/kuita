import type { Artwork } from "$lib/templates";
import { round1 } from "$lib/templates/math";
import { ARTWORK_MAX_SIZE } from "./limits";

export type StrokePoint = readonly [x: number, y: number];
export type Stroke = readonly StrokePoint[];

/** Drawing calls for one stroke, so canvas and SVG output share the same smoothing. */
export interface PathSink {
  moveTo: (point: StrokePoint) => void;
  quadTo: (control: StrokePoint, end: StrokePoint) => void;
  lineTo: (point: StrokePoint) => void;
}

/** Smooths a stroke with quadratic curves through the midpoints of its points. */
export function traceStroke(points: Stroke, sink: PathSink): void {
  const [first] = points;
  if (!first) return;
  sink.moveTo(first);
  if (points.length === 1) {
    sink.lineTo([first[0] + 0.1, first[1]]); // a tap still leaves a dot
    return;
  }
  for (let i = 1; i < points.length - 1; i++) {
    const point = points[i];
    const next = points[i + 1];
    if (!point || !next) continue;
    sink.quadTo(point, [(point[0] + next[0]) / 2, (point[1] + next[1]) / 2]);
  }
  const last = points[points.length - 1];
  if (last) sink.lineTo(last);
}

const SIGNATURE_STROKE_WIDTH = 3.4;

/** Turns pad strokes into one SVG path centred on (0, 0) and fitted into the signature box. */
export function strokesToArtwork(strokes: readonly Stroke[]): Artwork {
  const points = strokes.flat();
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const { width, height } = ARTWORK_MAX_SIZE.signature;
  const scale = Math.min(width / Math.max(maxX - minX, 1), height / Math.max(maxY - minY, 1));
  const midX = (minX + maxX) / 2;
  const midY = (minY + maxY) / 2;
  const map = ([x, y]: StrokePoint): string =>
    `${round1((x - midX) * scale)} ${round1((y - midY) * scale)}`;

  let d = "";
  const sink: PathSink = {
    moveTo: (point) => (d += `M${map(point)}`),
    quadTo: (control, end) => (d += `Q${map(control)} ${map(end)}`),
    lineTo: (point) => (d += `L${map(point)}`),
  };
  for (const stroke of strokes) traceStroke(stroke, sink);
  return { kind: "path", d, width: SIGNATURE_STROKE_WIDTH };
}
