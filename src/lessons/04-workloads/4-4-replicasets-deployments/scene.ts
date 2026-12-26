import { iso, type Pt } from "../../../engine/iso";
import { container, fillList, floor, listSticker, ownerLink, padLines, pod, POD_OPACITY, POD_SIZE, podStatus, resource, rim, slots, stamp, stampText } from "../../../engine/builders";
import { leftOf, rightOf, type Box } from "../../../engine/layout";
import { DIFF_MS, directed } from "../../../engine/plan";
import { ACTION_MS, BEAT_GAP_MS, scaleAbout } from "../../../engine/motion";
import { applySet, sequence } from "../../../engine/storyboard";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { timelineEnd, type Phase, type PhaseAction, type Timeline } from "../../../engine/timeline";
import { drawSticker, svgEl } from "../../../engine/shapes";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 4.4 scene: Deployment `web`, ReplicaSet `a` (nginx:1.27) and ReplicaSet `b` (nginx:1.28), three Pod
 * slots each. The rolling-update numbers are the defaults for `replicas: 3`: maxSurge 25% rounds up to 1,
 * maxUnavailable 25% rounds down to 0. A Service `web` selects the Pods by their `app: web` label and sends traffic
 * only to the ready ones.
 *
 * It opens on one Pod drawn large. Lessons 4.1 to 4.3 drew a Pod open, with its containers in view; here Pods are blocks.
 * So the first step shows the open Pod, the second closes it, and the third shrinks that block into its place among the
 * ReplicaSet's three.
 */
export type PodState = "absent" | "starting" | "ready" | "terminating";
export type RsId = "a" | "b";

export interface DeployState {
  /** Image in the Deployment's Pod template. */
  image: "1.27" | "1.28";
  /** The ReplicaSet that matches the current Pod template. */
  current: RsId;
  a: PodState[];
  b: PodState[];
  /** ReplicaSet b exists (created by the first template change). */
  bVisible: boolean;
  /** Each ReplicaSet's revision; 0 = not created yet. */
  rev: { a: number; b: number };
  /** Service web exists. */
  svc: boolean;
  /**
   * The large Pod of the opening: `open` with its container in view, `closing` while the
   * block comes down over it, `closed` as a block, `landing` while it shrinks
   * into its place on the ReplicaSet. Null for the rest of the lesson.
   */
  closer: "open" | "closing" | "closed" | "landing" | null;
}

const REPLICAS = 3;
const MAX_SURGE = 1;
const MAX_UNAVAILABLE = 0;
/** Pods that are not terminating never exceed this (replicas + maxSurge). */
export const RUNNING_LIMIT = REPLICAS + MAX_SURGE;
/** Available Pods never drop below this (replicas - maxUnavailable). */
export const AVAILABLE_FLOOR = REPLICAS - MAX_UNAVAILABLE;

const RS: readonly RsId[] = ["a", "b"];
const IMAGE: Record<RsId, DeployState["image"]> = { a: "1.27", b: "1.28" };
const other = (rs: RsId): RsId => (rs === "a" ? "b" : "a");
const live = (p: PodState) => p === "starting" || p === "ready";

export const countRunning = (s: DeployState) => [...s.a, ...s.b].filter(live).length;
export const countAvailable = (s: DeployState) => [...s.a, ...s.b].filter((p) => p === "ready").length;
export const countTerminating = (s: DeployState) => [...s.a, ...s.b].filter((p) => p === "terminating").length;
export const countRs = (s: DeployState, rs: RsId) => s[rs].filter(live).length;

/**
 * A Pod's example address. Every Pod gets its own address, so a new Pod shows a different one: the slots of a
 * ReplicaSet are refilled by new Pods at each revision (the rollback's Pods are new too), and revisions never
 * repeat. Made-up, tidy numbers: real Pod IPs come from the network plugin, follow no pattern, and a freed address
 * can be reused later. A Pod keeps its address while it exists, so plans must not change a revision while that
 * ReplicaSet's Pods are on screen (see planRewind).
 */
