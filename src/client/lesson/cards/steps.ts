/*
 * The step card: which step shows (the others [hidden] and inert), Back and Next (Next's label, and on the last step
 * the end link in its place), the slide between steps and the card's height easing to the incoming step's, the card's
 * own scroll box from 900px, the page's jump below 900px when the reader was deep in a long step, the focus that
 * follows the step, and the live region.
 */
import { announcement, cardJumps, stepDirection } from "../../steps";
import { all, untilEnd, type Card, type LessonCtx, type StepChange } from "../context";

/**
 * Step change (spec "Step card and step transitions"): the incoming step starts after 110ms and runs 320ms
 * (--delay-swap + --dur-3); the card's height eases over the whole of it. Pinned by tests/unit/step-constants.test.ts.
 */
export const SWAP_MS = 110 + 320;
/** Reduced motion: a cross-fade (--dur-1). */
export const FADE_MS = 150;
/** Below 900px a step change that finds the card's top under the pinned stage puts it this far under it (--sp-8). */
export const CARD_UNDER_STAGE = 8;
/** The card's height change: --ease-settle. */
const RESIZE_EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
/** Dispatched on [data-steps] when the card's height change ends or is cut (the code card refits on it). */
export const RESIZED = "ks-steps-resized";

export interface StepsCard extends Card {
  /** Re-reads whether the current step scrolls inside the card (the web fonts can change how long it is). */
  refresh(): void;
}

