import { MediaQuery } from "svelte/reactivity";

/** Phone layout; matches the `hp:` variant in app.css. */
export const phone = new MediaQuery("(width < 760px)");

/** The user asked the system for less motion; movement then becomes a short fade. */
export const reducedMotion = new MediaQuery("(prefers-reduced-motion: reduce)");