export const podIp = (rev: number, i: number) => `10.1.0.${rev * 10 + i + 1}`;

/** The Pods the Service sends traffic to: ready Pods (not starting, not terminating), while the Service exists. */
export const inService = (s: DeployState, rs: RsId, i: number) => s.svc && s[rs][i] === "ready";

/** The addresses the Service sends traffic to, in slot order. */
export const serviceIps = (s: DeployState): string[] =>
  RS.flatMap((rs) => [0, 1, 2].filter((i) => inService(s, rs, i)).map((i) => podIp(s.rev[rs], i)));

/** Not current, shown, and every slot empty: the rollout history entry that the stamp marks. */
function isRetired(s: DeployState, rs: RsId): boolean {
  return (rs === "a" || s.bVisible) && s.current !== rs && s[rs].every((p) => p === "absent");
}

/* ---------------------------------------------------------------- layout (grid units) */

type Block = { x: number; y: number; z: number; w: number; d: number; h: number };
const DEPLOY: Block = { x: -0.4, y: 0.3, z: 0, w: 3.2, d: 3.2, h: 0.7 };
const SLAB: Record<RsId, Block> = {
  a: { x: 4.6, y: -0.6, z: 0, w: 5.6, d: 2.5, h: 0.45 },
  b: { x: 4.6, y: 3.6, z: 0, w: 5.6, d: 2.5, h: 0.45 },
};
/** Service web: in front of the Deployment, clear of ReplicaSet b's owner link (which bends at y 4.85). */
const SVC: Block = { x: 0.6, y: 5.6, z: 0, w: 2.4, d: 1.7, h: 0.5 };
/** Traffic marker padding: around the Service, and (tighter, so neighbours never touch) around each Pod. */
const MARK_PAD = 0.16;
const POD_MARK_PAD = 0.08;
const PITCH = 1.15;
/**
 * The opening's large Pod: a small Pod `CLOSER` times over, so it shrinks to exactly the one it becomes. Open, it is the
 * same footprint as a tray, with its container standing in it.
 */
const CLOSER = 3.4;
const BIG: Box = { x: 3.7, y: 0.1, z: 0, w: POD_SIZE.w * CLOSER, d: POD_SIZE.d * CLOSER, h: POD_SIZE.h * CLOSER };
const TRAY: Box = { ...BIG, h: 0.45 };
const NGINX: Box = { x: BIG.x + (BIG.w - 1.35) / 2, y: BIG.y + (BIG.d - 1.35) / 2, z: TRAY.h, w: 1.35, d: 1.35, h: 1.15 };
const baseOf = (b: { x: number; y: number; z: number }, w: number, d: number): Pt3 => [b.x + w / 2, b.y + d / 2, b.z];
/** Where a slab's Pod slots go: the lane right of its icon, which the three slots fill. */
const lane = (r: Block) => ({ x: r.x + 2.05, y: r.y + 0.6, z: r.h, w: (REPLICAS - 1) * PITCH + POD_SIZE.w, d: POD_SIZE.d });

/* ---------------------------------------------------------------- reduce */

const setSlot = (s: DeployState, rs: RsId, i: number, p: PodState): DeployState => {
  const slots = [...s[rs]];
  slots[i] = p;
  return { ...s, [rs]: slots };
};

/** What each action leaves a Pod slot in. */
const POD_RESULT: Partial<Record<PhaseAction, PodState>> = {
  enter: "starting",
  ready: "ready",
  terminate: "terminating",
  remove: "absent",
  show: "ready",
  hide: "absent",
  undim: "starting",
};

/**
 * One phase's effect. Only the phase's own actor changes:
 * - `pod-<rs>-<i>`: the slot (see POD_RESULT; `undim` is a rewind's quiet step back from ready to starting);
 * - `rs-b` show / hide: whether ReplicaSet b exists;
 * - `svc` show / hide: whether Service web exists;
 * - `deploy` pulse: a rollout to the other template. The other ReplicaSet becomes current and its template is
 *   recorded as the next revision, as `kubectl set image` and `kubectl rollout undo` both do;
 * - `deploy` show: stepping back over a rollout. The template returns to the other ReplicaSet and the one that
 *   was current gets back the revision before the restored one (this lesson's revisions are consecutive);
 * - the opening's beats carry their change themselves (`set`);
 * - links and stamps: nothing (a stamp shows whenever its ReplicaSet is retired).
 */
