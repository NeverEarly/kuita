import { quintOut } from "svelte/easing";
import { fade, fly, slide, type TransitionConfig } from "svelte/transition";
import { reducedMotion } from "./media.svelte";

/* Svelte transitions for elements that Bits UI does not manage; CSS overlays use the
   motion-* utilities in app.css. Durations match those utilities. */

const ARRIVE_MS = 240;
const LEAVE_MS = 160;

/** Scrim behind a menu or picker sheet. */
export function scrimIn(node: Element): TransitionConfig {
  return fade(node, { duration: 220 });
}
export function scrimOut(node: Element): TransitionConfig {
  return fade(node, { duration: LEAVE_MS });
}

/** Rises a little into place (toasts); a fade with reduced motion. */
export function rise(node: Element): TransitionConfig {
  return reducedMotion.current
    ? fade(node, { duration: ARRIVE_MS })
    : fly(node, { y: 16, duration: ARRIVE_MS, easing: quintOut });
}

/** Fades out. */
export function leave(node: Element): TransitionConfig {
  return fade(node, { duration: LEAVE_MS });
}

/** Closes up the space a removed row leaves; skipped when `enabled` is false. */
export function collapse(node: Element, { enabled = true } = {}): TransitionConfig {
  if (!enabled) return { duration: 0 };
  return reducedMotion.current
    ? fade(node, { duration: LEAVE_MS })
    : slide(node, { duration: 220, easing: quintOut });
}

/** Duration for `animate:flip` when neighbours move into a freed spot. */
export const flipDuration = (): number => (reducedMotion.current ? 0 : 220);
