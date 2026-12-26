import { caption, floor, link, lit, pod, POD_OPACITY, podStatus, resource, type PodStatus } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 4.8 scene: the Job `resize` and a row of its Pods, which finish, fail and are replaced. Then the CronJob
 * `report` of lesson 3.7 and the Jobs it makes, each with its Pod.
 */
export interface JobState {
  picture: "finish" | "parallel" | "retry" | "complete" | "cron" | "overlap";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  finish: { picture: "finish" },
  parallel: { picture: "parallel" },
  retry: { picture: "retry" },
  complete: { picture: "complete" },
  cron: { picture: "cron" },
  overlap: { picture: "overlap" },
  recap: { picture: "cron" },
} satisfies Record<string, JobState>;

type Picture = JobState["picture"];

/** The Pods of the Job, left to right: `ready` is a Pod at work, `succeeded` one that is done. */
const WORK: Record<Picture, readonly PodStatus[]> = {
  finish: ["absent", "absent", "succeeded", "absent", "absent"],
  parallel: ["succeeded", "succeeded", "ready", "ready", "absent"],
  retry: ["succeeded", "succeeded", "succeeded", "failed", "starting"],
  complete: ["succeeded", "succeeded", "succeeded", "failed", "succeeded"],
  cron: [],
  overlap: [],
};
/** The Pods of the CronJob's Jobs, one for each time the clock has made a Job. */
const RUNS: Record<Picture, readonly PodStatus[]> = {
  finish: [],
  parallel: [],
  retry: [],
  complete: [],
  cron: ["succeeded", "succeeded", "ready"],
  overlap: ["succeeded", "ready", "ready"],
};
const statuses = (p: Picture) => [...WORK[p], ...RUNS[p]];
const count = (p: Picture, status: PodStatus) => statuses(p).filter((x) => x === status).length;

/** The facts: the Pods that are done, and those that failed. */
export const facts = (s: JobState) => [
  { id: "done", value: count(s.picture, "succeeded") },
  { id: "failed", value: count(s.picture, "failed") },
];

/* ---------------------------------------------------------------- layout (grid tiles) */

const TOP = seen(0, -5.6, { w: 1.9, d: 1.9, h: 0.6 });
const WORKER = { w: 1.15, d: 1.35, h: 1.05 };
const workAt = (i: number) => (i - 2) * 3.1;
const WORKS = [0, 1, 2, 3, 4].map((i) => seen(workAt(i), 1.4, WORKER));
const runAt = (i: number) => (i - 1) * 4.6;
const JOBS = [0, 1, 2].map((i) => seen(runAt(i), 0, { w: 1.6, d: 1.6, h: 0.5 }));
const RUN_PODS = [0, 1, 2].map((i) => seen(runAt(i), 5.2, WORKER));

/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, 0];
};

const LABEL_KEYS = ["job", "complete", "done", "running", "failed", "another", "cron", "schedule", "mon", "tue", "wed"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  // The Job and its row of Pods.
  WORKS.forEach((_, i) => actors.set(`owns-${i}`, link(root, point(workAt(i) * 0.24, -4.2), point(workAt(i) * 0.86, -0.7), { style: "owner", cls: "link" })));
  const top: Pt3 = [TOP.x + 0.15, TOP.y + 0.15, TOP.h];
  const above: Offset = [24, -50];
  actors.set("job", resource(root, { kind: "controller", at: TOP, size: TOP, icon: "job" }));
  actors.set("name-job", caption(root, { title: label("job"), anchor: top, offset: above }));
  actors.set("name-complete", caption(root, { title: label("job"), sub: [label("complete")], anchor: top, offset: above }));
  const foot = (b: Box): Pt3 => [b.x + b.w - 0.08, b.y + b.d - 0.08, 0];
  WORKS.forEach((b, i) => actors.set(`work-${i}`, pod(root, { kind: "pod", at: b, size: b, id: `work-${i}` })));
  for (const [id, i, k] of [["says-one", 2, "done"], ["says-done", 1, "done"], ["says-running", 2, "running"], ["says-failed", 3, "failed"], ["says-another", 4, "another"]] as const) {
    actors.set(id, caption(root, { title: label(k), anchor: foot(WORKS[i]!), offset: [id === "says-failed" ? -24 : (i - 2) * 10, 52] }));
  }

  // The CronJob, the Jobs it has made, and the Pod of each.
  JOBS.forEach((_, i) => {
    actors.set(`makes-${i}`, link(root, point(runAt(i) * 0.24, -4.2), point(runAt(i) * 0.84, -1.5), { style: "owner", cls: "link" }));
    actors.set(`runs-${i}`, link(root, point(runAt(i), 1.8), point(runAt(i), 3.7), { style: "owner", cls: "link" }));
  });
  actors.set("cron", resource(root, { kind: "controller", at: TOP, size: TOP, icon: "cronjob", sticker: { title: label("cron"), sub: [label("schedule")], anchor: top, offset: above } }));
  JOBS.forEach((b, i) => actors.set(`made-${i}`, resource(root, { kind: "controller", at: b, size: b, icon: "job" })));
  const days = ["mon", "tue", "wed"] as const;
  RUN_PODS.forEach((b, i) => actors.set(`run-${i}`, pod(root, { kind: "pod", at: b, size: b, id: `run-${i}`, sticker: { title: label(days[i]!), anchor: foot(b), offset: [(i - 1) * 12, 46] } })));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const exists = (id: string, list: readonly PodStatus[]) => list.flatMap((x, i) => (x === "absent" ? [] : [`${id}-${i}`]));
const work = (p: Picture) => ["job", ...exists("work", WORK[p]), ...exists("owns", WORK[p])];
const runs = (p: Picture) => ["cron", ...exists("makes", RUNS[p]), ...exists("made", RUNS[p]), ...exists("runs", RUNS[p]), ...exists("run", RUNS[p])];
const HOLDS: Record<Picture, readonly string[]> = {
  finish: [...work("finish"), "name-job", "says-one"],
  parallel: [...work("parallel"), "name-job", "says-done", "says-running"],
  retry: [...work("retry"), "name-job", "says-failed", "says-another"],
  complete: [...work("complete"), "name-complete"],
  cron: runs("cron"),
  overlap: runs("overlap"),
};
const LIGHTS: Record<Picture, string> = { finish: "job", parallel: "work-2", retry: "work-4", complete: "job", cron: "cron", overlap: "run-2" };
const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function statusOf(p: Picture, id: string): PodStatus | undefined {
  const m = /^(work|run)-(\d)$/.exec(id);
  if (!m) return undefined;
  return (m[1] === "work" ? WORK : RUNS)[p][Number(m[2])] ?? "absent";
}

function view(s: JobState): Record<string, ActorView> {
  const p = s.picture;
  return Object.fromEntries(ACTORS.map((id) => {
    const status = statusOf(p, id);
    return [id, { o: !HOLDS[p].includes(id) ? 0 : status ? POD_OPACITY[status] : 1, lit: LIGHTS[p] === id }];
  }));
}

function render(actors: Map<string, SVGGElement>, s: JobState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    const status = statusOf(s.picture, id);
    if (status) podStatus(el, status);
  }
}

export const scene: SceneScript<JobState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<JobState>({ view }) };
