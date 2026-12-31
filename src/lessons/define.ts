import { course } from "../../course.config";
import { chapters } from "../curriculum/chapters";
import type { SceneScript } from "../engine/scene";
import { CODE_LANGUAGES, type CodeLanguage } from "../client/syntax";

export interface FactValue {
  id: string;
  value: number;
  /** A ceiling the value never passes (e.g. replicas + maxSurge). Not with `floor`. */
  max?: number;
  /** A minimum the value never drops below (e.g. replicas - maxUnavailable). Not with `max`. */
  floor?: number;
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
  /** `source` is the id of the source that backs the entry. */
  maturity: { api: string; stage: "Alpha" | "Beta" | "GA" | "Deprecated"; since: string; source: string }[];
  /** `bank` must be the cert's bank in course.config.ts; `domain` must be in the chapter's checkpoint for the cert. */
  exam: { cert: "CKA" | "CKAD" | "KCNA"; bank: string; domain: string; weight: number; source: string } | null;
  /** `id` is a short slug, unique in the lesson; every source is cited by a step, the exam or a maturity entry. */
  sources: { id: string; title: string; url: string; publisher: string }[];
  /** The example file in the code panel, or `null` for a lesson with no manifest: the page then has no code panel. */
  code: { file: string; language: CodeLanguage; lines: string[] } | null;
  /** Lines whose text depends on the state (line number -> replacement), e.g. an image a step edits. */
  codeLines?(state: S): Record<number, string>;
  /** `sources`: the ids of the sources that back the step's text, at least one, no duplicates. */
  steps: { id: string; state: S; lines: number[]; sources: string[] }[];
  scene: SceneScript<S>;
  facts(state: S): FactValue[];
}

const STEP_KINDS = ["Concept", "Action", "Rule", "Process", "Recap"] as const;
export type StepKind = (typeof STEP_KINDS)[number];

export interface StepText {
  label: string;
  /** The step's name in the tracker and the "Next" label, at most SHORT_MAX characters. */
  short: string;
  kind: StepKind;
  body: string[];
  note?: { title: string; text: string };
  /** One question to answer from memory; the page keeps the answer closed until it is asked for. */
  check?: { question: string; answer: string };
  /** On the last step: the question the next lesson answers. */
  leadsTo?: string;
  cmd?: string;
  sceneAlt: string;
}

/** The exercise after the last step. `do`, `see`, `lead` and `needs` carry <b> and <code> like a step's body. */
export interface TryIt {
  /** What the reader will do and find out. */
  lead: string;
  /** What the cluster must have, when any test cluster is not enough. */
  needs?: string;
  steps: {
    do: string;
    /** A file to save first: its text, or `lesson: true` for the file in the code panel. */
    file?: { name: string; text: string } | { name: string; lesson: true };
    /** One command per line. */
    run: string[];
    /** What the commands show when all is well. */
    see?: string;
  }[];
}

export interface LessonText {
  title: string;
  summary: string;
  steps: Record<string, StepText>;
  /**
   * `short` is the fact's name in the one-line summary on the stage ("running"). A fact without one is detail: it
   * shows in the facts card only, so the stage keeps to the few counts that prove the step.
   */
  facts: Record<string, { label: string; formula?: string; short?: string }>;
  /** Heading of the facts strip, e.g. "Pods and ReplicaSets". */
  factsTitle?: string;
  /** Scene text (stickers, stamps), keyed by the scene script's `labelKeys`. */
  sceneLabels: Record<string, string>;
  codeComments?: Record<string, string>;
  /** Details an exam asks for that the steps leave out: questions with closed answers on the chapter page. */
  examDetails?: ExamDetail[];
  tryIt?: TryIt;
}

