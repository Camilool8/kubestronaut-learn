// @vitest-environment jsdom
import { loadLesson } from "../../src/lessons/registry";
import { deployScene, type DeployState, type PodState } from "../../src/lessons/04-workloads/4-4-replicasets-deployments/scene";
import { MAX_STEP_MS, sortTimeline, timelineEnd, type Phase } from "../../src/engine/timeline";
import { TERMINATING_OPACITY } from "../../src/engine/motion";
import type { LessonDef, LessonText } from "../../src/lessons/define";

const NS = "http://www.w3.org/2000/svg";

const fold = (from: DeployState, to: DeployState) => {
  const states: DeployState[] = [];
  let s = from;
  for (const p of deployScene.plan(from, to)) {
    s = deployScene.reduce(s, p);
    states.push(s);
  }
  return { states, end: s };
};
const notTerminating = (s: DeployState) => [...s.a, ...s.b].filter((p) => p === "starting" || p === "ready").length;
const ready = (s: DeployState) => [...s.a, ...s.b].filter((p) => p === "ready").length;
const terminating = (s: DeployState) => [...s.a, ...s.b].filter((p) => p === "terminating").length;

let def: LessonDef<DeployState>;
let text: LessonText;
beforeAll(async () => {
  const loaded = await loadLesson("4.4");
  def = loaded.def as LessonDef<DeployState>;
  text = loaded.text;
});

const pairs = () => def.steps.slice(1).map((step, i) => ({ from: def.steps[i]!, to: step }));

test("lesson text is complete", async () => {
  await expect(loadLesson("4.4")).resolves.toBeTruthy();
});

test("the eight steps in order, ending with a Recap", () => {
  expect(def.steps.map((s) => s.id)).toEqual([
    "one-rs",
    "new-template",
    "surge",
    "ready-retire",
    "cycle-2",
    "cycle-3",
    "rollback",
    "recap",
  ]);
  expect(text.steps.recap!.kind).toBe("Recap");
  expect(def.verifiedAgainst).toBe("1.37");
  expect(def.maturity).toEqual([{ api: "apps/v1", stage: "GA", since: "1.9" }]);
  expect(def.exam).toEqual({ cert: "CKAD", bank: "ckad-mock-01", domain: "Application Deployment", weight: 20 });
  expect(text.factsTitle).toBe("Pods and ReplicaSets");
});

test("step one-rs highlights replicas: 3 and ready-retire highlights the readiness probe", () => {
  const line = (n: number) => def.code.lines[n - 1]!;
  expect(def.steps[0]!.lines.map(line)).toEqual(["  replicas: 3"]);
  const probe = def.steps.find((s) => s.id === "ready-retire")!.lines.map(line).join("\n");
  expect(probe).toContain("readinessProbe:");
  expect(probe).toContain("httpGet:");
  expect(probe).toContain("path: /");
  expect(probe).toContain("port: 80");
  expect(def.code.lines).toContain("  revisionHistoryLimit: 10");
});

test("the states tell the story: revisions, retirement and the rollback", () => {
  const by = Object.fromEntries(def.steps.map((s) => [s.id, s.state]));
  expect(by["one-rs"]).toMatchObject({ current: "a", image: "1.27", bVisible: false, rev: { a: 1, b: 0 } });
  expect(by["new-template"]).toMatchObject({ current: "b", image: "1.28", bVisible: true, rev: { a: 1, b: 2 } });
  expect(by["ready-retire"]!.a).toContain("terminating");
  expect(by["cycle-3"]).toMatchObject({ a: ["absent", "absent", "absent"], b: ["ready", "ready", "ready"], rev: { a: 1, b: 2 } });
  expect(by.rollback).toEqual({
    image: "1.27",
    current: "a",
    a: ["ready", "ready", "ready"],
    b: ["absent", "absent", "absent"],
    bVisible: true,
    rev: { a: 3, b: 2 },
  });
  expect(by.recap).toEqual(by.rollback);
});

test("every adjacent step obeys the controller's limit and lands on its target", () => {
  for (const { from, to } of pairs()) {
    const { states, end } = fold(from.state, to.state);
    for (const s of states) expect(notTerminating(s), `${to.id}: running`).toBeLessThanOrEqual(4);
    for (const s of states) expect(ready(s), `${to.id}: available`).toBeGreaterThanOrEqual(3);
    expect(end).toEqual(to.state);
    expect(timelineEnd(deployScene.plan(from.state, to.state))).toBeLessThanOrEqual(MAX_STEP_MS);
  }
});

