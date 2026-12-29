import { describe, expect, it } from "vitest";
import { chapters } from "../../src/curriculum/chapters";
import { defineLesson, LessonError, parseLessonText, validateLessonText, type LessonDef, type LessonText } from "../../src/lessons/define";
import { checkPractice, loadFrom, lessonKey } from "../../src/lessons/load";
import { registry } from "../../src/lessons/registry";

function fixtureDef(): LessonDef<number> {
  return {
    id: "4.4",
    chapter: "04",
    slug: "replicasets-deployments",
    verifiedAgainst: "1.38",
    maturity: [{ api: "apps/v1 Deployment", stage: "GA", since: "1.9", source: "s1" }],
    exam: { cert: "CKAD", bank: "ckad-mock-01", domain: "Application Deployment", weight: 20, source: "s1" },
    sources: [{ id: "s1", title: "Deployments", url: "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/", publisher: "Kubernetes" }],
    code: { file: "deployment.yaml", language: "yaml", lines: ["a: 1", "b: 2", "c: 3", "d: 4", "e: 5", "f: 6"] },
    steps: [
      { id: "one", state: 1, lines: [1, 2], sources: ["s1"] },
      { id: "two", state: 2, lines: [6], sources: ["s1"] },
    ],
    scene: {
      labelKeys: ["deploy"],
      build: () => new Map(),
      render: () => {},
      view: () => ({}),
      plan: () => [],
      reduce: (s) => s,
    },
    facts: (s) => [{ id: "pods", value: s }],
  };
}

function fixtureText(): LessonText {
  return {
    title: "Deployments",
    summary: "One Deployment, one ReplicaSet.",
    steps: {
      one: { label: "One", short: "One", kind: "Concept", body: ["A <b>Deployment</b> owns a <code>ReplicaSet</code> &amp; more."], sceneAlt: "One Pod." },
      two: { label: "Two", short: "Two", kind: "Recap", body: ["You saw it."], sceneAlt: "Two Pods." },
    },
    facts: { pods: { label: "Pods", short: "pods" } },
    sceneLabels: { deploy: "Deployment web" },
  };
}

function problemsOf(fn: () => void): string[] {
  try {
    fn();
  } catch (e) {
    expect(e).toBeInstanceOf(LessonError);
    return (e as LessonError).problems;
  }
  throw new Error("expected a LessonError");
}

const defProblems = (mut: (d: LessonDef<number>) => void) => {
  const d = fixtureDef();
  mut(d);
  return problemsOf(() => defineLesson(d));
};
const textProblems = (mut: (t: LessonText) => void, def: LessonDef<number> = fixtureDef()) => {
  const t = fixtureText();
  mut(t);
  return problemsOf(() => validateLessonText(def as LessonDef<unknown>, t));
};

/** The fixture with its first step renamed "a" and changed by `over`. */
const withStep = (over: Partial<LessonDef<number>["steps"][number]>): LessonDef<number> => {
  const d = fixtureDef();
  d.steps[0] = { ...d.steps[0]!, id: "a", ...over };
  return d;
};
const withExtraSource = (over: { id: string }): LessonDef<number> => {
  const d = fixtureDef();
  d.sources.push({ title: "Spare", url: "https://kubernetes.io/docs/", publisher: "Kubernetes", ...over });
  return d;
};
/** A source cited only by the exam, and another cited only by the maturity entry. */
const examCitesOnly = (id: string): LessonDef<number> => {
  const d = fixtureDef();
  d.sources.push({ id, title: "Curriculum", url: "https://github.com/cncf/curriculum", publisher: "CNCF" });
  d.sources.push({ id: "api", title: "API", url: "https://kubernetes.io/docs/reference/", publisher: "Kubernetes" });
  d.exam = { ...d.exam!, source: id };
  d.maturity = [{ ...d.maturity[0]!, source: "api" }];
  return d;
};
/** Raw en.yaml content (before parseLessonText) with step "a" and fact "f". */
const rawText = () => ({
  title: "T",
  summary: "S",
  steps: { a: { label: "A step", short: "A", kind: "Recap", body: ["x"], sceneAlt: "Alt" } as Record<string, unknown> },
  facts: { f: { label: "F", short: "f" } as Record<string, unknown> },
  sceneLabels: {},
});
const textWith = (step: Record<string, unknown>) => {
  const t = rawText();
  t.steps.a = { ...t.steps.a, ...step };
  if (step.short === undefined) delete t.steps.a.short;
  return t;
};
const factWithout = (key: string) => {
  const t = rawText();
  delete t.facts.f[key];
  return t;
};
const ch04 = chapters.find((c) => c.id === "04")!;
const examDef = (exam: Pick<NonNullable<LessonDef<number>["exam"]>, "cert" | "bank" | "domain">): LessonDef<number> => {
  const d = fixtureDef();
  d.exam = { ...d.exam!, ...exam };
  return d;
};

