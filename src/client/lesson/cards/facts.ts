/*
 * The facts strip and its one-line summaries. They describe a scene state, so they follow the scene's clock (paint,
 * from the stage's phase flush, or on request before the scene exists), not the requested step: update() does nothing.
 */
import type { FactValue } from "../../../lessons/define";
import { changedFacts, factBound, summaryItems } from "../../steps";
import { all, type Card, type LessonCtx } from "../context";

/** A fact's pop (FactsStrip.astro runs 320ms); the mark is cleared after this even if no animation ran. */
const POP_MS = 400;
/** The pop's keyframes (FactsStrip.astro): the one animation pop() restarts. */
const POP_ANIMATION = "fact-pop";

export interface FactsCard extends Card {
  /** The facts, bounds and summaries at a scene state; a changed value pops (not under reduced motion). */
  paint(state: unknown): void;
}

export function factsCard(ctx: LessonCtx): FactsCard {
  const { root, def, tpl } = ctx;
  const factItems = all<HTMLElement>(root, "[data-facts] [data-fact-id]");
  const summaries = all<HTMLElement>(root, "[data-facts-summary]");
  const shorts = Object.fromEntries(factItems.map((el) => [el.dataset.factId!, el.dataset.short]));
  const popTimers = new Map<HTMLElement, number>();

  /**
   * Marks a fact whose value just changed for one pop of its number (FactsStrip.astro, `fact-pop`); a new change
   * restarts it: the running pop goes back to its start (no forced reflow), and no other animation in the fact is
   * touched. A mark whose pop has already ended is cleared now and set again on the next frame, so the style sees a
   * fresh one.
   */
  function pop(el: HTMLElement): void {
    clearTimeout(popTimers.get(el));
    if (!el.hasAttribute("data-changed")) el.setAttribute("data-changed", "");
    else {
      const running = el
        .getAnimations({ subtree: true })
        .filter((a): a is CSSAnimation => a instanceof CSSAnimation && a.animationName === POP_ANIMATION);
      for (const a of running) {
        a.currentTime = 0;
        a.play();
      }
      if (!running.length) {
        el.removeAttribute("data-changed");
        requestAnimationFrame(() => el.setAttribute("data-changed", ""));
      }
    }
    popTimers.set(el, window.setTimeout(() => el.removeAttribute("data-changed"), POP_MS));
  }

  return {
    update() {},
    paint(state: unknown): void {
      const facts: FactValue[] = def.facts(state);
      const shown = Object.fromEntries(factItems.map((el) => [el.dataset.factId!, el.querySelector("[data-value]")!.textContent!.trim()]));
      const changed = ctx.reduceMotion() ? [] : changedFacts(shown, facts);
      for (const f of facts) {
        const el = factItems.find((x) => x.dataset.factId === f.id);
        if (!el) continue;
        el.querySelector("[data-value]")!.textContent = String(f.value);
        const bound = el.querySelector("[data-bound]");
        if (bound) bound.textContent = factBound(f, tpl);
      }
      const items = summaryItems(facts, shorts, tpl);
      for (const el of summaries) renderSummary(el, items, tpl.sep);
      for (const id of changed) pop(factItems.find((x) => x.dataset.factId === id)!);
    },
    destroy() {
      for (const t of popTimers.values()) clearTimeout(t);
    },
  };
}

/**
 * The facts summary as FactsSummary.astro renders it: one unbreakable span per item, ending in the separator, with a
 * space between, so lines break between items. Left alone when the text is unchanged.
 */
function renderSummary(el: HTMLElement, items: string[], sep: string): void {
  const end = sep.trimEnd();
  const texts = items.map((item, i) => (i < items.length - 1 ? item + end : item));
  if (el.textContent === texts.join(" ")) return;
  // An item whose text differs from the one in its place changed with this state: it is marked for one tint
  // (lesson.css summary-mark). Nothing is marked on the first render of a list of another length.
  const before = [...el.querySelectorAll(".summary-item")].map((s) => s.textContent);
  const comparable = before.length === texts.length;
  el.replaceChildren(
    ...texts.flatMap((text, i) => {
      const span = document.createElement("span");
      span.className = "summary-item";
      span.textContent = text;
      if (comparable && before[i] !== text) span.setAttribute("data-changed", "");
      return i < texts.length - 1 ? [span, " "] : [span];
    }),
  );
}