function reduce(s: DeployState, phase: Phase): DeployState {
  if (phase.set) return applySet(s, phase); // the opening's beats say what they change
  const pod = /^pod-([ab])-(\d)$/.exec(phase.actor);
  if (pod) {
    const next = POD_RESULT[phase.action];
    return next ? setSlot(s, pod[1] as RsId, Number(pod[2]), next) : s;
  }
  if (phase.actor === "rs-b" && (phase.action === "show" || phase.action === "hide")) {
    return { ...s, bVisible: phase.action === "show" };
  }
  if (phase.actor === "svc" && (phase.action === "show" || phase.action === "hide")) {
    return { ...s, svc: phase.action === "show" };
  }
  if (phase.actor === "deploy" && phase.action === "pulse") {
    const to = other(s.current);
    return { ...s, current: to, image: IMAGE[to], rev: { ...s.rev, [to]: Math.max(s.rev.a, s.rev.b) + 1 } };
  }
  if (phase.actor === "deploy" && phase.action === "show") {
    const to = other(s.current);
    return { ...s, current: to, image: IMAGE[to], rev: { ...s.rev, [s.current]: Math.max(s.rev[to] - 1, 0) } };
  }
  return s;
}

/* ---------------------------------------------------------------- plan */

const sameTemplate = (x: DeployState, y: DeployState) =>
  x.current === y.current && x.image === y.image && x.rev.a === y.rev.a && x.rev.b === y.rev.b;
const sameSlots = (x: DeployState, y: DeployState) => RS.every((rs) => x[rs].every((p, i) => p === y[rs][i]));

/** A move the controller makes on its own: a rollout forward, new Pods up, old Pods down. Anything else is a rewind. */
function isForward(from: DeployState, to: DeployState): boolean {
  if (from.bVisible && !to.bVisible) return false;
  if (from.svc && !to.svc) return false;
  const rollout = from.current !== to.current;
  if (rollout && to.rev[to.current] <= Math.max(from.rev.a, from.rev.b)) return false;
  if (!rollout && !sameTemplate(from, to)) return false;
  const now = to.current;
  const ok = (rs: RsId, a: PodState, b: PodState) => {
    if (a === b) return true;
    if (rs === now) return (a === "absent" && b !== "terminating") || (a === "starting" && b === "ready");
    return (a === "ready" && (b === "terminating" || b === "absent")) || (a === "terminating" && b === "absent");
  };
  return RS.every((rs) => from[rs].every((p, i) => ok(rs, p, to[rs][i]!)));
}

const TEMPLATE_MS = ACTION_MS.pulse;
/** The stamp starts while the last old Pod lifts away, so it is already fading in when render reveals it. */
const STAMP_LAG = 100;
/**
 * How far into an old Pod's terminate the next cycle's new Pod starts: halfway. A terminating Pod no longer counts
 * toward the limit, so the controller does not wait for it to go; it also keeps the three-cycle Roll back within
 * MAX_STEP_MS at the calm pace.
 */
const NEXT_SURGE = ACTION_MS.terminate / 2;
const REWIND_MS = 420;
const REWIND_GAP = 120;

/**
 * The controller's rolling update, simulated. Each cycle: pulse the owner link and start one new Pod (only while
 * running < replicas + maxSurge), mark it ready (the readiness probe), then pulse the old link and terminate one old
 * Pod (only while available - 1 >= replicas - maxUnavailable). Sequential beats start BEAT_GAP_MS after the previous
 * one ends. Terminating Pods do not count toward the limit, so the next cycle starts while one is still shutting
 * down (NEXT_SURGE); a terminating Pod leaves at the first beat after its grace period (its terminate phase) ended,
 * and a beat gap later at the earliest. Phases are pushed in time order, so the runner's sort keeps them as simulated.
 */
