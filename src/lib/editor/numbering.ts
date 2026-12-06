/*
 * Receipt numbers look like 023/KUI/XII/2026: sequence / code / Roman month / year (K4).
 * Sequences restart every year, whatever the code (K11.4).
 */

import { LIMITS } from "./rules";

const ROMAN_MONTHS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

const romanMonth = (month: number): string => ROMAN_MONTHS[month - 1] ?? "";
const padSequence = (sequence: number): string => String(sequence).padStart(3, "0");

export function formatNumber(sequence: number, code: string, year: number, month: number): string {
  return `${padSequence(sequence)}/${code}/${romanMonth(month)}/${year}`;
}

/**
 * Longest code that keeps every automatic number with a three-digit sequence within the number
 * field, whatever the month: the other parts are at most "000//VIII/0000".
 */
const MAX_CODE_LENGTH = LIMITS.number - "000//VIII/0000".length;

/** A code the number field could have produced: trimmed, not empty, without "/", and fitting. */
export function isValidCode(code: string): boolean {
  return (
    code !== "" && code === code.trim() && !code.includes("/") && code.length <= MAX_CODE_LENGTH
  );
}

/** The form a number is compared in, so numbers that look the same count as the same (U2). */
export const normalizeNumber = (number: string): string => number.trim();

/** The segments of a number in the K4 shape, each trimmed, or null for any other number. */
export function parseNumber(
  number: string,
): { sequence: string; code: string; month: string; year: string } | null {
  const parts = number.split("/").map((part) => part.trim());
  if (parts.length !== 4) return null;
  const [sequence = "", code = "", month = "", year = ""] = parts;
  return { sequence, code, month, year };
}

/** True when a number in the K4 shape uses this sequence in this year, whatever its code (K11.4). */
export function usesSequence(number: string, sequence: number, year: number): boolean {
  const parts = parseNumber(number);
  return (
    parts !== null &&
    /^\d+$/.test(parts.sequence) &&
    Number(parts.sequence) === sequence &&
    parts.year === String(year)
  );
}

/**
 * The next free sequence for a year: one above the highest saved one (deleted numbers are
 * not reused, U1), skipping sequences that are already taken, for example typed by hand (U2).
 */
export function nextSequence(lastSequence: number, isTaken: (sequence: number) => boolean): number {
  let sequence = lastSequence + 1;
  while (isTaken(sequence)) sequence++;
  return sequence;
}

/**
 * When the typed number differs from the automatic one only in its code segment, returns that
 * code (trimmed, possibly empty). Returns null for any other edit, which makes the number manual.
 */
export function editedCode(
  typed: string,
  sequence: number,
  year: number,
  month: number,
): string | null {
  const parts = parseNumber(typed);
  const same =
    parts !== null &&
    parts.sequence === padSequence(sequence) &&
    parts.month === romanMonth(month) &&
    parts.year === String(year);
  return same ? parts.code : null;
}
