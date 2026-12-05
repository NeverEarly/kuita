import { editor } from "$lib/editor/editor.svelte";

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
}

/** Export reminder (K11.9, U31): browsers may clear site data, so backups matter. */
class ExportReminder {
  lastExportAt = $state<number | null>(null);
  newSinceExport = $state(0);
  #dismissedAt = $state(0);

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
  }

  toRecord(): ReminderRecord {
    return {
      lastExportAt: this.lastExportAt,
      newSinceExport: this.newSinceExport,
      dismissedAt: this.#dismissedAt,
    };
  }

  /** Counts a newly saved receipt. Returns true when it completes a batch worth a reminder. */
  countNewReceipt(): boolean {
    this.newSinceExport++;
    return this.newSinceExport % REMIND_EVERY === 0;
  }

  /** Takes a deleted receipt back out of the count when it was saved after the last export. */
  forget(createdAt: number): void {
    if (this.newSinceExport === 0) return;
    if (this.lastExportAt !== null && createdAt <= this.lastExportAt) return;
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
  }
}

export const reminder = new ExportReminder();
