/*
 * Rules the form and the backup file share. Kept free of runes, so the backup file can use them
 * without loading the editor.
 */

/** Text limits approved with the template design (K11.8). */
export const LIMITS = {
  title: 24,
  number: 30,
  from: 70,
  purpose: 120,
  city: 30,
  receiver: 40,
  /** Whole rupiah (K11.1). */
  amount: 999_999_999_999,
} as const;

/** History order: the receipt created last comes first. */
export const newestFirst = (a: { createdAt: number }, b: { createdAt: number }): number =>
  b.createdAt - a.createdAt;
