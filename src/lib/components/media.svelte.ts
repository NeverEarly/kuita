import { MediaQuery } from "svelte/reactivity";

/** Phone layout; matches the `hp:` variant in app.css. */
export const phone = new MediaQuery("(width < 760px)");
