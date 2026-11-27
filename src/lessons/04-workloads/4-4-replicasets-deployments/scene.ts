import { faceMatrix, iso, type Pt } from "../../../engine/iso";
import { drawBox, drawDecal, drawLink, drawOutline, drawShadow, drawSticker, drawTopIcon, fitViewBox, svgEl } from "../../../engine/shapes";
import { ACTION_MS, BEAT_GAP_MS, TERMINATING_OPACITY } from "../../../engine/motion";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { declare, rectOf } from "../../../engine/bounds";
import { timelineEnd, type Phase, type PhaseAction, type Timeline } from "../../../engine/timeline";

/**
 * Lesson 4.4 scene: Deployment `web`, ReplicaSet `a` (nginx:1.27) and ReplicaSet `b` (nginx:1.28), three Pod
 * slots each. The rolling-update numbers are the defaults for `replicas: 3`: maxSurge 25% rounds up to 1,
 * maxUnavailable 25% rounds down to 0. A Service `web` selects the Pods by their `app: web` label and sends traffic
 * only to the ready ones.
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
}

export const REPLICAS = 3;
export const MAX_SURGE = 1;
export const MAX_UNAVAILABLE = 0;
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
export function isRetired(s: DeployState, rs: RsId): boolean {
  return (rs === "a" || s.bVisible) && s.current !== rs && s[rs].every((p) => p === "absent");
}

/* ---------------------------------------------------------------- layout (grid units) */

interface Slab {
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
}
const DEPLOY: Slab = { x: -0.4, y: 0.3, w: 3.2, d: 3.2, h: 0.7 };
const SLAB: Record<RsId, Slab> = {
  a: { x: 4.6, y: -0.6, w: 5.6, d: 2.5, h: 0.45 },
  b: { x: 4.6, y: 3.6, w: 5.6, d: 2.5, h: 0.45 },
};
/** Service web: in front of the Deployment, clear of ReplicaSet b's owner link (which bends at y 4.85). */
const SVC: Slab = { x: 0.6, y: 5.6, w: 2.4, d: 1.7, h: 0.5 };
/** Traffic marker padding: around the Service, and (tighter, so neighbours never touch) around each Pod. */
const MARK_PAD = 0.16;
const POD_MARK_PAD = 0.08;
const POD_W = 0.88;
const POD_D = POD_W * 1.2;
const POD_H = 0.86;
const podAt = (rs: RsId, i: number) => {
  const r = SLAB[rs];
  return { x: r.x + 2.05 + i * 1.15, y: r.y + 0.6, z: r.h };
};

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
 * - links and stamps: nothing (a stamp shows whenever its ReplicaSet is retired).
 */
