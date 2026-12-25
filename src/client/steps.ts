/*
 * Step state for the lesson page, without the DOM: reading and writing `#step-N`, deciding whether a request
 * plays the scene's timeline or jumps, and the text the page shows or announces. The lesson runtime (src/client/lesson/) wires these to the page.
 * The inline script after the step list in StepPanel.astro repeats firstStep (parseStepHash and the resume record) so
 * the first paint shows the right step; a unit test pins the two together.
 */
import type { FactValue } from "../lessons/define";

const STEP_HASH = /^#step-(.*)$/;

/**
 * The step (1-based) a hash asks for, clamped to 1..total; a `#step-` hash that is not a whole number opens step 1.
 * Null when the hash is not a step hash at all (no hash, or another anchor such as the skip link's `#main`).
 */
export function parseStepHash(hash: string, total: number): number | null {
  const m = STEP_HASH.exec(hash);
  if (!m) return null;
  const raw = m[1]!;
  if (!/^\d+$/.test(raw)) return 1;
  return Math.min(Math.max(Number(raw), 1), Math.max(total, 1));
}

/**
 * The step a lesson opens on: the one a `#step-N` hash asks for; otherwise the step the reader left (`resumed`, from
 * the resume record), clamped to 1..total; otherwise 1. The inline script after the step list in StepPanel.astro
 * repeats this for the first paint; tests/unit/inline-scripts.test.ts pins the two together.
 */
export function firstStep(hash: string, total: number, resumed: number | null): number {
  const fromHash = parseStepHash(hash, total);
  if (fromHash !== null) return fromHash;
  if (resumed === null) return 1;
  return Math.min(Math.max(resumed, 1), Math.max(total, 1));
}

export const stepHash = (n: number): string => `#step-${n}`;

/**
 * What going from step `cur` to `want` does. Every change plays the timeline, including a jump of several steps
 * (step 1 to 6, or back): the scene's plan walks the difference instead of cutting to the target. `want` is
 * clamped to 1..total; null when nothing changes.
 */
export function request(cur: number, want: number, total: number): { to: number; animate: boolean } | null {
  if (!Number.isFinite(want)) return null;
  const to = Math.min(Math.max(Math.trunc(want), 1), total);
  if (to === cur) return null;
  return { to, animate: true };
}

/** Fills `{name}` placeholders in one pass (a value containing braces is not expanded again). */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, name: string) => {
    if (!(name in vars)) throw new Error(`template "${template}" needs "${name}"`);
    return String(vars[name]);
  });
}

/** The live-region text for a step, from the i18n `lesson.announce` template. */
export function announcement(template: string, v: { n: number; total: number; label: string; alt: string }): string {
  return fill(template, v);
}

/** "limit 4" for a max, "floor 3" for a floor, "" for neither. A floor is never shown as a limit. */
export function factBound(f: FactValue, t: { limit: string; floor: string }): string {
  if (f.max !== undefined) return fill(t.limit, { n: f.max });
  if (f.floor !== undefined) return fill(t.floor, { n: f.floor });
  return "";
}

/** Where Next leads from the last step: the next lesson when it is ready, otherwise back to this chapter. */
export type LessonEnd = { kind: "lesson"; title: string } | { kind: "chapter"; n: number };

/**
 * Next's label on step `n` of `total`: the next step's short label, or on the last step the next lesson ("Next lesson:
 * <title>") or the chapter ("Back to Chapter <n>"). `shorts` holds every step's short label in order.
 */
export function nextLabel(
  n: number,
  total: number,
  shorts: string[],
  end: LessonEnd,
  tpl: { step: string; lesson: string; chapter: string },
): string {
  if (n < total) return fill(tpl.step, { label: shorts[n]! });
  return end.kind === "lesson" ? fill(tpl.lesson, { title: end.title }) : fill(tpl.chapter, { n: end.n });
}

/** Which way a step change moves: "forward" to a later step, "back" to an earlier one. */
export const stepDirection = (from: number, to: number): "forward" | "back" => (to > from ? "forward" : "back");

