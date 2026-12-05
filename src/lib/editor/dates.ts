const pad2 = (n: number): string => String(n).padStart(2, "0");

/** Today in the device's time zone as ISO yyyy-mm-dd. */
export function todayIso(now = new Date()): string {
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

/** Parts of an ISO yyyy-mm-dd date; the month is 1-12. */
export function dateParts(isoDate: string): { year: number; month: number; day: number } {
  const [year = 0, month = 1, day = 1] = isoDate.split("-").map(Number);
  return { year, month, day };
}

/** True for an ISO yyyy-mm-dd date that exists, so 2026-02-31 and 2026-13-01 are refused. */
export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const { year, month, day } = dateParts(value);
  const date = new Date(0);
  // setUTCFullYear keeps years below 100 as written, unlike the Date constructor.
  date.setUTCFullYear(year, month - 1, day);
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}
