/*
 * Lesson drafts in content/lessons/ (see content/README.md). A draft is the written half of a lesson, kept where the
 * lesson loader does not read, so it is not published. Each package is held to the same rules as a published lesson
 * (defineLesson, parseLessonText, validateLessonText, checkPractice) plus the draft-only rules below, and
 * content/STATUS.md must match what the packages say.
 *
 * Rewrite the status file after changing a package: UPDATE_STATUS=1 pnpm vitest run tests/unit/content-drafts.test.ts
 */
// @ts-expect-error node types are not installed; vitest runs in node
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { parse } from "yaml";
import { course } from "../../course.config";
import { chapters } from "../../src/curriculum/chapters";
import { c } from "../../src/curriculum/text";
import { lessonPath } from "../../src/curriculum/urls";
import { defineLesson, parseLessonText, validateLessonText, type LessonDef, type LessonText } from "../../src/lessons/define";
import { checkFreshness } from "../../src/lessons/freshness";
import { checkPractice } from "../../src/lessons/load";

declare const process: { cwd(): string; env: Record<string, string | undefined> };

const ROOT = `${process.cwd()}/content`;
const FILES = ["en.yaml", "lesson.yaml", "scene.md", "practice.yaml", "verification.yaml"] as const;
/** Words a step may spend, so it fits about one phone screen. Side topics go in the note. */
const BODY_WORDS = 85;
const BODY_PARAGRAPHS = 2;
const RECAP_WORDS = 120;
const RECAP_PARAGRAPHS = 4;
const NOTE_WORDS = 50;
/** Counts shown on the stage: facts whose text has a `short`. */
const STAGE_COUNTS = 3;
const SCENE_HEADINGS = ["Actors", "Layout", "Steps", "Motion", "Counts and labels", "Must not show", "Reduced motion and small screens"];
const ACTIONS = ["enter", "show", "hide", "move", "pulse", "ready", "terminate", "remove", "stamp", "shake", "hop", "dim", "undim"];
const CLAIM_STATUS = ["confirmed", "corrected", "unconfirmed"];
const CHECKS = ["docs", "cncf", "cluster"];
const COMMAND_STATUS = ["passed", "unverified"];
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

type Any = any; // parsed YAML; every field is checked before use

interface Draft {
  id: string;
  chapter: string;
  dir: string;
  missing: string[];
  text?: Any;
  structure?: Any;
  scene?: string;
  practice?: Any;
  verification?: Any;
}

const words = (s: string) => s.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
const read = (path: string): string => readFileSync(path, "utf8") as string;
const dirs = (path: string): string[] =>
  existsSync(path) ? (readdirSync(path, { withFileTypes: true }) as { name: string; isDirectory(): boolean }[]).filter((e) => e.isDirectory()).map((e) => e.name) : [];

const expected = new Map(chapters.flatMap((ch) => ch.lessons.map((l) => [lessonPath(ch, l).replace(/\/$/, ""), { id: l.id, chapter: ch.id }] as const)));

function loadDrafts(): { drafts: Draft[]; strays: string[] } {
  const drafts: Draft[] = [];
  const strays: string[] = [];
  for (const chapterDir of dirs(`${ROOT}/lessons`)) {
    for (const lessonDir of dirs(`${ROOT}/lessons/${chapterDir}`)) {
      const rel = `${chapterDir}/${lessonDir}`;
      const ref = expected.get(rel);
      if (!ref) {
        strays.push(rel);
        continue;
      }
      const dir = `${ROOT}/lessons/${rel}`;
      const d: Draft = { ...ref, dir: rel, missing: FILES.filter((f) => !existsSync(`${dir}/${f}`)) };
      if (d.missing.length === 0) {
        d.text = parse(read(`${dir}/en.yaml`));
        d.structure = parse(read(`${dir}/lesson.yaml`));
        d.scene = read(`${dir}/scene.md`);
        d.practice = parse(read(`${dir}/practice.yaml`));
        d.verification = parse(read(`${dir}/verification.yaml`));
      }
      drafts.push(d);
    }
  }
  return { drafts, strays };
}

const { drafts, strays } = loadDrafts();

/** The draft as defineLesson takes it: a step's state is its own row of lesson.yaml (fact values, code line edits). */
function toDef(s: Any): LessonDef<Any> {
  return {
    id: s.id,
    chapter: s.chapter,
    slug: s.slug,
    verifiedAgainst: s.verifiedAgainst,
    checkedOn: s.checkedOn,
    maxAgeDays: s.maxAgeDays,
    maturity: s.maturity ?? [],
    exam: s.exam ?? null,
    sources: s.sources ?? [],
    code: s.code ?? null,
    codeLines: (step: Any) => step.codeLines ?? {},
    steps: (s.steps ?? []).map((step: Any) => ({ id: step.id, state: step, lines: step.lines ?? [], sources: step.sources ?? [] })),
    scene: { labelKeys: s.scene?.labelKeys ?? [], labelParams: s.scene?.labelParams ?? {} } as Any,
    facts: (step: Any) => (s.facts ?? []).map((f: Any) => ({ id: f.id, value: step.facts?.[f.id], max: f.max, floor: f.floor })),
  };
}

