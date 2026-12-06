import { SvelteSet } from "svelte/reactivity";
import { t, type ArtworkKind, type RequiredField } from "$lib/i18n";
import {
  NO_OFFSET,
  templateById,
  type Artwork,
  type ColorId,
  type Placement,
  type ReceiptData,
  type TemplateId,
} from "$lib/templates";
import { todayIso, dateParts } from "./dates";
import type { BackupFile, MergeResult } from "$lib/export/backup-file";
import { mergeReceipts } from "$lib/export/backup-file";
import {
  editedCode,
  formatNumber,
  isValidCode,
  nextSequence,
  normalizeNumber,
  parseNumber,
  usesSequence,
} from "./numbering";
import { newestFirst } from "./rules";

export const REQUIRED_FIELDS: readonly RequiredField[] = [
  "title",
  "number",
  "from",
  "amount",
  "purpose",
  "city",
  "date",
  "receiver",
];

export interface FormValues {
  title: string;
  number: string;
  from: string;
  /** Whole rupiah; 0 means empty. */
  amount: number;
  purpose: string;
  city: string;
  /** ISO yyyy-mm-dd. */
  date: string;
  receiver: string;
}

export interface SavedReceipt extends FormValues {
  id: string;
  numberAuto: boolean;
  /** Sequence of an automatic number; null for a manual one. */
  sequence: number | null;
  templateId: TemplateId;
  colorId: ColorId;
  signature: Artwork | null;
  signaturePlacement: Placement;
  stamp: Artwork | null;
  stampPlacement: Placement;
  createdAt: number;
  updatedAt: number;
}

/** Choices that outlast one receipt and are kept between visits. */
export interface EditorSettings {
  code: string;
  counters: Record<number, number>;
  templateId: TemplateId;
  colors: Partial<Record<TemplateId, ColorId>>;
}

/** What unsaved changes are measured against (K11.3). */
interface Baseline {
  text: string;
  signature: Artwork | null;
  stamp: Artwork | null;
}

/** The receipt being edited, kept so a reload does not lose it (U8). */
export interface EditorDraft {
  form: FormValues;
  numberAuto: boolean;
  editingId: string | null;
  signature: Artwork | null;
  signaturePlacement: Placement;
  stamp: Artwork | null;
  stampPlacement: Placement;
  /**
   * Shares its artwork objects with the fields above. IndexedDB keeps shared references
   * within one record, so unchanged artwork still compares equal by identity after a reload.
   */
  baseline: Baseline;
}

/** A code change made in the number field, so the UI can offer to undo it. */
export interface CodeChange {
  code: string;
  previous: string;
  /** The form it was made in; undoing it does nothing once another receipt is open. */
  formId: number;
}

/** The code segment of a number, when it is one the number field could use. */
function usableCode(number: string): string | null {
  const code = parseNumber(number)?.code ?? "";
  return isValidCode(code) ? code : null;
}

/** State of the receipt being edited, plus the saved receipts it is numbered against. */
class Editor {
  form = $state<FormValues>({
    title: "",
    number: "",
    from: "",
    amount: 0,
    purpose: "",
    city: "",
    date: "",
    receiver: "",
  });
  numberAuto = $state(true);
  /** Sequence of the current automatic number. */
  sequence = $state(0);
  /** Code segment for automatic numbers (K4). */
  code = $state(t.receipt.defaultCode);
  /** Highest saved automatic sequence per year. */
  counters = $state<Record<number, number>>({});

  templateId = $state<TemplateId>("classic");
  /** Last colour per template (U13); a template not picked yet has none. */
  colors = $state<Partial<Record<TemplateId, ColorId>>>({});

  signature = $state.raw<Artwork | null>(null);
  stamp = $state.raw<Artwork | null>(null);
  signaturePlacement = $state.raw<Placement>(NO_OFFSET);
  stampPlacement = $state.raw<Placement>(NO_OFFSET);
  /** Artwork chosen for moving in the preview. */
  selectedArtwork = $state<ArtworkKind | null>(null);

