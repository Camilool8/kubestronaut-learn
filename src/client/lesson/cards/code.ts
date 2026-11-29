/*
 * The code panel: the step's live lines (highlighted on request, def.steps[i].lines), scrolled into the panel's view
 * when the whole file shows; the lines' text as the scene's state has it (def.codeLines, painted on the scene clock,
 * coloured by token by syntax.ts); and the toggle between the step's lines (the default) and the whole file. The box
 * keeps the stylesheet's height at every width: the rail is the one scroll box from 900px.
 */
import { codeScrollTop } from "../../steps";
import { tokensFor } from "../../syntax";
import { writeTokens, type Token } from "../../yaml";
import { all, type Card, type LessonCtx, type StepChange } from "../context";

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
  /** Shows the live lines at once (the web fonts can change the lines' heights). */
  refit(): void;
}

export function codeCard(ctx: LessonCtx): CodeCard {
  const { root, def, signal } = ctx;
  const source = def.code;
  const panel = root.querySelector<HTMLElement>("[data-code]");
  // A lesson with no manifest (def.code is null) has no panel: the card stays in the controller's list and does nothing.
  if (!source || !panel) return { update() {}, paint() {}, refit() {}, destroy() {} };
  const code: HTMLElement = panel;
  const codeItems = all<HTMLLIElement>(code, "li[data-line]");
  const texts = codeItems.map((li) => li.querySelector<HTMLElement>("[data-text]")!);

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

  const refit = () => revealCode(true);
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
  return {
    el: code,
    update(n: number, change: StepChange): void {
      const lines = def.steps[n - 1]!.lines;
      for (const li of codeItems) li.classList.toggle("is-hl", lines.includes(Number(li.dataset.line)));
      revealCode(change.first);
    },
    paint(state: unknown): void {
      const overrides = def.codeLines?.(state) ?? {};
      paintLines(texts, source.language, source.lines.map((line, i) => overrides[i + 1] ?? line));
    },
    refit,
    destroy() {},
  };
}