function planForward(from: DeployState, to: DeployState): Timeline {
  const out: Phase[] = [];
  let s = from;
  let t = 0;
  const push = (at: number, actor: string, action: PhaseAction, duration = ACTION_MS[action]) => {
    const p = { at, actor, action, duration };
    out.push(p);
    s = reduce(s, p);
  };

  if (from.current !== to.current) {
    push(0, "deploy", "pulse", TEMPLATE_MS);
    for (const rs of RS) if (isRetired(from, rs) && !isRetired(to, rs)) push(0, `stamp-${rs}`, "hide");
    if (!from.bVisible && to.bVisible) {
      push(150, "rs-b", "show");
      push(150, "link-b", "show");
    }
  } else if (!from.bVisible && to.bVisible) {
    push(0, "rs-b", "show");
    push(0, "link-b", "show");
  }
  if (out.length) t = timelineEnd(out) + BEAT_GAP_MS;
  if (!from.svc && to.svc) {
    push(t, "svc", "show");
    t += ACTION_MS.show + BEAT_GAP_MS;
  }

  const now = to.current;
  const old = other(now);
  /** When each Pod this plan terminates may leave: its terminate's end plus a beat gap. */
  const leaves = new Map<string, number>();
  /** Terminating Pods that must go and whose grace period has ended by `t` (Pods already terminating in `from` have). */
  const due = () =>
    RS.flatMap((rs) => [0, 1, 2].filter((i) => s[rs][i] === "terminating" && to[rs][i] === "absent").map((i) => `pod-${rs}-${i}`));
  let lastRemove = -1;
  const removeDue = (): boolean => {
    const gone = due().filter((id) => (leaves.get(id) ?? 0) <= t);
    for (const id of gone) push(t, id, "remove");
    if (gone.length) lastRemove = t;
    return gone.length > 0;
  };

  for (let guard = 0; guard < 12 && !sameSlots(s, to); guard++) {
    // Grace periods that ended: the terminating Pods leave.
    let moved = removeDue();
    // Surge: one new Pod, then its readiness.
    const slot = s[now].findIndex((p, i) => p !== to[now][i] && (p === "absent" || p === "starting"));
    if (slot >= 0) {
      if (s[now][slot] === "absent" && countRunning(s) < RUNNING_LIMIT) {
        push(t, `link-${now}`, "pulse");
        push(t, `pod-${now}-${slot}`, "enter");
        t += ACTION_MS.enter + BEAT_GAP_MS;
        moved = true;
      }
      if (s[now][slot] === "starting" && to[now][slot] === "ready") {
        removeDue();
        push(t, `pod-${now}-${slot}`, "ready");
        t += ACTION_MS.ready + BEAT_GAP_MS;
        moved = true;
      }
    }
    // Retire: one old Pod, only if availability stays at the floor.
    const retire = s[old].findIndex((p, i) => p === "ready" && to[old][i] !== "ready");
    if (retire >= 0 && countAvailable(s) - 1 >= AVAILABLE_FLOOR) {
      push(t, `link-${old}`, "pulse");
      push(t, `pod-${old}-${retire}`, "terminate");
      leaves.set(`pod-${old}-${retire}`, t + ACTION_MS.terminate + BEAT_GAP_MS);
      t += NEXT_SURGE;
      moved = true;
    }
    if (!moved) {
      // Only Pods inside their grace period are left to move: wait for the first of them.
      const next = Math.min(...due().map((id) => leaves.get(id) ?? 0));
      if (!(next > t && Number.isFinite(next))) break; // not reachable under the limits: the runner settles on `to`
      t = next;
    }
  }

  for (const rs of RS) {
    if (!isRetired(from, rs) && isRetired(to, rs)) {
      push(Math.max(lastRemove + STAMP_LAG, out.at(-1)?.at ?? 0), `stamp-${rs}`, "stamp");
    }
  }
  return out;
}

