/*
 * The code panel: the step's live lines (highlighted on request, def.steps[i].lines), scrolled into the panel's view;
 * the lines' text as the scene's state has it (def.codeLines, painted on the scene clock, coloured by token by yaml.ts);
 * and from 900px the box's height fitted to the room left in the rail or the first screen.
 */
import { codeScrollTop } from "../../steps";
import { tokensFor, writeTokens, type Token } from "../../yaml";
import { all, untilEnd, type Card, type LessonCtx, type StepChange } from "../context";
import { RESIZED } from "./steps";

/**
 * From 900px the code panel's scroll box ends where the rail's view (or the first screen) ends, so its live lines
 * show beside the step text. With room for fewer lines than this the box keeps the stylesheet's own height and the
 * rail scrolls to it instead. The step card is capped at 55% of the rail from 900px (lesson.css), which leaves about 13 lines at
 * 1440x900; a shorter window is the 760px shell, so the rail is never shorter than at 760.
 */
const CODE_MIN_LINES = 5;
/** Kept clear under the code box: the panel's bottom border and a little air above the window's edge. */
const CODE_TAIL = 13;

/** Whether `el` already shows these tokens: its text nodes and `tok-` spans, in order. */
function shows(el: Element, tokens: readonly Token[]): boolean {
  const nodes = [...el.childNodes];
  return (
    nodes.length === tokens.length &&
    tokens.every((t, i) => {
      const n = nodes[i]!;
      return n.textContent === t.text && (n instanceof Element ? n.className === `tok-${t.tok}` : !t.tok);
    })
  );
}

/**
 * Shows `want` (one string per line) in the lines' text elements. Nothing is tokenized while every line's text already
 * matches. Otherwise the whole manifest is tokenized again, since a rewrite can open or close a block scalar and so
 * recolour the lines below it, and each line whose tokens changed is rewritten.
 */
export function paintLines(texts: readonly Element[], language: string, want: readonly string[]): void {
  if (texts.every((text, i) => text.textContent === want[i])) return;
  const tokens = tokensFor(language, want);
  texts.forEach((text, i) => shows(text, tokens[i]!) || writeTokens(text, tokens[i]!));
}

export interface CodeCard extends Card {
  /** The code lines' text at a scene state (def.codeLines over the lesson's own lines), coloured by token. */
  paint(state: unknown): void;
  /** Fits the box again and shows the live lines at once (the web fonts can change the room). */
  refit(): void;
}

