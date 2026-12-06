import { describe, expect, it } from "vitest";
import type { SavedReceipt } from "$lib/editor/editor.svelte";
import { createBackup, mergeReceipts, parseBackup } from "./backup-file";

const DESIGNS = {
  classic: {
    colors: ["blue", "brown"],
    artwork: {
      signature: { x: 1483, y: 681 },
      stamp: { x: 1397, y: 680 },
      area: { x1: 220, y1: 70, x2: 1690, y2: 830 },
    },
  },
};

function receipt(overrides: Partial<SavedReceipt> = {}): SavedReceipt {
  return {
    id: "a",
    title: "KUITANSI",
    number: "001/KUI/XII/2026",
    from: "Budi",
    amount: 150_000,
    purpose: "Sewa",
    city: "Yogyakarta",
    date: "2026-12-05",
    receiver: "Siti",
    numberAuto: true,
    sequence: 1,
    templateId: "classic",
    colorId: "blue",
    signature: { kind: "path", d: "M0 0L10 10", width: 10 },
    signaturePlacement: { dx: 0, dy: 0, scale: 1 },
    stamp: null,
    stampPlacement: { dx: 4, dy: -2, scale: 1.2 },
    createdAt: 1000,
    updatedAt: 1000,
    ...overrides,
  };
}

const fileText = (receipts: unknown[], extra: Record<string, unknown> = {}): string =>
  JSON.stringify({
    ...createBackup({ code: "KUI", counters: { 2026: 1 }, receipts: [] }),
    receipts,
    ...extra,
  });

describe("parseBackup", () => {
  it("reads back what createBackup wrote", () => {
    const backup = createBackup(
      { code: "INV", counters: { 2026: 7 }, receipts: [receipt()] },
      new Date("2026-12-05T10:00:00Z"),
    );
    expect(parseBackup(JSON.stringify(backup), DESIGNS)).toEqual(backup);
  });

  it("rejects text that is not a Kuita backup", () => {
    expect(parseBackup("not json", DESIGNS)).toBeNull();
    expect(parseBackup("[]", DESIGNS)).toBeNull();
    expect(parseBackup(fileText([], { app: "other" }), DESIGNS)).toBeNull();
    expect(parseBackup(fileText([], { version: 2 }), DESIGNS)).toBeNull();
    expect(parseBackup(fileText([], { counters: { 2026: "x" } }), DESIGNS)).toBeNull();
  });

  it("rejects a code the number field could not hold", () => {
    for (const code of ["", " KUI", "A/B", "X".repeat(17)]) {
      expect(parseBackup(fileText([], { code }), DESIGNS)).toBeNull();
    }
    expect(parseBackup(fileText([], { code: "X".repeat(16) }), DESIGNS)).not.toBeNull();
  });

  it("rejects a file that repeats a receipt id", () => {
    const twice = [receipt(), receipt({ from: "Lain", updatedAt: 2000 })];
    expect(parseBackup(fileText(twice), DESIGNS)).toBeNull();
  });

  it("rejects the whole file when one receipt is malformed", () => {
    const broken = [
      { ...receipt(), amount: "150000" },
      { ...receipt(), colorId: "green" },
      { ...receipt(), sequence: null },
      { ...receipt(), date: "5 Desember 2026" },
      { ...receipt(), date: "2026-13-05" },
      { ...receipt(), date: "2026-02-31" },
      { ...receipt(), amount: 1_000_000_000_000 },
      { ...receipt(), purpose: "x".repeat(121) },
      { ...receipt(), number: "x".repeat(31), numberAuto: false, sequence: null },
      { ...receipt(), templateId: "toString" },
      {
        ...receipt(),
        stamp: { kind: "image", src: "https://example.com/a.png", width: 1, height: 1 },
      },
      { ...receipt(), signaturePlacement: { dx: 0, dy: 0, scale: 0 } },
    ];
    for (const value of broken) {
      expect(parseBackup(fileText([receipt({ id: "ok" }), value]), DESIGNS)).toBeNull();
    }
  });

  it("keeps artwork within the area and scale the preview allows", () => {
    const parsed = parseBackup(
      fileText([
        receipt({
          signaturePlacement: { dx: 99_999, dy: -99_999, scale: 50 },
          stampPlacement: { dx: 0, dy: 0, scale: 0.1 },
        }),
      ]),
      DESIGNS,
    );
    expect(parsed?.receipts[0]?.signaturePlacement).toEqual({ dx: 207, dy: -611, scale: 2.5 });
    expect(parsed?.receipts[0]?.stampPlacement).toEqual({ dx: 0, dy: 0, scale: 0.4 });
  });

  it("accepts a leap day and an automatic number longer than the field", () => {
    const leap = receipt({ date: "2028-02-29", number: "1000/ABCDEFGHIJKLMNOP/VIII/2028" });
    expect(parseBackup(fileText([leap]), DESIGNS)?.receipts).toEqual([leap]);
  });

  it("drops unknown properties", () => {
    const parsed = parseBackup(fileText([{ ...receipt(), extra: "x" }]), DESIGNS);
    expect(parsed?.receipts[0]).toEqual(receipt());
  });

  it("accepts a manual number without a sequence", () => {
    const manual = receipt({ number: "A-17", numberAuto: false, sequence: null });
    expect(parseBackup(fileText([manual]), DESIGNS)?.receipts).toEqual([manual]);
  });
});

describe("mergeReceipts", () => {
  it("adds new receipts and keeps the list newest first", () => {
    const local = [receipt({ id: "b", createdAt: 2000 })];
    const result = mergeReceipts(local, [
      receipt({ id: "a" }),
      receipt({ id: "c", createdAt: 3000 }),
    ]);
    expect(result.history.map((entry) => entry.id)).toEqual(["c", "b", "a"]);
    expect(result.added).toEqual(new Set(["a", "c"]));
    expect([result.replaced.size, result.skipped]).toEqual([0, 0]);
  });

  it("skips the same receipt with the same content, whatever the key order", () => {
    const { id, ...rest } = receipt();
    const result = mergeReceipts([receipt()], [{ ...rest, id }]);
    expect([result.added.size, result.replaced.size, result.skipped]).toEqual([0, 0, 1]);
  });

  it("skips the same content saved again later", () => {
    const result = mergeReceipts([receipt()], [receipt({ updatedAt: 2000 })]);
    expect([result.added.size, result.replaced.size, result.skipped]).toEqual([0, 0, 1]);
  });

  it("keeps whichever version was changed last", () => {
    const local = [receipt({ id: "a", from: "Lama", updatedAt: 2000 })];
    const newer = mergeReceipts(local, [receipt({ id: "a", from: "Baru", updatedAt: 3000 })]);
    expect(newer.history[0]?.from).toBe("Baru");
    expect(newer.replaced).toEqual(new Set(["a"]));

    const older = mergeReceipts(local, [receipt({ id: "a", from: "Baru", updatedAt: 1500 })]);
    expect(older.history[0]?.from).toBe("Lama");
    expect([older.replaced.size, older.skipped]).toEqual([0, 1]);
  });

  it("counts added receipts whose number another receipt uses", () => {
    const local = [receipt({ id: "a" })];
    const result = mergeReceipts(local, [
      receipt({ id: "b", from: "Lain" }),
      receipt({ id: "c", number: "002/KUI/XII/2026" }),
      receipt({ id: "d", number: " 001/KUI/XII/2026 ", numberAuto: false, sequence: null }),
    ]);
    expect(result.history).toHaveLength(4);
    expect(result.numberClashes).toBe(2);
  });
});