describe("exam cert", () => {
  test("an unknown cert is rejected naming the cert and the known banks", () => {
    const problems = defProblems((d) => {
      (d.exam as { cert: string }).cert = "CKS";
    });
    expect(problems).toContain('exam cert "CKS" has no bank; known banks: CKA, CKAD, KCNA');
  });
});

describe("citations", () => {
  test("a step citing an unknown source is rejected", () => {
    expect(() => defineLesson(withStep({ sources: ["nope"] }))).toThrow(/step "a" cites unknown source "nope"/);
  });
  test("a source nothing cites is rejected", () => {
    expect(() => defineLesson(withExtraSource({ id: "spare" }))).toThrow(/source "spare" is cited by nothing/);
  });
  test("exam and maturity may be the only citation of a source", () => {
    expect(() => defineLesson(examCitesOnly("curriculum"))).not.toThrow();
  });
  test("duplicate or empty step sources are rejected", () => {
    expect(() => defineLesson(withStep({ sources: [] }))).toThrow(/step "a" cites no source/);
    expect(() => defineLesson(withStep({ sources: ["s1", "s1"] }))).toThrow(/step "a" cites "s1" twice/);
  });
  test("exam and maturity must cite a known source", () => {
    expect(defProblems((d) => { d.exam!.source = "x"; })).toContain('exam cites unknown source "x"');
    expect(defProblems((d) => { d.maturity[0]!.source = "x"; })).toContain('maturity of apps/v1 Deployment cites unknown source "x"');
  });
  test("source ids are unique lowercase slugs", () => {
    expect(defProblems((d) => { d.sources.push({ ...d.sources[0]! }); })).toContain('source id "s1" is used more than once');
    expect(defProblems((d) => { d.sources[0]!.id = "Bad id"; d.steps.forEach((s) => (s.sources = ["Bad id"])); d.exam!.source = "Bad id"; d.maturity[0]!.source = "Bad id"; })).toContain(
      'source "Deployments" id "Bad id" must be a lowercase slug',
    );
  });
});

describe("short labels", () => {
  test("step short is required and at most 24 characters", () => {
    expect(() => parseLessonText("x", textWith({ short: undefined }))).toThrow(/step "a" short must be a non-empty string/);
    expect(() => parseLessonText("x", textWith({ short: "x".repeat(25) }))).toThrow(/step "a" short must be at most 24 characters/);
    expect(() => parseLessonText("x", textWith({ short: "x".repeat(24) }))).not.toThrow();
  });
  test("fact short is optional: a fact without one is facts-card detail, off the stage line", () => {
    expect(() => parseLessonText("x", factWithout("short"))).not.toThrow();
  });
});

describe("checkPractice", () => {
  test("checkPractice: bank must match the config, domain must be in the chapter checkpoint", () => {
    expect(checkPractice(examDef({ cert: "CKAD", bank: "cka-mock-01", domain: "Application Deployment" }), ch04)).toContain(
      'exam.bank "cka-mock-01" is not the CKAD bank "ckad-mock-01"',
    );
    expect(checkPractice(examDef({ cert: "CKAD", bank: "ckad-mock-01", domain: "Storage" }), ch04)).toContain(
      'exam domain "Storage" is not in chapter 04\'s CKAD checkpoint',
    );
    expect(checkPractice(examDef({ cert: "CKAD", bank: "ckad-mock-01", domain: "Application Deployment" }), ch04)).toEqual([]);
  });
  test("a chapter with no checkpoint for the cert cannot have that exam", () => {
    const ch17 = chapters.find((c) => c.id === "17")!;
    expect(checkPractice(examDef({ cert: "CKAD", bank: "ckad-mock-01", domain: "Application Deployment" }), ch17)).toEqual([
      "chapter 17 has no CKAD checkpoint",
    ]);
  });
  test("a code language with no tokenizer is rejected", () => {
    expect(defProblems((d) => { d.code = { ...d.code!, language: "cobol" as never }; })).toContain(
      'code language "cobol" is not one of yaml, helm, dockerfile, shell, json, toml, ini, go, text',
    );
    const docker = fixtureDef();
    docker.code = { ...docker.code!, file: "Dockerfile", language: "dockerfile" };
    expect(() => defineLesson(docker)).not.toThrow();
  });

  test("a lesson with no exam is consistent anywhere", () => {
    expect(checkPractice({ ...fixtureDef(), exam: null }, chapters.find((c) => c.id === "19")!)).toEqual([]);
  });
});

