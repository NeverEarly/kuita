/** Rounds to one decimal, which keeps generated path data short. */
export const round1 = (n: number): number => Math.round(n * 10) / 10;

/** Deterministic pseudo-random generator (mulberry32), so patterns look the same on every render. */
export function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
