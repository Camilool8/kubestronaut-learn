// @vitest-environment jsdom
import { loadLesson } from "../../src/lessons/registry";
import {
  deployScene,
  inService,
  podIp,
  serviceIps,
  type DeployState,
  type PodState,
} from "../../src/lessons/04-workloads/4-4-replicasets-deployments/scene";
import { geometryOf } from "../../src/engine/bounds";
import { iso } from "../../src/engine/iso";
import type { Phase } from "../../src/engine/timeline";
import { ACTION_MS, BEAT_GAP_MS, TERMINATING_OPACITY } from "../../src/engine/motion";
import { restingOf } from "../../src/engine/scene";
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

/** The steps with the Deployment on stage: all but the opening's two, which show one Pod drawn large. */
const rolling = () => def.steps.filter((s) => s.state.closer === null);
const pairs = () => rolling().slice(1).map((step, i) => ({ from: rolling()[i]!, to: step }));

test("lesson text is complete", async () => {
  await expect(loadLesson("4.4")).resolves.toBeTruthy();
});

test("the eleven steps in order, ending with a Recap", () => {
  expect(def.steps.map((s) => s.id)).toEqual([
    "inside",
    "closed",
    "one-rs",
    "service",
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
  expect(def.maturity).toEqual([{ api: "apps/v1", stage: "GA", since: "1.9", source: "release-1-9" }]);
  expect(def.exam).toEqual({
    cert: "CKAD",
    bank: "ckad-mock-01",
    domain: "Application Deployment",
    weight: 20,
    source: "ckad-curriculum",
  });
  expect(text.factsTitle).toBe("Pods and ReplicaSets");
});

test("short labels for the tracker and the facts summary", () => {
  expect(def.steps.map((s) => text.steps[s.id]!.short)).toEqual([
    "Open Pod",
    "Closed Pod",
    "Before",
    "Service",
    "New template",
    "Surge",
    "Ready, retire",
    "Cycle 2",
    "Cycle 3",
    "Roll back",
    "Recap",
  ]);
  // The stage line keeps to the three counts the rule is about; the per-ReplicaSet rows are facts-card detail.
  expect(Object.entries(text.facts).filter(([, f]) => f.short).map(([id]) => id)).toEqual(["running", "available", "terminating"]);
});

test("each step cites the sources its text rests on", () => {
  expect(def.sources.map((s) => s.id)).toEqual([
    "pods",
    "deployments",
    "replicaset",
    "service",
    "endpointslices",
    "pod-lifecycle",
    "probes",
    "deployment-api",
    "release-1-35",
    "release-1-9",
    "ckad-curriculum",
  ]);
  const by = Object.fromEntries(def.steps.map((s) => [s.id, s.sources]));
  expect(by["service"]).toEqual(["service", "endpointslices"]);
  // The readiness probe, the terminating Pod and the 1.35 status field each have their own source.
  expect(by["ready-retire"]).toEqual(expect.arrayContaining(["probes", "pod-lifecycle", "release-1-35"]));
});

test("step one-rs highlights replicas: 3 and ready-retire highlights the readiness probe", () => {
  const line = (n: number) => def.code!.lines[n - 1]!;
  expect(rolling()[0]!.lines.map(line)).toEqual(["  replicas: 3"]);
  const probe = def.steps.find((s) => s.id === "ready-retire")!.lines.map(line).join("\n");
  expect(probe).toContain("readinessProbe:");
  expect(probe).toContain("httpGet:");
  expect(probe).toContain("path: /");
  expect(probe).toContain("port: 80");
  expect(def.code!.lines).toContain("  revisionHistoryLimit: 10");
});

test("the states tell the story: revisions, retirement and the rollback", () => {
  const by = Object.fromEntries(def.steps.map((s) => [s.id, s.state]));
  expect(by["one-rs"]).toMatchObject({ current: "a", image: "1.27", bVisible: false, rev: { a: 1, b: 0 }, svc: false });
  // The Service step adds only the Service.
  expect(by.service).toEqual({ ...by["one-rs"], svc: true });
  for (const step of rolling().slice(1)) expect(step.state.svc, step.id).toBe(true);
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
    svc: true,
    closer: null,
  });
  expect(by.recap).toEqual(by.rollback);
});

