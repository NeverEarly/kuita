import { Archive, Check, CircleAlert, Download, FileText, Trash } from "@lucide/svelte";
import { tick } from "svelte";
import { todayIso } from "$lib/editor/dates";
import { editor, type SavedReceipt } from "$lib/editor/editor.svelte";
import {
  backupFileName,
  createBackup,
  parseBackup,
  type KnownDesigns,
  type MergeResult,
} from "$lib/export/backup-file";
import { downloadReceipt, type ExportFormat } from "$lib/export/download-receipt";
import type { PrintableReceipt } from "$lib/export/receipt-svg";
import { reminder } from "$lib/export/reminder.svelte";
import { saveFile } from "$lib/export/save-file";
import { t, type RequiredField } from "$lib/i18n";
import { installHint } from "$lib/pwa/install-hint.svelte";
import { templates } from "$lib/templates";
import { phone, reducedMotion } from "./media.svelte";
import { toasts } from "./overlay/toasts.svelte";

export type Tab = "form" | "look" | "history";

/** Element id of a form field, so dialogs can send focus to it. */
export const fieldId = (field: RequiredField): string => `field-${field}`;

const KNOWN_DESIGNS: KnownDesigns = Object.fromEntries(
  templates.map((template) => [
    template.id,
    { colors: template.colors.map((color) => color.id), artwork: template.artwork },
  ]),
);

/** App-wide UI state and the actions behind the toolbar buttons. */
class AppState {
  tab = $state<Tab>("form");
  /** HP preview sheet. */
  previewOpen = $state(false);
  /** Fields listed in the open validation dialog (U7). */
  missing = $state<RequiredField[]>([]);
  validationOpen = $state(false);
  discardOpen = $state(false);
  #afterDiscard: (() => void) | null = null;

  /** Checks required fields and lists the empty ones in a dialog (K3). */
  requireValid(): boolean {
    this.missing = editor.validate();
    this.validationOpen = this.missing.length > 0;
    return !this.validationOpen;
  }

  save(): boolean {
    if (!this.requireValid()) return false;
    this.#store();
    return true;
  }

  /** Downloading from the form also saves (K6). Called once the format menu passed validation. */
  async download(format: ExportFormat): Promise<void> {
    this.#store(false);
    const saved = editor.editing;
    const { savedAndDone, savedButFailed } = t.ui.downloadMenu;
    if (saved) await this.#export(saved, format, savedAndDone, savedButFailed);
  }

  /** Unduh on a history row: the saved receipt as it is, the form stays untouched (K8). */
  async downloadSaved(entry: SavedReceipt, format: ExportFormat): Promise<void> {
    const { done, failed } = t.ui.downloadMenu;
    await this.#export(entry, format, done, failed);
  }

  /** Opens a saved receipt in the form; the tab stays on Riwayat (K8, K11.12). */
  openReceipt(id: string): void {
    if (id === editor.editingId) {
      this.#offerForm();
      return;
    }
    this.confirmDiscard(() => {
      editor.open(id);
      this.#offerForm();
    });
  }

  /** Called after the user confirmed the delete (U17). */
  deleteReceipt(id: string): void {
    const entry = editor.history.find((saved) => saved.id === id);
    if (!entry) return;
    editor.remove(id);
    reminder.forget(entry);
    toasts.show(t.ui.history.deleted, Trash);
  }

  exportBackup(): void {
    const { history, code, counters } = editor;
    const backup = createBackup({ code, counters: $state.snapshot(counters), receipts: history });
    saveFile(
      new Blob([JSON.stringify(backup)], { type: "application/json" }),
      backupFileName(todayIso()),
    );
    reminder.markExported();
    toasts.show(t.ui.backup.exported(history.length), Download);
  }

  /** Returns null for a file that is not a readable Kuita backup; history stays as it was. */
  async importBackup(file: File): Promise<MergeResult | null> {
    try {
      const backup = parseBackup(await file.text(), KNOWN_DESIGNS);
      if (!backup) return null;
      const result = editor.importBackup(backup);
      reminder.noteImported(result.history.filter((entry) => result.added.has(entry.id)));
      return result;
    } catch (error) {
      console.error(error);
      return null;
    }
  }

  newReceipt(): void {
    this.confirmDiscard(() => {
      editor.reset();
      this.previewOpen = false;
      this.tab = "form";
      if (!phone.current) void this.#focus("from");
    });
  }

  /** Runs `proceed` now, or after the user saves or discards unsaved changes (K6). */
  confirmDiscard(proceed: () => void): void {
    if (!editor.dirty) {
      proceed();
      return;
    }
    this.#afterDiscard = proceed;
    this.discardOpen = true;
  }

  discardChanges(): void {
    this.discardOpen = false;
    this.#runAfterDiscard();
  }

  saveThenContinue(): void {
    this.discardOpen = false;
    if (this.save()) this.#runAfterDiscard();
    else this.#afterDiscard = null;
  }

  /** From the validation dialog: show the form and focus the field. */
  goToField(field: RequiredField): void {
    this.validationOpen = false;
    this.previewOpen = false;
    this.tab = "form";
    void this.#focus(field, true);
  }

  #store(announce = true): void {
    const isNew = editor.save();
    if (announce) toasts.show(t.ui.saved, Check);
    if (!isNew) return;
    installHint.offer();
    if (!reminder.countNewReceipt()) return;
    toasts.offer(t.ui.backup.reminder(reminder.newSinceExport), Archive, {
      label: t.ui.backup.exportNow,
      onClick: () => {
        this.exportBackup();
      },
    });
  }

  /** On HP the form is out of sight, so offer the way to the open receipt. */
  #offerForm(): void {
    const number = editor.editing?.number;
    if (!phone.current || number === undefined) return;
    toasts.show(t.ui.history.opened(number), FileText, {
      actions: [{ label: t.ui.history.toForm, onClick: () => (this.tab = "form") }],
    });
  }

  async #export(
    receipt: PrintableReceipt,
    format: ExportFormat,
    doneText: (format: string) => string,
    failedText: (format: string) => string,
  ): Promise<void> {
    const label = t.ui.downloadMenu[format].label;
    try {
      await downloadReceipt(receipt, format);
      toasts.show(doneText(label), Download);
    } catch (error) {
      console.error(error);
      toasts.show(failedText(label), CircleAlert);
    }
  }

  #runAfterDiscard(): void {
    const proceed = this.#afterDiscard;
    this.#afterDiscard = null;
    proceed?.();
  }

  async #focus(field: RequiredField, scroll = false): Promise<void> {
    await tick();
    const element = document.getElementById(fieldId(field));
    if (!element) return;
    element.focus({ preventScroll: scroll });
    if (!scroll) return;
    element.scrollIntoView({
      block: "center",
      behavior: reducedMotion.current ? "auto" : "smooth",
    });
    flash(element);
  }
}

/** One pulse of the field's error ring, so the eye finds the field a dialog sent it to. */
function flash(element: HTMLElement): void {
  const name = "animate-field-flash";
  element.classList.remove(name);
  // A frame without the class restarts the pulse when the same field is flashed again.
  requestAnimationFrame(() => {
    element.classList.add(name);
  });
  element.addEventListener(
    "animationend",
    () => {
      element.classList.remove(name);
    },
    { once: true },
  );
}

export const app = new AppState();