/** What a rewind does to a Pod slot, by where it is and where it goes back to. Never re-drops a visible Pod. */
function rewindAction(cur: PodState, tgt: PodState): PhaseAction {
  if (tgt === "absent") return "hide";
  if (tgt === "terminating") return "terminate";
  if (tgt === "ready") return cur === "starting" ? "ready" : "show";
  return cur === "absent" ? "enter" : "undim"; // back to starting: the Pod stays, its light turns amber
}

/**
 * Stepping back to the previous step. Not the controller in reverse, but the same limits: short staggered beats
 * that bring a Pod back first (only while running < replicas + maxSurge), then take one away (only while
 * available stays at the floor), then the slots that are not running either way (absent <-> terminating).
 * ReplicaSet b's visibility and the Service come first and the template last (so no Pod on screen changes its
 * address); a stamp fades with the beat that changes its ReplicaSet's retirement, so render and the stamp's motion
 * agree.
 */
function planRewind(from: DeployState, to: DeployState): Timeline {
  const out: Phase[] = [];
  let s = from;
  let t = 0;
  const push = (actor: string, action: PhaseAction, set?: Partial<DeployState>) => {
    const before = s;
    const p: Phase = { at: t, actor, action, duration: REWIND_MS, ...(set ? { set } : {}) };
    out.push(p);
    s = reduce(s, p);
    for (const rs of RS) {
      const was = isRetired(before, rs);
      const now = isRetired(s, rs);
      if (was && !now) out.push({ at: t, actor: `stamp-${rs}`, action: "hide", duration: REWIND_MS });
      if (!was && now) out.push({ at: t, actor: `stamp-${rs}`, action: "stamp", duration: REWIND_MS });
    }
  };
  const slots = () => RS.flatMap((rs) => [0, 1, 2].map((i) => ({ rs, i, cur: s[rs][i]!, tgt: to[rs][i]! })));
  const pod = (x: { rs: RsId; i: number; cur: PodState; tgt: PodState }) => push(`pod-${x.rs}-${x.i}`, rewindAction(x.cur, x.tgt));

  if (from.bVisible && !to.bVisible) {
    push("rs-b", "hide");
    push("link-b", "hide");
  }
  if (!from.bVisible && to.bVisible) {
    push("rs-b", "show");
    push("link-b", "show");
  }
  if (from.svc !== to.svc) push("svc", to.svc ? "show" : "hide");
  if (out.length) t += REWIND_GAP;

  for (let guard = 0; guard < 12 && !sameSlots(s, to); guard++) {
    let moved = false;
    const back = slots().find(
      (x) => x.cur !== x.tgt && live(x.tgt) && (live(x.cur) ? x.cur === "starting" && x.tgt === "ready" : countRunning(s) < RUNNING_LIMIT),
    );
    if (back) {
      pod(back);
      t += REWIND_GAP;
      moved = true;
    }
    const away = slots().find(
      (x) =>
        x.cur !== x.tgt &&
        live(x.cur) &&
        (!live(x.tgt) || (x.cur === "ready" && x.tgt === "starting")) &&
        (x.cur !== "ready" || countAvailable(s) - 1 >= AVAILABLE_FLOOR),
    );
    if (away) {
      pod(away);
      t += REWIND_GAP;
      moved = true;
    }
    const idle = slots().filter((x) => x.cur !== x.tgt && !live(x.cur) && !live(x.tgt));
    for (const x of idle) pod(x);
    if (idle.length) {
      t += REWIND_GAP;
      moved = true;
    }
    if (!moved) break;
  }
  // Not reachable within the limits (no step pair of this lesson): finish as a plain cross-fade.
  for (const x of slots().filter((y) => y.cur !== y.tgt)) pod(x);
  // The template goes back last, once the Pods have moved: a Pod's address comes from its ReplicaSet's revision
  // (podIp), so restoring the revision earlier would relabel Pods that are still on screen.
  // A jump over whole rollouts can end on the same template with later revisions: the beat then carries them itself.
  if (!sameTemplate(s, to)) {
    if (s.current === to.current) push("deploy", "pulse", { image: to.image, rev: to.rev });
    else push("deploy", "show");
  }
  return out;
}

