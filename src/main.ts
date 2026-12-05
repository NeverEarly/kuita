import { mount } from "svelte";
import "./app.css";
import App from "./App.svelte";
import { RECEIPT_FONT_FACES } from "$lib/templates";

const target = document.getElementById("app");
if (!target) throw new Error("Missing #app element");

// Receipt text is sized by measuring it, so the fonts must be ready before the first render.
await Promise.all(RECEIPT_FONT_FACES.map((face) => document.fonts.load(face)));

mount(App, { target });
