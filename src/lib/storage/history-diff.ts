/**
 * What changed between two versions of the history list. History entries are immutable:
 * an edit replaces the object, so identity tells which ones need writing.
 */
export function diffHistory<T extends { id: string }>(
  previous: readonly T[],
  next: readonly T[],
): { put: T[]; remove: string[] } {
  const before = new Map(previous.map((entry) => [entry.id, entry]));
  const put = next.filter((entry) => before.get(entry.id) !== entry);
  const kept = new Set(next.map((entry) => entry.id));
  const remove = previous.filter((entry) => !kept.has(entry.id)).map((entry) => entry.id);
  return { put, remove };
}
