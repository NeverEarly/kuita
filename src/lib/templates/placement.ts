import { ARTWORK_SCALE } from "$lib/artwork/limits";
import type { ArtworkAnchors, Placement, Point } from "./types";

/** Artwork at the template's default spot and size. */
export const NO_OFFSET: Placement = Object.freeze({ dx: 0, dy: 0, scale: 1 });

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/** Keeps the artwork centre inside the template's area and its scale within ARTWORK_SCALE. */
export function clampPlacement(
  placement: Placement,
  anchor: Point,
  area: ArtworkAnchors["area"],
): Placement {
  return {
    dx: clamp(placement.dx, area.x1 - anchor.x, area.x2 - anchor.x),
    dy: clamp(placement.dy, area.y1 - anchor.y, area.y2 - anchor.y),
    scale: clamp(placement.scale, ARTWORK_SCALE.min, ARTWORK_SCALE.max),
  };
}