test("stepping back lands on the earlier step within the time limit and keeps the same limits", () => {
  for (const { from, to } of pairs()) {
    const { states, end } = fold(to.state, from.state);
    for (const s of states) expect(notTerminating(s), `${to.id} -> ${from.id}: running`).toBeLessThanOrEqual(4);
    for (const s of states) expect(ready(s), `${to.id} -> ${from.id}: available`).toBeGreaterThanOrEqual(3);
    expect(end, `${to.id} -> ${from.id}`).toEqual(from.state);
    expect(timelineEnd(deployScene.plan(to.state, from.state))).toBeLessThanOrEqual(MAX_STEP_MS);
  }
});

test("stepping back never re-drops a Pod that is already on screen, and shows before it hides", () => {
  for (const { from, to } of pairs()) {
    let s = to.state;
    const plan = deployScene.plan(to.state, from.state);
    let firstHide = Infinity;
    let lastShow = -1;
    plan.forEach((p, k) => {
      const m = /^pod-([ab])-(\d)$/.exec(p.actor);
      if (m && p.action === "enter") expect(s[m[1] as "a" | "b"][Number(m[2])], `${to.id} -> ${from.id}: ${p.actor}`).toBe("absent");
      if (m && p.action === "show") lastShow = k;
      if (m && p.action === "hide") firstHide = Math.min(firstHide, k);
      s = deployScene.reduce(s, p);
    });
    if (lastShow >= 0 && firstHide < Infinity) {
      const firstShow = plan.findIndex((p) => p.actor.startsWith("pod-") && p.action === "show");
      expect(firstShow, `${to.id} -> ${from.id}`).toBeLessThan(firstHide);
    }
  }
});

test("plans come out sorted, so the runner reduces in the order the tests fold", () => {
  for (const { from, to } of pairs()) {
    for (const plan of [deployScene.plan(from.state, to.state), deployScene.plan(to.state, from.state)]) {
      expect(sortTimeline(plan)).toEqual(plan);
    }
  }
});

test("surge happens before retire in every cycle", () => {
  const cycles = ["ready-retire", "cycle-2", "cycle-3", "rollback"];
  for (const { from, to } of pairs().filter((p) => p.to.id === "surge" || cycles.includes(p.to.id))) {
    const plan = deployScene.plan(from.state, to.state);
    const now = to.state.current;
    const old = now === "a" ? "b" : "a";
    const enters = plan.filter((p) => p.action === "enter" && p.actor.startsWith(`pod-${now}-`));
    const readies = plan.filter((p) => p.action === "ready" && p.actor.startsWith(`pod-${now}-`));
    const terms = plan.filter((p) => p.action === "terminate" && p.actor.startsWith(`pod-${old}-`));
    if (to.id === "surge") {
      expect(enters.length).toBe(1);
      expect(terms.length).toBe(0);
      continue;
    }
    expect(terms.length, to.id).toBeGreaterThan(0);
    // The k-th retirement waits until k new Pods have become ready in this step.
    terms.forEach((t, k) => {
      const readyBefore = readies.filter((r) => r.at + r.duration <= t.at).length;
      expect(readyBefore, `${to.id}: terminate #${k + 1} at ${t.at}`).toBeGreaterThanOrEqual(k + 1);
    });
    if (enters.length) expect(enters[0]!.at).toBeLessThan(terms[0]!.at);
  }
});

test("the owner link pulses while the controller acts", () => {
  for (const { from, to } of pairs()) {
    const plan = deployScene.plan(from.state, to.state);
    for (const e of plan.filter((p) => p.action === "enter" || p.action === "terminate")) {
      const rs = e.actor.split("-")[1];
      expect(plan.some((p) => p.actor === `link-${rs}` && p.action === "pulse" && p.at === e.at), `${to.id} ${e.actor}`).toBe(true);
    }
  }
});

