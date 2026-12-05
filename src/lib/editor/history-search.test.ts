import { describe, expect, it } from "vitest";
import { matchesQuery } from "./history-search";

const entry = {
  from: "Budi Santoso",
  number: "023/KUI/XII/2026",
  purpose: "Sewa kamar kos nomor 4",
  amount: 2_500_000,
};

describe("matchesQuery", () => {
  it("matches everything for an empty query", () => {
    expect(matchesQuery(entry, "  ")).toBe(true);
  });

  it("matches name, number, and purpose ignoring case", () => {
    expect(matchesQuery(entry, "budi")).toBe(true);
    expect(matchesQuery(entry, "kui/xii")).toBe(true);
    expect(matchesQuery(entry, "KAMAR")).toBe(true);
    expect(matchesQuery(entry, "siti")).toBe(false);
  });

  it("matches the amount with or without separators and Rp", () => {
    expect(matchesQuery(entry, "2.500.000")).toBe(true);
    expect(matchesQuery(entry, "Rp 2500000")).toBe(true);
    expect(matchesQuery(entry, "500")).toBe(true);
    expect(matchesQuery(entry, "3.000.000")).toBe(false);
  });

  it("ignores rupiah decimals in an amount query", () => {
    expect(matchesQuery(entry, "Rp 2.500.000,00")).toBe(true);
    expect(matchesQuery(entry, "2.500.000,")).toBe(true);
    expect(matchesQuery(entry, "2,500")).toBe(true);
  });

  it("does not read text with letters as an amount", () => {
    expect(matchesQuery(entry, "kos 25")).toBe(false);
  });
});
