# Kuita

Kuita makes receipts (kuitansi) as PNG or PDF, online or offline. It is a static web app: data stays in the browser and nothing is sent to a server. The interface is in Indonesian.

## Features

- Form with a live receipt preview; the amount in words (terbilang) is written automatically.
- Automatic receipt numbers (`001/KUI/XII/2026`) with an editable code, restarting each year.
- Signature drawn by mouse or finger, or uploaded; stamp uploaded. Solid backgrounds are made transparent, and both can be moved and resized on the preview.
- One template with two colour variants, each with its own design.
- Download as PNG (transparent outside the frame) or PDF, both sharp at any size.
- History stored in the browser (IndexedDB): reopen, download again or delete.
- Backup to a single `.json` file and import it on another browser without losing existing data.
- Installable PWA that works offline.

## Built with

Svelte 5, TypeScript and Vite; Tailwind CSS v4; Bits UI for dialogs, menus and the date picker; jsPDF and svg2pdf.js for PDF export; vite-plugin-pwa for offline support.

## Development

Requires Node.js 22 or newer.

```sh
npm install
npm run dev      # dev server at http://localhost:5173/
npm run build    # production build in dist/
npm run preview  # serve the production build locally
npm run check    # Svelte and TypeScript type check
npm run lint     # ESLint and Prettier check
npm run format   # apply Prettier
npm test         # unit tests (Vitest)
```

## Structure

```
src/
  app.css            Tailwind entry, fonts, design tokens
  main.ts            loads receipt fonts, registers the service worker, mounts the app
  App.svelte         app shell: tabs, preview and actions
  lib/
    artwork/         signature and stamp processing: strokes, bounds, background removal
    components/      UI components
      form/          receipt form fields and signature pad
      history/       history list and backup menu
      look/          template and colour picker
      overlay/       dialogs, menus and toasts
      preview/       receipt preview; signature and stamp move and resize here
    editor/          editor state, receipt numbering, dates, history search
    export/          PNG and PDF export, backup file
    i18n/            user-visible text and language-specific formats (Indonesian first)
    pwa/             service worker updates and install hint
    storage/         IndexedDB storage and autosave
    templates/       receipt templates as SVG Svelte components, text fitting
      classic/       first template; each colour is its own design variant
```

Receipt templates use inline SVG attributes only (no Tailwind classes), so PNG and PDF exports match the preview.

## Fonts

Plus Jakarta Sans (UI), Noto Serif and Kalam (receipt) are bundled under the SIL Open Font License; see `src/assets/fonts/OFL.txt`.

## License

MIT © Aditya Eko Saputro. See `LICENSE`.
