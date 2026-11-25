import { chapters } from "../curriculum/chapters";
import type { SceneScript } from "../engine/scene";

export interface FactValue {
  id: string;
  value: number;
  max?: number;
}

export interface LessonDef<S> {
  id: string;
  /** Chapter id, e.g. "04". */
  chapter: string;
  /** Lesson slug, e.g. "replicasets-deployments". */
  slug: string;
  /** Kubernetes minor the lesson was checked against. Exactly one of this and `checkedOn`. */
  verifiedAgainst?: string;
  /** ISO date of the last check, for calendar-clocked lessons; needs `maxAgeDays`. */
  checkedOn?: string;
  maxAgeDays?: number;
  maturity: { api: string; stage: "Alpha" | "Beta" | "GA" | "Deprecated"; since: string }[];
  exam: { cert: string; bank: string; domain: string; weight: number } | null;
  sources: { title: string; url: string; publisher: string }[];
  code: { file: string; language: "yaml"; lines: string[] };
  steps: { id: string; state: S; lines: number[] }[];
  scene: SceneScript<S>;
  facts(state: S): FactValue[];
}

export const STEP_KINDS = ["Concept", "Action", "Rule", "Process", "Recap"] as const;
export type StepKind = (typeof STEP_KINDS)[number];

export interface StepText {
  label: string;
  kind: StepKind;
  body: string[];
  note?: { title: string; text: string };
  cmd?: string;
  sceneAlt: string;
}

export interface LessonText {
  title: string;
  summary: string;
  steps: Record<string, StepText>;
  facts: Record<string, { label: string; formula?: string }>;
  codeComments?: Record<string, string>;
}

export class LessonError extends Error {
  problems: string[];
  constructor(subject: string, problems: string[]) {
    super(`${subject}:\n${problems.map((p) => `  - ${p}`).join("\n")}`);
    this.name = "LessonError";
    this.problems = problems;
  }
}

const STAGES = ["Alpha", "Beta", "GA", "Deprecated"];

export function defineLesson<S>(def: LessonDef<S>): LessonDef<S> {
  const problems: string[] = [];

  if (!!def.verifiedAgainst === !!def.checkedOn) problems.push("set exactly one of verifiedAgainst and checkedOn");
  if (def.checkedOn && !(def.maxAgeDays && def.maxAgeDays > 0)) problems.push("checkedOn requires maxAgeDays");

  const chapter = chapters.find((c) => c.id === def.chapter);
  const ref = chapter?.lessons.find((l) => l.slug === def.slug);
  if (!ref) problems.push(`chapter "${def.chapter}" with slug "${def.slug}" is not in the curriculum`);
  else if (ref.id !== def.id) {
    problems.push(`id "${def.id}" does not match the curriculum id "${ref.id}" for chapter "${def.chapter}" slug "${def.slug}"`);
  }

  for (const m of def.maturity) {
    if (!STAGES.includes(m.stage)) problems.push(`maturity of ${m.api} has unknown stage "${m.stage}"`);
  }

  if (def.sources.length === 0) problems.push("sources is empty");
  for (const s of def.sources) {
    if (!s.url.startsWith("https://")) problems.push(`source "${s.title}" url must start with https://`);
  }

  if (def.steps.length === 0) problems.push("steps is empty");
  const seen = new Set<string>();
  const reported = new Set<string>();
  const total = def.code.lines.length;
  for (const step of def.steps) {
    if (seen.has(step.id) && !reported.has(step.id)) {
      problems.push(`step id "${step.id}" is used more than once`);
      reported.add(step.id);
    }
    seen.add(step.id);
    for (const line of step.lines) {
      if (!Number.isInteger(line) || line < 1 || line > total) {
        problems.push(`line ${line} is outside ${def.code.file} (${total} lines)`);
      }
    }
  }

  if (problems.length) throw new LessonError(`lesson ${def.id || "(no id)"} is invalid`, problems);
  return def;
}

function markupProblems(stepId: string, body: string): string[] {
  const out: string[] = [];
  const open: string[] = [];
  const where = `body of step "${stepId}"`;
  // Strip well-formed tags first; a "<" left over is a bare angle bracket.
  for (const m of body.matchAll(/<([^<>]*)>/g)) {
    const inner = m[1]!;
    const closing = inner.startsWith("/");
    const name = inner.replace(/^\//, "").trim().split(/\s/)[0]!.toLowerCase();
    if (name !== "b" && name !== "code") {
      out.push(`${where} uses <${name}>`);
      continue;
    }
    if (inner.replace(/^\//, "").trim() !== name) {
      out.push(`${where} puts attributes on <${name}>`);
      continue;
    }
    if (!closing) open.push(name);
    else if (open.length === 0) out.push(`${where} has a stray </${name}>`);
    else if (open[open.length - 1] !== name) out.push(`${where} closes </${name}> while <${open[open.length - 1]}> is open`);
    else open.pop();
  }
  for (const name of open) out.push(`${where} has an unclosed <${name}>`);
  if (/<[^>]*$|<(?![^<>]*>)/.test(body)) out.push(`${where} has a bare "<" (write &lt;)`);
  return out;
}

export function validateLessonText(def: LessonDef<unknown>, text: LessonText): void {
  const problems: string[] = [];
  const ids = new Set(def.steps.map((s) => s.id));

  for (const id of Object.keys(text.steps)) {
    if (!ids.has(id)) problems.push(`text has step "${id}" but the lesson does not`);
  }

  for (const step of def.steps) {
    const t = text.steps[step.id];
    if (!t) {
      problems.push(`step "${step.id}" has no text`);
      continue;
    }
    if (!t.sceneAlt || !t.sceneAlt.trim()) problems.push(`step "${step.id}" has no sceneAlt`);
    if (!(STEP_KINDS as readonly string[]).includes(t.kind)) problems.push(`step "${step.id}" has unknown kind "${t.kind}"`);
    for (const para of t.body ?? []) problems.push(...markupProblems(step.id, para));
  }

  const last = def.steps[def.steps.length - 1];
  const lastText = last && text.steps[last.id];
  if (last && lastText && lastText.kind !== "Recap") {
    problems.push(`last step "${last.id}" must be a Recap, not ${lastText.kind}`);
  }

  // Every fact the lesson can show needs a label: step 0 (as the brief says) and every other step.
  const missing = new Set<string>();
  for (const step of def.steps) {
    for (const f of def.facts(step.state)) {
      if (!text.facts[f.id] && !missing.has(f.id)) {
        missing.add(f.id);
        problems.push(`fact "${f.id}" has no label`);
      }
    }
  }

  if (problems.length) throw new LessonError(`lesson ${def.id} text is invalid`, problems);
}