/**
 * How much of what the reader was on (the outgoing step's text) must still show below the pinned edge for a step
 * change to move the page to it (px, matches --sp-64: two to three body lines). Less than that is a sliver: the reader
 * has scrolled past the step to the code panel, and what they look at stays still (readerPast).
 */
export const CARD_MIN_SHOWN = 64;

/**
 * Below 900px, after a step change: whether the page jumps to bring the card under the pinned edge (src/client/lesson/cards/steps.ts
 * place). True when the card's top is under the edge (`top < edge`) and at least CARD_MIN_SHOWN px of the
 * outgoing step's text still reach below the edge (`bottom` is that text's last line, not the card's box, which ends
 * after the step's bottom padding). `top`, `bottom` and `edge` are viewport y coordinates.
 */
export const cardJumps = (top: number, bottom: number, edge: number): boolean => top < edge && bottom - edge >= CARD_MIN_SHOWN;

/**
 * Whether the reader is past the card at a step change (controller ruling, 2026-11-27): its top above the pinned edge
 * and less than CARD_MIN_SHOWN px of what the reader was on below it, so they are reading what comes after it (the code
 * panel, the facts, the sources). The steps card then keeps that still: the card takes its new height at once and the
 * page (or the rail) scrolls by the change in the same frame. Never true together with cardJumps.
 */
export const readerPast = (top: number, bottom: number, edge: number): boolean => top < edge && bottom - edge < CARD_MIN_SHOWN;

/**
 * Room above the first live code line when the code panel scrolls to it, in px. codeScrollTop
 * uses it for the code card, and FirstPaint.astro passes it to its inline script, so the first paint and the module agree.
 */
export const CODE_HEADROOM = 30;

/**
 * The facts whose value differs from the one on screen (`shown`, fact id -> text). A fact with nothing shown yet is
 * not a change, so the first paint never pops a number.
 */
export function changedFacts(shown: Record<string, string | undefined>, facts: FactValue[]): string[] {
  return facts.filter((f) => !!shown[f.id] && shown[f.id] !== String(f.value)).map((f) => f.id);
}

/**
 * Where a code line's wrapped text and its note hang, in characters: its leading spaces, plus the dash of a YAML
 * list item ("- name: nginx" hangs under "name").
 */
export function codeIndent(line: string): number {
  const m = /^( *)(- )?/.exec(line)!;
  return m[1]!.length + (m[2] ? 2 : 0);
}

/**
 * Where the code panel scrolls to (its scrollTop) so the live lines show: the first one CODE_HEADROOM below the top
 * when the whole run fits that way; when it fits only with less room above, the run's end at the bottom; when it does
 * not fit at all, the first line with its headroom. `first` and `last` are the run's top and bottom edges in the
 * panel's scroll coordinates, `view` the panel's height. FirstPaint.astro's inline script repeats this; keep the two
 * in step.
 */
export function codeScrollTop(first: number, last: number, view: number, headroom = CODE_HEADROOM): number {
  const top = first - headroom;
  if (last - top <= view || last - first > view) return Math.max(0, top);
  return Math.max(0, last - view);
}

/**
 * The facts summary ("4 running · limit 4 · 3 available · floor 3 · 0 terminating") as its items, each a count with its bound
 * ("4 running · limit 4"), so a line breaks between items and never inside one. Only facts with a short label, and nothing while
 * every one of them is 0: a line of zeros tells the reader nothing yet.
 */
export function summaryItems(
  facts: FactValue[],
  shorts: Record<string, string | undefined>,
  t: { limit: string; floor: string; item: string; sep: string },
): string[] {
  const items: string[] = [];
  if (facts.every((f) => f.value === 0 || !shorts[f.id])) return items;
  for (const f of facts) {
    // A name that is a countable thing gives both its forms: "server|servers".
    const [one, many = one] = (shorts[f.id] ?? "").split("|");
    const label = f.value === 1 ? one : many;
    if (!label) continue;
    const parts = [fill(t.item, { value: f.value, label })];
    if (f.max !== undefined) parts.push(fill(t.limit, { n: f.max }));
    if (f.floor !== undefined) parts.push(fill(t.floor, { n: f.floor }));
    items.push(parts.join(t.sep));
  }
  return items;
}
