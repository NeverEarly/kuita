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