test("reduce changes only the phase's own actor", () => {
  const template = (s: DeployState) => ({ image: s.image, current: s.current, rev: s.rev });
  for (const { from, to } of pairs()) {
    for (const [a, b] of [
      [from.state, to.state],
      [to.state, from.state],
    ] as const) {
      let s = a;
      for (const p of deployScene.plan(a, b)) {
        const next = deployScene.reduce(s, p);
        for (const rs of ["a", "b"] as const) {
          for (let i = 0; i < 3; i++) {
            if (p.actor !== `pod-${rs}-${i}`) expect(next[rs][i]).toBe(s[rs][i]);
          }
        }
        if (p.actor !== "rs-b") expect(next.bVisible).toBe(s.bVisible);
        if (p.actor !== "deploy") expect(template(next)).toEqual(template(s));
        s = next;
      }
    }
  }
});

test("reduce is pure", () => {
  const s = def.steps[2]!.state;
  const copy = structuredClone(s);
  const phase: Phase = { at: 0, actor: "pod-b-0", action: "ready", duration: 300 };
  const next = deployScene.reduce(s, phase);
  expect(s).toEqual(copy);
  expect(next.b[0]).toBe("ready");
});

test("facts match the scene at every folded state", () => {
  for (const { from, to } of pairs()) {
    for (const s of [from.state, ...fold(from.state, to.state).states]) {
      const f = Object.fromEntries(def.facts(s).map((x) => [x.id, x]));
      expect(f.running!.value).toBe(notTerminating(s));
      expect(f.running!.max).toBe(4);
      expect(f.available!.value).toBe(ready(s));
      expect(f.available!.floor).toBe(3);
      expect(f.available!.max).toBeUndefined();
      expect(f.terminating!.value).toBe(terminating(s));
      expect(f.terminating!.max).toBeUndefined();
      expect(f.rsA!.value).toBe(s.a.filter((p) => p === "starting" || p === "ready").length);
      expect(f.rsA!.max).toBe(3);
      expect(f.rsB).toMatchObject({ value: s.b.filter((p) => p === "starting" || p === "ready").length, max: 3 });
    }
  }
});

const allFolded = () =>
  pairs().flatMap(({ from, to }) => [
    from.state,
    to.state,
    ...fold(from.state, to.state).states,
    ...fold(to.state, from.state).states,
  ]);

test("facts stay within their max and floor, forward and backward, with the same ids every time", () => {
  const ids = def.facts(def.steps[0]!.state).map((f) => f.id);
  for (const s of allFolded()) {
    const facts = def.facts(s);
    expect(facts.map((f) => f.id)).toEqual(ids);
    for (const f of facts) {
      if (f.max !== undefined) expect(f.value, f.id).toBeLessThanOrEqual(f.max);
      if (f.floor !== undefined) expect(f.value, f.id).toBeGreaterThanOrEqual(f.floor);
    }
  }
});

test("the code panel shows the image of the current ReplicaSet", () => {
  for (const step of def.steps) {
    const lines = def.codeLines!(step.state);
    expect(Object.keys(lines)).toEqual(["23"]);
    expect(lines[23]).toBe(`        image: nginx:${step.state.current === "a" ? "1.27" : "1.28"}`);
    expect(lines[23]).toBe(`        image: nginx:${step.state.image}`);
  }
  expect(def.code.lines[22]).toMatch(/^ {8}image: nginx:/);
});

