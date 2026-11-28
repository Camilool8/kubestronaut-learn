/*
 * The home page's hero: a small cluster that keeps what it was asked for.
 *
 * Its own drawing, on a canvas, sharing nothing with the lesson engine. A control plane, a Service and three nodes on
 * an isometric floor. The Deployment wants WANT Pods: the control plane signals a node, a Pod drops in, starts (amber)
 * and becomes ready (green); requests travel in through the Service to ready Pods. Now and then a Pod fails and is
 * replaced, and the reader can delete one themselves (a tap on a Pod, or the button under the scene): the count dips
 * and the cluster brings it back. That loop is the course's first idea, shown before a word of it is read.
 *
 * Cost: one requestAnimationFrame loop drawing about sixty polygons, only while the hero is on screen and the tab is
 * shown. Under reduced motion nothing travels: Pods appear and go with a short fade, no requests fly, nothing fails
 * on its own, and the loop runs only while something is changing.
 */

type Pt = [number, number];
type PodState = "signal" | "entering" | "starting" | "ready" | "failing";
interface Pod {
  slot: number;
  state: PodState;
  /** When the current state began (ms, the loop's clock). */
  t0: number;
}
interface Bead {
  to: number; // slot
  t0: number;
}

/** Replicas the Deployment wants, of the twelve places the three nodes have. */
const WANT = 8;
const SIGNAL_MS = 320;
const ENTER_MS = 560;
const START_MS = 1100;
const FAIL_MS = 620;
const RECONCILE_GAP_MS = 420;
const AUTO_FAIL_MS = 6200;
const BEAD_EVERY_MS = 300;
const BEAD_MS = 1500;
const FADE_MS = 160;
/** Screen px per tile under which the names are left out (they would sit on top of their neighbours). */
const LABEL_MIN_SCALE = 34;

/* The scene, in tiles. x runs down-right, y down-left, z up. */
const COS = Math.cos(Math.PI / 6);
const SIN = 0.5;
const iso = (x: number, y: number, z = 0): Pt => [(x - y) * COS, (x + y) * SIN - z];

/* Laid out so nothing stands in front of anything else: the control plane at the back, the Service to the left, and
   the three nodes in an arc towards the reader. */
const CONTROL = { x0: 1.0, y0: -2.2, x1: 3.8, y1: 0.0, h: 0.6 };
const SERVICE = { x0: -1.8, y0: 2.2, x1: -0.4, y1: 3.6, h: 0.34 };
const NODES = [
  { x0: 5.4, y0: -0.6, x1: 8.2, y1: 2.2 },
  { x0: 3.2, y0: 3.4, x1: 6.0, y1: 6.2 },
  { x0: -0.2, y0: 5.0, x1: 2.6, y1: 7.8 },
] as const;
const NODE_H = 0.22;
const POD = 0.84;
const INGRESS: [number, number, number] = [-4.8, 2.4, 0.5];
/** What the camera frames (tiles, projected): the floor's lit part and everything on it. */
const BOUNDS = { x0: -7.9, x1: 8.4, y0: -2.9, y1: 7.6 };

/** The four places on each node, as the tile each Pod's base starts at. */
const SLOTS: { node: number; x: number; y: number }[] = NODES.flatMap((n, node) =>
  [0, 1, 2, 3].map((k) => ({
    node,
    x: n.x0 + 0.38 + (k % 2) * 1.2,
    y: n.y0 + 0.38 + Math.floor(k / 2) * 1.2,
  })),
);

const PALETTE = [
  "ink", "grid", "label", "star", "bg", "glow",
  "plate-top", "plate-left", "plate-right",
  "pod-top", "pod-left", "pod-right",
  "cp-top", "cp-left", "cp-right",
  "svc-top", "svc-left", "svc-right",
  "ok", "wait", "bad", "bead", "signal",
] as const;
type Colour = (typeof PALETTE)[number];

const easeOut = (t: number) => 1 - (1 - t) ** 3;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

