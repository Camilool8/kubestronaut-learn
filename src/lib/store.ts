/*
 * The one place the site touches browser storage. Every read and write is guarded: blocked storage (a throwing
 * `window.localStorage`), a full quota, unparsable text or data of the wrong shape all read as the caller's fallback
 * and never throw, so a page works the same without storage, only without memory.
 * Keys: `ks-progress` (progress.ts), `ks-theme` (theme.ts), `ks-nav` (client/nav.ts), `ks-resume` (below), `ks-cluster` (client/cluster.ts).
 * StepPanel.astro's inline script reads `ks-resume` by hand before the first paint; tests/unit/inline-scripts.test.ts
 * runs it against the rules here.
 */

/** The browser's localStorage, or null where reading it throws (blocked storage, sandboxed frames). */
export function safeStore(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** The stored JSON under `key` when it parses and `guard` accepts it; otherwise `fallback`. Never throws. */
export function readJSON<T>(store: Pick<Storage, "getItem"> | null, key: string, guard: (v: unknown) => v is T, fallback: T): T {
  try {
    const raw = store?.getItem(key);
    if (!raw) return fallback;
    const v: unknown = JSON.parse(raw);
    return guard(v) ? v : fallback;
  } catch {
    return fallback;
  }
}

/** Store `value` as JSON under `key`. False when there is no store or the write failed (blocked, full). Never throws. */
export function writeJSON(store: Pick<Storage, "setItem"> | null, key: string, value: unknown): boolean {
  try {
    if (!store) return false;
    store.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** The stored text under `key`, or null (missing, blocked). Never throws. */
export function readText(store: Pick<Storage, "getItem"> | null, key: string): string | null {
  try {
    return store?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

/** Store text under `key`, or remove the key when `value` is null. False when it failed. Never throws. */
export function writeText(store: Pick<Storage, "setItem" | "removeItem"> | null, key: string, value: string | null): boolean {
  try {
    if (!store) return false;
    if (value === null) store.removeItem(key);
    else store.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export const RESUME_KEY = "ks-resume";
/** At most this many lessons are remembered; past it the entry with the oldest `at` goes. */
const RESUME_CAP = 50;

/** Lesson id -> the step (1-based) the reader was on and when (ms since the epoch). */
export type Resume = Record<string, { step: number; at: number }>;

const isEntry = (v: unknown): v is { step: number; at: number } =>
  typeof v === "object" &&
  v !== null &&
  Number.isInteger((v as { step?: unknown }).step) &&
  (v as { step: number }).step >= 1 &&
  Number.isFinite((v as { at?: unknown }).at);

/** The resume record. Anything but an object of well-formed entries reads as empty; a malformed entry is dropped. */
export function readResume(store: Pick<Storage, "getItem"> | null): Resume {
  const raw = readJSON<Record<string, unknown>>(
    store,
    RESUME_KEY,
    (v): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v),
    {},
  );
  const out: Resume = {};
  for (const [id, e] of Object.entries(raw)) if (isEntry(e)) out[id] = { step: e.step, at: e.at };
  return out;
}

/** Remember that the reader is on `step` of lesson `lessonId` at time `now`, keeping the 50 most recent lessons. */
export function saveStep(store: Pick<Storage, "getItem" | "setItem"> | null, lessonId: string, step: number, now: number): void {
  const all = readResume(store);
  all[lessonId] = { step, at: now };
  const ids = Object.keys(all);
  if (ids.length > RESUME_CAP) {
    ids.sort((a, b) => all[a]!.at - all[b]!.at);
    for (const id of ids.slice(0, ids.length - RESUME_CAP)) delete all[id];
  }
  writeJSON(store, RESUME_KEY, all);
}

/** Forget lesson `lessonId`'s step (the lesson is finished). */
export function clearStep(store: Pick<Storage, "getItem" | "setItem"> | null, lessonId: string): void {
  const all = readResume(store);
  if (!(lessonId in all)) return;
  delete all[lessonId];
  writeJSON(store, RESUME_KEY, all);
}
