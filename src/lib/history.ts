/** How many steps can be undone. */
export const HISTORY_LIMIT = 50;

/** A quick repeat of the same control counts as one step, so one drag is one undo. */
export const COALESCE_MS = 700;

export interface Step<T> {
  past: T[];
  future: T[];
  last: { key: string; at: number } | null;
}

/**
 * The history after one edit: the state before the edit goes on the past list,
 * and a redo is no longer possible. A quick repeat of the same control adds no
 * new step, so dragging a slider does not fill the history.
 */
export function recordStep<T>(
  past: T[],
  future: T[],
  snapshot: T,
  key: string,
  at: number,
  last: { key: string; at: number } | null
): Step<T> {
  const sameRun = last !== null && last.key === key && at - last.at < COALESCE_MS;
  if (sameRun) return { past, future: [], last: { key, at } };
  return { past: [...past, snapshot].slice(-HISTORY_LIMIT), future: [], last: { key, at } };
}