export function startHomeHero(root: HTMLElement): void {
  const canvas = root.querySelector<HTMLCanvasElement>("canvas");
  const ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) return;
  const count = root.querySelector<HTMLElement>("[data-hero-count]");
  const kill = root.querySelector<HTMLButtonElement>("[data-hero-kill]");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------------------------------------------------------------- colours, from the page's own tokens */

  const colour = {} as Record<Colour, string>;
  function readColours(): void {
    const probe = document.createElement("span");
    canvas!.append(probe);
    for (const key of PALETTE) {
      probe.style.color = `var(--h-${key})`;
      colour[key] = getComputedStyle(probe).color;
    }
    probe.remove();
  }

  /* ---------------------------------------------------------------- size and camera */

  let w = 0;
  let h = 0;
  let dpr = 1;
  let scale = 1;
  let ox = 0;
  let oy = 0;
  function resize(): void {
    const box = canvas!.getBoundingClientRect();
    if (!(box.width > 0 && box.height > 0)) return;
    dpr = Math.min(2, devicePixelRatio || 1);
    w = box.width;
    h = box.height;
    canvas!.width = Math.round(w * dpr);
    canvas!.height = Math.round(h * dpr);
    scale = Math.min(w / (BOUNDS.x1 - BOUNDS.x0), h / (BOUNDS.y1 - BOUNDS.y0));
    ox = w / 2 - ((BOUNDS.x0 + BOUNDS.x1) / 2) * scale;
    oy = h / 2 - ((BOUNDS.y0 + BOUNDS.y1) / 2) * scale;
    draw(clock);
  }
  const at = (x: number, y: number, z = 0): Pt => {
    const [sx, sy] = iso(x, y, z);
    return [ox + sx * scale, oy + sy * scale];
  };

  /* ---------------------------------------------------------------- the cluster's state */

  let pods: Pod[] = [];
  let beads: Bead[] = [];
  let clock = 0;
  let lastSchedule = -Infinity;
  let lastFail = 0;
  let lastBead = 0;
  /** Stars: fixed for the visit, as fractions of the canvas. */
  const stars = Array.from({ length: 46 }, (_, i) => {
    const r = (n: number) => {
      const v = Math.sin((i + 1) * n) * 43758.5453;
      return v - Math.floor(v);
    };
    return { x: r(12.9898), y: r(78.233), s: 0.6 + r(37.719) * 1.1 };
  });

  const alive = () => pods.filter((p) => p.state !== "failing");
  const ready = () => pods.filter((p) => p.state === "ready");

  function schedule(now: number): void {
    const taken = new Set(pods.map((p) => p.slot));
    const load = NODES.map((_, n) => alive().filter((p) => SLOTS[p.slot]!.node === n).length);
    const free = SLOTS.map((s, i) => ({ s, i })).filter(({ i }) => !taken.has(i));
    if (!free.length) return;
    free.sort((a, b) => load[a.s.node]! - load[b.s.node]! || a.i - b.i);
    pods.push({ slot: free[0]!.i, state: reduced.matches ? "starting" : "signal", t0: now });
    lastSchedule = now;
  }

  function fail(pod: Pod, now: number): void {
    if (pod.state === "failing") return;
    pod.state = "failing";
    pod.t0 = now;
    lastFail = now;
    beads = beads.filter((b) => b.to !== pod.slot);
    wake();
  }

  /** Deletes a Pod: a ready one when there is one, else any that is not already going. */
  function failOne(now: number): void {
    const pool = ready().length ? ready() : alive();
    const pod = pool[Math.floor(Math.random() * pool.length)];
    if (pod) fail(pod, now);
  }

  function step(now: number): void {
    for (const p of pods) {
      const age = now - p.t0;
      if (p.state === "signal" && age >= SIGNAL_MS) [p.state, p.t0] = ["entering", now];
      else if (p.state === "entering" && age >= ENTER_MS) [p.state, p.t0] = ["starting", now];
      else if (p.state === "starting" && age >= START_MS) [p.state, p.t0] = ["ready", now];
    }
    pods = pods.filter((p) => !(p.state === "failing" && now - p.t0 >= (reduced.matches ? FADE_MS : FAIL_MS)));
    if (alive().length < WANT && now - lastSchedule >= RECONCILE_GAP_MS) schedule(now);
    if (reduced.matches) {
      beads = [];
      return;
    }
    if (ready().length === WANT && now - lastFail >= AUTO_FAIL_MS) failOne(now);
    const targets = ready();
    if (targets.length && now - lastBead >= BEAD_EVERY_MS) {
      beads.push({ to: targets[Math.floor(Math.random() * targets.length)]!.slot, t0: now });
      lastBead = now;
    }
    beads = beads.filter((b) => now - b.t0 < BEAD_MS);
  }

  /** Whether anything is still changing (reduced motion stops the loop when nothing is). */
  const busy = () => pods.some((p) => p.state !== "ready") || alive().length < WANT;

  /* ---------------------------------------------------------------- drawing */

  function poly(points: Pt[], fill: string, alpha = 1): void {
    ctx!.beginPath();
    points.forEach(([x, y], i) => (i ? ctx!.lineTo(x, y) : ctx!.moveTo(x, y)));
    ctx!.closePath();
    ctx!.globalAlpha = alpha;
    ctx!.fillStyle = fill;
    ctx!.fill();
    ctx!.strokeStyle = colour.ink;
    ctx!.stroke();
    ctx!.globalAlpha = 1;
  }

  /** A box from (x0, y0) to (x1, y1) on the floor, `z` up from it and `hgt` tall: right face, left face, then top. */
  function box(x0: number, y0: number, x1: number, y1: number, z: number, hgt: number, tone: "plate" | "pod" | "cp" | "svc", alpha = 1): void {
    const top = z + hgt;
    poly([at(x1, y0, z), at(x1, y1, z), at(x1, y1, top), at(x1, y0, top)], colour[`${tone}-right`], alpha);
    poly([at(x0, y1, z), at(x1, y1, z), at(x1, y1, top), at(x0, y1, top)], colour[`${tone}-left`], alpha);
    poly([at(x0, y0, top), at(x1, y0, top), at(x1, y1, top), at(x0, y1, top)], colour[`${tone}-top`], alpha);
  }

  /** A name under an object's near corner, with a halo in the page colour so the floor's lines never cross it. */
  function label(text: string, x: number, y: number): void {
    const [sx, sy] = at(x, y);
    ctx!.font = `500 ${Math.max(10, Math.min(13, scale * 0.3))}px "IBM Plex Mono", ui-monospace, monospace`;
    ctx!.textAlign = "center";
    ctx!.textBaseline = "top";
    ctx!.lineWidth = 3;
    ctx!.strokeStyle = colour.bg;
    ctx!.strokeText(text, sx, sy + 8);
    ctx!.fillStyle = colour.label;
    ctx!.fillText(text, sx, sy + 8);
    ctx!.lineWidth = 1.25;
  }

  function floor(): void {
    const [cx, cy] = at(3.2, 2.8);
    // A pool of light under the cluster, then the floor's lines, both gone before the canvas's edge.
    const glow = ctx!.createRadialGradient(cx, cy, 0, cx, cy, scale * 6.4);
    glow.addColorStop(0, colour.glow);
    glow.addColorStop(1, colour.bg); // to the page's own colour: a fade to "transparent" passes through grey
    ctx!.save();
    ctx!.translate(cx, cy);
    ctx!.scale(1, 0.58);
    ctx!.translate(-cx, -cy);
    ctx!.fillStyle = glow;
    ctx!.fillRect(cx - scale * 7, cy - scale * 7, scale * 14, scale * 14);
    ctx!.restore();
    const fade = ctx!.createRadialGradient(cx, cy, 0, cx, cy, scale * 7.6);
    fade.addColorStop(0, colour.grid);
    fade.addColorStop(1, colour.bg);
    ctx!.strokeStyle = fade;
    ctx!.lineWidth = 1;
    ctx!.globalAlpha = 0.8;
    ctx!.beginPath();
    for (let i = -8; i <= 14; i++) {
      const [a, b, c, d] = [at(i, -8), at(i, 14), at(-8, i), at(14, i)];
      ctx!.moveTo(a[0], a[1]);
      ctx!.lineTo(b[0], b[1]);
      ctx!.moveTo(c[0], c[1]);
      ctx!.lineTo(d[0], d[1]);
    }
    ctx!.stroke();
    ctx!.globalAlpha = 1;
  }

  const slotCentre = (i: number, z = 0): Pt => {
    const s = SLOTS[i]!;
    return at(s.x + POD / 2, s.y + POD / 2, NODE_H + z);
  };
  const controlCentre = (): Pt => at((CONTROL.x0 + CONTROL.x1) / 2, (CONTROL.y0 + CONTROL.y1) / 2, CONTROL.h);
  const serviceCentre = (): Pt => at((SERVICE.x0 + SERVICE.x1) / 2, (SERVICE.y0 + SERVICE.y1) / 2, SERVICE.h + 0.25);

  function dot([x, y]: Pt, r: number, fill: string, alpha = 1): void {
    ctx!.globalAlpha = alpha;
    ctx!.beginPath();
    ctx!.arc(x, y, r, 0, Math.PI * 2);
    ctx!.fillStyle = fill;
    ctx!.fill();
    ctx!.globalAlpha = 1;
  }

  /** Where each Pod's top face is on screen, for taps: filled by draw. */
  let hits: { pod: Pod; x: number; y: number; r: number }[] = [];

  function drawPod(p: Pod, now: number): void {
    const s = SLOTS[p.slot]!;
    const age = now - p.t0;
    let z = 0;
    let alpha = 1;
    let shake = 0;
    if (p.state === "signal") return;
    if (p.state === "entering") {
      const t = clamp01(age / ENTER_MS);
      // A fall with a small settle: down fast, a hair past the plate, back to rest.
      z = t < 0.72 ? 1.5 * (1 - (t / 0.72) ** 2) : -0.07 * Math.sin(((t - 0.72) / 0.28) * Math.PI);
      alpha = clamp01(t / 0.35);
    } else if (p.state === "starting" && reduced.matches) alpha = clamp01(age / FADE_MS);
    else if (p.state === "failing") {
      const t = clamp01(age / (reduced.matches ? FADE_MS : FAIL_MS));
      alpha = 1 - easeOut(t);
      if (!reduced.matches) {
        shake = Math.sin(t * Math.PI * 7) * 0.05 * (1 - t);
        z = 0.5 * easeOut(t);
      }
    }
    const x0 = s.x + shake;
    box(x0, s.y, x0 + POD, s.y + POD, NODE_H + Math.max(z, -0.02), POD * 0.82, "pod", alpha);
    const light = p.state === "ready" ? colour.ok : p.state === "failing" ? colour.bad : colour.wait;
    const c = at(x0 + POD / 2, s.y + POD / 2, NODE_H + z + POD * 0.82);
    dot(c, Math.max(2.5, scale * 0.11), colour.ink, alpha);
    dot(c, Math.max(1.8, scale * 0.08), light, alpha);
    if (p.state === "starting" && !reduced.matches) {
      // The readiness wait: a ring that closes round the light.
      ctx!.beginPath();
      ctx!.arc(c[0], c[1], Math.max(4, scale * 0.19), -Math.PI / 2, -Math.PI / 2 + clamp01(age / START_MS) * Math.PI * 2);
      ctx!.strokeStyle = colour.wait;
      ctx!.stroke();
    }
    if (p.state !== "failing") hits.push({ pod: p, x: c[0], y: c[1] + scale * 0.2, r: scale * 0.62 });
  }

  function draw(now: number): void {
    if (!w) return;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx!.clearRect(0, 0, w, h);
    ctx!.lineJoin = "round";
    ctx!.lineWidth = 1.25;
    hits = [];

    for (const s of stars) dot([s.x * w, s.y * h], s.s, colour.star, 0.5);
    floor();
    ctx!.lineWidth = 1.25;

    box(CONTROL.x0, CONTROL.y0, CONTROL.x1, CONTROL.y1, 0, CONTROL.h, "cp");
    box(SERVICE.x0, SERVICE.y0, SERVICE.x1, SERVICE.y1, 0, SERVICE.h, "svc");
    for (const n of NODES) box(n.x0, n.y0, n.x1, n.y1, 0, NODE_H, "plate");

    // Empty places: where a Pod could run.
    ctx!.setLineDash([3, 4]);
    const taken = new Set(pods.filter((p) => p.state !== "signal").map((p) => p.slot));
    SLOTS.forEach((s, i) => {
      if (taken.has(i)) return;
      ctx!.beginPath();
      [at(s.x, s.y, NODE_H), at(s.x + POD, s.y, NODE_H), at(s.x + POD, s.y + POD, NODE_H), at(s.x, s.y + POD, NODE_H)].forEach(([x, y], k) =>
        k ? ctx!.lineTo(x, y) : ctx!.moveTo(x, y),
      );
      ctx!.closePath();
      ctx!.globalAlpha = 0.35;
      ctx!.strokeStyle = colour.ink;
      ctx!.stroke();
      ctx!.globalAlpha = 1;
    });
    ctx!.setLineDash([]);

    // The control plane telling a node to start a Pod.
    for (const p of pods) {
      if (p.state !== "signal") continue;
      const t = easeOut(clamp01((now - p.t0) / SIGNAL_MS));
      const [a, b] = [controlCentre(), slotCentre(p.slot, 0.2)];
      ctx!.beginPath();
      ctx!.moveTo(a[0], a[1]);
      ctx!.lineTo(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t);
      ctx!.strokeStyle = colour.signal;
      ctx!.globalAlpha = 0.9 * (1 - t * 0.5);
      ctx!.lineWidth = 2;
      ctx!.stroke();
      ctx!.globalAlpha = 1;
      ctx!.lineWidth = 1.25;
    }

    // Requests: in from the edge to the Service, then on to a ready Pod.
    const [inX, inY] = at(...INGRESS);
    const svc = serviceCentre();
    for (const b of beads) {
      const t = clamp01((now - b.t0) / BEAD_MS);
      const end = slotCentre(b.to, POD * 0.82);
      const leg = t < 0.4 ? t / 0.4 : (t - 0.4) / 0.6;
      const [from, to]: [Pt, Pt] = t < 0.4 ? [[inX, inY], svc] : [svc, end];
      const k = t < 0.4 ? leg : easeOut(leg);
      dot([from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k], Math.max(2, scale * 0.085), colour.bead, Math.min(1, t * 8, (1 - t) * 6));
    }

    // Pods, far to near, so a near one covers a far one.
    for (const p of [...pods].sort((a, b) => SLOTS[a.slot]!.x + SLOTS[a.slot]!.y - (SLOTS[b.slot]!.x + SLOTS[b.slot]!.y))) drawPod(p, now);

    // Names only where there is room to read them: a phone's scene is the picture alone.
    if (scale >= LABEL_MIN_SCALE) {
      label("control plane", CONTROL.x1, CONTROL.y1);
      label("service", SERVICE.x1, SERVICE.y1);
      NODES.forEach((n, i) => label(`node-${i + 1}`, n.x1, n.y1));
    }

    if (count) {
      const text = count.dataset.template!.replace("{want}", String(WANT)).replace("{ready}", String(ready().length));
      if (count.textContent !== text) count.textContent = text;
    }
  }

  /* ---------------------------------------------------------------- the loop */

  let raf = 0;
  let onScreen = true;
  let last = 0;
  function frame(t: number): void {
    raf = 0;
    // The clock only advances while the loop runs, so a hidden tab comes back where it left, not minutes on.
    clock += Math.min(64, last ? t - last : 16);
    last = t;
    step(clock);
    draw(clock);
    if (reduced.matches && !busy()) {
      last = 0;
      return;
    }
    wake();
  }
  function wake(): void {
    if (raf || !onScreen || document.hidden) return;
    raf = requestAnimationFrame(frame);
  }
  function sleep(): void {
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
  }

  /* ---------------------------------------------------------------- start */

  readColours();
  // The page opens on a cluster already running: every wanted Pod ready, so the first thing seen is traffic.
  for (let i = 0; i < WANT; i++) {
    schedule(0);
    const p = pods.at(-1)!;
    p.state = "ready";
  }
  lastSchedule = -Infinity;
  lastFail = -AUTO_FAIL_MS * 0.55;

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => {
    onScreen = !!e?.isIntersecting;
    if (onScreen) wake();
    else sleep();
  }).observe(canvas);
  document.addEventListener("visibilitychange", () => (document.hidden ? sleep() : wake()));
  reduced.addEventListener("change", wake);
  // The theme changed (the control in the bar, or the system's own setting): the colours are read again.
  const recolour = () => {
    readColours();
    draw(clock);
  };
  new MutationObserver(recolour).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", recolour);
  void document.fonts?.ready.then(() => draw(clock));

  const podAt = (e: PointerEvent): Pod | undefined => {
    const box = canvas.getBoundingClientRect();
    const [x, y] = [e.clientX - box.left, e.clientY - box.top];
    return [...hits].reverse().find((hit) => Math.hypot(hit.x - x, hit.y - y) <= hit.r)?.pod;
  };
  canvas.addEventListener("pointermove", (e) => (canvas.style.cursor = podAt(e) ? "pointer" : ""));
  canvas.addEventListener("click", (e) => {
    const pod = podAt(e as PointerEvent);
    if (pod) fail(pod, clock);
  });
  kill?.addEventListener("click", () => {
    failOne(clock);
    wake();
  });
  resize();
  wake();
}
