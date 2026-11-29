/*
 * The step tracker: the current item (aria-current, the tracker's one tab stop), the row scrolled so it shows, the
 * edge fades and paging buttons when the row overflows. Its keys and clicks step through the controller.
 */
import { all, untilEnd, type Card, type LessonCtx, type StepChange } from "../context";

/** Width of the tracker's edge fades: an item closer than this to an edge counts as out of view. */
const TRACKER_EDGE = 30;

export function trackerCard(ctx: LessonCtx): Card {
  const { root, signal } = ctx;
  const tracker = root.querySelector<HTMLElement>("[data-tracker]")!;
  const trackerScroll = tracker.querySelector<HTMLElement>("[data-tracker-scroll]")!;
  const dots = all<HTMLButtonElement>(tracker, "button[data-step-dot]");
  /** The current step's name under the compact row (StepTracker.astro). */
  const now = tracker.querySelector<HTMLElement>("[data-tracker-now]");
  const pagers = all<HTMLButtonElement>(tracker, "[data-tracker-page]");
  let at = 0;

  /**
   * How far the row scrolls, measured when the row or its items resize (below), never per scroll event: a smooth
   * reveal scrolls the row on every frame, often while the camera moves, and a frame reads no layout.
   */
  let trackerMax = 0;
  /** Marks whether the row overflows and which ends are scrolled away (edge fades and paging buttons follow). */
  /**
   * A column that is not a multiple of a step's width would show a sliced circle and a cut label. Clip that remainder
   * off the end that still has more steps, so only whole steps stay in view. The 30px fade stays inside that window.
   */
  function trackerClip(): void {
    const item = trackerScroll.querySelector<HTMLElement>(".tracker-list > li");
    const itemW = item?.getBoundingClientRect().width ?? 0;
    const view = trackerScroll.clientWidth;
    const max = trackerMax;
    if (!(itemW > 1) || view <= itemW || max <= 1) {
      trackerScroll.style.clipPath = "";
      return;
    }
    const atStart = trackerScroll.scrollLeft <= 1;
    const atEnd = trackerScroll.scrollLeft >= max - 1;
    const into = (trackerScroll.scrollLeft + view) % itemW;
    const fromLeft = trackerScroll.scrollLeft % itemW;
    const right = atEnd || into <= 1 ? 0 : into;
    const left = atStart || fromLeft <= 1 ? 0 : fromLeft;
    trackerScroll.style.clipPath = right || left ? `inset(0px ${right}px 0px ${left}px)` : "";
  }

  function trackerEdges(): void {
    const max = trackerMax;
    tracker.toggleAttribute("data-overflow", max > 1);
    tracker.toggleAttribute("data-at-start", trackerScroll.scrollLeft <= 1);
    tracker.toggleAttribute("data-at-end", trackerScroll.scrollLeft >= max - 1);
    // A paging button with nowhere to go says so, not only by looking faded.
    for (const b of pagers) {
      const spent = Number(b.dataset.trackerPage) < 0 ? trackerScroll.scrollLeft <= 1 : trackerScroll.scrollLeft >= max - 1;
      b.setAttribute("aria-disabled", String(spent));
    }
    trackerClip();
  }

  /** Scrolls the tracker row (never the page) so the current item sits clear of the edge fades. */
  function revealDot(n: number, instant: boolean): void {
    const li = dots[n - 1]?.parentElement;
    if (!li || trackerScroll.scrollWidth <= trackerScroll.clientWidth) return;
    const box = li.getBoundingClientRect();
    const view = trackerScroll.scrollLeft;
    const left = box.left - trackerScroll.getBoundingClientRect().left + view; // in the row's own coordinates
    const width = trackerScroll.clientWidth;
    if (left >= view + TRACKER_EDGE && left + box.width <= view + width - TRACKER_EDGE) return;
    const target = left - (width - box.width) / 2;
    trackerScroll.scrollTo({ left: Math.max(0, target), behavior: instant || ctx.reduceMotion() ? "auto" : "smooth" });
  }

  for (const b of pagers) {
    b.addEventListener(
      "click",
      () => {
        const page = Math.max(trackerScroll.clientWidth - 2 * TRACKER_EDGE, 1);
        trackerScroll.scrollBy({ left: Number(b.dataset.trackerPage) * page, behavior: ctx.reduceMotion() ? "auto" : "smooth" });
      },
      { signal },
    );
  }
  trackerScroll.addEventListener("scroll", trackerEdges, { passive: true, signal });
  const trackerSized = untilEnd(
    signal,
    new ResizeObserver(() => {
      trackerMax = trackerScroll.scrollWidth - trackerScroll.clientWidth;
      trackerEdges();
      revealDot(at, true);
    }),
  );
  trackerSized.observe(trackerScroll);
  // The items' own width (web fonts arriving) changes how far the row scrolls without resizing the row, nor the list,
  // which keeps the row's width while its items overflow it: each item is observed.
  for (const item of all(trackerScroll, ".tracker-list > li")) trackerSized.observe(item);

  return {
    el: tracker,
    update(n: number, change: StepChange): void {
      at = n;
      dots.forEach((d, i) => {
        if (i === n - 1) d.setAttribute("aria-current", "step");
        else d.removeAttribute("aria-current");
        d.tabIndex = i === n - 1 ? 0 : -1; // the tracker is one tab stop (controller.ts, the tracker's keys)
      });
      const name = dots[n - 1]?.querySelector<HTMLElement>("[data-text]")?.dataset.text ?? "";
      if (now && now.textContent !== name) now.textContent = name;
      revealDot(n, change.first);
    },
    destroy() {},
  };
}
