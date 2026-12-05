import type { Artwork } from "$lib/templates";

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

const SVG_NS = "http://www.w3.org/2000/svg";
const cache = new WeakMap<Artwork, Box>();
let measurer: SVGPathElement | null = null;

/** Path boxes need layout, so they are measured once in a hidden SVG. */
function measurePath(d: string): Box {
  if (!measurer) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("aria-hidden", "true");
    svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;visibility:hidden";
    measurer = document.createElementNS(SVG_NS, "path");
    svg.append(measurer);
    document.body.append(svg);
  }
  measurer.setAttribute("d", d);
  const { x, y, width, height } = measurer.getBBox();
  return { x, y, width, height };
}

/** Box of the artwork around its own centre, in receipt units before placement. */
export function artworkBox(artwork: Artwork): Box {
  let box = cache.get(artwork);
  if (!box) {
    box =
      artwork.kind === "path"
        ? measurePath(artwork.d)
        : {
            x: -artwork.width / 2,
            y: -artwork.height / 2,
            width: artwork.width,
            height: artwork.height,
          };
    cache.set(artwork, box);
  }
  return box;
}
