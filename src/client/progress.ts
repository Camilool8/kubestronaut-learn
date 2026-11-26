/*
 * Lesson progress: the set of lesson ids the reader has finished (reached the last step), kept in browser storage
 * under `ks-progress` as a JSON array. Every read and write is guarded: blocked or full storage, or anything that is
 * not an array of ids, reads as nothing done, and the page works the same, only unmarked.
 *
 * Markup contract (CourseNav.astro, LessonList.astro, the course home): an element with [data-progress-id] gets
 * [data-done] once its lesson is done (its [data-done-mark] shows through CSS); in the course nav,
 * [data-nav-chapter] [data-chapter-count] shows "done/total" from the nav root's data-t-count template, and
 * [data-progress-text] / [data-progress-bar] show the whole course.
 */
import { fill } from "./steps";
import { showToast } from "./toast";

export const PROGRESS_KEY = "ks-progress";

/** The browser's localStorage, or null where reading it throws (blocked storage, sandboxed frames). */
export function safeStore(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** The lesson ids marked done. No storage, a throwing store or anything unparsable reads as empty. */
export function readDone(store: Pick<Storage, "getItem"> | null): Set<string> {
  try {
    const raw = store?.getItem(PROGRESS_KEY);
    if (!raw) return new Set();
    const ids: unknown = JSON.parse(raw);
    return Array.isArray(ids) ? new Set(ids.filter((id): id is string => typeof id === "string")) : new Set();
  } catch {
    return new Set();
  }
}

/** Mark `id` done and store the set. Never throws: when storage is blocked the returned set lives in memory only. */
export function markDone(store: Pick<Storage, "getItem" | "setItem"> | null, id: string): Set<string> {
  const done = readDone(store);
  done.add(id);
  try {
    store?.setItem(PROGRESS_KEY, JSON.stringify([...done]));
  } catch {
    // Blocked or full: the lesson stays unmarked on the next page.
  }
  return done;
}

/** Show `done` on every progress mark in `doc`. */
export function paintDone(doc: Document, done: Set<string>): void {
  for (const el of doc.querySelectorAll<HTMLElement>("[data-progress-id]")) {
    el.toggleAttribute("data-done", done.has(el.dataset.progressId!));
  }
  const nav = doc.querySelector<HTMLElement>("[data-course-nav]");
  if (!nav) return;
  for (const ch of nav.querySelectorAll<HTMLElement>("[data-nav-chapter]")) {
    const text = fill(nav.dataset.tCount!, {
      done: ch.querySelectorAll("[data-progress-id][data-done]").length,
      total: ch.querySelectorAll("[data-progress-id]").length,
    });
    // The chapter's link (no JavaScript) and its toggle each carry the count.
    for (const count of ch.querySelectorAll("[data-chapter-count]")) count.textContent = text;
  }
  const total = nav.querySelectorAll("[data-progress-id]").length;
  const n = nav.querySelectorAll("[data-progress-id][data-done]").length;
  const text = nav.querySelector("[data-progress-text]");
  if (text) text.textContent = fill(nav.dataset.tProgress!, { done: n, total });
  nav.querySelector<HTMLElement>("[data-progress-bar]")?.style.setProperty("--done", String(total ? n / total : 0));
}

const toasted = new Set<string>();

/**
 * The lesson page's hook for reaching the last step: store the lesson as done, repaint the marks from what storage
 * now holds, and say "Lesson done" once per page, the first time the lesson becomes done. The toast follows the
 * set markDone returns, so it shows even where storage is blocked or full ("Lesson done" is true either way); the
 * marks follow storage, so there nothing is marked.
 */
export function completeLesson(id: string): void {
  const store = safeStore();
  const before = readDone(store).has(id);
  const now = markDone(store, id);
  paintDone(document, readDone(store));
  if (!before && now.has(id) && !toasted.has(id)) {
    toasted.add(id);
    const toast = document.querySelector<HTMLElement>("[data-toast]");
    if (toast) showToast(toast, toast.dataset.tDone!);
  }
}