  editingId = $state<string | null>(null);
  history = $state.raw<SavedReceipt[]>([]);
  /** Fields flagged by the last failed validation. */
  readonly invalid = new SvelteSet<RequiredField>();

  /** Code typed in the number field, applied when the field is committed. */
  #pendingCode: string | null = null;
  /** Code typed into the open saved receipt since it was loaded; it shows that one (U28). */
  #ownCode: string | null = null;
  /** Changes whenever another receipt is loaded into the form. */
  #formId = 0;
  #baseline = $state.raw<Baseline>({ text: "", signature: null, stamp: null });

  readonly template = $derived(templateById[this.templateId]);
  readonly color = $derived(this.colorFor(this.templateId));
  readonly editing = $derived(this.history.find((entry) => entry.id === this.editingId));

  readonly data: ReceiptData = $derived({
    ...this.form,
    signature: this.signature,
    signaturePlacement: this.signaturePlacement,
    stamp: this.stamp,
    stampPlacement: this.stampPlacement,
  });

  /** User changes not yet saved (K11.3). Artwork is compared by identity, not by its data URL. */
  readonly dirty = $derived(
    this.#snapshot() !== this.#baseline.text ||
      this.signature !== this.#baseline.signature ||
      this.stamp !== this.#baseline.stamp,
  );

  /** A number that another saved receipt already uses (U2). */
  readonly duplicateNumber = $derived(
    normalizeNumber(this.form.number) !== "" && this.#numberTaken(this.form.number),
  );

  constructor() {
    this.reset();
  }

  /** The colour last picked for a template, or its first colour. */
  colorFor(id: TemplateId): ColorId {
    return this.colors[id] ?? templateById[id].colors[0].id;
  }

  /**
   * Loads what an earlier visit kept. A draft without changes is dropped for a fresh receipt,
   * so the date is today and the number follows receipts saved since.
   */
  restore(saved: {
    history: SavedReceipt[];
    settings: EditorSettings | undefined;
    draft: EditorDraft | undefined;
  }): void {
    const { settings, draft } = saved;
    this.history = saved.history.toSorted(newestFirst);
    if (settings) {
      this.code = settings.code;
      this.counters = settings.counters;
      this.templateId = settings.templateId;
      this.colors = settings.colors;
    }
    if (draft) {
      this.form = draft.form;
      this.numberAuto = draft.numberAuto;
      // The receipt may have been deleted in another tab.
      this.editingId = this.history.some((entry) => entry.id === draft.editingId)
        ? draft.editingId
        : null;
      this.#ownCode = this.editingId ? usableCode(draft.form.number) : null;
      this.signature = draft.signature;
      this.signaturePlacement = draft.signaturePlacement;
      this.stamp = draft.stamp;
      this.stampPlacement = draft.stampPlacement;
      this.#baseline = draft.baseline;
      this.#recomputeNumber();
    }
    if (!draft || (!this.dirty && !this.editingId)) this.reset();
  }

  toSettings(): EditorSettings {
    return {
      code: this.code,
      counters: $state.snapshot(this.counters),
      templateId: this.templateId,
      colors: $state.snapshot(this.colors),
    };
  }

  toDraft(): EditorDraft {
    return {
      form: $state.snapshot(this.form),
      numberAuto: this.numberAuto,
      editingId: this.editingId,
      signature: this.signature,
      signaturePlacement: this.signaturePlacement,
      stamp: this.stamp,
      stampPlacement: this.stampPlacement,
      baseline: this.#baseline,
    };
  }

  /** Clears the receipt for the next one (K6); city, receiver, and artwork stay. */
  reset(): void {
    const last = this.history[0];
    this.form = {
      title: t.receipt.defaultTitle,
      number: "",
      from: "",
      amount: 0,
      purpose: "",
      city: this.form.city || last?.city || "",
      date: todayIso(),
      receiver: this.form.receiver || last?.receiver || "",
    };
    this.numberAuto = true;
    this.#pendingCode = null;
    this.#ownCode = null;
    this.#formId++;
    this.editingId = null;
    this.invalid.clear();
    this.selectedArtwork = null;
    this.#recomputeNumber();
    this.#markClean();
  }