const rollout = directed<DeployState>({ forward: planForward, back: planRewind, isForward, view, reduce });

/** The large Pod's way to the first slot of ReplicaSet a, set by `build` (which places the slots). */
let landing = { x: 0, y: 0, z: 0, s: 1 / CLOSER };

/** A beat that shows something and changes nothing (`set`), so `reduce` does not read it as a rollout's. */
const quiet = { set: {} };

/** The opening: the Pod closes over its container, then shrinks into its place while the rest of the scene appears. */
function planOpening(from: DeployState, to: DeployState): Timeline {
  if (from.closer === "open" && to.closer === "closed") {
    return sequence<DeployState>([
      [
        // The words go first; the container stays, and the block comes down over it.
        { actor: "closer-pod-label", action: "hide", ms: 220, set: { closer: "closing" } },
        { actor: "closer-nginx-label", action: "hide", ms: 220, ...quiet },
        { actor: "closer-closed", action: "enter", delay: 200, set: to },
        { actor: "closer-label", action: "show", ms: 380, delay: 520, ...quiet },
      ],
    ]);
  }
  if (from.closer === "closed" && to.closer === null && !to.svc) {
    return sequence<DeployState>([
      [
        { actor: "closer-label", action: "hide", ms: 220, set: { closer: "landing" } },
        { actor: "rs-a", action: "show", delay: 120, ...quiet },
        { actor: "deploy", action: "show", delay: 240, ...quiet },
        { actor: "link-a", action: "show", delay: 240, ...quiet },
        { actor: "closer-closed", action: "move", to: landing, delay: 120, set: to },
      ],
      [
        { actor: "pod-a-1", action: "show", ms: 380, ...quiet },
        { actor: "pod-a-2", action: "show", ms: 380, delay: 140, ...quiet },
      ],
    ]);
  }
  // Back: what the earlier picture does not hold leaves, then what it adds appears.
  const [was, want] = [view(from), view(to)];
  const ids = Object.keys(want);
  const leave = ids.filter((id) => was[id]!.o > 0 && !(want[id]!.o > 0));
  const arrive = ids.filter((id) => !(was[id]!.o > 0) && want[id]!.o > 0);
  return sequence<DeployState>([
    [
      ...leave.map((actor, i) => ({ actor, action: "hide" as const, ms: DIFF_MS, set: i === 0 ? to : {} })),
      ...arrive.map((actor) => ({ actor, action: "show" as const, ms: DIFF_MS, delay: REWIND_GAP, ...quiet })),
    ],
  ]);
}

const plan = (from: DeployState, to: DeployState): Timeline => (from.closer !== to.closer ? planOpening(from, to) : rollout(from, to));

/* ---------------------------------------------------------------- build and render */

const LABEL_KEYS = ["deploy", "deploySub", "rsA", "rsASub", "rsB", "rsBSub", "stamp", "svc", "podOpen", "podNginx", "podClosed", "podClosedSub"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];
/**
 * The Service sticker lists the addresses it sends traffic to, one per line, so it stays narrow enough to sit under
 * the Service without widening the scene. At most 4 Pods are ever ready (revisions stop at 3), so 4 lines.
 */
