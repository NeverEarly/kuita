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

/** Longest code the number field can hold: its other parts are at least "000//I/0000". */
const MAX_CODE_LENGTH = LIMITS.number - "000//I/0000".length;

/** A code the number field could have produced: trimmed, not empty, without "/", and fitting. */
export function isValidCode(code: string): boolean {
  return (
    code !== "" && code === code.trim() && !code.includes("/") && code.length <= MAX_CODE_LENGTH
  );
}

/**
 * The next free sequence for a year: one above the highest saved one (deleted numbers are
 * not reused, U1), skipping numbers that are already taken, for example typed by hand (U2).
 */
export function nextSequence(lastSequence: number, isTaken: (sequence: number) => boolean): number {
  let sequence = lastSequence + 1;
  while (isTaken(sequence)) sequence++;
  return sequence;
}

/** The code segment of a number in the K4 shape, or null for any other number. */
export function numberCode(number: string): string | null {
  const parts = number.split("/");
  return parts.length === 4 ? (parts[1] ?? null) : null;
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
  const parts = typed.split("/").map((part) => part.trim());
  if (parts.length !== 4) return null;
  const [seq, code = "", roman, yearText] = parts;
  const same =
    seq === padSequence(sequence) && roman === romanMonth(month) && yearText === String(year);
  return same ? code : null;
}
