# Kuita

Kuita makes receipts (kuitansi) as PNG or PDF, online or offline. It is a static web app: data stays in the browser and nothing is sent to a server.

## Development

Requires Node.js 22 or newer.

```sh
npm install
npm run dev      # dev server at http://localhost:5173/
npm run build    # production build in dist/
npm run check    # Svelte and TypeScript type check
npm run lint     # ESLint and Prettier check
npm run format   # apply Prettier
npm test         # unit tests (Vitest)
```

## Structure

```
src/
  app.css            Tailwind entry, fonts, design tokens
  main.ts            loads receipt fonts, then mounts the app
  lib/
    i18n/            user-visible text and language-specific formats (Indonesian first)
    templates/       receipt templates as SVG Svelte components, text fitting
      classic/       first template; each colour is its own design variant
```

Receipt templates use inline SVG attributes only (no Tailwind classes), so PNG and PDF exports match the preview.

## Fonts

Plus Jakarta Sans (UI), Noto Serif and Kalam (receipt) are bundled under the SIL Open Font License; see `src/assets/fonts/OFL.txt`.

## License

MIT © Aditya Eko Saputro. See `LICENSE`.