  isMissing(field: RequiredField): boolean {
    return field === "amount" ? this.form.amount <= 0 : this.form[field].trim() === "";
  }

  /** True when every required field is filled; flags nothing. */
  isComplete(): boolean {
    return !REQUIRED_FIELDS.some((field) => this.isMissing(field));
  }

  /** Flags empty required fields (U7) and returns them in form order. */
  validate(): RequiredField[] {
    const missing = REQUIRED_FIELDS.filter((field) => this.isMissing(field));
    this.invalid.clear();
    for (const field of missing) this.invalid.add(field);
    return missing;
  }

  /** Red only while a flagged field is still empty. */
  showInvalid(field: RequiredField): boolean {
    return this.invalid.has(field) && this.isMissing(field);
  }

  setDate(isoDate: string): void {
    this.form.date = isoDate;
    this.#recomputeNumber(); // K4: month and year follow the date
  }

  /**
   * Number field input (K4): editing only the code keeps the number automatic and the new
   * code is applied on commit; any other edit makes this number manual.
   */
  inputNumber(value: string): void {
    this.form.number = value;
    if (!this.numberAuto) return;
    const { year, month } = dateParts(this.form.date);
    const code = editedCode(value, this.sequence, year, month);
    if (code === null) this.numberAuto = false;
    this.#pendingCode = code;
  }

