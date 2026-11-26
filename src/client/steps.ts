/*
 * Step state for the lesson page, without the DOM: reading and writing `#step-N`, deciding whether a request
 * plays the scene's timeline or jumps, and the text the page shows or announces. lesson.ts wires these to the page.
 * The inline script after the step list in StepPanel.astro repeats parseStepHash so the first paint shows the right
 * step; keep the two in step.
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

export const stepHash = (n: number): string => `#step-${n}`;

/**
 * What going from step `cur` to `want` does: one step either way plays the timeline (`animate: true`); a longer
 * jump renders the target directly. `want` is clamped to 1..total; null when nothing changes.
 */
export function request(cur: number, want: number, total: number): { to: number; animate: boolean } | null {
  if (!Number.isFinite(want)) return null;
  const to = Math.min(Math.max(Math.trunc(want), 1), total);
  if (to === cur) return null;
  return { to, animate: Math.abs(to - cur) === 1 };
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

/** The narrow-screen one-liner, e.g. "4 running · limit 4 · 3 available · 0 terminating". Only facts with a short label. */
export function summaryLine(
  facts: FactValue[],
  shorts: Record<string, string | undefined>,
  t: { limit: string; floor: string; item: string; sep: string },
): string {
  const parts: string[] = [];
  for (const f of facts) {
    const label = shorts[f.id];
    if (!label) continue;
    parts.push(fill(t.item, { value: f.value, label }));
    if (f.max !== undefined) parts.push(fill(t.limit, { n: f.max }));
  }
  return parts.join(t.sep);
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
