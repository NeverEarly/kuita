import type { ClassicColorId } from "$lib/templates/classic/variants";

/** Form fields that must be filled before saving, in form order. */
export type RequiredField =
  "title" | "number" | "from" | "amount" | "purpose" | "city" | "date" | "receiver";

export type ArtworkKind = "signature" | "stamp";

/** Every user-visible string and language-specific format lives behind this shape. */
export interface Locale {
  /** BCP 47 tag for Intl and the date picker. */
  code: string;
  /** First day of the week in the date picker; 0 is Sunday. */
  weekStartsOn: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Whole rupiah with thousands separators, e.g. 2.500.000. */
  formatAmount: (amount: number) => string;
  /** ISO yyyy-mm-dd to the long form printed on receipts. Empty input gives "". */
  formatDate: (isoDate: string) => string;
  /** Spelled-out amount for the "Terbilang" row; amount must be a whole number above 0. */
  amountInWords: (amount: number) => string;

  receipt: {
    defaultTitle: string;
    defaultCode: string;
    numberPrefix: string;
    currency: string;
    fromLabel: string;
    amountLabel: string;
    amountInWordsLabel: string;
    purposeLabel: string;
    receiverRole: string;
    signatureCaption: string;
    stripCaption: string;
  };

  templates: {
    classic: { name: string; colors: Record<ClassicColorId, string> };
  };

  ui: {
    appName: string;
    sectionsLabel: string;
    tabs: { form: string; look: string; history: string };
    privacy: string;
    close: string;
    cancel: string;

    toolbar: {
      newReceipt: string;
      newReceiptHint: string;
      save: string;
      saveHint: string;
      download: string;
      preview: string;
    };
    status: { unsaved: string; unsavedHint: string; saved: string };
    storage: { unavailable: string; writeFailed: string };
    editing: (number: string) => string;

    fields: Record<RequiredField | ArtworkKind, string>;
    optional: string;
    purposeCount: (length: number, max: number) => string;

    number: {
      auto: string;
      manual: string;
      useAuto: string;
      helpAuto: (code: string) => string;
      helpManual: string;
      duplicate: string;
      codeChanged: (code: string) => string;
      onlyThis: string;
    };

    date: { choose: string; previousMonth: string; nextMonth: string; today: string };

    artwork: {
      none: string;
      draw: string;
      drawHint: string;
      upload: string;
      uploadHint: string;
      replace: string;
      remove: string;
      replaceLabel: (kind: string) => string;
      removeLabel: (kind: string) => string;
      /** Lower-case nouns for running text. */
      nouns: Record<ArtworkKind, string>;
      moveHint: string;
      wrongFileType: string;
    };

    drawPad: {
      title: string;
      undo: string;
      clear: string;
      clearAll: string;
      guide: string;
      use: string;
    };

    backgroundRemoval: {
      title: string;
      intro: (noun: string) => string;
      before: string;
      after: string;
      sensitivity: string;
      nothingLeft: (noun: string) => string;
      use: string;
    };

    validation: { title: string; intro: string };
    unsaved: { title: string; body: string; discard: string; saveFirst: string };
    saved: string;

    downloadMenu: {
      title: string;
      png: { label: string; hint: string };
      pdf: { label: string; hint: string };
    };
  };

  /** Filler content for template thumbnails. */
  sample: {
    from: string;
    purpose: string;
    city: string;
    receiver: string;
  };
}
