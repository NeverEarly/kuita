import { Archive, Check, Download, FileText, Trash } from "@lucide/svelte";
import { tick } from "svelte";
import { todayIso } from "$lib/editor/dates";
import { editor } from "$lib/editor/editor.svelte";
import {
  backupFileName,
  createBackup,
  parseBackup,
  type KnownDesigns,
  type MergeResult,
} from "$lib/export/backup-file";
import { reminder } from "$lib/export/reminder.svelte";
import { saveFile } from "$lib/export/save-file";
import { t, type RequiredField } from "$lib/i18n";
import { templates } from "$lib/templates";
import { phone, reducedMotion } from "./media.svelte";
import { toasts } from "./overlay/toasts.svelte";

export type Tab = "form" | "look" | "history";

/** Element id of a form field, so dialogs can send focus to it. */
export const fieldId = (field: RequiredField): string => `field-${field}`;

const KNOWN_DESIGNS: KnownDesigns = Object.fromEntries(
  templates.map((template) => [template.id, template.colors.map((color) => color.id)]),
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

  /**
   * Downloading from the form also saves (K6). Called once the format menu passed validation.
   * PNG and PDF files come with the export stage; until then the choice only saves.
   */
  download(): void {
    this.#store();
  }

  /** Opens a saved receipt in the form; the tab stays on Riwayat (K8, K11.12). */
  openReceipt(id: string): void {
    if (id === editor.editingId) return;
    this.confirmDiscard(() => {
      editor.open(id);
      const number = editor.editing?.number;
      if (!phone.current || number === undefined) return;
      // On HP the form is out of sight, so offer the way there.
      toasts.show(t.ui.history.opened(number), FileText, {
        actions: [{ label: t.ui.history.toForm, onClick: () => (this.tab = "form") }],
      });
    });
  }

  /** Called after the user confirmed the delete (U17). */
  deleteReceipt(id: string): void {
    editor.remove(id);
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
    let text: string;
    try {
      text = await file.text();
    } catch (error) {
      console.error(error);
      return null;
    }
    const backup = parseBackup(text, KNOWN_DESIGNS);
    return backup && editor.importBackup(backup);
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

  #store(): void {
    const isNew = editor.save();
    toasts.show(t.ui.saved, Check);
    if (!isNew || !reminder.countNewReceipt()) return;
    const text = t.ui.backup;
    toasts.show(text.reminder(reminder.newSinceExport), Archive, {
      sticky: true,
      actions: [
        { label: text.later, muted: true },
        {
          label: text.exportNow,
          onClick: () => {
            this.exportBackup();
          },
        },
      ],
    });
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
