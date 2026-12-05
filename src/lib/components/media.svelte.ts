import { MediaQuery } from "svelte/reactivity";

/** Phone layout; matches the `hp:` variant in app.css. */
export const phone = new MediaQuery("(width < 760px)");

/** The user asked the system for less motion; movement then becomes a short fade. */
export const reducedMotion = new MediaQuery("(prefers-reduced-motion: reduce)");

/** No hover, as on phones and tablets: controls shown on hover need another way in. */
export const touch = new MediaQuery("(hover: none)");

/** Opened as an installed app rather than in a browser tab. */
export const standalone = new MediaQuery("(display-mode: standalone)");
