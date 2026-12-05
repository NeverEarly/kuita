const UNITS = [
  "",
  "satu",
  "dua",
  "tiga",
  "empat",
  "lima",
  "enam",
  "tujuh",
  "delapan",
  "sembilan",
  "sepuluh",
  "sebelas",
] as const;

function spell(n: number): string {
  if (n < 12) return UNITS[n] ?? "";
  if (n < 20) return `${spell(n - 10)} belas`;
  if (n < 100) return `${spell(Math.floor(n / 10))} puluh ${spell(n % 10)}`;
  if (n < 200) return `seratus ${spell(n - 100)}`;
  if (n < 1000) return `${spell(Math.floor(n / 100))} ratus ${spell(n % 100)}`;
  if (n < 2000) return `seribu ${spell(n - 1000)}`;
  if (n < 1e6) return `${spell(Math.floor(n / 1e3))} ribu ${spell(n % 1e3)}`;
  if (n < 1e9) return `${spell(Math.floor(n / 1e6))} juta ${spell(n % 1e6)}`;
  return `${spell(Math.floor(n / 1e9))} miliar ${spell(n % 1e9)}`;
}

export function amountInWords(amount: number): string {
  // spell() leaves double and trailing spaces where a part is zero.
  const words = `${spell(amount)} rupiah`.replace(/\s+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
