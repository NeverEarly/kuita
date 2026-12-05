/** What the history search looks at (U16). */
export interface Searchable {
  from: string;
  number: string;
  purpose: string;
  amount: number;
}

/** A query made of digits and separators, optionally after "Rp", is read as an amount. */
const AMOUNT_QUERY = /^(rp\.?\s*)?[\d.,\s]+$/;

/**
 * True when the receipt matches the query by name, number, or purpose (ignoring case), or,
 * for an amount query such as "2.500.000", by its amount digits.
 */
export function matchesQuery(entry: Searchable, query: string): boolean {
  const text = query.trim().toLowerCase();
  if (!text) return true;
  if ([entry.from, entry.number, entry.purpose].some((v) => v.toLowerCase().includes(text))) {
    return true;
  }
  // Amounts are whole rupiah, so decimals such as ",00" are dropped before taking the digits.
  const digits = text.replace(/,\d{0,2}$/, "").replace(/\D/g, "");
  return AMOUNT_QUERY.test(text) && digits !== "" && String(entry.amount).includes(digits);
}