export function stepsCard(ctx: LessonCtx): StepsCard {
  const { root, signal } = ctx;
  const items = all<HTMLLIElement>(root, "[data-steps] > li[data-step-id]");
  const cardList = root.querySelector<HTMLElement>("[data-steps]")!;
  const backs = all<HTMLButtonElement>(root, 'button[data-go="back"]');
  const nexts = all<HTMLButtonElement>(root, 'button[data-go="next"]');
  const nextTexts = all<HTMLElement>(root, "[data-next-text]");
  /** On the last step each Next button gives way to a link beside it: to the next lesson or back to the chapter. */
  const endLinks = all<HTMLAnchorElement>(root, "a[data-end-link]");
  const live = root.querySelector<HTMLElement>("#lesson-live")!;
  /** Next's label on each step (from the build, via nextLabel). */
  const nextLabels = JSON.parse(root.dataset.nextLabels ?? "[]") as string[];
  /** The step on show, as the controller last set it. */
  let at = 0;

  function chrome(n: number): void {
    // Every step keeps its box (lesson.css stacks them in one cell, the others out of flow at the card's top); [hidden]
    // only makes the others invisible, and inert keeps focus out of them, also while one is still sliding out.
    items.forEach((li, i) => {
      const on = i === n - 1;
      li.hidden = !on;
      li.inert = !on;
      if (on) li.removeAttribute("aria-hidden");
      else li.setAttribute("aria-hidden", "true");
    });
    for (const b of backs) b.setAttribute("aria-disabled", String(n === 1));
    for (const el of nextTexts) el.textContent = nextLabels[n - 1] ?? "";
    const active = document.activeElement;
    const last = n === ctx.total;
    for (const b of nexts) b.hidden = last;
    for (const a of endLinks) a.hidden = !last;
    // Focus on the control that just hid moves to the one that took its place.
    const swapIn = last ? "a[data-end-link]" : 'button[data-go="next"]';
    if (active && (last ? nexts : endLinks).some((el) => el === active)) {
      active.parentElement?.querySelector<HTMLElement>(swapIn)?.focus({ preventScroll: true });
    }
  }

  /* ------------------------------------------------------------ the step card's change */

  let swapTimer = 0;
  /** The card's height change while one runs. */
  let resize: Animation | null = null;

  function endSlide(): void {
    clearTimeout(swapTimer);
    for (const li of items) {
      delete li.dataset.leaving;
      delete li.dataset.entering;
      delete li.dataset.fade;
    }
  }

  /** The card's height change ends (finished, or cut with none to follow): the card is its step's height again. */
  function endResize(): void {
    if (!resize) return;
    resize.cancel();
    resize = null;
    cardList.removeAttribute("data-resizing");
    cardList.dispatchEvent(new Event(RESIZED));
    stepScroll();
  }

  /**
   * The outgoing step slides out and the incoming one slides in from the other side (lesson.css); under reduced
   * motion the two cross-fade. Stepping again before the change ends cuts it short. The card is as tall as its step:
   * its height eases from `h0` (on screen) to `h1` (the incoming step's) over the swap, the outgoing step held at the
   * card's top (lesson.css), and snaps under reduced motion. While it eases, [data-resizing] tells the card's own
   * observer and the code card's to wait for RESIZED. From 900px the incoming step's own scroll box goes back to its
   * top, and below 900px the page may bring the card into view (cardIntoView).
   */
  function swap(from: number, to: number, h0: number, h1: number): void {
    const out = items[from - 1]!;
    const inc = items[to - 1]!;
    // A step that was still coming in (maybe still at opacity 0) is cut, not faded out from full opacity.
    const cut = out.hasAttribute("data-entering") || out.dataset.fade === "in";
    endSlide();
    inc.scrollTop = 0;
    if (ctx.reduceMotion()) {
      if (!cut) out.dataset.fade = "out";
      inc.dataset.fade = "in";
      swapTimer = window.setTimeout(endSlide, FADE_MS);
    } else {
      const dir = stepDirection(from, to);
      if (!cut) out.dataset.leaving = dir;
      inc.dataset.entering = dir;
      swapTimer = window.setTimeout(endSlide, SWAP_MS);
    }
    if (ctx.reduceMotion() || Math.abs(h1 - h0) <= 1) return endResize();
    // A height change under way is replaced, from the height on screen (h0); one with none to follow ends above.
    resize?.cancel();
    cardList.setAttribute("data-resizing", "");
    const a = (resize = cardList.animate([{ blockSize: `${h0}px` }, { blockSize: `${h1}px` }], { duration: SWAP_MS, easing: RESIZE_EASE }));
    a.finished.then(() => resize === a && endResize(), () => {});
  }

  /**
   * From 900px the card has its own scroll box (the rail's cap, lesson.css): a step longer than the card scrolls inside
   * it. [data-scrolls] with [data-at-start]/[data-at-end] drive the edge fades, and the step takes a tab stop (named by
   * its title) so a keyboard can scroll it. Every other step stays at tabindex -1 (a focus target only). Below 900px
   * (and in the landscape layout) the card grows with its step and the page scrolls, so no step scrolls on its own.
   * The layout is read once and on change, never per call.
   */
  let railLayout = ctx.layout.rail();
  function stepScroll(): void {
    const li = items[at - 1];
    // While the card's height eases nothing here is final; endResize calls this once it ends.
    if (!li || resize) return;
    for (const x of items) {
      if (x === li && railLayout) continue;
      x.tabIndex = -1;
      x.removeAttribute("data-scrolls");
      x.removeAttribute("aria-labelledby");
      x.removeAttribute("data-at-start");
      x.removeAttribute("data-at-end");
    }
    if (!railLayout) return;
    const max = li.scrollHeight - li.clientHeight;
    const scrolls = max > 1;
    li.tabIndex = scrolls ? 0 : -1;
    li.toggleAttribute("data-scrolls", scrolls);
    li.toggleAttribute("data-at-start", li.scrollTop <= 1);
    li.toggleAttribute("data-at-end", li.scrollTop >= max - 1);
    const title = li.querySelector("h2")?.id;
    if (scrolls && title) li.setAttribute("aria-labelledby", title);
    else li.removeAttribute("aria-labelledby");
  }
  for (const li of items) li.addEventListener("scroll", () => li === items[at - 1] && stepScroll(), { passive: true, signal });
  untilEnd(signal, new ResizeObserver(stepScroll)).observe(cardList);
  ctx.layout.onChange((rail) => {
    railLayout = rail;
    stepScroll();
  });

  /**
   * Below 900px, after a step change: when the reader was scrolled into a long step, the new card's top is above the
   * pinned edge (out of sight under the stage) while at least CARD_MIN_SHOWN px (--sp-64) of what the reader was on
   * still reach below it (steps.ts cardJumps). The page then jumps at once, no smooth scroll, to put the top
   * CARD_UNDER_STAGE px under that edge; otherwise the page does not move, so a reader who scrolled past the step to
   * watch the code panel keeps that view, even with a sliver of the step still showing under the stage. What the reader
   * was on is the outgoing step's text (readTo, measured before the change), not the card: the card is as tall as its
   * step, but its bottom padding is not text. The edge is the bottom of what is pinned
   * above the card (the stage, and on tablets the bar under it); in the landscape layout the stage sits in the other
   * column and the edge is the window's top. Spec: foundation-grade design, "Layout".
   */
  const pinnedAbove = [root.querySelector<HTMLElement>("[data-stage]"), root.querySelector<HTMLElement>('[data-region="bar"]')];
  /** The bottom of a step's last line on screen (its lowest laid-out child), read before the step changes. */
  function readTo(li: HTMLElement): number {
    let bottom = -Infinity;
    for (const c of li.children) if (c.getClientRects().length) bottom = Math.max(bottom, c.getBoundingClientRect().bottom);
    return bottom;
  }
  function cardIntoView(read: number): void {
    if (railLayout) return;
    // The list's top, not the step's: the list's top is the card's top (every step sits at it, in its cell or held there
    // while it leaves), and the incoming one is shifted sideways while it slides in. The slide moves steps only
    // sideways and the height change moves only the card's bottom, so `read` (taken before the change) still holds.
    const card = cardList.getBoundingClientRect();
    let edge = 0;
    for (const el of pinnedAbove) {
      if (!el) continue;
      const s = getComputedStyle(el);
      if (s.position !== "sticky" || s.top === "auto") continue;
      const r = el.getBoundingClientRect();
      if (r.right <= card.left || r.left >= card.right) continue;
      edge = Math.max(edge, r.bottom);
    }
    if (!cardJumps(card.top, read, edge)) return;
    scrollTo({ top: scrollY + card.top - edge - CARD_UNDER_STAGE, behavior: "instant" });
  }

  return {
    el: cardList,
    update(n: number, change: StepChange): void {
      if (change.first) {
        at = n;
        chrome(n);
        stepScroll();
        return;
      }
      const out = items[change.from - 1]!;
      // Focus inside the outgoing step (a source link, or the step itself) moves to the incoming step.
      const stepFocus = out.contains(document.activeElement);
      const inc = items[n - 1]!;
      // Below 900px, where the reader's text ends, for the step-change scroll; the card's height on screen and the
      // incoming step's (out of flow at the card's width, so already its final height, capped from 900px). All read
      // before any write.
      const read = railLayout ? 0 : readTo(out);
      const h0 = cardList.getBoundingClientRect().height;
      const h1 = inc.offsetHeight;
      at = n;
      chrome(n);
      swap(change.from, n, h0, h1);
      stepScroll();
      cardIntoView(read);
      if (stepFocus) inc.focus({ preventScroll: true });
      live.textContent = announcement(ctx.tpl.announce, {
        n,
        total: ctx.total,
        label: inc.dataset.label ?? "",
        alt: inc.dataset.sceneAlt ?? "",
      });
    },
    refresh: stepScroll,
    destroy() {
      endSlide();
      endResize();
    },
  };
}
