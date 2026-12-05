import { describe, expect, it } from "vitest";
import { receiptFileName } from "./download-receipt";

describe("receiptFileName", () => {
  it("turns slashes of the number into dashes", () => {
    expect(receiptFileName("023/KUI/XII/2026", "png")).toBe("kuitansi-023-KUI-XII-2026.png");
  });

  it("replaces characters file systems refuse and spaces", () => {
    expect(receiptFileName(' A:B*C?"D<E>F|G\\H 1 ', "pdf")).toBe("kuitansi-A-B-C-D-E-F-G-H-1.pdf");
  });

  it("falls back to the bare prefix when nothing is left", () => {
    expect(receiptFileName(" / ", "pdf")).toBe("kuitansi.pdf");
  });
});
