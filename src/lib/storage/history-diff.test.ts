import { describe, expect, it } from "vitest";
import { diffHistory } from "./history-diff";

const a = { id: "a" };
const b = { id: "b" };
const c = { id: "c" };

describe("diffHistory", () => {
  it("finds nothing when the list is the same", () => {
    expect(diffHistory([a, b], [a, b])).toEqual({ put: [], remove: [] });
  });

  it("puts new and replaced entries", () => {
    const bEdited = { id: "b" };
    const { put, remove } = diffHistory([a, b], [c, a, bEdited]);
    expect(put).toEqual([c, bEdited]);
    expect(put[1]).toBe(bEdited);
    expect(remove).toEqual([]);
  });

  it("removes entries that are gone", () => {
    expect(diffHistory([a, b, c], [a])).toEqual({ put: [], remove: ["b", "c"] });
  });
});