export interface ExamDetail {
  question: string;
  answer: string;
  source: { title: string; url: string };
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
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
/** Longest step `short` label, so the tracker and "Next: <short>" stay on one line. */
const SHORT_MAX = 24;

export function defineLesson<S>(def: LessonDef<S>): LessonDef<S> {
  const problems: string[] = [];

  if (!!def.verifiedAgainst === !!def.checkedOn) problems.push("set exactly one of verifiedAgainst and checkedOn");
  if (def.checkedOn && !(def.maxAgeDays && def.maxAgeDays > 0)) problems.push("checkedOn requires maxAgeDays");

  if (def.exam && !Object.hasOwn(course.banks, def.exam.cert)) {
    problems.push(`exam cert "${def.exam.cert}" has no bank; known banks: ${Object.keys(course.banks).join(", ")}`);
  }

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
  const sourceIds = new Set<string>();
  for (const s of def.sources) {
    if (!s.url.startsWith("https://")) problems.push(`source "${s.title}" url must start with https://`);
    if (!SLUG.test(s.id ?? "")) problems.push(`source "${s.title}" id "${s.id ?? ""}" must be a lowercase slug`);
    if (sourceIds.has(s.id)) problems.push(`source id "${s.id}" is used more than once`);
    sourceIds.add(s.id);
  }
  // A source counts as cited when a step, the exam or a maturity entry names it.
  const cited = new Set<string>();
  const cite = (id: string, by: string) => {
    if (!sourceIds.has(id)) problems.push(`${by} cites unknown source "${id}"`);
    cited.add(id);
  };
  if (def.exam) cite(def.exam.source, "exam");
  for (const m of def.maturity) cite(m.source, `maturity of ${m.api}`);
  for (const step of def.steps) {
    const ids = step.sources ?? [];
    if (ids.length === 0) problems.push(`step "${step.id}" cites no source`);
    const once = new Set<string>();
    for (const id of ids) {
      if (once.has(id)) problems.push(`step "${step.id}" cites "${id}" twice`);
      else cite(id, `step "${step.id}"`);
      once.add(id);
    }
  }
  for (const id of sourceIds) if (!cited.has(id)) problems.push(`source "${id}" is cited by nothing`);

  if (def.code && def.code.lines.length === 0) problems.push("code has no lines; use code: null for a lesson with no manifest");
  if (def.code && !CODE_LANGUAGES.includes(def.code.language))
    problems.push(`code language "${def.code.language}" is not one of ${CODE_LANGUAGES.join(", ")}`);

  if (def.steps.length === 0) problems.push("steps is empty");
  const seen = new Set<string>();
  const reported = new Set<string>();
  const total = def.code?.lines.length ?? 0;
  const file = def.code?.file ?? "";
  // The facts strip is built once from the first step: every step must name the same facts, in the same order.
  const firstStep = def.steps[0];
  const firstIds = firstStep ? def.facts(firstStep.state).map((f) => f.id) : [];
  for (const step of def.steps) {
    if (seen.has(step.id) && !reported.has(step.id)) {
      problems.push(`step id "${step.id}" is used more than once`);
      reported.add(step.id);
    }
    seen.add(step.id);
    const rewritten = Object.keys(def.codeLines?.(step.state) ?? {});
    if (!def.code) {
      if (step.lines.length) problems.push(`step "${step.id}" highlights lines, but the lesson has no code`);
      if (rewritten.length) problems.push(`codeLines rewrites lines in step "${step.id}", but the lesson has no code`);
    } else {
      for (const line of step.lines) {
        if (!Number.isInteger(line) || line < 1 || line > total) {
          problems.push(`line ${line} is outside ${file} (${total} lines)`);
        }
      }
      for (const key of rewritten) {
        const line = Number(key);
        if (!Number.isInteger(line) || line < 1 || line > total) {
          problems.push(`codeLines line ${key} is outside ${file} (${total} lines) in step "${step.id}"`);
        }
      }
    }
    const facts = def.facts(step.state);
    const ids = facts.map((f) => f.id);
    if (firstStep && ids.join("\0") !== firstIds.join("\0")) {
      problems.push(
        `facts of step "${step.id}" have ids [${ids.join(", ")}], step "${firstStep.id}" has [${firstIds.join(", ")}]; every step must return the same fact ids in the same order`,
      );
    }
    for (const f of facts) {
      if (f.max !== undefined && f.floor !== undefined && !reported.has(`fact:${f.id}`)) {
        problems.push(`fact "${f.id}" sets both max and floor`);
        reported.add(`fact:${f.id}`);
      }
    }
  }

  if (problems.length) throw new LessonError(`lesson ${def.id || "(no id)"} is invalid`, problems);
  return def;
}

function markupProblems(where: string, body: string): string[] {
  const out: string[] = [];
  const open: string[] = [];
  // Strip well-formed tags first; a "<" left over is a bare angle bracket.
  for (const m of body.matchAll(/<([^<>]*)>/g)) {
    const inner = m[1]!;
    const closing = inner.startsWith("/");
    const name = inner.replace(/^\//, "").trim().split(/\s/)[0]!.toLowerCase();
    if (name === "b/" || name === "code/") {
      out.push(`${where} uses self-closing <${name}>`);
      continue;
    }
    if (name !== "b" && name !== "code") {
      out.push(`${where} uses <${inner.replace(/^\//, "").trim().split(/\s/)[0]}>`);
      continue;
    }
    const bare = inner.replace(/^\//, "").trim();
    if (bare !== bare.toLowerCase() && bare.toLowerCase() === name) {
      out.push(`${where} uses uppercase <${bare}>; use lowercase`);
      continue;
    }
    if (bare !== name) {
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
    for (const para of t.body ?? []) problems.push(...markupProblems(`body of step "${step.id}"`, para));
    if (t.note) problems.push(...markupProblems(`note of step "${step.id}"`, t.note.text));
    if (t.check) {
      problems.push(...markupProblems(`check question of step "${step.id}"`, t.check.question));
      problems.push(...markupProblems(`check answer of step "${step.id}"`, t.check.answer));
    }
  }
  (text.examDetails ?? []).forEach((d, i) => {
    problems.push(...markupProblems(`question of exam detail ${i + 1}`, d.question));
    problems.push(...markupProblems(`answer of exam detail ${i + 1}`, d.answer));
  });

  if (text.tryIt) {
    const { lead, needs, steps } = text.tryIt;
    problems.push(...markupProblems("lead of tryIt", lead), ...markupProblems("needs of tryIt", needs ?? ""));
    steps.forEach((s, i) => {
      problems.push(...markupProblems(`do of tryIt step ${i + 1}`, s.do), ...markupProblems(`see of tryIt step ${i + 1}`, s.see ?? ""));
      if (s.file && "lesson" in s.file && s.file.name !== def.code?.file) {
        problems.push(`tryIt step ${i + 1} saves the lesson's file as "${s.file.name}", but the lesson ${def.code ? `calls it "${def.code.file}"` : "has no file"}`);
      }
    });
  }

  const last = def.steps[def.steps.length - 1];
  const lastText = last && text.steps[last.id];
  if (last && lastText && lastText.kind !== "Recap") {
    problems.push(`last step "${last.id}" must be a Recap, not ${lastText.kind}`);
  }

  const lineCount = def.code?.lines.length ?? 0;
  for (const key of Object.keys(text.codeComments ?? {})) {
    const line = Number(key);
    if (!def.code) problems.push(`code comment "${key}" has no line to sit on: the lesson has no code`);
    else if (!/^\d+$/.test(key) || line < 1 || line > lineCount) {
      problems.push(`code comment "${key}" is not a line of ${def.code.file} (${lineCount} lines)`);
    }
  }

  for (const key of def.scene.labelKeys) {
    if (!isNonEmpty(text.sceneLabels?.[key])) problems.push(`scene label "${key}" is missing`);
  }
  for (const [key, params] of Object.entries(def.scene.labelParams ?? {})) {
    const label = text.sceneLabels?.[key];
    if (!isNonEmpty(label)) continue;
    for (const p of params) if (!label.includes(`{${p}}`)) problems.push(`scene label "${key}" must contain {${p}}`);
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

const isStr = (v: unknown): v is string => typeof v === "string";
const isNonEmpty = (v: unknown): v is string => isStr(v) && v.trim() !== "";
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

const isExamDetail = (v: unknown): v is ExamDetail =>
  isObj(v) && isNonEmpty(v.question) && isNonEmpty(v.answer) && isObj(v.source) && isNonEmpty(v.source.title) && isStr(v.source.url) && v.source.url.startsWith("https://");

function tryItProblems(v: unknown): string[] {
  if (!isObj(v) || !isNonEmpty(v.lead) || !Array.isArray(v.steps) || v.steps.length === 0) return ["tryIt needs a lead and a list of steps"];
  const problems: string[] = [];
  if (v.needs !== undefined && !isNonEmpty(v.needs)) problems.push("tryIt needs must be a non-empty string");
  v.steps.forEach((s: unknown, i) => {
    const step = `tryIt step ${i + 1}`;
    if (!isObj(s) || !isNonEmpty(s.do) || !Array.isArray(s.run) || s.run.length === 0 || !s.run.every((c) => isNonEmpty(c) && !c.includes("\n"))) {
      problems.push(`${step} needs do, and run with one command per line`);
      return;
    }
    if (s.see !== undefined && !isNonEmpty(s.see)) problems.push(`${step} see must be a non-empty string`);
    if (s.file !== undefined && !(isObj(s.file) && isNonEmpty(s.file.name) && isNonEmpty(s.file.text) !== (s.file.lesson === true))) {
      problems.push(`${step} file needs a name, and either text or lesson: true`);
    }
  });
  return problems;
}

/** Checks the shape of parsed en.yaml before it is trusted as LessonText; throws one LessonError listing every problem. */
export function parseLessonText(lessonId: string, raw: unknown): LessonText {
  const problems: string[] = [];
  if (!isObj(raw)) throw new LessonError(`lesson ${lessonId} text is invalid`, ["en.yaml is empty or not a mapping"]);
  if (!isNonEmpty(raw.title)) problems.push("title must be a non-empty string");
  if (!isNonEmpty(raw.summary)) problems.push("summary must be a non-empty string");
  if (!isObj(raw.steps)) problems.push("steps must be a mapping");
  else {
    for (const [id, st] of Object.entries(raw.steps)) {
      if (!isObj(st)) {
        problems.push(`step "${id}" must be a mapping`);
        continue;
      }
      if (!isNonEmpty(st.label)) problems.push(`step "${id}" label must be a non-empty string`);
      if (!isNonEmpty(st.short)) problems.push(`step "${id}" short must be a non-empty string`);
      else if (st.short.length > SHORT_MAX) problems.push(`step "${id}" short must be at most ${SHORT_MAX} characters`);
      if (st.kind === undefined || st.kind === null) problems.push(`step "${id}" has no kind`);
      if (!Array.isArray(st.body) || !st.body.every(isStr)) problems.push(`step "${id}" body must be a list of strings`);
      if (st.note !== undefined && !(isObj(st.note) && isStr(st.note.title) && isStr(st.note.text))) {
        problems.push(`step "${id}" note needs a string title and text`);
      }
      if (st.check !== undefined && !(isObj(st.check) && isNonEmpty(st.check.question) && isNonEmpty(st.check.answer))) {
        problems.push(`step "${id}" check needs a question and an answer`);
      }
      if (st.leadsTo !== undefined && !isNonEmpty(st.leadsTo)) problems.push(`step "${id}" leadsTo must be a non-empty string`);
      if (st.cmd !== undefined && !isStr(st.cmd)) problems.push(`step "${id}" cmd must be a string`);
      if (st.sceneAlt !== undefined && !isStr(st.sceneAlt)) problems.push(`step "${id}" sceneAlt must be a string`);
    }
  }
  if (!isObj(raw.facts)) problems.push("facts must be a mapping");
  else {
    for (const [id, f] of Object.entries(raw.facts)) {
      if (!isObj(f) || !isNonEmpty(f.label)) problems.push(`fact "${id}" label must be a non-empty string`);
      else {
        if (f.formula !== undefined && !isStr(f.formula)) problems.push(`fact "${id}" formula must be a string`);
        if (f.short !== undefined && !isNonEmpty(f.short)) problems.push(`fact "${id}" short must be a non-empty string`);
      }
    }
  }
  if (!isObj(raw.sceneLabels)) problems.push("sceneLabels must be a mapping");
  else {
    for (const [key, v] of Object.entries(raw.sceneLabels)) {
      if (!isNonEmpty(v)) problems.push(`scene label "${key}" must be a non-empty string`);
    }
  }
  if (raw.factsTitle !== undefined && !isNonEmpty(raw.factsTitle)) problems.push("factsTitle must be a non-empty string");
  if (raw.codeComments !== undefined && !(isObj(raw.codeComments) && Object.values(raw.codeComments).every(isStr))) {
    problems.push("codeComments must map line keys to strings");
  }
  if (raw.examDetails !== undefined && !(Array.isArray(raw.examDetails) && raw.examDetails.length > 0 && raw.examDetails.every(isExamDetail))) {
    problems.push("examDetails must be a list of question, answer and source (title and https url)");
  }
  if (raw.tryIt !== undefined) problems.push(...tryItProblems(raw.tryIt));
  if (problems.length) throw new LessonError(`lesson ${lessonId} text is invalid`, problems);
  return raw as unknown as LessonText;
}