const IP_LINES = 4;

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const L = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  const D = DEPLOY;
  // Far past the objects. The camera frames the actors, and the floor fade dissolves the grid before the frame edge.
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  // Owner links first, so the slabs sit on top of their ends: from, to and the bend.
  const ends: Record<RsId, [Pt3, Pt3, Pt3]> = {
    a: [[D.x + D.w, D.y + D.d / 2, D.h], [SLAB.a.x, SLAB.a.y + SLAB.a.d / 2, SLAB.a.h], [3.7, 0.65, D.h]],
    b: [[D.x + D.w / 2, D.y + D.d, D.h], [SLAB.b.x, SLAB.b.y + SLAB.b.d / 2, SLAB.b.h], [1.2, 4.85, D.h]],
  };
  for (const rs of RS) {
    const [from, to, via] = ends[rs];
    actors.set(`link-${rs}`, ownerLink(root, from, to, { via, cls: `link link--${rs}` }));
  }

  const deploySticker = { title: L("deploy"), sub: [L("deploySub")], offset: [-36, -40] as Pt, anchor: [D.x, D.y + D.d / 2, D.h] as Pt3 };
  actors.set("deploy", resource(root, { kind: "controller", cls: "deployment", at: D, size: D, icon: "deploy", sticker: deploySticker }));

  // A slab's icon sits at its front-left corner. On screen a point sits at (x - y); the icon's rightmost point (x + 1.3
  // - y - 1.2 = 0.1) stays left of the first Pod's leftmost (2.05 - 1.66 = 0.39), so the two never overlap, and it
  // keeps 0.3 from the slab's edges, clear of the rounded corners.
  const rsSticker = (title: LabelKey, sub: LabelKey, offset: Pt, anchor: Pt3) => ({ title: L(title), sub: [L(sub)], offset, anchor });
  const stickers = {
    a: rsSticker("rsA", "rsASub", [34, -44], [SLAB.a.x + SLAB.a.w, SLAB.a.y + 0.2, SLAB.a.h]),
    b: rsSticker("rsB", "rsBSub", [30, 30], [SLAB.b.x + SLAB.b.w, SLAB.b.y + SLAB.b.d, SLAB.b.h]),
  };
  const slotAt = RS.map((rs) => {
    const icon = { id: "rs" as const, at: { x: 0.3, y: 1.2 }, size: 1 };
    const g = resource(root, { kind: "set", cls: `replicaset replicaset--${rs}`, at: SLAB[rs], size: SLAB[rs], icon, sticker: stickers[rs] });
    actors.set(`rs-${rs}`, g);
    return slots(g, { on: lane(SLAB[rs]), count: REPLICAS, size: POD_SIZE, pitch: PITCH }).at;
  });
  // Under each Pod the Service's traffic marker, shown while the Pod is in service (render sets data-in-service).
  RS.forEach((rs, k) => {
    for (let i = 0; i < REPLICAS; i++) {
      // The Pod the reader knows from the lessons before is the blue one; the new version is the one that differs.
      const kind = rs === "a" ? "pod" : "pod-alt";
      const mark = { pad: POD_MARK_PAD, cls: "svc-mark" };
      actors.set(`pod-${rs}-${i}`, pod(root, { kind, cls: `pod pod--${rs}`, at: slotAt[k]!(i), mark, id: `${rs}-${i}` }));
    }
  });

  const svc = resource(root, { kind: "network", cls: "service", at: SVC, size: SVC, icon: "svc", mark: { pad: MARK_PAD, cls: "svc-mark" } });
  const ips = { anchor: [SVC.x + SVC.w / 2, SVC.y + SVC.d, SVC.h / 2] as Pt3, offset: [0, 96] as Pt, title: L("svc") };
  listSticker(svc, { ...ips, lines: IP_LINES, widest: "10.1.0.33", cls: "sticker--svc" });
  actors.set("svc", svc);

  for (const rs of RS) {
    const r = SLAB[rs];
    const at: Pt3 = [r.x + 3.2, r.y + r.d / 2, r.h];
    actors.set(`stamp-${rs}`, stamp(root, { at, text: L("stamp").replace("{n}", "10"), template: L("stamp") }));
  }

  // The opening's large Pod, last: it is drawn over the scene it shrinks into.
  const open = pod(root, { kind: "pod", cls: "pod pod--open", at: TRAY, size: TRAY, icon: { at: { x: TRAY.w - 0.62, y: TRAY.d - 0.62 }, size: 0.5 } });
  rim(open, TRAY);
  actors.set("closer-open", open);
  actors.set("closer-nginx", container(root, { at: NGINX, size: NGINX, cls: "container container--nginx" }));
  const closed = pod(root, { kind: "pod", cls: "pod pod--closed", at: BIG, size: BIG });
  const [bx, by, bz] = baseOf(BIG, BIG.w, BIG.d);
  scaleAbout(closed, [bx, by, bz]);
  const [sx, sy, sz] = baseOf(slotAt[0]!(0), POD_SIZE.w, POD_SIZE.d);
  landing = { x: sx - bx, y: sy - by, z: sz - bz, s: 1 / CLOSER };
  actors.set("closer-closed", closed);
  // The words are actors of their own: they leave before the block closes or shrinks.
  const words = (id: string, at: Pt3, offset: Pt, title: LabelKey, sub?: LabelKey) => {
    const g = svgEl(root, "g", { class: "closer-label" });
    drawSticker(g, iso(...at), offset, L(title), sub ? [L(sub)] : undefined);
    actors.set(id, g);
  };
  words("closer-pod-label", leftOf(TRAY), [-30, 84], "podOpen");
  words("closer-nginx-label", rightOf(NGINX), [24, -40], "podNginx");
  // Low on the right, where the next picture has nothing: it stays where it is while the camera pulls back.
  words("closer-label", [BIG.x + BIG.w, BIG.y + BIG.d * 0.45, BIG.h * 0.22], [16, 62], "podClosed", "podClosedSub");

  return actors;
}