describe("defineLesson", () => {
  it("accepts the fixture and returns it", () => {
    const d = fixtureDef();
    expect(defineLesson(d)).toBe(d);
  });
  it("needs exactly one of verifiedAgainst / checkedOn", () => {
    expect(defProblems((d) => { delete d.verifiedAgainst; })).toContain("set exactly one of verifiedAgainst and checkedOn");
    expect(defProblems((d) => { d.checkedOn = "2026-11-25"; d.maxAgeDays = 90; })).toContain("set exactly one of verifiedAgainst and checkedOn");
  });
  it("requires maxAgeDays with checkedOn", () => {
    const p = defProblems((d) => { delete d.verifiedAgainst; d.checkedOn = "2026-11-25"; });
    expect(p).toContain("checkedOn requires maxAgeDays");
  });
  it("accepts a calendar-clocked lesson", () => {
    const d = fixtureDef();
    delete d.verifiedAgainst;
    d.checkedOn = "2026-11-25";
    d.maxAgeDays = 90;
    expect(() => defineLesson(d)).not.toThrow();
  });
  it("requires sources, all https", () => {
    expect(defProblems((d) => { d.sources = []; })).toContain("sources is empty");
    expect(defProblems((d) => { d.sources[0]!.url = "http://x.dev/a"; })).toContain('source "Deployments" url must start with https://');
  });
  it("rejects duplicate step ids", () => {
    expect(defProblems((d) => { d.steps[1]!.id = "one"; })).toContain('step id "one" is used more than once');
  });
  it("rejects lines outside the code", () => {
    expect(defProblems((d) => { d.steps[1]!.lines = [9]; })).toContain("line 9 is outside deployment.yaml (6 lines)");
    expect(defProblems((d) => { d.steps[1]!.lines = [0]; })).toContain("line 0 is outside deployment.yaml (6 lines)");
  });
  it("requires the chapter and slug to exist, and the id to match", () => {
    expect(defProblems((d) => { d.chapter = "99"; })).toContain('chapter "99" with slug "replicasets-deployments" is not in the curriculum');
    expect(defProblems((d) => { d.slug = "nope"; })).toContain('chapter "04" with slug "nope" is not in the curriculum');
    expect(defProblems((d) => { d.id = "4.5"; })).toContain('id "4.5" does not match the curriculum id "4.4" for chapter "04" slug "replicasets-deployments"');
  });
  it("requires at least one step", () => {
    expect(defProblems((d) => { d.steps = []; })).toContain("steps is empty");
  });
  it("rejects a fact that sets both max and floor", () => {
    expect(defProblems((d) => { d.facts = (s) => [{ id: "pods", value: s, max: 4, floor: 3 }]; })).toContain(
      'fact "pods" sets both max and floor',
    );
    expect(() => defineLesson({ ...fixtureDef(), facts: (s) => [{ id: "pods", value: s, floor: 1 }] })).not.toThrow();
  });
  it("accepts a lesson with no code, and then allows no highlighted, rewritten or commented line", () => {
    const bare = (): LessonDef<number> => {
      const d = fixtureDef();
      d.code = null;
      d.steps = d.steps.map((s) => ({ ...s, lines: [] }));
      return d;
    };
    expect(() => defineLesson(bare())).not.toThrow();
    expect(problemsOf(() => defineLesson({ ...fixtureDef(), code: null }))).toContain('step "one" highlights lines, but the lesson has no code');
    expect(problemsOf(() => defineLesson({ ...bare(), codeLines: () => ({ 1: "a: 0" }) }))).toContain(
      'codeLines rewrites lines in step "one", but the lesson has no code',
    );
    expect(textProblems((t) => { t.codeComments = { "1": "note" }; }, bare())).toContain(
      'code comment "1" has no line to sit on: the lesson has no code',
    );
    expect(() => validateLessonText(bare() as LessonDef<unknown>, fixtureText())).not.toThrow();
    expect(defProblems((d) => { d.code = { file: "empty.yaml", language: "yaml", lines: [] }; d.steps = d.steps.map((s) => ({ ...s, lines: [] })); })).toContain(
      "code has no lines; use code: null for a lesson with no manifest",
    );
  });
  it("requires codeLines to replace lines inside the code, for every step", () => {
    expect(defProblems((d) => { d.codeLines = (s): Record<number, string> => (s === 2 ? { 9: "x" } : { 1: "a: 0" }); })).toContain(
      'codeLines line 9 is outside deployment.yaml (6 lines) in step "two"',
    );
    expect(() => defineLesson({ ...fixtureDef(), codeLines: (s) => ({ 6: `f: ${s}` }) })).not.toThrow();
  });
  it("rejects facts whose ids differ between steps", () => {
    expect(defProblems((d) => { d.facts = (s) => (s === 2 ? [{ id: "pods", value: s }, { id: "late", value: 1 }] : [{ id: "pods", value: s }]); })).toContain(
      'facts of step "two" have ids [pods, late], step "one" has [pods]; every step must return the same fact ids in the same order',
    );
    expect(defProblems((d) => { d.facts = (s) => (s === 2 ? [{ id: "b", value: 0 }, { id: "a", value: s }] : [{ id: "a", value: s }, { id: "b", value: 0 }]); })).toContain(
      'facts of step "two" have ids [b, a], step "one" has [a, b]; every step must return the same fact ids in the same order',
    );
  });
  it("collects every problem in one error", () => {
    const p = defProblems((d) => { d.sources[0]!.url = "http://x.dev/a"; d.steps[0]!.lines = [99]; delete d.verifiedAgainst; });
    expect(p.length).toBe(3);
  });
});

