import { Check } from "@lucide/svelte";
import { tick } from "svelte";
import { editor } from "$lib/editor/editor.svelte";
import { t, type RequiredField } from "$lib/i18n";
import { phone } from "./media.svelte";
import { toasts } from "./overlay/toasts.svelte";

export type Tab = "form" | "look" | "history";

/** Element id of a form field, so dialogs can send focus to it. */
export const fieldId = (field: RequiredField): string => `field-${field}`;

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
    editor.save();
    toasts.show(t.ui.saved, Check);
    return true;
  }

  /**
   * Downloading from the form also saves (K6). Called once the format menu passed validation.
   * PNG and PDF files come with the export stage; until then the choice only saves.
   */
  download(): void {
    editor.save();
    toasts.show(t.ui.saved, Check);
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

  #runAfterDiscard(): void {
    const proceed = this.#afterDiscard;
    this.#afterDiscard = null;
    proceed?.();
  }

  async #focus(field: RequiredField, scroll = false): Promise<void> {
    await tick();
    const element = document.getElementById(fieldId(field));
    element?.focus({ preventScroll: scroll });
    if (scroll) element?.scrollIntoView({ block: "center", behavior: "smooth" });
  }
}

export const app = new AppState();