describe("rendered scene", () => {
  function mount() {
    const svg = document.createElementNS(NS, "svg") as SVGSVGElement;
    document.body.appendChild(svg);
    const root = document.createElementNS(NS, "g") as SVGGElement;
    svg.appendChild(root);
    const actors = deployScene.build(root, text.sceneLabels);
    return { svg, root, actors };
  }
  afterEach(() => document.body.replaceChildren());

  const pods = (actors: Map<string, SVGGElement>) =>
    [...actors.entries()].filter(([id]) => id.startsWith("pod-")).map(([, el]) => el);
  const opacity = (el: Element) => (el as SVGGElement).style.opacity;

  test("declares the actors the plans use, none with a transform attribute", () => {
    const { actors } = mount();
    const ids = new Set(actors.keys());
    for (const { from, to } of pairs()) {
      for (const p of [...deployScene.plan(from.state, to.state), ...deployScene.plan(to.state, from.state)]) {
        expect(ids.has(p.actor), p.actor).toBe(true);
      }
    }
    for (const el of actors.values()) expect(el.hasAttribute("transform")).toBe(false);
    for (const el of pods(actors)) {
      expect(el.querySelector(".status-light")).not.toBeNull();
      expect(el.querySelector(".status-ring")).not.toBeNull();
    }
  });

  test("every label key is in en.yaml and the stickers use it", () => {
    for (const k of deployScene.labelKeys) expect(text.sceneLabels[k], k).toBeTruthy();
    const { root } = mount();
    const words = [...root.querySelectorAll(".sticker text")].map((t) => t.textContent);
    expect(words).toContain(text.sceneLabels.deploy);
    expect(words).toContain(text.sceneLabels.rsA);
    expect(words).toContain(text.sceneLabels.rsB);
  });

  test("visible Pods equal the facts at every folded state", () => {
    const { actors } = mount();
    for (const { from, to } of pairs()) {
      for (const s of [from.state, ...fold(from.state, to.state).states]) {
        deployScene.render(actors, s);
        const f = Object.fromEntries(def.facts(s).map((x) => [x.id, x.value]));
        const shown = pods(actors).filter((el) => opacity(el) === "1");
        const fading = pods(actors).filter((el) => opacity(el) === String(TERMINATING_OPACITY));
        expect(shown.length).toBe(f.running);
        expect(fading.length).toBe(f.terminating);
        expect(shown.every((el) => ["starting", "ready"].includes(el.dataset.state!))).toBe(true);
        expect(fading.every((el) => el.dataset.state === "terminating" && el.classList.contains("is-terminating"))).toBe(true);
        expect(pods(actors).filter((el) => opacity(el) === "0").every((el) => el.dataset.state === "absent")).toBe(true);
        for (const el of pods(actors)) {
          const st = el.dataset.state as PodState;
          if (st !== "absent") expect(el.querySelector(".status-light")!.getAttribute("data-status")).toBe(st);
        }
      }
    }
  });

  test("render is idempotent", () => {
    const { root, actors } = mount();
    for (const step of def.steps) {
      deployScene.render(actors, step.state);
      const once = root.innerHTML;
      deployScene.render(actors, step.state);
      expect(root.innerHTML).toBe(once);
    }
  });

  test("ReplicaSet b is hidden until the template changes", () => {
    const { actors } = mount();
    deployScene.render(actors, def.steps[0]!.state);
    expect(opacity(actors.get("rs-b")!)).toBe("0");
    expect(opacity(actors.get("link-b")!)).toBe("0");
    deployScene.render(actors, def.steps[1]!.state);
    expect(opacity(actors.get("rs-b")!)).toBe("1");
    expect(opacity(actors.get("link-b")!)).toBe("1");
  });

  test("a retired ReplicaSet gets its revision stamp and ghost outlines", () => {
    const { actors } = mount();
    const by = Object.fromEntries(def.steps.map((s) => [s.id, s.state]));
    const stamp = (rs: "a" | "b") => actors.get(`stamp-${rs}`)!;
    const label = (n: number) => text.sceneLabels.stamp!.replace("{n}", String(n));

    deployScene.render(actors, by["cycle-2"]!);
    expect(opacity(stamp("a"))).toBe("0");
    expect(actors.get("rs-a")!.classList.contains("is-retired")).toBe(false);

    deployScene.render(actors, by["cycle-3"]!);
    expect(opacity(stamp("a"))).toBe("1");
    expect(stamp("a").textContent).toContain(label(1));
    expect(actors.get("rs-a")!.classList.contains("is-retired")).toBe(true);
    expect(actors.get("rs-a")!.querySelectorAll(".ghost").length).toBe(3);
    expect(opacity(stamp("b"))).toBe("0");

    deployScene.render(actors, by.rollback!);
    expect(opacity(stamp("a"))).toBe("0");
    expect(opacity(stamp("b"))).toBe("1");
    expect(stamp("b").textContent).toContain(label(2));
    expect(actors.get("rs-b")!.classList.contains("is-retired")).toBe(true);
  });

  test("cycle-3 and the rollback end with the stamp phase", () => {
    const by = Object.fromEntries(def.steps.map((s, i) => [s.id, i]));
    for (const [id, rs] of [["cycle-3", "a"], ["rollback", "b"]] as const) {
      const i = by[id]!;
      const plan = deployScene.plan(def.steps[i - 1]!.state, def.steps[i]!.state);
      expect(plan.at(-1)).toMatchObject({ actor: `stamp-${rs}`, action: "stamp" });
    }
  });
});