describe("validateLessonText", () => {
  it("accepts the fixture", () => {
    expect(() => validateLessonText(fixtureDef() as LessonDef<unknown>, fixtureText())).not.toThrow();
  });
  it("requires text for every step id", () => {
    expect(textProblems((t) => { delete t.steps.two; })).toContain('step "two" has no text');
  });
  it("flags text for unknown steps", () => {
    expect(textProblems((t) => { t.steps.three = t.steps.one!; })).toContain('text has step "three" but the lesson does not');
  });
  it("requires a non-empty sceneAlt", () => {
    expect(textProblems((t) => { t.steps.two!.sceneAlt = "  "; })).toContain('step "two" has no sceneAlt');
  });
  it("restricts kind and requires a Recap last", () => {
    expect(textProblems((t) => { (t.steps.one!.kind as string) = "Idea"; })).toContain('step "one" has unknown kind "Idea"');
    expect(textProblems((t) => { t.steps.two!.kind = "Action"; })).toContain('last step "two" must be a Recap, not Action');
  });
  it("allows only <b> and <code> in body", () => {
    expect(textProblems((t) => { t.steps.one!.body = ["x <i>y</i>"]; })).toContain('body of step "one" uses <i>');
    expect(textProblems((t) => { t.steps.one!.body = ['<b class="x">y</b>']; })).toContain('body of step "one" puts attributes on <b>');
    expect(textProblems((t) => { t.steps.one!.body = ["<b>y"]; })).toContain('body of step "one" has an unclosed <b>');
    expect(textProblems((t) => { t.steps.one!.body = ["y</code>"]; })).toContain('body of step "one" has a stray </code>');
    expect(textProblems((t) => { t.steps.one!.body = ["<b><code>y</b></code>"]; })).toContain('body of step "one" closes </b> while <code> is open');
  });
  it("holds the note and the check to the same markup as the body: the page prints all three as HTML", () => {
    expect(textProblems((t) => { t.steps.one!.note = { title: "N", text: "x <i>y</i>" }; })).toContain('note of step "one" uses <i>');
    expect(textProblems((t) => { t.steps.one!.check = { question: "<b>q", answer: "a" }; })).toContain('check question of step "one" has an unclosed <b>');
    expect(textProblems((t) => { t.steps.one!.check = { question: "q", answer: "a <u>" }; })).toContain('check answer of step "one" uses <u>');
    expect(textProblems((t) => { t.examDetails = [{ question: "q", answer: "<i>a</i>", source: { title: "s", url: "https://k8s.io" } }]; })).toContain("answer of exam detail 1 uses <i>");
  });
  it("flags bare angle brackets, self-closing and uppercase tags", () => {
    expect(textProblems((t) => { t.steps.one!.body = ["x <script"]; })).toContain('body of step "one" has a bare "<" (write &lt;)');
    expect(textProblems((t) => { t.steps.one!.body = ["a < b"]; })).toContain('body of step "one" has a bare "<" (write &lt;)');
    expect(textProblems((t) => { t.steps.one!.body = ["<code/>"]; })).toContain('body of step "one" uses self-closing <code/>');
    expect(textProblems((t) => { t.steps.one!.body = ["<B>y</B>"]; })).toContain('body of step "one" uses uppercase <B>; use lowercase');
  });
  it("requires a scene label for every key the scene declares", () => {
    expect(textProblems((t) => { t.sceneLabels = {}; })).toContain('scene label "deploy" is missing');
  });
  it("requires the placeholders a scene label is filled with", () => {
    const d = fixtureDef();
    d.scene = { ...d.scene, labelParams: { deploy: ["n"] } };
    expect(textProblems(() => {}, d)).toContain('scene label "deploy" must contain {n}');
    expect(() => validateLessonText(d as LessonDef<unknown>, { ...fixtureText(), sceneLabels: { deploy: "rev {n}" } })).not.toThrow();
  });
  it("requires every code comment to name a line of the code", () => {
    expect(textProblems((t) => { t.codeComments = { "6": "ok", "7": "past the end" }; })).toContain(
      'code comment "7" is not a line of deployment.yaml (6 lines)',
    );
    expect(textProblems((t) => { t.codeComments = { "0": "x", "two": "y", "1.5": "z" }; })).toEqual([
      'code comment "0" is not a line of deployment.yaml (6 lines)',
      'code comment "two" is not a line of deployment.yaml (6 lines)',
      'code comment "1.5" is not a line of deployment.yaml (6 lines)',
    ]);
    expect(() => validateLessonText(fixtureDef() as LessonDef<unknown>, { ...fixtureText(), codeComments: { "1": "a", "6": "f" } })).not.toThrow();
  });
  it("requires a label for every fact id, in step 0 and in every step", () => {
    expect(textProblems((t) => { t.facts = {}; })).toContain('fact "pods" has no label');
    const d = fixtureDef();
    d.facts = (s) => (s === 2 ? [{ id: "pods", value: s }, { id: "late", value: 1 }] : [{ id: "pods", value: s }]);
    expect(textProblems(() => {}, d)).toContain('fact "late" has no label');
  });
});