// Landing on the target, the time limit, sorted plans, fact bounds and ids, render idempotence and the actor
// contract are checked for every lesson in tests/unit/lesson-contract.test.ts. This file keeps 4.4's story.

test("every adjacent step obeys the controller's limits (running <= 4, available >= 3), forward and back", () => {
  for (const { from, to } of pairs()) {
    for (const s of fold(from.state, to.state).states) {
      expect(notTerminating(s), `${to.id}: running`).toBeLessThanOrEqual(4);
      expect(ready(s), `${to.id}: available`).toBeGreaterThanOrEqual(3);
    }
    for (const s of fold(to.state, from.state).states) {
      expect(notTerminating(s), `${to.id} -> ${from.id}: running`).toBeLessThanOrEqual(4);
      expect(ready(s), `${to.id} -> ${from.id}: available`).toBeGreaterThanOrEqual(3);
    }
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

test("forward beats wait a beat gap: a Pod is ready BEAT_GAP_MS after it lands, and leaves BEAT_GAP_MS or more after its terminate", () => {
  let checked = 0;
  for (const { from, to } of pairs()) {
    const plan = deployScene.plan(from.state, to.state);
    const at = (actor: string, action: Phase["action"]) => plan.find((p) => p.actor === actor && p.action === action);
    for (const p of plan) {
      if (!p.actor.startsWith("pod-")) continue;
      const enter = p.action === "ready" ? at(p.actor, "enter") : undefined;
      if (enter) {
        expect(p.at, `${to.id}: ${p.actor} ready`).toBe(enter.at + ACTION_MS.enter + BEAT_GAP_MS);
        checked++;
      }
      const term = p.action === "remove" ? at(p.actor, "terminate") : undefined;
      if (term) {
        expect(p.at, `${to.id}: ${p.actor} remove`).toBeGreaterThanOrEqual(term.at + ACTION_MS.terminate + BEAT_GAP_MS);
        checked++;
      }
    }
  }
  expect(checked).toBeGreaterThan(0);
});

test("Roll back overlaps the cycles: the next new Pod drops while the previous old Pod is still terminating", () => {
  const i = def.steps.findIndex((s) => s.id === "rollback");
  const plan = deployScene.plan(def.steps[i - 1]!.state, def.steps[i]!.state);
  const enters = plan.filter((p) => p.action === "enter");
  const terms = plan.filter((p) => p.action === "terminate");
  expect(enters).toHaveLength(3);
  expect(terms).toHaveLength(3);
  for (let k = 1; k < 3; k++) {
    expect(enters[k]!.at).toBeGreaterThan(terms[k - 1]!.at);
    expect(enters[k]!.at).toBeLessThan(terms[k - 1]!.at + terms[k - 1]!.duration);
  }
});

test("stepping back plays 420ms beats", () => {
  for (const { from, to } of pairs()) {
    for (const p of deployScene.plan(to.state, from.state)) expect(p.duration, `${to.id} -> ${from.id}: ${p.actor}`).toBe(420);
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
        if (p.actor !== "svc") expect(next.svc).toBe(s.svc);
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

test("the code panel shows the image of the current ReplicaSet", () => {
  for (const step of def.steps) {
    const lines = def.codeLines!(step.state);
    expect(Object.keys(lines)).toEqual(["23"]);
    expect(lines[23]).toBe(`        image: nginx:${step.state.current === "a" ? "1.27" : "1.28"}`);
    expect(lines[23]).toBe(`        image: nginx:${step.state.image}`);
  }
  expect(def.code!.lines[22]).toMatch(/^ {8}image: nginx:/);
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
  const opacity = (el: Element) => String(restingOf(el).o);

  test("every Pod has a status light and ring", () => {
    const { actors } = mount();
    expect(pods(actors)).toHaveLength(6);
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
        // The page lists a caption only for actors without data-hidden: exactly the absent Pods are hidden.
        for (const el of pods(actors)) expect(el.hasAttribute("data-hidden")).toBe(el.dataset.state === "absent");
        for (const el of pods(actors)) {
          const st = el.dataset.state as PodState;
          if (st !== "absent") expect(el.querySelector(".status-light")!.getAttribute("data-status")).toBe(st);
        }
      }
    }
  });

  test("ReplicaSet b is hidden until the template changes", () => {
    const { actors } = mount();
    const by = Object.fromEntries(def.steps.map((s) => [s.id, s.state]));
    deployScene.render(actors, by.service!);
    expect(opacity(actors.get("rs-b")!)).toBe("0");
    expect(opacity(actors.get("link-b")!)).toBe("0");
    deployScene.render(actors, by["new-template"]!);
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
  test("the Service outlines exactly the ready Pods and lists their addresses, at every folded state", () => {
    const { actors } = mount();
    const svcSubs = () => [...actors.get("svc")!.querySelectorAll(".sticker-sub")].map((t) => t.textContent!.trim()).filter(Boolean);
    for (const { from, to } of pairs()) {
      for (const s of [from.state, ...fold(from.state, to.state).states, ...fold(to.state, from.state).states]) {
        deployScene.render(actors, s);
        expect(opacity(actors.get("svc")!)).toBe(s.svc ? "1" : "0");
        for (const rs of ["a", "b"] as const) {
          s[rs].forEach((p, i) => {
            const el = actors.get(`pod-${rs}-${i}`)!;
            expect(el.hasAttribute("data-in-service"), `${to.id}: pod-${rs}-${i} ${p}`).toBe(s.svc && p === "ready");
            expect(el.querySelector(".svc-mark")).not.toBeNull();
          });
        }
        expect(svcSubs().join("  ").split(/\s+/).filter(Boolean)).toEqual(serviceIps(s));
      }
    }
  });

  test("the Service has a sticker of its own", () => {
    const { root } = mount();
    const words = [...root.querySelectorAll(".sticker-title")].map((t) => t.textContent);
    expect(words).toContain(text.sceneLabels.svc);
  });
});

test("the Service always has at least three ready Pods to send traffic to once it exists", () => {
  for (const { from, to } of pairs()) {
    for (const s of [...fold(from.state, to.state).states, ...fold(to.state, from.state).states]) {
      if (s.svc) expect(serviceIps(s).length, to.id).toBeGreaterThanOrEqual(3);
    }
  }
});

test("only ready Pods are in service: never a starting or terminating one", () => {
  for (const step of def.steps) {
    for (const rs of ["a", "b"] as const) {
      step.state[rs].forEach((p, i) => {
        if (p !== "ready") expect(inService(step.state, rs, i), `${step.id} ${rs}-${i}`).toBe(false);
      });
    }
  }
});

test("a Pod keeps its address while it stays on screen, forward and back", () => {
  for (const { from, to } of pairs()) {
    for (const [a, b] of [
      [from.state, to.state],
      [to.state, from.state],
    ] as const) {
      const states = [a, ...fold(a, b).states];
      for (let k = 1; k < states.length; k++) {
        const [prev, next] = [states[k - 1]!, states[k]!];
        for (const rs of ["a", "b"] as const) {
          for (let i = 0; i < 3; i++) {
            if (prev[rs][i] === "absent" || next[rs][i] === "absent") continue;
            expect(podIp(next.rev[rs], i), `${from.id} <-> ${to.id}: pod-${rs}-${i}`).toBe(podIp(prev.rev[rs], i));
          }
        }
      }
    }
  }
});

test("the text names no address the scene does not show", () => {
  for (const step of def.steps) {
    const t = text.steps[step.id]!;
    const words = [t.sceneAlt, ...t.body, t.note?.text ?? ""].join(" ");
    for (const ip of words.match(/10\.1\.0\.\d+/g) ?? []) {
      const shown = def.steps.some((s) => serviceIps(s.state).includes(ip));
      expect(shown, `${step.id}: ${ip}`).toBe(true);
    }
    for (const ip of t.sceneAlt.match(/10\.1\.0\.\d+/g) ?? []) expect(serviceIps(step.state), `${step.id} sceneAlt: ${ip}`).toContain(ip);
  }
});

test("new Pods get new addresses: the original, rolled-out and rolled-back Pods share none", () => {
  const by = Object.fromEntries(def.steps.map((s) => [s.id, s.state]));
  const first = serviceIps(by.service!);
  const out = serviceIps(by["cycle-3"]!);
  const back = serviceIps(by.rollback!);
  expect(first).toHaveLength(3);
  expect(out).toHaveLength(3);
  expect(back).toHaveLength(3);
  expect(new Set([...first, ...out, ...back]).size).toBe(9);
});

test("the text names the same addresses the scene shows", () => {
  for (const id of ["service", "new-template", "surge", "ready-retire", "cycle-2", "cycle-3", "rollback", "recap"]) {
    const step = def.steps.find((s) => s.id === id)!;
    for (const ip of serviceIps(step.state)) expect(text.steps[id]!.sceneAlt, `${id}: ${ip}`).toContain(ip);
  }
});

test("the Service selects the label the Pod template sets, and step service highlights both", () => {
  const line = (n: number) => def.code!.lines[n - 1]!.trim();
  expect(line(19)).toBe("app: web");
  expect(line(37)).toBe("app: web");
  expect(line(32)).toBe("kind: Service");
  expect(def.steps.find((s) => s.id === "service")!.lines).toEqual([19, 36, 37]);
  // Arriving at the Service step only shows the Service.
  const [a, b] = rolling();
  expect(deployScene.plan(a!.state, b!.state).map((p) => `${p.actor}:${p.action}`)).toEqual(["svc:show"]);
  expect(deployScene.plan(b!.state, a!.state).map((p) => `${p.actor}:${p.action}`)).toEqual(["svc:hide"]);
});

describe("the opening: from the open Pod of lessons 4.1 to 4.3 to the block of this one", () => {
  const by = () => Object.fromEntries(def.steps.map((s) => [s.id, s.state]));

  test("shows one Pod, without the rollout's limit and floor", () => {
    for (const id of ["inside", "closed"]) {
      const f = Object.fromEntries(def.facts(by()[id]!).map((x) => [x.id, x]));
      expect(f.running).toEqual({ id: "running", value: 1 });
      expect(f.available).toEqual({ id: "available", value: 1 });
    }
  });

  test("each step shows the large Pod one way and nothing of the Deployment", () => {
    const shown = (id: string) => Object.entries(deployScene.view(by()[id]!)).filter(([, v]) => v.o > 0).map(([k]) => k);
    expect(shown("inside")).toEqual(["closer-open", "closer-nginx", "closer-pod-label", "closer-nginx-label"]);
    expect(shown("closed")).toEqual(["closer-closed", "closer-label"]);
    for (const s of rolling()) expect(shown(s.id).filter((k) => k.startsWith("closer")), s.id).toEqual([]);
  });

  test("the words leave first and the container stays until the block is over it", () => {
    const { states } = fold(by().inside!, by().closed!);
    expect(states[0]!.closer).toBe("closing");
    expect(deployScene.view(states[0]!)["closer-nginx"]!.o).toBe(1);
    expect(deployScene.view(states[0]!)["closer-nginx-label"]!.o).toBe(0);
  });

  test("the large Pod shrinks onto the ReplicaSet's first Pod exactly", () => {
    const root = document.createElementNS(NS, "g") as SVGGElement;
    const actors = deployScene.build(root, text.sceneLabels);
    const move = deployScene.plan(by().closed!, by()["one-rs"]!).find((p) => p.action === "move")!;
    expect(move.actor).toBe("closer-closed");
    const big = actors.get("closer-closed")!;
    const [px, py] = big.dataset.pivot!.split(" ").map(Number) as [number, number];
    const { x, y, z, s } = move.to!;
    const [tx, ty] = iso(x, y, z);
    const from = geometryOf(big).object!;
    const to = geometryOf(actors.get("pod-a-0")!).object!;
    // The small Pod's rect also holds its traffic marker, which reaches past it evenly left and right, and below.
    expect(px + (from.x + from.w / 2 - px) * s! + tx).toBeCloseTo(to.x + to.w / 2, 1);
    expect(Math.abs(py + (from.y - py) * s! + ty - to.y)).toBeLessThan(1); // the corners are rounded a hair differently
  });
});