function reduce(s: DeployState, phase: Phase): DeployState {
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
  const push = (actor: string, action: PhaseAction) => {
    const before = s;
    const p = { at: t, actor, action, duration: REWIND_MS };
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
  if (!sameTemplate(s, to)) push("deploy", "show");
  return out;
}

function plan(from: DeployState, to: DeployState): Timeline {
  if (sameTemplate(from, to) && sameSlots(from, to) && from.bVisible === to.bVisible && from.svc === to.svc) return [];
  return isForward(from, to) ? planForward(from, to) : planRewind(from, to);
}

/* ---------------------------------------------------------------- build and render */

const group = (parent: Element, cls: string): SVGGElement => svgEl(parent, "g", { class: cls });
const shape = svgEl;

const r2 = (n: number) => Math.round(n * 100) / 100;

function drawFloor(parent: SVGGElement): void {
  const floor = group(parent, "ground");
  for (let i = -2; i <= 12; i++) {
    const [x1, y1] = iso(i, -2, 0);
    const [x2, y2] = iso(i, 7.5, 0);
    shape(floor, "line", { class: "ground-grid", x1: r2(x1), y1: r2(y1), x2: r2(x2), y2: r2(y2) });
  }
  for (let j = -2; j <= 7.5; j++) {
    const [x1, y1] = iso(-2, j, 0);
    const [x2, y2] = iso(12, j, 0);
    shape(floor, "line", { class: "ground-grid", x1: r2(x1), y1: r2(y1), x2: r2(x2), y2: r2(y2) });
  }
}

function drawPod(parent: SVGGElement, rs: RsId, i: number): SVGGElement {
  const g = group(parent, `pod pod--${rs}`);
  const { x, y, z } = podAt(rs, i);
  const box = { x, y, z, w: POD_W, d: POD_D, h: POD_H, kind: rs === "a" ? "pod-old" : "pod-new" };
  drawShadow(g, box);
  // Under the Pod: the Service's traffic marker, shown while the Pod is in service (render sets data-in-service).
  drawOutline(g, box, POD_MARK_PAD, "svc-mark");
  drawBox(g, box);
  drawTopIcon(g, "pod", box, 0.66);
  // Status light, ring and strike lie on the Pod's front (left) face, inside its edges: face units run along +x
  // and up. The light pops about its own centre (scene.css), within the face plane.
  const face = group(g, "pod-face");
  face.setAttribute("transform", `matrix(${faceMatrix(x, y, z, POD_D).map(r2).join(" ")})`);
  const cx = r2(POD_W / 2);
  const cy = r2(POD_H / 2);
  shape(face, "circle", { class: "status-ring", cx, cy, r: 0.21 });
  shape(face, "circle", { class: "status-light", cx, cy, r: 0.12 });
  shape(face, "line", { class: "strike", x1: 0.12, y1: r2(POD_H - 0.12), x2: r2(POD_W - 0.12), y2: 0.12 });
  g.dataset.pod = `${rs}-${i}`;
  return g;
}

/** The stamp's tilt, degrees (clockwise positive, as SVG rotates). */
const STAMP_TILT = -8;

function drawStamp(parent: SVGGElement, rs: RsId, sample: string): SVGGElement {
  const g = group(parent, "stamp");
  const r = SLAB[rs];
  const [cx, cy] = iso(r.x + 3.2, r.y + r.d / 2, r.h);
  const width = Math.max(sample.length * 16 * 0.62 + 24, 72);
  const inner = group(g, "stamp-body");
  inner.setAttribute("transform", `rotate(${STAMP_TILT} ${r2(cx)} ${r2(cy)})`);
  // The camera's geometry (bounds.ts): the tilted face's corners (its inner rect and text lie inside it).
  const a = (STAMP_TILT * Math.PI) / 180;
  const turn = ([x, y]: Pt): Pt => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  const [hw, hh] = [r2(width) / 2, 17];
  declare(g, { object: rectOf([turn([-hw, -hh]), turn([hw, -hh]), turn([hw, hh]), turn([-hw, hh])]) });
  shape(inner, "rect", { class: "stamp-face", x: r2(cx - width / 2), y: r2(cy - 17), width: r2(width), height: 34, rx: 6 });
  shape(inner, "rect", { class: "stamp-inner", x: r2(cx - width / 2 + 4), y: r2(cy - 13), width: r2(width - 8), height: 26, rx: 4 });
  const text = shape(inner, "text", { class: "stamp-text", x: r2(cx), y: r2(cy + 6), "text-anchor": "middle" });
  text.textContent = sample;
  return g;
}

const LABEL_KEYS = ["deploy", "deploySub", "rsA", "rsASub", "rsB", "rsBSub", "stamp", "svc"] as const;
/**
 * The Service sticker lists the addresses it sends traffic to, one per line, so it stays narrow enough to sit under
 * the Service without widening the scene. At most 4 Pods are ever ready, so 4 lines; unused lines stay empty, and
 * the box ends under the last address in use (fitIpLines).
 */
const IP_LINES = 4;
const ipLines = (ips: string[]): string[] => Array.from({ length: IP_LINES }, (_, k) => ips[k] ?? "");

/**
 * Fits the Service sticker's box (face and shadow) to `n` address lines, one at least: its top edge stays where
 * drawSticker put it (sized for IP_LINES, kept in data-height by build) and its bottom edge moves up by one line pitch
 * for each unused line, so no blank line is left under the last address. Measured from the drawn sticker, so it
 * follows drawSticker's layout.
 */
function fitIpLines(sticker: Element | null | undefined, n: number): void {
  const subs = sticker?.querySelectorAll(".sticker-sub");
  if (!sticker || !subs || subs.length < 2) return;
  const pitch = Number(subs[1]!.getAttribute("y")) - Number(subs[0]!.getAttribute("y"));
  for (const rect of sticker.querySelectorAll<SVGRectElement>(".sticker-face[data-height], .sticker-shadow[data-height]")) {
    const height = Number(rect.dataset.height) - (IP_LINES - Math.max(1, Math.min(n, IP_LINES))) * pitch;
    rect.setAttribute("height", String(height));
  }
}
type LabelKey = (typeof LABEL_KEYS)[number];

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const L = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  drawFloor(root);
  const content: SVGGElement[] = [];

  // Owner links first, so the slabs sit on top of their ends.
  const linkEnds: Record<RsId, [Pt, Pt, Pt]> = {
    a: [iso(DEPLOY.x + DEPLOY.w, DEPLOY.y + DEPLOY.d / 2, DEPLOY.h), iso(3.7, 0.65, DEPLOY.h), iso(SLAB.a.x, SLAB.a.y + SLAB.a.d / 2, SLAB.a.h)],
    b: [iso(DEPLOY.x + DEPLOY.w / 2, DEPLOY.y + DEPLOY.d, DEPLOY.h), iso(1.2, 4.85, DEPLOY.h), iso(SLAB.b.x, SLAB.b.y + SLAB.b.d / 2, SLAB.b.h)],
  };
  for (const rs of RS) {
    const g = group(root, `link link--${rs}`);
    drawLink(g, ...linkEnds[rs]);
    actors.set(`link-${rs}`, g);
    content.push(g);
  }

  const deploy = group(root, "deployment");
  drawShadow(deploy, { ...DEPLOY, z: 0 });
  drawBox(deploy, { ...DEPLOY, z: 0, kind: "deploy" });
  drawTopIcon(deploy, "deploy", { ...DEPLOY, z: 0, kind: "deploy" }, 0.66);
  actors.set("deploy", deploy);
  content.push(deploy);

  for (const rs of RS) {
    const r = SLAB[rs];
    const g = group(root, `replicaset replicaset--${rs}`);
    drawShadow(g, { ...r, z: 0 });
    drawBox(g, { ...r, z: 0, kind: "rs" });
    // At the slab's front-left corner. On screen a point sits at (x - y); the icon's rightmost point (x + 1.3 - y
    // - 1.2 = 0.1) stays left of the first Pod's leftmost (2.05 - 1.66 = 0.39), so the two never overlap, and it
    // keeps 0.3 from the slab's edges, clear of the rounded corners.
    drawDecal(g, "rs", r.x + 0.3, r.y + 1.2, r.h, 1.0, 1.0);
    for (let i = 0; i < 3; i++) {
      const { x, y, z } = podAt(rs, i);
      const ghost = drawBox(g, { x, y, z, w: POD_W, d: POD_D, h: POD_H, kind: "ghost" });
      ghost.classList.add("ghost");
    }
    actors.set(`rs-${rs}`, g);
    content.push(g);
  }

  for (const rs of RS) {
    for (let i = 0; i < 3; i++) {
      const pod = drawPod(root, rs, i);
      actors.set(`pod-${rs}-${i}`, pod);
      content.push(pod);
    }
  }

  const svc = group(root, "service");
  drawShadow(svc, { ...SVC, z: 0 });
  drawOutline(svc, { ...SVC, z: 0 }, MARK_PAD, "svc-mark");
  drawBox(svc, { ...SVC, z: 0, kind: "svc" });
  drawTopIcon(svc, "svc", { ...SVC, z: 0, kind: "svc" }, 0.66);
  actors.set("svc", svc);
  content.push(svc);

  // Stickers ride on their object's actor, so ReplicaSet b's label appears with it.
  content.push(drawSticker(deploy, iso(DEPLOY.x, DEPLOY.y + DEPLOY.d / 2, DEPLOY.h), [-36, -40], L("deploy"), L("deploySub")));
  content.push(drawSticker(actors.get("rs-a")!, iso(SLAB.a.x + SLAB.a.w, SLAB.a.y + 0.2, SLAB.a.h), [34, -44], L("rsA"), L("rsASub")));
  content.push(drawSticker(actors.get("rs-b")!, iso(SLAB.b.x + SLAB.b.w, SLAB.b.y + SLAB.b.d, SLAB.b.h), [30, 30], L("rsB"), L("rsBSub")));
  // Sized for the widest list this lesson reaches: four addresses (revisions stop at 3); render fits its height to
  // the addresses in use (fitIpLines), growing downward from its top.
  const widestIps = ipLines(["10.1.0.33", "10.1.0.33", "10.1.0.33", "10.1.0.33"]);
  const svcSticker = drawSticker(svc, iso(SVC.x + SVC.w / 2, SVC.y + SVC.d, SVC.h / 2), [0, 96], L("svc"), widestIps);
  svcSticker.classList.add("sticker--svc");
  for (const rect of svcSticker.querySelectorAll<SVGRectElement>(".sticker-face, .sticker-shadow")) {
    rect.dataset.height = rect.getAttribute("height") ?? "";
  }
  // The room the longest list takes (face and shadow), never drawn but measured with the sticker: the camera frames
  // the Service the same whatever it lists, and a fourth address arriving mid-step has room to show.
  const at = (sel: string, k: string) => Number(svcSticker.querySelector(sel)!.getAttribute(k));
  const [x0, y0] = [at(".sticker-face", "x"), at(".sticker-face", "y")];
  svgEl(svcSticker, "rect", {
    class: "sticker-room",
    x: x0,
    y: y0,
    width: at(".sticker-shadow", "x") + at(".sticker-shadow", "width") - x0,
    height: at(".sticker-shadow", "y") + at(".sticker-shadow", "height") - y0,
    fill: "none",
    visibility: "hidden",
  });
  content.push(svcSticker);

  const widest = L("stamp").replace("{n}", "10");
  for (const rs of RS) {
    const stamp = drawStamp(root, rs, widest);
    stamp.dataset.template = L("stamp");
    actors.set(`stamp-${rs}`, stamp);
    content.push(stamp);
  }

  const svg = root.ownerSVGElement;
  if (svg) {
    svg.setAttribute("viewBox", fallbackViewBox());
    fitViewBox(svg, content, 24);
  }
  return actors;
}

