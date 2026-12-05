/*
 * The history backup file (K9, U30): one JSON file with every saved receipt, including its
 * signature, stamp, template, and colour, plus the number code and counters (U28).
 */

import type { SavedReceipt } from "$lib/editor/editor.svelte";
import type { ColorId, TemplateId } from "$lib/templates";

const APP_MARK = "kuita";
const FORMAT_VERSION = 1;

export interface BackupFile {
  app: typeof APP_MARK;
  version: typeof FORMAT_VERSION;
  /** ISO timestamp. */
  exportedAt: string;
  code: string;
  counters: Record<number, number>;
  receipts: SavedReceipt[];
}

/** Colour ids each template offers, so imported receipts only name designs that exist. */
export type KnownDesigns = Readonly<Record<string, readonly string[]>>;

export function createBackup(
  content: Pick<BackupFile, "code" | "counters" | "receipts">,
  now = new Date(),
): BackupFile {
  return { app: APP_MARK, version: FORMAT_VERSION, exportedAt: now.toISOString(), ...content };
}

export const backupFileName = (isoDate: string): string => `${APP_MARK}-${isoDate}.json`;

/**
 * Reads a backup file. Returns null when the text is not JSON, not from Kuita, of an unknown
 * version, or holds any receipt that does not have the expected shape. Receipts are rebuilt
 * field by field, so unknown properties never reach storage.
 */
export function parseBackup(text: string, designs: KnownDesigns): BackupFile | null {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isRecord(data) || data.app !== APP_MARK || data.version !== FORMAT_VERSION) return null;
  const { exportedAt, code, counters, receipts } = data;
  if (typeof exportedAt !== "string" || typeof code !== "string") return null;
  const parsedCounters = parseCounters(counters);
  if (!parsedCounters || !Array.isArray(receipts)) return null;
  const parsed: SavedReceipt[] = [];
  for (const value of receipts) {
    const receipt = parseReceipt(value, designs);
    if (!receipt) return null;
    parsed.push(receipt);
  }
  return {
    app: APP_MARK,
    version: FORMAT_VERSION,
    exportedAt,
    code,
    counters: parsedCounters,
    receipts: parsed,
  };
}

export interface MergeResult {
  /** Newest first by creation time. */
  history: SavedReceipt[];
  added: number;
  updated: number;
  skipped: number;
  /** Ids of local receipts that were replaced. */
  replaced: Set<string>;
}

/**
 * Adds imported receipts without removing any (K9). Same id and same content is skipped;
 * same id with different content keeps whichever was changed last.
 */
export function mergeReceipts(
  local: readonly SavedReceipt[],
  incoming: readonly SavedReceipt[],
): MergeResult {
  const byId = new Map(local.map((entry) => [entry.id, entry]));
  const replaced = new Set<string>();
  let added = 0;
  let skipped = 0;
  for (const entry of incoming) {
    const current = byId.get(entry.id);
    if (!current) {
      added++;
    } else if (entry.updatedAt > current.updatedAt && content(entry) !== content(current)) {
      replaced.add(entry.id);
    } else {
      skipped++;
      continue;
    }
    byId.set(entry.id, entry);
  }
  const history = [...byId.values()].sort((a, b) => b.createdAt - a.createdAt);
  return { history, added, updated: replaced.size, skipped, replaced };
}

/**
 * A receipt without its change time, as JSON with object keys sorted, so equal content compares
 * equal whatever the key order. Saving again without edits moves only the change time.
 */
function content(receipt: SavedReceipt): string {
  return JSON.stringify({ ...receipt, updatedAt: 0 }, (_key, inner: unknown) =>
    isRecord(inner) ? Object.fromEntries(Object.entries(inner).sort(byKey)) : inner,
  );
}

const byKey = ([a]: [string, unknown], [b]: [string, unknown]): number => (a < b ? -1 : 1);

/* ------------------------------ Validation ------------------------------ */

