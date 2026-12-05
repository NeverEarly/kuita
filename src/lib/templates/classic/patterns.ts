import { round1, seededRandom } from "../math";

/** Eight phase-shifted sine waves running down the strip: a faint guilloche ground. */
export function guillochePath(x0: number, x1: number, y0: number, y1: number): string {
  const cx = (x0 + x1) / 2;
  let d = "";
  for (let wave = 0; wave < 8; wave++) {
    const phase = (wave / 8) * Math.PI * 2;
    for (let y = y0; y <= y1; y += 3) {
      const x = cx + 40 * Math.sin((y / 220) * Math.PI * 2 + phase);
      d += `${y === y0 ? "M" : "L"}${round1(x)} ${y}`;
    }
  }
  return d;
}

/** Crackle net (jittered mesh) plus a wavy ribbon, like aged marbled paper. */
export function cracklePaths(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
): { net: string; ribbon: string } {
  const rand = seededRandom(11);
  const step = 19;
  const cols = Math.ceil((x1 - x0) / step) + 1;
  const rows = Math.ceil((y1 - y0) / step) + 1;
  const jitter = () => (rand() - 0.5) * step * 0.8;
  const points: [number, number][][] = [];
  for (let r = 0; r < rows; r++) {
    const row: [number, number][] = [];
    for (let c = 0; c < cols; c++) row.push([x0 + c * step + jitter(), y0 + r * step + jitter()]);
    points.push(row);
  }
  const at = (r: number, c: number): [number, number] => points[r]?.[c] ?? [0, 0];

  let net = "";
  const segment = (a: [number, number], b: [number, number]) => {
    net += `M${round1(a[0])} ${round1(a[1])}L${round1(b[0])} ${round1(b[1])}`;
  };
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (c + 1 < cols && rand() > 0.12) segment(at(r, c), at(r, c + 1));
      if (r + 1 < rows && rand() > 0.12) segment(at(r, c), at(r + 1, c));
      if (r + 1 < rows && c + 1 < cols && rand() > 0.7) segment(at(r, c), at(r + 1, c + 1));
    }
  }

  const cx = (x0 + x1) / 2;
  let ribbon = "";
  for (let k = -3; k <= 3; k++) {
    let d = "";
    for (let y = y0 + 70; y <= y1 - 30; y += 5) {
      const x =
        cx + Math.sin(((y - 90) / 330) * Math.PI * 2) * 26 + k * 3.2 + Math.sin(y / 17 + k) * 0.8;
      d += `${d ? "L" : "M"}${round1(x)} ${y} `;
    }
    ribbon += d;
  }
  return { net, ribbon };
}