/** Geometry-only bounds (plus room for the stickers), for engines that cannot measure; fitViewBox refines it. */
function fallbackViewBox(): string {
  const pts: Pt[] = [];
  for (const b of [DEPLOY, SLAB.a, SLAB.b, SVC]) {
    for (const [x, y, z] of [
      [b.x, b.y, 0],
      [b.x + b.w, b.y, b.h + POD_H],
      [b.x, b.y + b.d, 0],
      [b.x + b.w, b.y + b.d, 0],
    ] as const) {
      pts.push(iso(x, y, z));
    }
  }
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs) - 220;
  const y0 = Math.min(...ys) - 90;
  const x1 = Math.max(...xs) + 240;
  const y1 = Math.max(...ys) + 90;
  return `${r2(x0)} ${r2(y0)} ${r2(x1 - x0)} ${r2(y1 - y0)}`;
}

const POD_OPACITY: Record<PodState, number> = { absent: 0, starting: 1, ready: 1, terminating: TERMINATING_OPACITY };

/** Every actor at `s`: what render records, and what the camera frames (no actor here moves). */
function view(s: DeployState): Record<string, ActorView> {
  const shown = (on: boolean): ActorView => ({ o: on ? 1 : 0 });
  const out: Record<string, ActorView> = {
    deploy: shown(true),
    "rs-a": shown(true),
    "link-a": shown(true),
    "rs-b": shown(s.bVisible),
    "link-b": shown(s.bVisible),
    // The Service sticker lists the addresses it sends traffic to.
    svc: { ...shown(s.svc), sub: ipLines(serviceIps(s)) },
  };
  for (const rs of RS) {
    out[`stamp-${rs}`] = shown(isRetired(s, rs));
    s[rs].forEach((p, i) => (out[`pod-${rs}-${i}`] = { o: POD_OPACITY[p] }));
  }
  return out;
}