type Fields = Record<string, unknown>;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isRecord(value: unknown): value is Fields {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

const isPositiveInteger = (value: unknown): value is number =>
  Number.isSafeInteger(value) && (value as number) > 0;

function parseCounters(value: unknown): Record<number, number> | null {
  if (!isRecord(value)) return null;
  const counters: Record<number, number> = {};
  for (const [year, sequence] of Object.entries(value)) {
    if (!/^\d{4}$/.test(year) || !isPositiveInteger(sequence)) return null;
    counters[Number(year)] = sequence;
  }
  return counters;
}

function parsePlacement(value: unknown): SavedReceipt["signaturePlacement"] | null {
  if (!isRecord(value)) return null;
  const { dx, dy, scale } = value;
  if (!isFiniteNumber(dx) || !isFiniteNumber(dy) || !isFiniteNumber(scale) || scale <= 0) {
    return null;
  }
  return { dx, dy, scale };
}

/** Returns undefined for a malformed artwork, since null means "no artwork". */
function parseArtwork(value: unknown): SavedReceipt["signature"] | undefined {
  if (value === null) return null;
  if (!isRecord(value)) return undefined;
  const { kind, width } = value;
  if (!isFiniteNumber(width) || width <= 0) return undefined;
  if (kind === "path" && typeof value.d === "string") return { kind, d: value.d, width };
  const { src, height } = value;
  // Only embedded images: a backup must not make the app load anything from elsewhere.
  if (
    kind === "image" &&
    typeof src === "string" &&
    src.startsWith("data:image/") &&
    isFiniteNumber(height) &&
    height > 0
  ) {
    return { kind, src, width, height };
  }
  return undefined;
}

/** An automatic number needs its sequence; a manual one has none. Undefined when malformed. */
function parseSequence(numberAuto: unknown, value: unknown): number | null | undefined {
  if (numberAuto === true) return isPositiveInteger(value) ? value : undefined;
  return numberAuto === false && value === null ? null : undefined;
}

const text = (value: unknown): string | null => (typeof value === "string" ? value : null);

function parseReceipt(value: unknown, designs: KnownDesigns): SavedReceipt | null {
  if (!isRecord(value)) return null;
  const { id, amount, date, numberAuto, templateId, colorId, createdAt, updatedAt } = value;
  const sequence = parseSequence(numberAuto, value.sequence);
  const title = text(value.title);
  const number = text(value.number);
  const from = text(value.from);
  const purpose = text(value.purpose);
  const city = text(value.city);
  const receiver = text(value.receiver);
  const signature = parseArtwork(value.signature);
  const stamp = parseArtwork(value.stamp);
  const signaturePlacement = parsePlacement(value.signaturePlacement);
  const stampPlacement = parsePlacement(value.stampPlacement);
  if (
    typeof id !== "string" ||
    id === "" ||
    title === null ||
    number === null ||
    from === null ||
    purpose === null ||
    city === null ||
    receiver === null ||
    !isPositiveInteger(amount) ||
    typeof date !== "string" ||
    !ISO_DATE.test(date) ||
    typeof numberAuto !== "boolean" ||
    sequence === undefined ||
    typeof templateId !== "string" ||
    typeof colorId !== "string" ||
    !designs[templateId]?.includes(colorId) ||
    !isFiniteNumber(createdAt) ||
    !isFiniteNumber(updatedAt) ||
    signature === undefined ||
    stamp === undefined ||
    !signaturePlacement ||
    !stampPlacement
  ) {
    return null;
  }
  return {
    id,
    title,
    number,
    from,
    amount,
    purpose,
    city,
    date,
    receiver,
    numberAuto,
    sequence,
    // Checked against the known designs above.
    templateId: templateId as TemplateId,
    colorId: colorId as ColorId,
    signature,
    signaturePlacement,
    stamp,
    stampPlacement,
    createdAt,
    updatedAt,
  };
}
