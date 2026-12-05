import { describe, expect, it } from "vitest";
import type { SavedReceipt } from "$lib/editor/editor.svelte";
import { createBackup, mergeReceipts, parseBackup } from "./backup-file";

const DESIGNS = { classic: ["blue", "brown"] };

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

  it("rejects the whole file when one receipt is malformed", () => {
    const broken = [
      { ...receipt(), amount: "150000" },
      { ...receipt(), colorId: "green" },
      { ...receipt(), sequence: null },
      { ...receipt(), date: "5 Desember 2026" },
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
    expect([result.added, result.updated, result.skipped]).toEqual([2, 0, 0]);
  });

  it("skips the same receipt with the same content, whatever the key order", () => {
    const { id, ...rest } = receipt();
    const result = mergeReceipts([receipt()], [{ ...rest, id }]);
    expect([result.added, result.updated, result.skipped]).toEqual([0, 0, 1]);
  });

  it("skips the same content saved again later", () => {
    const result = mergeReceipts([receipt()], [receipt({ updatedAt: 2000 })]);
    expect([result.added, result.updated, result.skipped]).toEqual([0, 0, 1]);
  });

  it("keeps whichever version was changed last", () => {
    const local = [receipt({ id: "a", from: "Lama", updatedAt: 2000 })];
    const newer = mergeReceipts(local, [receipt({ id: "a", from: "Baru", updatedAt: 3000 })]);
    expect(newer.history[0]?.from).toBe("Baru");
    expect(newer.replaced).toEqual(new Set(["a"]));
    expect(newer.updated).toBe(1);

    const older = mergeReceipts(local, [receipt({ id: "a", from: "Baru", updatedAt: 1500 })]);
    expect(older.history[0]?.from).toBe("Lama");
    expect([older.updated, older.skipped]).toEqual([0, 1]);
  });
});
