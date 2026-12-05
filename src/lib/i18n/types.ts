import type { ClassicColorId } from "$lib/templates/classic/variants";

/** Every user-visible string and language-specific format lives behind this shape. */
export interface Locale {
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

  /** Filler content for template thumbnails. */
  sample: {
    from: string;
    purpose: string;
    city: string;
    receiver: string;
  };
}
