import { fileURLToPath } from "node:url";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";

/**
 * Package a module comes from, or undefined for app code. The last `node_modules/` counts,
 * so nested packages and pnpm's `.pnpm/` store still give the package itself.
 */
const packageOf = (id: string | null): string | undefined =>
  id?.match(/.*node_modules\/(?:@[^/]+\/)?([^/]+)/)?.[1];

export default defineConfig({
  // Relative URLs, so one build works at any path: / on Vercel, /kuita/ on GitHub Pages.
  base: "./",
  plugins: [
    tailwindcss(),
    svelte(),
    VitePWA({
      // A new version waits for the user's "Muat ulang" (U33); registered in main.ts.
      registerType: "prompt",
      injectRegister: false,
      // The icons already match the precache glob below.
      includeManifestIcons: false,
      // U34: the favicon pack's manifest, renamed; icon paths resolve against the manifest.
      manifest: {
        name: "Kuita",
        short_name: "Kuita",
        lang: "id",
        display: "standalone",
        theme_color: "#312E81",
        background_color: "#FFFFFF",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          {
            src: "icon-maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ttf,png,svg,ico}"],
        // jsPDF loads these only for features Kuita does not use.
        globIgnores: ["assets/{html2canvas,dompurify,canvg}-*.js"],
      },
    }),
  ],
  build: {
    rolldownOptions: {
      output: {
        // Lazy vendor chunks are named after their package, so the precache can leave some out.
        chunkFileNames: (chunk) =>
          `assets/${packageOf(chunk.facadeModuleId) ?? "[name]"}-[hash].js`,
      },
    },
  },
  resolve: {
    alias: { $lib: fileURLToPath(new URL("./src/lib", import.meta.url)) },
  },
  test: {
    include: ["src/**/*.test.ts"],
  },
});
