/*
 * The step card: which step shows (the others hidden="until-found", so find-in-page can open them), Back and Next
 * (Next's label, and on the last step the end link in its place), the slide between steps, the compositor FLIP that
 * eases what follows the card, the card's own scroll box from 900px, the page's jump below 900px, the focus that
 * follows the step, and the live region.
 */
import { announcement, cardJumps, readerPast, stepDirection } from "../../steps";
import { all, untilEnd, type Card, type LessonCtx, type StepChange } from "../context";
import { followersOf, runFlip, type RunningFlip } from "./flip";

/**
 * Step change: the incoming step starts after 110ms and runs 320ms
 * (--delay-swap + --dur-3); the FLIP runs over the whole of it. Pinned by tests/unit/step-constants.test.ts.
 */
export const SWAP_MS = 110 + 320;
/** Reduced motion: a cross-fade (--dur-1). */
export const FADE_MS = 150;
/** Below 900px a step change that finds the card's top under the pinned stage puts it this far under it (--sp-8). */
export const CARD_UNDER_STAGE = 8;
/** Dispatched on [data-steps] when the card's height is committed (frame 0) and again when a FLIP ends. */
const RESIZED = "ks-steps-resized";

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
  /** Below 900px: the title above the picture and the "5 of 11" beside the segments, one element per step. */
  const perStep = all<HTMLElement>(root, "[data-for-step]");
  const live = root.querySelector<HTMLElement>("#lesson-live")!;
  /** Next's label on each step (from the build, via nextLabel). */
  const nextLabels = JSON.parse(root.dataset.nextLabels ?? "[]") as string[];
  /** The step on show, as the controller last set it. */
  let at = 0;

  const show = (li: HTMLElement) => {
    li.removeAttribute("hidden");
    li.inert = false;
    li.removeAttribute("aria-hidden");
  };
  /** hidden="until-found" drops the step from layout, tab order and the AX tree, and keeps its text findable. */
  const conceal = (li: HTMLElement) => {
    li.setAttribute("hidden", "until-found");
    li.inert = false;
    li.setAttribute("aria-hidden", "true");
  };

  function chrome(n: number): void {
    items.forEach((li, i) => (i === n - 1 ? show(li) : conceal(li)));
    for (const el of perStep) el.toggleAttribute("data-on", el.dataset.forStep === String(n));
    for (const b of backs) b.setAttribute("aria-disabled", String(n === 1));
    for (const el of nextTexts) el.textContent = nextLabels[n - 1] ?? "";
    const active = document.activeElement;
    const last = n === ctx.total;
    for (const b of nexts) b.hidden = last;
    for (const a of endLinks) a.hidden = !last;
    const swapIn = last ? "a[data-end-link]" : 'button[data-go="next"]';
    if (active && (last ? nexts : endLinks).some((el) => el === active)) {
      active.parentElement?.querySelector<HTMLElement>(swapIn)?.focus({ preventScroll: true });
    }
  }

  /* ------------------------------------------------------------ the step card's change */

  let swapTimer = 0;
  let flip: RunningFlip | null = null;

  function endSlide(): void {
    clearTimeout(swapTimer);
    for (const li of items) {
      const leaving = li.hasAttribute("data-leaving") || li.dataset.fade === "out";
      delete li.dataset.leaving;
      delete li.dataset.entering;
      delete li.dataset.fade;
      delete li.dataset.hold;
      if (leaving && li !== items[at - 1]) conceal(li);
    }
  }

  function finishFlip(run: RunningFlip): void {
    if (flip !== run) return;
    flip = null;
    run.cancel();
    cardList.removeAttribute("data-resizing");
    cardList.dispatchEvent(new Event(RESIZED));
    stepScroll();
  }

  let railLayout = ctx.layout.rail();
  function stepScroll(): void {
    const li = items[at - 1];
    if (!li || flip) return;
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

  const pinnedAbove = [root.querySelector<HTMLElement>('[data-region="stage"]'), root.querySelector<HTMLElement>('[data-region="bar"]')];
  const rail = root.querySelector<HTMLElement>('[data-region="rail"]');
  const exercise = root.querySelector<HTMLElement>("[data-try-it]");
  function readTo(li: HTMLElement): number {
    let bottom = -Infinity;
    for (const c of li.children) if (c.getClientRects().length) bottom = Math.max(bottom, c.getBoundingClientRect().bottom);
    return bottom;
  }
  function overlapsSticky(el: HTMLElement, card: DOMRect): boolean {
    const s = getComputedStyle(el);
    if (s.position !== "sticky" || s.top === "auto") return false;
    const r = el.getBoundingClientRect();
    return r.right > card.left && r.left < card.right;
  }
  /**
   * The reader's place before a step change. `past`: scroll by the height change and snap it. `jump`: below 900px,
   * put the card CARD_UNDER_STAGE px under the pinned edge. The landscape bar is sticky at the top of the reading
   * column and is not that edge (the stage is the other column); a tablet bar counts only together with the stage.
   * A reader in the exercise jumps to the card in every layout: the exercise goes away with the last step.
   */
  function judge(out: HTMLElement, card: DOMRect): { past: boolean; jump: number } {
    let edge = railLayout ? (rail?.getBoundingClientRect().top ?? 0) : 0;
    if (!railLayout) {
      const stage = pinnedAbove[0];
      const stageOverlaps = !!stage && overlapsSticky(stage, card);
      for (const el of pinnedAbove) {
        if (!el || !overlapsSticky(el, card)) continue;
        if (el !== stage && !stageOverlaps) continue;
        edge = Math.max(edge, el.getBoundingClientRect().bottom);
      }
    }
    if (exercise?.getClientRects().length && card.top < edge && exercise.getBoundingClientRect().top < innerHeight / 2) {
      return { past: false, jump: card.top - edge - CARD_UNDER_STAGE };
    }
    const read = railLayout ? card.bottom : readTo(out);
    if (readerPast(card.top, read, edge)) return { past: true, jump: 0 };
    return { past: false, jump: !railLayout && cardJumps(card.top, read, edge) ? card.top - edge - CARD_UNDER_STAGE : 0 };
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
      const stepFocus = out.contains(document.activeElement);
      const inc = items[n - 1]!;
      const card = cardList.getBoundingClientRect();
      const h0 = card.height;
      const followed = followersOf(root);
      const fromY = followed.map((el) => el.getBoundingClientRect().top);
      const judged = judge(out, card);
      const cut = out.hasAttribute("data-entering") || out.dataset.fade === "in";
      flip?.cancel();
      flip = null;
      endSlide();
      inc.scrollTop = 0;
      at = n;
      chrome(n);
      const motion = ctx.reduceMotion();
      if (!cut) {
        if (judged.past) out.dataset.hold = "end";
        if (motion) out.dataset.fade = "out";
        else out.dataset.leaving = stepDirection(change.from, n);
      }
      if (motion) inc.dataset.fade = "in";
      else inc.dataset.entering = stepDirection(change.from, n);
      swapTimer = window.setTimeout(endSlide, motion ? FADE_MS : SWAP_MS);
      const h1 = cardList.getBoundingClientRect().height;
      const snap = motion || judged.past || cut || Math.abs(h1 - h0) <= 1;
      cardList.dispatchEvent(new Event(RESIZED));
      if (!snap) {
        cardList.setAttribute("data-resizing", "");
        const run = (flip = runFlip(cardList, followed, fromY, h0, h1, SWAP_MS));
        run.finished.then(() => finishFlip(run));
      } else stepScroll();
      const by = judged.past ? h1 - h0 : judged.jump;
      if (by) (railLayout && rail ? rail : window).scrollBy({ top: by, behavior: "instant" });
      if (stepFocus) inc.focus({ preventScroll: true });
      live.textContent = announcement(ctx.tpl.announce, { n, total: ctx.total, label: inc.dataset.label ?? "", alt: inc.dataset.sceneAlt ?? "" });
    },
    refresh: stepScroll,
    destroy() {
      endSlide();
      flip?.cancel();
      flip = null;
      cardList.removeAttribute("data-resizing");
    },
  };
}
