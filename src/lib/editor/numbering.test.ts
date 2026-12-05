import { describe, expect, it } from "vitest";
import { editedCode, formatNumber, nextSequence, numberCode } from "./numbering";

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

describe("numberCode", () => {
  it("reads the code segment", () => {
    expect(numberCode("023/INV/XII/2026")).toBe("INV");
  });

  it("returns null for a number in another shape", () => {
    expect(numberCode("A-17")).toBeNull();
  });
});