function draftProblems(d: Draft): string[] {
  const out: string[] = [];
  const s = d.structure;
  const v = d.verification;
  const p = d.practice;
  const text = d.text as LessonText;
  const stepIds: string[] = (s.steps ?? []).map((x: Any) => x.id);
  const sourceIds = new Set<string>((s.sources ?? []).map((x: Any) => x.id));

  // Freshness: a draft says which minor it was written against, never one the course has not reached. A published
  // lesson moves on with the course (tests/unit/freshness-gate.test.ts); its draft stays as the record of its writing.
  if (s.verifiedAgainst !== undefined && checkFreshness([{ id: s.id, status: "ready", verifiedAgainst: course.kubernetes }], s.verifiedAgainst, new Date()).length > 0)
    out.push(`verifiedAgainst "${s.verifiedAgainst}" is newer than the course minor ${course.kubernetes}`);
  if (s.checkedOn !== undefined && !ISO_DATE.test(String(s.checkedOn))) out.push(`checkedOn "${s.checkedOn}" is not an ISO date`);

  // Facts: every step gives every declared fact a number inside its limits; at most three are stage counts.
  for (const step of s.steps ?? []) {
    for (const f of s.facts ?? []) {
      const value = step.facts?.[f.id];
      if (typeof value !== "number") out.push(`step "${step.id}" gives fact "${f.id}" no number`);
      else if (f.max !== undefined && value > f.max) out.push(`step "${step.id}" fact "${f.id}" is ${value}, above its max ${f.max}`);
      else if (f.floor !== undefined && value < f.floor) out.push(`step "${step.id}" fact "${f.id}" is ${value}, below its floor ${f.floor}`);
    }
    for (const key of Object.keys(step.facts ?? {})) if (!(s.facts ?? []).some((f: Any) => f.id === key)) out.push(`step "${step.id}" sets undeclared fact "${key}"`);
  }
  const declared = new Set<string>((s.facts ?? []).map((f: Any) => f.id));
  for (const id of Object.keys(text.facts ?? {})) if (!declared.has(id)) out.push(`en.yaml labels fact "${id}", which lesson.yaml does not declare`);
  const counts = Object.values(text.facts ?? {}).filter((f) => f.short).length;
  if (counts > STAGE_COUNTS) out.push(`${counts} facts have a short name; the stage shows at most ${STAGE_COUNTS}`);

  // Scene labels: exactly the keys the scene brief names.
  const labelKeys = new Set<string>(s.scene?.labelKeys ?? []);
  for (const key of Object.keys(text.sceneLabels ?? {})) if (!labelKeys.has(key)) out.push(`en.yaml has scene label "${key}", which lesson.yaml's scene.labelKeys does not list`);

  // Length: one idea per step, about one phone screen.
  for (const id of stepIds) {
    const t = text.steps?.[id];
    if (!t) continue;
    const recap = t.kind === "Recap";
    const total = (t.body ?? []).reduce((n, para) => n + words(para), 0);
    if (total > (recap ? RECAP_WORDS : BODY_WORDS)) out.push(`step "${id}" body is ${total} words; the limit is ${recap ? RECAP_WORDS : BODY_WORDS}`);
    if ((t.body ?? []).length === 0) out.push(`step "${id}" has an empty body`);
    if ((t.body ?? []).length > (recap ? RECAP_PARAGRAPHS : BODY_PARAGRAPHS)) out.push(`step "${id}" has ${(t.body ?? []).length} paragraphs; the limit is ${recap ? RECAP_PARAGRAPHS : BODY_PARAGRAPHS}`);
    if (t.note && words(t.note.text) > NOTE_WORDS) out.push(`step "${id}" note is ${words(t.note.text)} words; the limit is ${NOTE_WORDS}`);
  }

  // Scene brief: every section, every step, and motion in the engine's action words.
  const sections = new Map<string, string>();
  for (const part of (d.scene ?? "").split(/^## /m).slice(1)) sections.set(part.slice(0, part.indexOf("\n")).trim(), part);
  for (const h of SCENE_HEADINGS) if (!sections.has(h)) out.push(`scene.md has no "## ${h}" section`);
  for (const id of stepIds) {
    if (sections.has("Steps") && !sections.get("Steps")!.includes(`\`${id}\``)) out.push(`scene.md "Steps" does not cover step \`${id}\``);
  }
  for (let i = 1; i < stepIds.length; i++) {
    const move = `\`${stepIds[i - 1]}\` -> \`${stepIds[i]}\``;
    if (sections.has("Motion") && !sections.get("Motion")!.includes(move)) out.push(`scene.md "Motion" has no move ${move}`);
  }
  const motion = sections.get("Motion") ?? "";
  if (motion && !ACTIONS.some((a) => new RegExp(`\`${a}\``).test(motion))) out.push(`scene.md "Motion" names none of the engine's actions`);
  for (const m of motion.matchAll(/^\s*\d+\.\s+`([a-z]+)`/gm)) if (!ACTIONS.includes(m[1]!)) out.push(`scene.md "Motion" uses \`${m[1]}\`, which is not an engine action`);

  // Practice: a simulator question, or commands for both kinds of cluster, or a reason there is nothing to run.
  const sim = p?.simulator;
  if (typeof sim?.testable !== "boolean") out.push("practice.yaml simulator.testable must be true or false");
  else if (sim.testable) {
    if (!Array.isArray(sim.questions) || sim.questions.length === 0) out.push("practice.yaml is testable but names no question");
    for (const q of sim.questions ?? []) {
      if (!Object.values(course.banks).includes(q.bank)) out.push(`practice.yaml names bank "${q.bank}", which course.config.ts does not list`);
      if (!/^q\d+$/.test(String(q.question)) || !q.title || !q.domain) out.push(`practice.yaml question needs a question id (q07), a title and a domain`);
    }
  } else {
    const own = p?.ownCluster;
    const has = (x: unknown) => typeof x === "string" && x.trim() !== "";
    if (!has(sim.reason)) out.push("practice.yaml is not testable but gives no simulator.reason");
    if (!has(own?.notApplicable) && !(has(own?.kubeadm) && has(own?.k3s) && has(own?.differences))) {
      out.push("practice.yaml needs ownCluster.kubeadm, ownCluster.k3s and ownCluster.differences (or ownCluster.notApplicable with the reason)");
    }
  }

  // Verification: every claim has a source, a passage, a checker who is not the writer, and a date.
  const claims: Any[] = Array.isArray(v?.claims) ? v.claims : [];
  if (claims.length === 0) out.push("verification.yaml has no claims");
  const open: Any[] = Array.isArray(v?.open) ? v.open : [];
  for (const [i, claim] of claims.entries()) {
    const at = `claim ${claim?.id ?? i + 1}`;
    if (!claim?.where || !claim?.claim) out.push(`${at} needs where and claim`);
    if (!sourceIds.has(claim?.source)) out.push(`${at} cites "${claim?.source}", which is not a source in lesson.yaml`);
    if (!String(claim?.url ?? "").startsWith("https://")) out.push(`${at} needs an https url`);
    if (!CHECKS.includes(claim?.check)) out.push(`${at} check must be one of ${CHECKS.join(", ")}`);
    if (!CLAIM_STATUS.includes(claim?.status)) out.push(`${at} status must be one of ${CLAIM_STATUS.join(", ")} (a claim that failed is fixed or removed)`);
    if (claim?.status !== "unconfirmed" && !String(claim?.passage ?? "").trim()) out.push(`${at} is ${claim?.status} but quotes no passage`);
    if (claim?.status === "unconfirmed" && !open.some((o) => (o?.claims ?? []).includes(claim.id))) out.push(`${at} is unconfirmed but no entry in "open" lists it`);
    if (!String(claim?.verifiedBy ?? "").trim() || /writer/i.test(String(claim?.verifiedBy))) out.push(`${at} must be verified by someone other than the writer`);
    if (!ISO_DATE.test(String(claim?.date ?? ""))) out.push(`${at} needs an ISO date`);
  }
  for (const id of stepIds) if (!claims.some((cl) => String(cl?.where ?? "").startsWith(`steps.${id}`))) out.push(`verification.yaml has no claim for step "${id}"`);
  if (s.exam && !claims.some((cl) => cl?.where === "exam")) out.push("verification.yaml has no claim for the exam mapping");
  for (const m of s.maturity ?? []) if (!claims.some((cl) => cl?.where === `maturity.${m.api}`)) out.push(`verification.yaml has no claim for the maturity of ${m.api}`);

  // Commands: every cmd line was run and its output recorded, or it is marked unverified. Never "passed" on trust.
  const commands: Any[] = Array.isArray(v?.commands) ? v.commands : [];
  for (const [i, cmd] of commands.entries()) {
    const at = `command ${i + 1}`;
    if (!cmd?.cmd || !cmd?.where || !cmd?.target) out.push(`${at} needs cmd, where and target`);
    if (!COMMAND_STATUS.includes(cmd?.status)) out.push(`${at} status must be one of ${COMMAND_STATUS.join(", ")}`);
    if (cmd?.status === "passed" && !String(cmd?.output ?? "").trim()) out.push(`${at} passed but records no output`);
    if (cmd?.status === "unverified" && !String(cmd?.reason ?? "").trim()) out.push(`${at} is unverified but gives no reason`);
  }
  for (const id of stepIds) {
    const cmd = text.steps?.[id]?.cmd;
    if (cmd && !commands.some((x) => x?.where === `steps.${id}.cmd` && x?.cmd === cmd)) out.push(`verification.yaml has no command record for step "${id}" cmd`);
  }
  for (const o of open) if (!o?.question) out.push(`an "open" entry has no question`);
  return out;
}

/* ---------------------------------------------------------------- status file */

function renderStatus(): string {
  const byId = new Map(drafts.map((d) => [d.id, d]));
  const lines = [
    "# Content status",
    "",
    "Generated from the packages in `content/lessons/` by `tests/unit/content-drafts.test.ts`. Do not edit by hand:",
    "run `UPDATE_STATUS=1 pnpm vitest run tests/unit/content-drafts.test.ts`.",
    "",
    "- **Docs**: claims an independent checker confirmed against the cited page, out of all claims (a corrected claim counts once it is fixed and confirmed).",
    "- **Cluster**: commands run with their output recorded, out of all commands. The rest are unverified.",
    "- **Simulator**: the bank questions that test the lesson, or `own cluster` when the practice note carries commands instead.",
    "",
  ];
  const questions: string[] = [];
  let drafted = 0;
  for (const ch of chapters) {
    lines.push(`## ${ch.id} ${c(`chapters.${ch.id}.title`)}`, "", "| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |", "|---|---|---|---|---|---|---|");
    for (const l of ch.lessons) {
      const title = c(`lessons.${l.id}.title`).replace(/\|/g, "\\|");
      const d = byId.get(l.id);
      if (l.status === "ready" && !d) {
        lines.push(`| ${l.id} | ${title} | published | | | | |`);
        continue;
      }
      if (!d || d.missing.length) {
        lines.push(`| ${l.id} | ${title} | ${d ? "incomplete" : "no"} | | | | |`);
        continue;
      }
      drafted++;
      const claims: Any[] = d.verification?.claims ?? [];
      const commands: Any[] = d.verification?.commands ?? [];
      const open: Any[] = d.verification?.open ?? [];
      const sim = d.practice?.simulator;
      const simCell = sim?.testable ? (sim.questions ?? []).map((q: Any) => `${q.bank} ${q.question}`).join(", ") : d.practice?.ownCluster?.notApplicable ? "nothing to run" : "own cluster";
      const ok = claims.filter((x) => x.status !== "unconfirmed").length;
      const ran = commands.filter((x) => x.status === "passed").length;
      lines.push(`| ${l.id} | ${title} | yes | ${ok}/${claims.length} | ${commands.length ? `${ran}/${commands.length}` : "none"} | ${simCell} | ${open.length || ""} |`);
      for (const o of open) questions.push(`- **${l.id}**: ${String(o.question).trim().replace(/\s+/g, " ")}`);
    }
    lines.push("");
  }
  lines.splice(9, 0, `${drafted} of ${chapters.flatMap((ch) => ch.lessons).length} lessons drafted.`, "");
  lines.push("## Open questions", "", ...(questions.length ? questions : ["None."]), "");
  return lines.join("\n");
}

/* ---------------------------------------------------------------- tests */

test("every folder under content/lessons/ is a curriculum lesson at its curriculum path", () => {
  expect(strays, "folders that match no lesson in src/curriculum/chapters.ts").toEqual([]);
});

test("content/STATUS.md matches the packages", () => {
  const status = renderStatus();
  if (process.env.UPDATE_STATUS) writeFileSync(`${ROOT}/STATUS.md`, status);
  expect(existsSync(`${ROOT}/STATUS.md`) ? read(`${ROOT}/STATUS.md`) : "", "run UPDATE_STATUS=1 pnpm vitest run tests/unit/content-drafts.test.ts").toBe(status);
});

describe.each(drafts.map((d) => [d.id, d] as const))("draft %s", (_id, d) => {
  test("has every file of the package", () => {
    expect(d.missing, `${d.dir} is missing files`).toEqual([]);
  });

  test("passes the rules of a published lesson", () => {
    if (d.missing.length) return;
    expect(d.structure.id, "lesson.yaml id against its folder").toBe(d.id);
    const def = defineLesson(toDef(d.structure));
    expect(checkPractice(def, chapters.find((ch) => ch.id === d.chapter)!)).toEqual([]);
    validateLessonText(def, parseLessonText(d.id, d.text));
  });

  test("passes the draft rules: length, facts, scene brief, practice note, verification record", () => {
    if (d.missing.length) return;
    expect(draftProblems(d)).toEqual([]);
  });
});
