import { CircleAlert } from "@lucide/svelte";
import { mount } from "svelte";
import "./app.css";
import App from "./App.svelte";
import { toasts } from "$lib/components/overlay/toasts.svelte";
import { t } from "$lib/i18n";
import { installHint } from "$lib/pwa/install-hint.svelte";
import { registerServiceWorker } from "$lib/pwa/updates";
import { startStorage } from "$lib/storage/autosave.svelte";
import { loadReceiptFonts } from "$lib/templates";

installHint.listen();
registerServiceWorker();

const target = document.getElementById("app");
if (!target) throw new Error("Missing #app element");

// Receipt text is sized by measuring it, so the fonts must be ready before the first render.
// Saved data loads at the same time, so the first render already shows it (K1).
await Promise.all([
  loadReceiptFonts(),
  startStorage((problem) => {
    toasts.show(t.ui.storage[problem], CircleAlert);
  }),
]);

mount(App, { target });
