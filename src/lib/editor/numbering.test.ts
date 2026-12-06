import { describe, expect, it } from "vitest";
import {
  editedCode,
  formatNumber,
  isValidCode,
  nextSequence,
  normalizeNumber,
  parseNumber,
  usesSequence,
} from "./numbering";

describe("formatNumber", () => {
  it("pads the sequence and uses a Roman month", () => {
    expect(formatNumber(23, "KUI", 2026, 12)).toBe("023/KUI/XII/2026");
    expect(formatNumber(1, "INV", 2027, 1)).toBe("001/INV/I/2027");
    expect(formatNumber(1234, "KUI", 2026, 4)).toBe("1234/KUI/IV/2026");
  });
});

describe("nextSequence", () => {
  it("continues after the last sequence", () => {
    expect(nextSequence(22, () => false)).toBe(23);
  });

  it("skips taken sequences", () => {
    const taken = new Set([23, 24]);
    expect(nextSequence(22, (n) => taken.has(n))).toBe(25);
  });
});

describe("editedCode", () => {
  it("returns the new code when only the code changed", () => {
    expect(editedCode("023/INV/XII/2026", 23, 2026, 12)).toBe("INV");
    expect(editedCode(" 023 / INV / XII / 2026 ", 23, 2026, 12)).toBe("INV");
  });

  it("returns an empty code when the code was cleared", () => {
    expect(editedCode("023//XII/2026", 23, 2026, 12)).toBe("");
  });

  it("returns null when another segment changed", () => {
    expect(editedCode("024/KUI/XII/2026", 23, 2026, 12)).toBeNull();
    expect(editedCode("023/KUI/XI/2026", 23, 2026, 12)).toBeNull();
    expect(editedCode("023/KUI/XII/2025", 23, 2026, 12)).toBeNull();
    expect(editedCode("023/KUI/XII", 23, 2026, 12)).toBeNull();
    expect(editedCode("A-1", 23, 2026, 12)).toBeNull();
  });
});

describe("parseNumber", () => {
  it("reads the trimmed segments", () => {
    expect(parseNumber(" 023 / INV /XII/2026")).toEqual({
      sequence: "023",
      code: "INV",
      month: "XII",
      year: "2026",
    });
  });

  it("returns null for a number in another shape", () => {
    expect(parseNumber("A-17")).toBeNull();
    expect(parseNumber("023/KUI/XII")).toBeNull();
  });
});

describe("usesSequence", () => {
  it("matches the sequence and year whatever the code and month", () => {
    expect(usesSequence("024/KUI/XII/2026", 24, 2026)).toBe(true);
    expect(usesSequence("024/ABC/XI/2026", 24, 2026)).toBe(true);
    expect(usesSequence(" 24 /ABC/XI/2026", 24, 2026)).toBe(true);
  });

  it("ignores another sequence, another year, and other shapes", () => {
    expect(usesSequence("025/KUI/XII/2026", 24, 2026)).toBe(false);
    expect(usesSequence("024/KUI/XII/2025", 24, 2026)).toBe(false);
    expect(usesSequence("A24/KUI/XII/2026", 24, 2026)).toBe(false);
    expect(usesSequence("A-24", 24, 2026)).toBe(false);
  });
});

describe("normalizeNumber", () => {
  it("drops surrounding spaces only", () => {
    expect(normalizeNumber(" 024/KUI/XII/2026 ")).toBe("024/KUI/XII/2026");
  });
});

describe("isValidCode", () => {
  it("keeps every three-digit automatic number within the field", () => {
    const longest = "X".repeat(16);
    expect(isValidCode(longest)).toBe(true);
    expect(isValidCode(`${longest}X`)).toBe(false);
    expect(formatNumber(999, longest, 2026, 8)).toHaveLength(30);
  });
});
