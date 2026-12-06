import { beforeEach, describe, expect, it } from "vitest";
import { createBackup } from "$lib/export/backup-file";
import { NO_OFFSET, templateById } from "$lib/templates";
import { editor, type SavedReceipt } from "./editor.svelte";

const DATE = "2026-12-06";

function saved(overrides: Partial<SavedReceipt>): SavedReceipt {
  return {
    id: "saved",
    title: "Kuitansi",
    number: "005/ABC/XII/2026",
    from: "Budi",
    amount: 150_000,
    purpose: "Sewa",
    city: "Bandung",
    date: DATE,
    receiver: "Sari",
    numberAuto: true,
    sequence: 5,
    templateId: "classic",
    colorId: templateById.classic.colors[0].id,
    signature: null,
    signaturePlacement: NO_OFFSET,
    stamp: null,
    stampPlacement: NO_OFFSET,
    createdAt: 1000,
    updatedAt: 1000,
    ...overrides,
  };
}

function start(history: SavedReceipt[] = [], counters: Record<number, number> = {}): void {
  editor.restore({
    history,
    settings: { code: "KUI", counters, templateId: "classic", colors: {} },
    draft: undefined,
  });
  editor.setDate(DATE);
}

/** Types a number into the field and leaves it. */
function typeNumber(value: string) {
  editor.inputNumber(value);
  return editor.commitNumber();
}

beforeEach(() => {
  start();
});

describe("automatic numbers", () => {
  it("skips a sequence that a manual number uses in the same year", () => {
    start([saved({ number: "024/KUI/XI/2026", numberAuto: false, sequence: null })], {
      2026: 23,
    });
    expect(editor.form.number).toBe("025/KUI/XII/2026");
  });

  it("does not reuse the sequence of a number kept with its code only for itself", () => {
    start([], { 2026: 23 });
    const change = typeNumber("024/ABC/XII/2026");
    expect(change).not.toBeNull();
    if (change) editor.keepCodeForThisOnly(change);
    expect([editor.numberAuto, editor.code]).toEqual([false, "KUI"]);
    editor.save();
    editor.reset();
    expect(editor.form.number).toBe("025/KUI/XII/2026");
  });

  it("refuses a code too long for every month", () => {
    const code = "X".repeat(17);
    expect(typeNumber(`001/${code}/XII/2026`)).toBeNull();
    expect(editor.code).toBe("KUI");
    expect(editor.form.number).toBe("001/KUI/XII/2026");
  });
});

describe("Hanya untuk ini", () => {
  it("does nothing once another receipt is in the form", () => {
    const change = typeNumber("001/ABC/XII/2026");
    editor.reset();
    if (change) editor.keepCodeForThisOnly(change);
    expect([editor.numberAuto, editor.code]).toEqual([true, "ABC"]);
  });

  it("does nothing after the code was changed again", () => {
    const first = typeNumber("001/ABC/XII/2026");
    typeNumber("001/DEF/XII/2026");
    if (first) editor.keepCodeForThisOnly(first);
    expect([editor.numberAuto, editor.code]).toEqual([true, "DEF"]);
  });
});

describe("an opened automatic receipt", () => {
  beforeEach(() => {
    start([saved({})], { 2026: 5 });
    editor.open("saved");
  });

  it("keeps its code when the code is cleared", () => {
    typeNumber("005//XII/2026");
    expect(editor.form.number).toBe("005/ABC/XII/2026");
  });

  it("keeps its code when the year changes and changes back", () => {
    editor.setDate("2025-12-06");
    expect(editor.form.number).toBe("001/KUI/XII/2025");
    editor.setDate(DATE);
    expect(editor.form.number).toBe("005/ABC/XII/2026");
  });

  it("keeps its code when a typed number is switched back to automatic", () => {
    typeNumber("7/FOO/XII/2026");
    expect(editor.numberAuto).toBe(false);
    editor.useAutoNumber();
    expect(editor.form.number).toBe("005/ABC/XII/2026");
  });

  it("shows a typed code trimmed", () => {
    typeNumber("005/ NEW /XII/2026");
    expect(editor.form.number).toBe("005/NEW/XII/2026");
  });

  it("warns when its number matches another saved receipt", () => {
    start(
      [
        saved({}),
        saved({ id: "other", number: "005/ABC/XI/2026", numberAuto: false, sequence: null }),
      ],
      { 2026: 5 },
    );
    editor.open("saved");
    expect(editor.duplicateNumber).toBe(false);
    editor.setDate("2026-11-06");
    expect(editor.duplicateNumber).toBe(true);
  });
});

describe("a receipt just saved", () => {
  it("keeps its code when a backup brings another one", () => {
    editor.save();
    const other = saved({ id: "other", number: "001/ABC/XI/2026", createdAt: 0 });
    editor.importBackup(createBackup({ code: "ABC", counters: {}, receipts: [other] }));
    expect(editor.code).toBe("ABC");
    expect(editor.form.number).toBe("001/KUI/XII/2026");
  });
});

describe("typed numbers", () => {
  it("are saved without surrounding spaces and still flagged as duplicates", () => {
    start([saved({})], { 2026: 5 });
    typeNumber(" 005/ABC/XII/2026 ");
    expect(editor.duplicateNumber).toBe(true);
    editor.save();
    expect(editor.history[0]?.number).toBe("005/ABC/XII/2026");
  });
});
