/*
 * The lesson's one step writer. go() is the only place the current step changes: it clamps the request (steps.ts
 * request), then calls every card's update once, in the order the cards were given (steps, tracker, code, facts,
 * captions, stage), writes the #step-N hash and tells the page (onChange). Back, Next, the tracker's items and keys,
 * the document's arrow keys and the hash all come through it. Every listener goes with ctx.signal; destroy() ends every
 * card, then aborts it.
 */
import { firstStep, parseStepHash, request, stepHash } from "../steps";
import { clearStep, readResume, safeStore, saveStep } from "../../lib/store";
import { all, endLesson, fellBack, type Card, type LessonCtx, type StepChange } from "./context";

export interface Controller {
  go(n: number): void;
  current(): number;
  destroy(): void;
}

export function createController(ctx: LessonCtx, cards: Card[], o: { onChange?(n: number): void } = {}): Controller {
  const { root, total, signal } = ctx;
  const on = { signal };
  let cur = 0;
  let ended = false;

  // Where the reader is, kept for the next visit: a trailing 400ms debounce so a run of steps writes once, flushed when
  // the page goes away. Reaching the last step finishes the lesson: the record is dropped, not saved.
  const SAVE_MS = 400;
  let saveTimer = 0;
  const lessonId = ctx.def.id;
  const flush = () => {
    if (!saveTimer) return;
    clearTimeout(saveTimer);
    saveTimer = 0;
    if (cur < total) saveStep(safeStore(), lessonId, cur, Date.now());
  };
  const remember = () => {
    clearTimeout(saveTimer);
    saveTimer = 0;
    if (cur >= total) clearStep(safeStore(), lessonId);
    else saveTimer = window.setTimeout(flush, SAVE_MS);
  };
  addEventListener("pagehide", flush, on);

  function render(n: number, change: StepChange): void {
    for (const card of cards) card.update(n, change);
    if (location.hash !== stepHash(n)) history.replaceState(history.state, "", stepHash(n));
  }

  function go(want: number): void {
    if (ended || fellBack(root)) return;
    const r = request(cur, want, total);
    if (!r) return;
    const from = cur;
    cur = r.to;
    render(cur, { from, animate: r.animate, first: false });
    remember();
    o.onChange?.(cur);
  }

  const tracker = root.querySelector<HTMLElement>("[data-tracker]");
  const dots = tracker ? all<HTMLButtonElement>(tracker, "button[data-step-dot]") : [];
  for (const b of all<HTMLButtonElement>(root, 'button[data-go="back"]')) b.addEventListener("click", () => go(cur - 1), on);
  for (const b of all<HTMLButtonElement>(root, 'button[data-go="next"]')) b.addEventListener("click", () => go(cur + 1), on);
  for (const d of dots) d.addEventListener("click", () => go(Number(d.dataset.stepDot)), on);

  /*
   * The tracker is one tab stop, the current step's item (the tracker card keeps its tabindex 0, the others -1), and
   * it activates automatically: inside it the arrows step to the previous or next step (played, as Back and Next do),
   * and Home and End jump to the first and last (as a click on that item would); the focus follows to the new current
   * item. Enter or Space on an item goes to its step (the button's own click). Focusing an item scrolls it into the row.
   */
  tracker?.addEventListener(
    "keydown",
    (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (!dots.includes(e.target as HTMLButtonElement) || fellBack(root)) return;
      const want = { ArrowLeft: cur - 1, ArrowRight: cur + 1, Home: 1, End: total }[e.key];
      if (want === undefined) return;
      e.preventDefault(); // the document's arrow keys (below) skip a handled key, so one press is one step
      go(Math.min(Math.max(want, 1), total));
      dots[cur - 1]!.focus();
    },
    on,
  );

  root.querySelector("[data-steps]")?.addEventListener(
    "beforematch",
    (e) => {
      const li = (e.target as Element | null)?.closest?.("li[data-step-id]");
      if (!(li instanceof HTMLLIElement)) return;
      const items = all<HTMLLIElement>(root, "[data-steps] > li[data-step-id]");
      const idx = items.indexOf(li);
      if (idx >= 0) go(idx + 1);
    },
    on,
  );

  document.addEventListener(
    "keydown",
    (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (fellBack(root)) return; // the arrows scroll the page as usual
      if (document.documentElement.hasAttribute("data-nav-open")) return;
      const active = document.activeElement;
      const inLesson = !active || active === document.body || active === document.documentElement || root.contains(active);
      if (!inLesson || active?.closest("[data-code], [data-try-it], input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      go(cur + (e.key === "ArrowRight" ? 1 : -1));
    },
    on,
  );

  addEventListener(
    "hashchange",
    () => {
      if (fellBack(root)) return;
      const n = parseStepHash(location.hash, total);
      if (n === null) return;
      go(n);
      // An edited hash that names the current step (#step-0 on step 1) is still rewritten to its canonical form.
      if (location.hash !== stepHash(cur)) history.replaceState(history.state, "", stepHash(cur));
    },
    on,
  );

  // A #step-N link wins; otherwise the step the reader left (the same rule as StepPanel.astro's first paint, so what
  // was painted is what the controller opens on), otherwise step 1. A hash that names no step (a step's source link
  // followed as a plain anchor before this module ran) falls to the resumed step; the first render writes #step-N back.
  // The painted step (data-first-step) stands in when the record cannot be read here, so the two never disagree.
  const left = readResume(safeStore())[lessonId]?.step;
  cur = firstStep(location.hash, total, left ?? (Number(root.dataset.firstStep) || null));
  render(cur, { from: cur, animate: false, first: true });
  // The cards now show `cur`: lift the first-paint guards (lesson.css) even if an inline script did not run.
  root.dataset.firstStep = String(cur);
  root.dataset.chrome = "";
  // Opening on a step is remembered too (a deep link, the last step clears), except a plain first visit to step 1.
  if (cur > 1 || left !== undefined) remember();

  return {
    go,
    current: () => cur,
    /**
     * Saves where the reader is, then ends every card, each even when the save or a card before it throws, then the
     * lesson (its signal), even when a card threw; the first error is thrown after. endLesson throws on a signal
     * lessonSignal() did not make: the cards have ended by then.
     */
    destroy() {
      if (ended) return;
      ended = true;
      const failed: unknown[] = [];
      try {
        try {
          flush();
        } catch (err) {
          failed.push(err);
        }
        for (const card of cards) {
          try {
            card.destroy();
          } catch (err) {
            failed.push(err);
          }
        }
      } finally {
        endLesson(signal);
      }
      if (failed.length) throw failed[0];
    },
  };
}
