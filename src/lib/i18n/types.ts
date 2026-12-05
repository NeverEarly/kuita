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
  /** Amount with its currency for running text, e.g. Rp2.500.000. */
  formatMoney: (amount: number) => string;
  /** ISO yyyy-mm-dd to the long form printed on receipts. Empty input gives "". */
  formatDate: (isoDate: string) => string;
  /** ISO yyyy-mm-dd with a short month name, e.g. 2 Okt 2026. */
  formatShortDate: (isoDate: string) => string;
  /** Month heading in the history list, e.g. Desember 2026. */
  formatMonth: (isoDate: string) => string;
  /** Day of the month in the history list, e.g. 5. */
  formatDay: (isoDate: string) => string;
  /** Short weekday name of an ISO yyyy-mm-dd date. */
  weekdayShort: (isoDate: string) => string;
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
    /** Start of downloaded file names, e.g. kuitansi-023-KUI-XII-2026.png. */
    fileName: string;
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
    /** Puts off a suggestion: install, update, backup. */
    later: string;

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
    install: { hint: string; iosHint: string; install: string; ok: string };
    update: { available: string; reload: string };
    editing: (number: string) => string;

    fields: Record<RequiredField | ArtworkKind, string>;
    /** Headings over the form groups; the first group (title, number) has none. */
    groups: { payment: string; receiver: string };
    optional: string;
    /** Character counter beside a multiline field's label. */
    charCount: (length: number, max: number) => string;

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
      /** Shown under the name once the artwork is set. */
      placed: string;
      draw: string;
      drawHint: string;
      upload: string;
      uploadHint: string;
      replace: string;
      replaceLabel: (kind: string) => string;
      removeLabel: (kind: string) => string;
      /** Lower-case nouns for running text. */
      nouns: Record<ArtworkKind, string>;
      moveHint: string;
      wrongFileType: string;
      unreadableImage: string;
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

    look: { templates: string; colors: string; colorCount: (count: number) => string };

    history: {
      searchLabel: string;
      searchPlaceholder: string;
      emptyTitle: string;
      emptyBody: string;
      noMatchTitle: string;
      noMatchBody: (query: string) => string;
      /** Read by screen readers after the open row. */
      openNow: string;
      actionsLabel: (number: string) => string;
      deleteLabel: (number: string) => string;
      delete: string;
      opened: (number: string) => string;
      toForm: string;
      deleteTitle: string;
      deleteBody: string;
      /** Added when the receipt being deleted is open in the form with unsaved edits. */
      deleteDiscards: string;
      deleted: string;
    };

    backup: {
      title: string;
      buttonHint: string;
      nothingToExport: string;
      /** "10 kuitansi" is set in bold, followed by `notExported`. */
      count: (count: number) => string;
      notExported: string;
      lastExport: (date: string) => string;
      neverExported: string;
      export: { label: string; hint: string };
      import: { label: string; hint: string };
      exported: (count: number) => string;
      reminder: (count: number) => string;
      exportNow: string;
      importDone: string;
      added: string;
      updated: string;
      skipped: string;
      importNote: string;
      /** Imported receipts whose number another receipt already uses (U2). */
      numberClashes: (count: number) => string;
      importFailed: string;
      importFailedBody: string;
    };

    downloadMenu: {
      title: string;
      png: { label: string; hint: string };
      pdf: { label: string; hint: string };
      /** HP row menu entry, e.g. "Unduh PNG". */
      asFormat: (format: string) => string;
      /** Accessible name of a history row's download button. */
      rowLabel: (number: string) => string;
      savedAndDone: (format: string) => string;
      done: (format: string) => string;
      failed: (format: string) => string;
      /** Download from the form: the receipt was saved before the file failed. */
      savedButFailed: (format: string) => string;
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
