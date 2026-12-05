import { describe, expect, it } from "vitest";
import { strokesToArtwork } from "./strokes";

describe("strokesToArtwork", () => {
  it("centres the drawing and fits it into the signature box", () => {
    const artwork = strokesToArtwork([
      [
        [100, 100],
        [200, 150],
        [300, 100],
      ],
    ]);
    expect(artwork).toEqual({ kind: "path", width: 3.4, d: "M-125 -31.2Q0 31.3 62.5 0L125 -31.2" });
  });

  it("keeps a single tap as a dot", () => {
    const artwork = strokesToArtwork([[[50, 50]]]);
    expect(artwork.kind === "path" && artwork.d.startsWith("M0 0L")).toBe(true);
  });
});
