import { SvelteSet } from "svelte/reactivity";
import { editor, type SavedReceipt } from "$lib/editor/editor.svelte";

/** K11.9: remind the user to export after this many new receipts. */
export const REMIND_EVERY = 10;

/** What the reminder keeps between visits. */
export interface ReminderRecord {
  /** Time of the last export; null before the first one. */
  lastExportAt: number | null;
  /** New receipts saved since the last export. */
  newSinceExport: number;
  /** `newSinceExport` when the banner was last put off with "Nanti". */
  dismissedAt: number;
  /**
   * Imported receipts created after the last export. They are not in `newSinceExport`, so
   * deleting one must not lower it. Missing in records kept before it was added.
   */
  importedIds?: string[];
}

/** Export reminder (K11.9, U31): browsers may clear site data, so backups matter. */
class ExportReminder {
  lastExportAt = $state<number | null>(null);
  newSinceExport = $state(0);
  #dismissedAt = $state(0);
  readonly #imported = new SvelteSet<string>();

  /** Shown as a dot on the Cadangan button until the next export; moot once history is empty. */
  readonly due = $derived(this.newSinceExport >= REMIND_EVERY && editor.history.length > 0);
  /** The banner returns after each further batch of new receipts. */
  readonly bannerVisible = $derived(
    this.due &&
      Math.floor(this.newSinceExport / REMIND_EVERY) > Math.floor(this.#dismissedAt / REMIND_EVERY),
  );

  restore(record: ReminderRecord | undefined): void {
    if (!record) return;
    this.lastExportAt = record.lastExportAt;
    this.newSinceExport = record.newSinceExport;
    this.#dismissedAt = record.dismissedAt;
    for (const id of record.importedIds ?? []) this.#imported.add(id);
  }

  toRecord(): ReminderRecord {
    return {
      lastExportAt: this.lastExportAt,
      newSinceExport: this.newSinceExport,
      dismissedAt: this.#dismissedAt,
      importedIds: [...this.#imported],
    };
  }

  /** Counts a newly saved receipt. Returns true when it completes a batch worth a reminder. */
  countNewReceipt(): boolean {
    this.newSinceExport++;
    return this.newSinceExport % REMIND_EVERY === 0;
  }

  /** Imported receipts are already backed up elsewhere, so they are not counted as new. */
  noteImported(entries: readonly Pick<SavedReceipt, "id" | "createdAt">[]): void {
    for (const { id, createdAt } of entries) {
      if (this.#afterExport(createdAt)) this.#imported.add(id);
    }
  }

  /** Takes a deleted receipt back out of the count when it was saved here after the last export. */
  forget({ id, createdAt }: Pick<SavedReceipt, "id" | "createdAt">): void {
    if (this.#imported.delete(id)) return;
    if (this.newSinceExport === 0 || !this.#afterExport(createdAt)) return;
    this.newSinceExport--;
    // Keeps "Nanti" within the count, so the banner returns once the count reaches a batch again.
    this.#dismissedAt = Math.min(this.#dismissedAt, this.newSinceExport);
  }

  dismiss(): void {
    this.#dismissedAt = this.newSinceExport;
  }

  markExported(now = Date.now()): void {
    this.lastExportAt = now;
    this.newSinceExport = 0;
    this.#dismissedAt = 0;
    this.#imported.clear();
  }

  #afterExport(createdAt: number): boolean {
    return this.lastExportAt === null || createdAt > this.lastExportAt;
  }
}

export const reminder = new ExportReminder();