/** Pure: the same state always writes the same attributes. Hides by opacity only (setOpacity marks data-hidden). */
function render(actors: Map<string, SVGGElement>, s: DeployState): void {
  const v = view(s);
  for (const [id, { o }] of Object.entries(v)) {
    const el = actors.get(id);
    if (el) setOpacity(el, o);
  }
  const svcSticker = actors.get("svc")?.querySelector(".sticker--svc");
  const subs = svcSticker?.querySelectorAll(".sticker-sub") ?? [];
  const lines = v.svc?.sub ?? [];
  lines.forEach((line, k) => {
    const t = subs[k];
    if (t) t.textContent = line;
  });
  fitIpLines(svcSticker, lines.filter(Boolean).length);

  for (const rs of RS) {
    actors.get(`rs-${rs}`)?.classList.toggle("is-retired", isRetired(s, rs));
    actors.get(`rs-${rs}`)?.classList.toggle("is-current", s.current === rs);
    const stamp = actors.get(`stamp-${rs}`);
    if (stamp) {
      const text = stamp.querySelector(".stamp-text");
      if (text) text.textContent = (stamp.dataset.template ?? "").replace("{n}", String(s.rev[rs]));
    }
    s[rs].forEach((p, i) => {
      const pod = actors.get(`pod-${rs}-${i}`);
      if (!pod) return;
      pod.dataset.state = p;
      pod.classList.toggle("is-terminating", p === "terminating");
      pod.toggleAttribute("data-in-service", inService(s, rs, i));
      for (const part of pod.querySelectorAll(".status-light, .status-ring")) part.setAttribute("data-status", p);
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