export function codeCard(ctx: LessonCtx): CodeCard {
  const { root, def, signal } = ctx;
  const code = root.querySelector<HTMLElement>("[data-code]")!;
  const codeItems = all<HTMLLIElement>(code, "li[data-line]");
  const texts = codeItems.map((li) => li.querySelector<HTMLElement>("[data-text]")!);
  const rail = root.querySelector<HTMLElement>('[data-region="rail"]')!;

  /**
   * Scrolls the code panel (never the page or the rail) so the live lines show: the first one CODE_HEADROOM below
   * the top, less when that is what it takes to show the whole run (codeScrollTop). The first call is instant: a
   * smooth scroll started during load is cancelled by the browser's own scroll restoration.
   */
  function revealCode(instant: boolean): void {
    const live = all<HTMLElement>(code, "li.is-hl");
    if (!live.length || code.scrollHeight <= code.clientHeight) return;
    const last = live.at(-1)!;
    const top = codeScrollTop(live[0]!.offsetTop, last.offsetTop + last.offsetHeight, Math.max(0, code.clientHeight - 2));
    code.scrollTo({ top, behavior: instant || ctx.reduceMotion() ? "auto" : "smooth" });
  }

  /**
   * From 900px, caps the code panel's scroll box at the room left below the step card, down to the rail's bottom
   * edge (or the first screen's, in a window shorter than the 760px shell), so the step text and the live lines show
   * together without scrolling the rail or the page; never above the stylesheet's own cap. With room for fewer than
   * CODE_MIN_LINES, and below 900px, the stylesheet's cap alone applies.
   */
  function fitCode(): void {
    code.style.removeProperty("max-block-size");
    if (!ctx.layout.rail() || !codeItems[0]) return;
    // Both edges as they lie with nothing scrolled (the rail's own scroll and the page's). The rail ends with the
    // 760px shell; in a shorter window the first screen ends first, and the box ends there.
    const top = code.getBoundingClientRect().top + rail.scrollTop + scrollY;
    const bottom = Math.min(rail.getBoundingClientRect().bottom + scrollY, innerHeight);
    const s = getComputedStyle(code);
    const pad = parseFloat(s.paddingTop) + parseFloat(s.paddingBottom);
    const floor = CODE_MIN_LINES * parseFloat(getComputedStyle(codeItems[0]).lineHeight) + pad;
    const room = bottom - top - CODE_TAIL;
    if (room < floor) return;
    code.style.maxBlockSize = `${Math.floor(Math.min(parseFloat(s.maxBlockSize), room))}px`;
  }
  const refit = () => {
    fitCode();
    revealCode(true);
  };
  // The panel opens on the step's lines (data-compact, CodePanel.astro); the toggle shows the whole file and back.
  const toggle = root.querySelector<HTMLButtonElement>("[data-code-toggle]");
  toggle?.addEventListener(
    "click",
    () => {
      const full = code.toggleAttribute("data-compact") === false;
      toggle.setAttribute("aria-expanded", String(full));
      toggle.textContent = (full ? toggle.dataset.tLess : toggle.dataset.tMore) ?? "";
      refit();
    },
    { signal },
  );
  untilEnd(signal, new ResizeObserver(refit)).observe(rail);
  // The step card's height eases between steps (cards/steps.ts): the box refits once that ends (RESIZED), not on every
  // frame of it, and once per card height (the observer's report of the same final height is skipped). Below the rail
  // layout the card's height never decides the box, so nothing there reads layout.
  const stepsList = root.querySelector<HTMLElement>("[data-steps]")!;
  let fitFor = -1;
  const stepsFit = (h: number) => {
    if (!ctx.layout.rail()) fitFor = -1;
    if (!ctx.layout.rail() || Math.abs(h - fitFor) < 0.5) return;
    fitFor = h;
    refit();
  };
  const stepsObserved = (e: ResizeObserverEntry[]) => !stepsList.hasAttribute("data-resizing") && stepsFit(e.at(-1)!.borderBoxSize[0]!.blockSize);
  untilEnd(signal, new ResizeObserver(stepsObserved)).observe(stepsList);
  // The height is read only in the rail layout: below it this runs inside a camera move and must not read layout.
  stepsList.addEventListener(RESIZED, () => ctx.layout.rail() && stepsFit(stepsList.getBoundingClientRect().height), { signal });
  // Under the 760px shell the rail keeps its size while the window's height changes, and the first screen's edge moves.
  // Only in the rail layout: below it a phone's toolbar showing or hiding changes the height too, and the reader's own
  // scroll of the code panel must stay where it is.
  let fitHeight = innerHeight;
  addEventListener(
    "resize",
    () => {
      // The height is recorded on every resize, in or out of the rail layout, so a later height equal to a stale value
      // (one seen before leaving the layout) still refits.
      const changed = innerHeight !== fitHeight;
      fitHeight = innerHeight;
      if (ctx.layout.rail() && changed) refit();
    },
    { signal },
  );

  return {
    el: code,
    update(n: number, change: StepChange): void {
      // The first render fits the code box after the steps card's stepScroll (the controller's card order): the box's
      // room depends on the card's height, and layout.spec pins the result.
      if (change.first) fitCode();
      const lines = def.steps[n - 1]!.lines;
      for (const li of codeItems) li.classList.toggle("is-hl", lines.includes(Number(li.dataset.line)));
      revealCode(change.first);
    },
    paint(state: unknown): void {
      const overrides = def.codeLines?.(state) ?? {};
      paintLines(texts, def.code.language, def.code.lines.map((line, i) => overrides[i + 1] ?? line));
    },
    refit,
    destroy() {},
  };
}