describe("loadFrom", () => {
  const structure = (dir: string, def = fixtureDef()) => ({ [`./${dir}/lesson.ts`]: async () => ({ default: def }) });
  const text = (dir: string, yaml: string) => ({ [`./${dir}/en.yaml`]: async () => yaml });
  const yamlText = `
title: Deployments
summary: S
steps:
  one: { label: One, short: One, kind: Concept, body: ["A <b>x</b>"], sceneAlt: Alt }
  two: { label: Two, short: Two, kind: Recap, body: [done], sceneAlt: Alt }
facts:
  pods: { label: Pods, short: pods }
sceneLabels:
  deploy: Deployment web
`;
  const dir = "04-workloads/4-4-replicasets-deployments";

  it("derives the lesson id from the directory", () => {
    expect(lessonKey("./12-x/12-11-some-slug/lesson.ts")).toBe("12.11");
    expect(lessonKey("./00-x/0-1-some-slug/lesson.ts")).toBe("0.1");
    expect(lessonKey(`./${dir}/lesson.ts`)).toBe("4.4");
    expect(lessonKey("./bad/lesson.ts")).toBeNull();
  });
  it("loads and validates a lesson", async () => {
    const reg = loadFrom(structure(dir), text(dir, yamlText));
    const { def, text: t } = await reg["4.4"]!();
    expect(def.id).toBe("4.4");
    expect(t.title).toBe("Deployments");
  });
  it("throws when a lesson has no en.yaml", () => {
    expect(problemsOf(() => loadFrom(structure(dir), {}))).toContain(`${dir} has lesson.ts but no en.yaml`);
  });
  it("rejects a def whose id does not match its directory", async () => {
    const reg = loadFrom(structure("04-workloads/4-5-x", fixtureDef()), text("04-workloads/4-5-x", yamlText));
    await expect(reg["4.5"]!()).rejects.toThrow(/does not match its directory/);
  });
  it("surfaces text problems when loading", async () => {
    const reg = loadFrom(structure(dir), text(dir, yamlText.replace("sceneAlt: Alt }\nfacts", "sceneAlt: '' }\nfacts")));
    await expect(reg["4.4"]!()).rejects.toThrow('step "two" has no sceneAlt');
  });
  it("reports shape problems as LessonError, not TypeError", async () => {
    for (const [yaml, msg] of [
      ["", "en.yaml is empty or not a mapping"],
      ["title: ''\nsummary: S\nsteps: {}\nfacts: {}", "title must be a non-empty string"],
      ["title: T\nsummary: ''\nsteps: {}\nfacts: {}", "summary must be a non-empty string"],
      ["title: T\nsummary: S\nsteps: { one: 5 }\nfacts: {}", 'step "one" must be a mapping'],
      ["title: T\nsummary: S\nsteps: {}\nfacts: { pods: { label: '' } }", 'fact "pods" label must be a non-empty string'],
      ["title: T\nsummary: S\nsteps: []\nfacts: {}", "steps must be a mapping"],
      ["title: T\nsummary: S\nsteps: {}\nfacts: 3", "facts must be a mapping"],
      ["title: T\nsummary: S\nsteps: { one: { label: '', body: x, sceneAlt: A } }\nfacts: {}", 'step "one" label must be a non-empty string'],
      ["title: T\nsummary: S\nsteps: { one: { label: L, body: x, sceneAlt: A } }\nfacts: {}", 'step "one" body must be a list of strings'],
      ["title: T\nsummary: S\nsteps: { one: { label: L, body: [x], sceneAlt: A } }\nfacts: {}", 'step "one" has no kind'],
      ["title: T\nsummary: S\nsteps: { one: { label: L, kind: Recap, body: [x], note: { title: 1 } } }\nfacts: {}", 'step "one" note needs a string title and text'],
      ["title: T\nsummary: S\nsteps: { one: { label: L, kind: Recap, body: [x], cmd: 5 } }\nfacts: {}", 'step "one" cmd must be a string'],
      ["title: T\nsummary: S\nsteps: { one: { label: L, kind: Recap, body: [x], check: { question: Q } } }\nfacts: {}", 'step "one" check needs a question and an answer'],
      ["title: T\nsummary: S\nsteps: { one: { label: L, kind: Recap, body: [x], leadsTo: '' } }\nfacts: {}", 'step "one" leadsTo must be a non-empty string'],
      ["title: T\nsummary: S\nsteps: {}\nfacts: {}", "sceneLabels must be a mapping"],
      ["title: T\nsummary: S\nsteps: {}\nfacts: {}\nsceneLabels: {}\ntryIt: { lead: L, steps: [] }", "tryIt needs a lead and a list of steps"],
      ["title: T\nsummary: S\nsteps: {}\nfacts: {}\nsceneLabels: {}\ntryIt: { lead: L, steps: [{ do: D, run: [] }] }", "tryIt step 1 needs do, and run with one command per line"],
      ["title: T\nsummary: S\nsteps: {}\nfacts: {}\nsceneLabels: {}\ntryIt: { lead: L, steps: [{ do: D, run: [a], file: { name: f } }] }", "tryIt step 1 file needs a name, and either text or lesson: true"],
      ["title: T\nsummary: S\nsteps: {}\nfacts: {}\nsceneLabels: {}\nexamDetails: [{ question: Q, answer: A }]", "examDetails must be a list of question, answer and source (title and https url)"],
      ["title: T\nsummary: S\nsteps: {}\nfacts: {}\nsceneLabels: [a]", "sceneLabels must be a mapping"],
      ["title: T\nsummary: S\nsteps: {}\nfacts: {}\nsceneLabels: { deploy: '' }", 'scene label "deploy" must be a non-empty string'],
      ["title: T\nsummary: S\nsteps: {}\nfacts: {}\nsceneLabels: { deploy: 3 }", 'scene label "deploy" must be a non-empty string'],
      ["title: T\nsummary: S\nsteps: {}\nfacts: {}\nsceneLabels: {}\nfactsTitle: 3", "factsTitle must be a non-empty string"],
      ["title: T\nsummary: S\nsteps: {}\nfacts: { pods: { label: Pods, short: '' } }\nsceneLabels: {}", 'fact "pods" short must be a non-empty string'],
      ["title: T\nsummary: S\nsteps: {}\nfacts: { pods: { label: Pods, short: 3 } }\nsceneLabels: {}", 'fact "pods" short must be a non-empty string'],
    ] as const) {
      const reg = loadFrom(structure(dir), text(dir, yaml));
      const err = await reg["4.4"]!().catch((e) => e);
      expect(err).toBeInstanceOf(LessonError);
      expect((err as LessonError).problems).toContain(msg);
    }
  });
  it("rejects a lesson whose exam disagrees with the practice map", async () => {
    const def = fixtureDef();
    def.exam = { ...def.exam!, bank: "cka-mock-01" };
    const err = await loadFrom(structure(dir, def), text(dir, yamlText))["4.4"]!().catch((e) => e);
    expect(err).toBeInstanceOf(LessonError);
    expect((err as LessonError).problems).toContain('exam.bank "cka-mock-01" is not the CKAD bank "ckad-mock-01"');
  });
  it("turns malformed YAML into a LessonError naming the file", async () => {
    const reg = loadFrom(structure(dir), text(dir, "title: [unclosed\n"));
    const err = (await reg["4.4"]!().catch((e) => e)) as LessonError;
    expect(err).toBeInstanceOf(LessonError);
    expect(err.problems[0]).toMatch(new RegExp(`^${dir}/en.yaml is not valid YAML: `));
  });
  it("requires the exact chapter/lesson folder path", () => {
    const p = problemsOf(() => loadFrom(structure("flat/4-4-x"), text("flat/4-4-x", yamlText)));
    expect(p).toContain("./flat/4-4-x/lesson.ts must be ./<chapterId>-<chapterSlug>/<n>-<m>-<lessonSlug>/lesson.ts");
  });
  it("requires the folder to equal the path of def.chapter/def.slug", async () => {
    const other = "04-workloads/4-4-other-slug";
    const reg = loadFrom(structure(other), text(other, yamlText));
    const err = await reg["4.4"]!().catch((e) => e);
    expect((err as LessonError).problems).toContain(
      `lesson is at ./${other}/lesson.ts but its chapter and slug put it at ./${dir}/lesson.ts`,
    );
  });
  it("rejects two folders with the same id", () => {
    const a = "04-workloads/4-4-one";
    const b = "05-x/4-4-two";
    const p = problemsOf(() => loadFrom({ ...structure(a), ...structure(b) }, { ...text(a, yamlText), ...text(b, yamlText) }));
    expect(p).toContain(`lesson 4.4 is declared twice: ./${a}/lesson.ts and ./${b}/lesson.ts`);
  });
  it("rejects an en.yaml with no lesson.ts", () => {
    expect(problemsOf(() => loadFrom({}, text(dir, yamlText)))).toContain(`${dir} has en.yaml but no lesson.ts`);
  });
  it("rejects a lesson.ts with no default export", async () => {
    const reg = loadFrom({ [`./${dir}/lesson.ts`]: async () => ({}) }, text(dir, yamlText));
    const err = await reg["4.4"]!().catch((e) => e);
    expect((err as LessonError).problems[0]).toContain("has no default export");
  });
  it("exposes the build-time registry keyed by lesson id", () => {
    for (const id of Object.keys(registry)) expect(id).toMatch(/^\d+\.\d+$/);
  });
});