  /**
   * Applies a code typed in the number field. An empty code, or one too long for the field,
   * keeps the old one.
   */
  commitNumber(): CodeChange | null {
    const code = this.#pendingCode;
    this.#pendingCode = null;
    if (!this.numberAuto || code === null) return null;
    const usable = isValidCode(code);
    if (usable && this.editingId) this.#ownCode = code;
    const previous = this.code;
    const changed = usable && code !== previous;
    if (changed) this.code = code;
    this.#recomputeNumber();
    return changed ? { code, previous, formId: this.#formId } : null;
  }

  /**
   * "Hanya untuk ini": this number keeps the new code as a manual number; the old code returns.
   * Does nothing once another receipt is open or the code was changed again.
   */
  keepCodeForThisOnly(change: CodeChange): void {
    if (change.formId !== this.#formId || change.code !== this.code) return;
    this.code = change.previous;
    this.numberAuto = false;
  }

  useAutoNumber(): void {
    this.numberAuto = true;
    this.#recomputeNumber();
  }

  setArtwork(kind: ArtworkKind, artwork: Artwork | null): void {
    this[kind] = artwork;
    this.setPlacement(kind, NO_OFFSET);
    if (this.selectedArtwork === kind) this.selectedArtwork = null;
  }

  placement(kind: ArtworkKind): Placement {
    return kind === "signature" ? this.signaturePlacement : this.stampPlacement;
  }

  setPlacement(kind: ArtworkKind, placement: Placement): void {
    if (kind === "signature") this.signaturePlacement = placement;
    else this.stampPlacement = placement;
  }

  /** Loads a saved receipt into the form (K8); Simpan and Unduh then update it (K11.2). */
  open(id: string): void {
    const entry = this.history.find((item) => item.id === id);
    if (!entry) return;
    this.form = {
      title: entry.title,
      number: entry.number,
      from: entry.from,
      amount: entry.amount,
      purpose: entry.purpose,
      city: entry.city,
      date: entry.date,
      receiver: entry.receiver,
    };
    this.numberAuto = entry.numberAuto;
    this.sequence = entry.sequence ?? 0;
    this.templateId = entry.templateId;
    this.colors[entry.templateId] = entry.colorId;
    this.signature = entry.signature;
    this.signaturePlacement = entry.signaturePlacement;
    this.stamp = entry.stamp;
    this.stampPlacement = entry.stampPlacement;
    this.editingId = entry.id;
    this.#pendingCode = null;
    this.#ownCode = null;
    this.#formId++;
    this.invalid.clear();
    this.selectedArtwork = null;
    this.#markClean();
  }

  /** Deletes a saved receipt; deleting the open one clears the form (K11.5). */
  remove(id: string): void {
    this.history = this.history.filter((entry) => entry.id !== id);
    if (this.editingId === id) this.reset();
  }

  /**
   * Adds the receipts of a backup file (K9). Numbering continues after the highest automatic
   * number (K11.4). The file's code is used only while the user has not set one (K11.10).
   */
  importBackup(file: BackupFile): MergeResult {
    const wasDirty = this.dirty;
    const result = mergeReceipts(this.history, file.receipts);
    this.history = result.history;
    for (const [year, sequence] of Object.entries(file.counters)) {
      this.#raiseCounter(Number(year), sequence);
    }
    for (const entry of result.history) {
      if (entry.sequence !== null) this.#raiseCounter(dateParts(entry.date).year, entry.sequence);
    }
    if (this.code === t.receipt.defaultCode) this.code = file.code;

    // The open receipt was changed on another device: show that version unless the form has
    // edits of its own, which the next save keeps.
    if (this.editingId && result.replaced.has(this.editingId) && !wasDirty) {
      this.open(this.editingId);
    } else {
      this.#recomputeNumber();
      if (!wasDirty) this.#markClean();
    }
    return result;
  }

  /** Saves into history; the same receipt keeps one history row (K11.2). Returns true when new. */
  save(): boolean {
    const existing = this.editing;
    // An unchanged receipt keeps its updatedAt, so it cannot win a backup merge over a
    // newer edit made on another device.
    if (existing && !this.dirty) return false;
    // A typed number is kept as it reads, so equal-looking numbers compare equal (U2).
    if (!this.numberAuto) this.form.number = normalizeNumber(this.form.number);
    const now = Date.now();
    const fields = {
      ...$state.snapshot(this.form),
      numberAuto: this.numberAuto,
      sequence: this.numberAuto ? this.sequence : null,
      templateId: this.templateId,
      colorId: this.color,
      signature: this.signature,
      signaturePlacement: this.signaturePlacement,
      stamp: this.stamp,
      stampPlacement: this.stampPlacement,
      updatedAt: now,
    };
    if (existing) {
      this.history = this.history.map((entry) =>
        entry.id === existing.id ? { ...existing, ...fields } : entry,
      );
    } else {
      const entry: SavedReceipt = { id: crypto.randomUUID(), createdAt: now, ...fields };
      this.history = [entry, ...this.history];
      this.editingId = entry.id;
    }
    if (this.numberAuto) this.#raiseCounter(dateParts(this.form.date).year, this.sequence);
    this.#markClean();
    return !existing;
  }

  #raiseCounter(year: number, sequence: number): void {
    this.counters[year] = Math.max(this.counters[year] ?? 0, sequence);
  }

  #recomputeNumber(): void {
    if (!this.numberAuto || !this.form.date) return;
    const { year, month } = dateParts(this.form.date);
    const entry = this.editing;
    // K11.4: an opened automatic receipt keeps its sequence unless its year changes.
    if (entry?.numberAuto && entry.sequence !== null && dateParts(entry.date).year === year) {
      // It also keeps its own code: a code change applies to later receipts (U28).
      this.sequence = entry.sequence;
      const code = this.#ownCode ?? usableCode(entry.number) ?? this.code;
      this.form.number = formatNumber(entry.sequence, code, year, month);
      return;
    }
    const others = this.#others();
    this.sequence = nextSequence(this.counters[year] ?? 0, (sequence) =>
      others.some((other) => usesSequence(other.number, sequence, year)),
    );
    this.form.number = formatNumber(this.sequence, this.code, year, month);
  }

  #numberTaken(number: string): boolean {
    const key = normalizeNumber(number);
    return this.#others().some((entry) => normalizeNumber(entry.number) === key);
  }

  /** Saved receipts other than the open one. */
  #others(): SavedReceipt[] {
    return this.history.filter((entry) => entry.id !== this.editingId);
  }

  #snapshot(): string {
    return JSON.stringify([
      this.form,
      this.numberAuto,
      this.templateId,
      this.color,
      this.signaturePlacement,
      this.stampPlacement,
    ]);
  }

  #markClean(): void {
    this.#baseline = { text: this.#snapshot(), signature: this.signature, stamp: this.stamp };
  }
}

export const editor = new Editor();