/** Every actor at `s`: what render records, and what the camera frames (no actor here moves). */
function view(s: DeployState): Record<string, ActorView> {
  const shown = (on: boolean): ActorView => ({ o: on ? 1 : 0 });
  /** Everything but the large Pod. */
  const scene = s.closer === null || s.closer === "landing";
  const out: Record<string, ActorView> = {
    deploy: shown(scene),
    "rs-a": shown(scene),
    "link-a": shown(scene),
    "rs-b": shown(s.bVisible),
    "link-b": shown(s.bVisible),
    // The Service sticker lists the addresses it sends traffic to.
    svc: { ...shown(s.svc), sub: padLines(serviceIps(s), IP_LINES) },
  };
  for (const rs of RS) {
    out[`stamp-${rs}`] = shown(isRetired(s, rs));
    s[rs].forEach((p, i) => (out[`pod-${rs}-${i}`] = { o: s.closer === null ? POD_OPACITY[p] : 0 }));
  }
  out["closer-open"] = shown(s.closer === "open" || s.closer === "closing");
  out["closer-nginx"] = shown(s.closer === "open" || s.closer === "closing");
  out["closer-pod-label"] = shown(s.closer === "open");
  out["closer-nginx-label"] = shown(s.closer === "open");
  out["closer-closed"] = shown(s.closer === "closing" || s.closer === "closed" || s.closer === "landing");
  out["closer-label"] = shown(s.closer === "closed");
  return out;
}

/** Pure: the same state always writes the same attributes. Hides by opacity only (setOpacity marks data-hidden). */
function render(actors: Map<string, SVGGElement>, s: DeployState): void {
  const v = view(s);
  for (const [id, { o }] of Object.entries(v)) {
    const el = actors.get(id);
    if (el) setOpacity(el, o);
  }
  const ips = actors.get("svc")?.querySelector(".sticker--svc");
  if (ips) fillList(ips, v.svc?.sub ?? []);

  for (const id of ["closer-open", "closer-closed"]) podStatus(actors.get(id)!, v[id]!.o > 0 ? "ready" : "absent");

  for (const rs of RS) {
    actors.get(`rs-${rs}`)?.classList.toggle("is-retired", isRetired(s, rs));
    actors.get(`rs-${rs}`)?.classList.toggle("is-current", s.current === rs);
    const stampEl = actors.get(`stamp-${rs}`);
    if (stampEl) stampText(stampEl, { n: s.rev[rs] });
    s[rs].forEach((p, i) => {
      const el = actors.get(`pod-${rs}-${i}`);
      if (!el) return;
      podStatus(el, p);
      el.toggleAttribute("data-in-service", inService(s, rs, i));
    });
  }
}

export const deployScene: SceneScript<DeployState> = {
  labelKeys: LABEL_KEYS,
  labelParams: { stamp: ["n"] },
  build,
  render,
  view,
  plan,
  reduce,
};
