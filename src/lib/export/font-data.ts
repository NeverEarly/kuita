import { RECEIPT_FONTS, type ReceiptFont } from "$lib/templates/fonts";

const cache = new Map<string, Promise<string>>();

/** A receipt font file as base64, read once per session; a failed read is retried next time. */
function fontBase64(font: ReceiptFont): Promise<string> {
  let pending = cache.get(font.url);
  if (!pending) {
    pending = readBase64(font.url);
    cache.set(font.url, pending);
    pending.catch(() => cache.delete(font.url));
  }
  return pending;
}

/** Every receipt font with its file as base64, for embedding in a PNG or PDF. */
export function receiptFontsBase64(): Promise<{ font: ReceiptFont; data: string }[]> {
  return Promise.all(RECEIPT_FONTS.map(async (font) => ({ font, data: await fontBase64(font) })));
}

async function readBase64(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Font ${url} answered ${response.status}`);
  const blob = await response.blob();
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(reader.result as string);
    };
    reader.onerror = () => {
      reject(reader.error ?? new Error(`Font ${url} could not be read`));
    };
    reader.readAsDataURL(blob);
  });
  return dataUrl.slice(dataUrl.indexOf(",") + 1);
}
