const pad2 = (n: number): string => String(n).padStart(2, "0");

/** Today in the device's time zone as ISO yyyy-mm-dd. */
export function todayIso(now = new Date()): string {
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

/** Year and month (1-12) of an ISO yyyy-mm-dd date. */
export function yearMonth(isoDate: string): { year: number; month: number } {
  const [year = 0, month = 1] = isoDate.split("-").map(Number);
  return { year, month };
}
