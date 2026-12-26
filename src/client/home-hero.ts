/*
 * The home page's hero: a small cluster that keeps what it was asked for.
 *
 * Its own drawing, on a canvas, sharing nothing with the lesson engine but the look of a block: rounded corners, a tone
 * that turns round the front one, light along the top's front rim and a soft shadow where it stands. A control plane, a Service and three nodes on
 * an isometric floor. The Deployment wants WANT Pods: the control plane signals a node, a Pod drops in, starts (amber)
 * and becomes ready (green); requests travel in through the Service to the Pods. Now and then a Pod fails and is
 * replaced, and the reader can delete one themselves (a tap on a Pod, or the button under the scene): the count dips
 * and the cluster brings it back. That loop is the course's first idea, shown before a word of it is read.
 *
 * Every object wears its Kubernetes community icon (public/icons/k8s, the set the lessons use) and a name chip, on a
 * phone too, and one sentence under the heading says what is happening right now, so the picture can be read.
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
  /** The node it is routed to, or -1 when no Pod anywhere is ready and it gets no further than the Service. */
  node: number;
  t0: number;
}
/** A request that did not arrive: where (tiles, on the floor), when, and what the reader is told. */
interface Miss {
  at: Pt;
  t0: number;
  text: string;
}

/** Replicas the Deployment wants, of the twelve places the three nodes have. */
export const WANT = 8;
/* The beats are slow enough to follow one at a time: gone, noticed, ordered, landed, starting, ready. */
const SIGNAL_MS = 800;
const ENTER_MS = 620;
const START_MS = 1900;
const FAIL_MS = 950;
/** How long the Deployment is seen to be short of a Pod before it orders the replacement. */
const NOTICE_MS = 900;
const AUTO_FAIL_MS = 9000;
/** How long a Pod's "ready" tag stays after it turns green. */
const READY_TAG_MS = 1300;
const BEAD_EVERY_MS = 340;
/** Tiles a request covers in a second, along its route on the floor. */
const BEAD_SPEED = 4.6;
/** How long a Pod's light swells when a request reaches its node. */
const PULSE_MS = 420;
/** How long a failed request's mark stays where it failed. */
const MISS_MS = 1300;
const FADE_MS = 160;
/** The most pixels the canvas may hold: a large screen at twice its CSS size, or any phone at full resolution. */
const MAX_PIXELS = 6_000_000;
/** Screen px per tile under which a chip keeps to the object's name (a phone): no room for the count beside it. */
const ROOMY_SCALE = 34;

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
  { x0: 3.7, y0: 4.3, x1: 6.5, y1: 7.1 },
  { x0: -0.9, y0: 5.0, x1: 1.9, y1: 7.8 },
] as const;
const NODE_H = 0.22;
const POD = 0.84;
/*
 * The routes run on the floor, on the grid's own lines (whole tiles), and everything standing on the floor is drawn
 * over them: nothing crosses a block and no route runs between two lines. Requests come in along one line (y = 3),
 * pass under the Service and turn down a line to each node's edge; the Deployment's orders run along the line
 * beside it (y = 2) to the same nodes.
 */
const REQ_Y = 3;
const CTL_Y = 2;
const REQ_IN: Pt = [-5.6, REQ_Y];
/** Where each node's branch leaves the request line, and the point on the node's edge it ends at. */
const REQ_BRANCH: Pt[][] = [
  [[7, REQ_Y], [7, 2.2]],
  [[5, REQ_Y], [5, 4.3]],
  [[1, REQ_Y], [1, 5.0]],
];
const CTL_FROM: Pt[] = [[2, 0.0], [2, CTL_Y]];
const CTL_BRANCH: Pt[][] = [
  [[6, CTL_Y], [6, 2.2]],
  [[4, CTL_Y], [4, 4.3]],
  [[0, CTL_Y], [0, 5.0]],
];
/** A request's way in: to its node's edge, or (node -1, nothing ready anywhere) only as far as the Service. */
const requestRoute = (node: number): Pt[] => (node < 0 ? [REQ_IN, [SERVICE.x0, REQ_Y]] : [REQ_IN, ...REQ_BRANCH[node]!]);
const orderRoute = (node: number): Pt[] => [...CTL_FROM, ...CTL_BRANCH[node]!];
const lengthOf = (route: Pt[]) => route.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - route[i]![0], p[1] - route[i]![1]), 0);
/** The point `d` tiles along a route (clamped to its ends). */
function along(route: Pt[], d: number): Pt {
  for (let i = 1; i < route.length; i++) {
    const [a, b] = [route[i - 1]!, route[i]!];
    const seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (d <= seg || i === route.length - 1) {
      const k = seg ? clamp01(d / seg) : 0;
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    }
    d -= seg;
  }
  return route[0]!;
}
/** What the camera frames (tiles, projected): the floor's lit part and everything on it. */
const BOUNDS = { x0: -7.9, x1: 8.4, y0: -4.1, y1: 9.0 };

/** The Kubernetes community icons the scene uses (public/icons/k8s/<name>.svg). */
const ICONS = ["deploy", "svc", "node", "pod"] as const;
type Icon = (typeof ICONS)[number];

/** The four places on each node, as the tile each Pod's base starts at. */
const SLOTS: { node: number; x: number; y: number }[] = NODES.flatMap((n, node) =>
  [0, 1, 2, 3].map((k) => ({
    node,
    x: n.x0 + 0.38 + (k % 2) * 1.2,
    y: n.y0 + 0.38 + Math.floor(k / 2) * 1.2,
  })),
);

const PALETTE = [
  "ink", "grid", "label", "star", "bg", "glow", "chip", "chip-edge", "chip-text",
  "plate-top", "plate-left", "plate-right",
  "pod-top", "pod-left", "pod-right",
  "cp-top", "cp-left", "cp-right",
  "svc-top", "svc-left", "svc-right",
  "ok", "wait", "bad", "bead", "signal", "shadow", "bevel",
] as const;
type Colour = (typeof PALETTE)[number];

const easeOut = (t: number) => 1 - (1 - t) ** 3;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

export function startHomeHero(root: HTMLElement): void {
  const canvas = root.querySelector<HTMLCanvasElement>("canvas");
  const screen = canvas?.getContext("2d");
  if (!canvas || !screen) return;
  /** Where the drawing calls go: the canvas on screen, or (while the backdrop is painted) the canvas that keeps it. */
  const onScreenCtx: CanvasRenderingContext2D = screen;
  let ctx: CanvasRenderingContext2D | null = onScreenCtx;
  /*
   * The backdrop (the stars, the floor's light and its lines) never changes between frames: it is painted once into a
   * canvas of its own, again only after a resize or a change of theme, and each frame copies it with one drawImage
   * where it used to stroke 46 gradient lines and fill a gradient.
   */
  const backdrop = document.createElement("canvas");
  const backdropCtx = backdrop.getContext("2d");
  let backdropStale = true;
  const count = root.querySelector<HTMLElement>("[data-hero-count]");
  const kill = root.querySelector<HTMLButtonElement>("[data-hero-kill]");
  const pause = root.querySelector<HTMLButtonElement>("[data-hero-pause]");
  const story = root.querySelector<HTMLElement>("[data-hero-story]");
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

  /* ---------------------------------------------------------------- icons */

  /**
   * Each icon as an image, once fetched. The files give their size in millimetres, and some browsers rasterise an SVG
   * image at that size however large it is then drawn: each is given a 512px box first, so it stays sharp.
   */
  const icons: Partial<Record<Icon, HTMLImageElement>> = {};
  async function loadIcon(name: Icon): Promise<void> {
    try {
      const text = await (await fetch(`${root.dataset.base ?? "/"}icons/k8s/${name}.svg`)).text();
      const doc = new DOMParser().parseFromString(text, "image/svg+xml");
      doc.documentElement.setAttribute("width", "512");
      doc.documentElement.setAttribute("height", "512");
      const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(doc)], { type: "image/svg+xml" }));
      const img = new Image();
      img.src = url;
      await img.decode();
      icons[name] = img;
      draw(clock);
    } catch {
      // No icon: the block and its chip still say what it is.
    }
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
    w = box.width;
    h = box.height;
    // The screen's own resolution (a phone's is 3), unless the canvas would then hold more than MAX_PIXELS.
    dpr = Math.min(3, devicePixelRatio || 1, Math.sqrt(MAX_PIXELS / (w * h)));
    canvas!.width = Math.round(w * dpr);
    canvas!.height = Math.round(h * dpr);
    backdrop.width = canvas!.width;
    backdrop.height = canvas!.height;
    backdropStale = true;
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
  /** When each Pod (by slot) last took a request. */
  const pulses = new Map<number, number>();
  /** Requests that failed, while their mark shows. */
  let misses: Miss[] = [];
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
    if (alive().length < WANT && now - lastSchedule >= NOTICE_MS && now - lastFail >= (reduced.matches ? 0 : NOTICE_MS)) schedule(now);
    if (reduced.matches) {
      beads = [];
      return;
    }
    if (ready().length === WANT && now - lastFail >= AUTO_FAIL_MS) failOne(now);
    const targets = ready();
    if (now - lastBead >= BEAD_EVERY_MS) {
      // To a ready Pod's node. With no Pod ready anywhere the requests still come, and get no further than the Service.
      beads.push({ node: targets.length ? SLOTS[targets[Math.floor(Math.random() * targets.length)]!.slot]!.node : -1, t0: now });
      lastBead = now;
    }
    // A request that reaches its node's edge is taken by one of the ready Pods there: that Pod's light swells. One
    // that finds no ready Pod (the last one there went while it was on its way), or that never got past the Service,
    // fails where it stopped, and is seen to.
    beads = beads.filter((b) => {
      const route = requestRoute(b.node);
      if (((now - b.t0) / 1000) * BEAD_SPEED < lengthOf(route)) return true;
      const here = b.node < 0 ? [] : ready().filter((p) => SLOTS[p.slot]!.node === b.node);
      const pod = here[Math.floor(Math.random() * here.length)];
      if (pod) pulses.set(pod.slot, now);
      else if (!misses.some((m) => now - m.t0 < 500 && m.at === route.at(-1))) misses.push({ at: route.at(-1)!, t0: now, text: b.node < 0 ? "503" : "failed" });
      return false;
    });
    misses = misses.filter((m) => now - m.t0 < MISS_MS);
  }

  /** Whether anything is still changing (reduced motion stops the loop when nothing is). */
  const busy = () => pods.some((p) => p.state !== "ready") || alive().length < WANT || misses.length > 0;

  /* ---------------------------------------------------------------- drawing */

  function path(points: Pt[], close = true): void {
    ctx!.beginPath();
    points.forEach(([x, y], i) => (i ? ctx!.lineTo(x, y) : ctx!.moveTo(x, y)));
    if (close) ctx!.closePath();
  }

  /** A block's footprint with rounded corners, as tiles, in three runs: the left side and front corner, the right side, the back. */
  function footprint(x0: number, y0: number, x1: number, y1: number, r: number): [Pt[], Pt[], Pt[]] {
    const arc = (cx: number, cy: number, a0: number, a1: number): Pt[] => {
      const n = Math.round(Math.abs(a1 - a0) / 9);
      return Array.from({ length: n + 1 }, (_, i) => {
        const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
        return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
      });
    };
    return [
      [...arc(x0 + r, y1 - r, 135, 90), ...arc(x1 - r, y1 - r, 90, 0)],
      arc(x1 - r, y0 + r, 0, -45),
      [...arc(x1 - r, y0 + r, -45, -90), ...arc(x0 + r, y0 + r, -90, -180), ...arc(x0 + r, y1 - r, 180, 135)],
    ];
  }
  /** The corner radius of a block, as the lessons' blocks have it (engine/iso.ts cornerRadius). */
  const radiusOf = (a: number, b: number) => Math.min(0.16 * Math.min(a, b), 0.32);

  /** The soft shadow a block casts where it stands: its footprint, nudged towards the reader, in plates that thin out. */
  function shadow(x0: number, y0: number, x1: number, y1: number, z: number, alpha = 1): void {
    ctx!.fillStyle = colour.shadow;
    const r = radiusOf(x1 - x0, y1 - y0);
    for (const [grow, a] of [[0.16, 0.2], [0.11, 0.28], [0.06, 0.4], [0.02, 0.5]] as const) {
      path(footprint(x0 - grow + 0.08, y0 - grow + 0.08, x1 + grow + 0.08, y1 + grow + 0.08, r + grow).flat().map(([x, y]) => at(x, y, z)));
      ctx!.globalAlpha = a * alpha;
      ctx!.fill();
    }
    ctx!.globalAlpha = 1;
  }

  /** A box from (x0, y0) to (x1, y1) on the floor, `z` up from it and `hgt` tall: its sides, its top, light, then ink. */
  function box(x0: number, y0: number, x1: number, y1: number, z: number, hgt: number, tone: "plate" | "pod" | "cp" | "svc", alpha = 1): void {
    const top = z + hgt;
    const r = radiusOf(x1 - x0, y1 - y0);
    const [left, right, back] = footprint(x0, y0, x1, y1, r);
    const up = (pts: Pt[], level: number) => pts.map(([x, y]) => at(x, y, level));
    const front = [...left, ...right];
    const [rim, base] = [up(front, top), up(front, z)];
    ctx!.globalAlpha = alpha;
    // The sides are one shape: the left tone turns into the right one across the front corner.
    const [from, to] = [at(x1 - r, y1, 0)[0], at(x1, y1 - r, 0)[0]];
    const sides = ctx!.createLinearGradient(from, 0, to, 0);
    sides.addColorStop(0, colour[`${tone}-left`]);
    sides.addColorStop(1, colour[`${tone}-right`]);
    path([...rim, ...base.slice().reverse()]);
    ctx!.fillStyle = sides;
    ctx!.fill();
    path([...rim, ...up(back, top)]);
    ctx!.fillStyle = colour[`${tone}-top`];
    ctx!.fill();
    path(rim, false);
    ctx!.strokeStyle = colour.bevel;
    ctx!.stroke();
    path([...base, ...up(back, top)]);
    ctx!.strokeStyle = colour.ink;
    ctx!.stroke();
    ctx!.globalAlpha = 1;
  }

  /**
   * An icon lying flat on a top face and facing the reader: centred on (cx, cy) at height `z`, `size` tiles across,
   * level on screen and squashed to the floor's slope. (Mapped along the tile's own axes it would turn 45 degrees
   * and stretch into a diamond, which no icon survives.)
   */
  function iconOn(name: Icon, cx: number, cy: number, z: number, size: number, alpha = 1): void {
    const img = icons[name];
    if (!img) return;
    const [x, y] = at(cx, cy, z);
    const hw = (size * scale * COS) / 2 * 1.15;
    const hh = hw * (SIN / COS);
    ctx!.globalAlpha = alpha;
    ctx!.drawImage(img, x - hw, y - hh, hw * 2, hh * 2);
    ctx!.globalAlpha = 1;
  }

  /**
   * A chip: an icon (upright) or a coloured dot, and a few words, centred on (sx, sy). `above` hangs it over the
   * point, otherwise it sits under it. Chips are drawn last, over everything, so nothing in the scene covers a name.
   * A tone tints its edge and dot: what is wrong, what is waiting, what just came good.
   */
  function chip(icon: Icon | null, text: string, [sx, sy]: Pt, above: boolean, tone: "plain" | "ok" | "wait" | "bad" = "plain", alpha = 1): void {
    const roomy = scale >= ROOMY_SCALE;
    const size = roomy ? 12 : 10.5;
    const pad = roomy ? 7 : 5;
    const ico = icon ? (roomy ? 16 : 13) : 7;
    ctx!.font = `500 ${size}px "IBM Plex Mono", ui-monospace, monospace`;
    const tw = ctx!.measureText(text).width;
    const cw = pad + ico + 5 + tw + pad + 2;
    const ch = (roomy ? 16 : 13) + (roomy ? 8 : 6);
    // Kept inside the canvas: a chip at the edge slides in rather than being cut.
    const x = Math.min(Math.max(sx - cw / 2, 4), w - cw - 4);
    const y = above ? sy - ch - 8 : sy + 8;
    const edge = tone === "plain" ? colour["chip-edge"] : colour[tone];
    ctx!.globalAlpha = alpha;
    ctx!.beginPath();
    ctx!.roundRect(x, y, cw, ch, ch / 2);
    ctx!.fillStyle = colour.chip;
    ctx!.fill();
    ctx!.lineWidth = tone === "plain" ? 1 : 1.75;
    ctx!.strokeStyle = edge;
    ctx!.stroke();
    const img = icon && icons[icon];
    if (img) ctx!.drawImage(img, x + pad, y + (ch - ico) / 2, ico, ico);
    else if (!icon) {
      ctx!.beginPath();
      ctx!.arc(x + pad + ico / 2, y + ch / 2, ico / 2, 0, Math.PI * 2);
      ctx!.fillStyle = edge;
      ctx!.fill();
    }
    ctx!.textAlign = "left";
    ctx!.textBaseline = "middle";
    ctx!.fillStyle = colour["chip-text"];
    ctx!.fillText(text, x + pad + ico + 5, y + ch / 2 + 0.5);
    ctx!.lineWidth = 1.25;
    ctx!.globalAlpha = 1;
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

  function dot([x, y]: Pt, r: number, fill: string, alpha = 1): void {
    ctx!.globalAlpha = alpha;
    ctx!.beginPath();
    ctx!.arc(x, y, r, 0, Math.PI * 2);
    ctx!.fillStyle = fill;
    ctx!.fill();
    ctx!.globalAlpha = 1;
  }

  /** Where each Pod is on screen, for taps: filled by draw. */
  let hits: { pod: Pod; x: number; y: number; r: number }[] = [];
  /** The state tags of Pods that are changing, drawn after everything else. */
  let tags: { text: string; at: Pt; tone: "ok" | "wait" | "bad"; alpha: number }[] = [];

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
    if (z < 0.4) shadow(x0, s.y, x0 + POD, s.y + POD, NODE_H, alpha * (1 - Math.max(z, 0) / 0.4));
    box(x0, s.y, x0 + POD, s.y + POD, NODE_H + Math.max(z, -0.02), POD * 0.82, "pod", alpha);
    const light = p.state === "ready" ? colour.ok : p.state === "failing" ? colour.bad : colour.wait;
    const topZ = NODE_H + Math.max(z, -0.02) + POD * 0.82;
    iconOn("pod", x0 + POD / 2, s.y + POD / 2, topZ, POD * 0.78, alpha);
    // The status light, on the face that looks at the reader, so it never sits on the icon.
    const c = at(x0 + POD / 2, s.y + POD, NODE_H + Math.max(z, -0.02) + POD * 0.4);
    const took = now - (pulses.get(p.slot) ?? -Infinity);
    if (p.state === "ready" && took < PULSE_MS) dot(c, Math.max(2.5, scale * 0.11) * (1 + 1.6 * (took / PULSE_MS)), colour.ok, 0.5 * (1 - took / PULSE_MS));
    dot(c, Math.max(2.5, scale * 0.11), colour.ink, alpha);
    dot(c, Math.max(1.8, scale * 0.08), light, alpha);
    if (p.state === "starting" && !reduced.matches) {
      // The readiness wait: a ring that closes round the light.
      ctx!.beginPath();
      ctx!.arc(c[0], c[1], Math.max(4, scale * 0.19), -Math.PI / 2, -Math.PI / 2 + clamp01(age / START_MS) * Math.PI * 2);
      ctx!.strokeStyle = colour.wait;
      ctx!.stroke();
    }
    const mid = at(x0 + POD / 2, s.y + POD / 2, NODE_H + POD * 0.4);
    if (p.state !== "failing") hits.push({ pod: p, x: mid[0], y: mid[1], r: scale * 0.7 });
    // What this Pod is doing, said beside it while it changes: the picture's own caption.
    const over = at(x0 + POD / 2, s.y + POD / 2, topZ + 0.25);
    if (p.state === "failing") tags.push({ text: "deleted", at: over, tone: "bad", alpha: Math.min(1, alpha * 2) });
    else if (p.state === "entering" || p.state === "starting") tags.push({ text: "starting", at: over, tone: "wait", alpha: 1 });
    else if (p.state === "ready" && age < READY_TAG_MS) tags.push({ text: "ready", at: over, tone: "ok", alpha: clamp01((READY_TAG_MS - age) / 300) });
  }

  function draw(now: number): void {
    if (!w) return;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx!.clearRect(0, 0, w, h);
    ctx!.lineJoin = "round";
    ctx!.imageSmoothingQuality = "high";
    ctx!.lineWidth = 1.25;
    hits = [];
    tags = [];

    if (backdropCtx) {
      if (backdropStale) {
        ctx = backdropCtx;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        for (const s of stars) dot([s.x * w, s.y * h], s.s, colour.star, 0.5);
        floor();
        ctx = onScreenCtx;
        backdropStale = false;
      }
      ctx!.setTransform(1, 0, 0, 1, 0, 0);
      ctx!.drawImage(backdrop, 0, 0);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    } else {
      for (const s of stars) dot([s.x * w, s.y * h], s.s, colour.star, 0.5);
      floor();
    }
    ctx!.lineWidth = 1.25;

    /* The floor's routes, under everything that stands on it. */
    const trace = (route: Pt[], upTo = Infinity): void => {
      ctx!.beginPath();
      let left = upTo;
      route.forEach((p, i) => {
        const [x, y] = at(p[0], p[1]);
        if (!i) return ctx!.moveTo(x, y);
        const prev = route[i - 1]!;
        const seg = Math.hypot(p[0] - prev[0], p[1] - prev[1]);
        if (left <= 0) return;
        const k = Math.min(1, left / seg);
        const [ex, ey] = at(prev[0] + (p[0] - prev[0]) * k, prev[1] + (p[1] - prev[1]) * k);
        ctx!.lineTo(ex, ey);
        left -= seg;
      });
      ctx!.stroke();
    };
    // Requests: one line in, under the Service, and a branch to every node that has a ready Pod. The rule is shown,
    // never stated: a node whose Pods are all starting or gone simply has no branch.
    const serving = NODES.map((_, n) => ready().some((p) => SLOTS[p.slot]!.node === n));
    ctx!.lineCap = "round";
    ctx!.strokeStyle = colour.bead;
    ctx!.lineWidth = Math.max(1.5, scale * 0.05);
    ctx!.globalAlpha = 0.4;
    const reach = Math.max(SERVICE.x1, ...REQ_BRANCH.map((br, n) => (serving[n] ? br[0]![0] : -Infinity)));
    trace([REQ_IN, [reach, REQ_Y]]);
    REQ_BRANCH.forEach((br, n) => serving[n] && trace(br));
    ctx!.globalAlpha = 1;
    // A node with no ready Pod: its branch is a broken line in the failure colour, ending in a cross at the node's
    // edge, for as long as nothing there can answer.
    ctx!.strokeStyle = colour.bad;
    REQ_BRANCH.forEach((br, n) => {
      if (serving[n]) return;
      ctx!.globalAlpha = 0.75;
      ctx!.setLineDash([3, 6]);
      trace([[Math.min(reach, br[0]![0]), REQ_Y], ...br]);
      ctx!.setLineDash([]);
      const [x, y] = at(br[1]![0], br[1]![1]);
      const r = Math.max(3.5, scale * 0.13);
      ctx!.globalAlpha = 1;
      ctx!.beginPath();
      ctx!.moveTo(x - r, y - r * 0.6);
      ctx!.lineTo(x + r, y + r * 0.6);
      ctx!.moveTo(x + r, y - r * 0.6);
      ctx!.lineTo(x - r, y + r * 0.6);
      ctx!.stroke();
    });
    // A request that just failed: a ring opening on the floor where it stopped.
    for (const m of misses) {
      const t = clamp01((now - m.t0) / MISS_MS);
      const [x, y] = at(m.at[0], m.at[1]);
      ctx!.globalAlpha = 1 - t;
      ctx!.beginPath();
      ctx!.ellipse(x, y, scale * (0.2 + 0.5 * easeOut(t)), scale * (0.2 + 0.5 * easeOut(t)) * (SIN / COS), 0, 0, Math.PI * 2);
      ctx!.stroke();
    }
    ctx!.globalAlpha = 1;
    ctx!.strokeStyle = colour.bead;
    if (!reduced.matches)
      for (const b of beads) {
        const d = ((now - b.t0) / 1000) * BEAD_SPEED;
        const [x, y] = along(requestRoute(b.node), d);
        dot(at(x, y), Math.max(2.2, scale * 0.09), colour.bead, Math.min(1, d * 2));
      }
    // The Deployment ordering a Pod: its lane lights up from the Deployment to the node, a dot at its head.
    for (const p of pods) {
      if (p.state !== "signal") continue;
      const route = orderRoute(SLOTS[p.slot]!.node);
      const d = easeOut(clamp01((now - p.t0) / SIGNAL_MS)) * lengthOf(route);
      ctx!.strokeStyle = colour.signal;
      ctx!.lineWidth = Math.max(2, scale * 0.06);
      trace(route, d);
      const [x, y] = along(route, d);
      dot(at(x, y), Math.max(3, scale * 0.12), colour.signal);
    }
    ctx!.lineCap = "butt";
    ctx!.lineWidth = 1.25;

    for (const b of [CONTROL, SERVICE, ...NODES]) shadow(b.x0, b.y0, b.x1, b.y1, 0);
    box(CONTROL.x0, CONTROL.y0, CONTROL.x1, CONTROL.y1, 0, CONTROL.h, "cp");
    iconOn("deploy", (CONTROL.x0 + CONTROL.x1) / 2, (CONTROL.y0 + CONTROL.y1) / 2, CONTROL.h, 1.8);
    box(SERVICE.x0, SERVICE.y0, SERVICE.x1, SERVICE.y1, 0, SERVICE.h, "svc");
    iconOn("svc", (SERVICE.x0 + SERVICE.x1) / 2, (SERVICE.y0 + SERVICE.y1) / 2, SERVICE.h, 0.95);
    for (const n of NODES) box(n.x0, n.y0, n.x1, n.y1, 0, NODE_H, "plate");

    // Empty places: where a Pod could run.
    ctx!.setLineDash([3, 4]);
    const taken = new Set(pods.filter((p) => p.state !== "signal").map((p) => p.slot));
    SLOTS.forEach((s, i) => {
      if (taken.has(i)) return;
      path(footprint(s.x, s.y, s.x + POD, s.y + POD, radiusOf(POD, POD)).flat().map(([x, y]) => at(x, y, NODE_H)));
      ctx!.globalAlpha = 0.5;
      ctx!.strokeStyle = colour.label;
      ctx!.stroke();
      ctx!.globalAlpha = 1;
    });
    ctx!.setLineDash([]);

    // Pods, far to near, so a near one covers a far one.
    for (const p of [...pods].sort((a, b) => SLOTS[a.slot]!.x + SLOTS[a.slot]!.y - (SLOTS[b.slot]!.x + SLOTS[b.slot]!.y))) drawPod(p, now);

    // Names, over everything. The Deployment's chip is the live count, and says so in colour when it is short.
    const roomy = scale >= ROOMY_SCALE;
    const have = ready().length;
    chip("deploy", roomy ? `Deployment · ${have}/${WANT} ready` : `Deployment ${have}/${WANT}`, at(CONTROL.x0, CONTROL.y0, CONTROL.h), true, have < WANT ? "wait" : "plain");
    chip("svc", "Service", at(SERVICE.x0, SERVICE.y0, SERVICE.h), true);
    chip(null, "requests", at(REQ_IN[0], REQ_IN[1]), true);
    NODES.forEach((n, i) => {
      const here = alive().filter((p) => SLOTS[p.slot]!.node === i && p.state !== "signal").length;
      chip("node", roomy ? `node-${i + 1} · ${here} ${here === 1 ? "Pod" : "Pods"}` : `node-${i + 1}`, at(n.x1, n.y1), false);
    });
    for (const t of tags) chip(null, t.text, t.at, true, t.tone, t.alpha);
    for (const m of misses) chip(null, m.text, at(m.at[0], m.at[1]), true, "bad", clamp01(((MISS_MS - (now - m.t0)) / 300)));

    if (count) {
      const text = count.dataset.template!.replace("{want}", String(WANT)).replace("{ready}", String(ready().length));
      if (count.textContent !== text) count.textContent = text;
    }
    if (story) {
      // What is happening, in a sentence: a Pod just went, one is on its way, or all is as asked.
      const coming = pods.find((p) => p.state === "signal" || p.state === "entering" || p.state === "starting");
      const empty = NODES.findIndex((_, n) => !ready().some((p) => SLOTS[p.slot]!.node === n));
      const key = !ready().length
        ? "none"
        : pods.some((p) => p.state === "failing")
          ? "lost"
          : misses.length && empty >= 0
            ? "empty"
            : coming
              ? "replacing"
              : "steady";
      const text = (story.dataset[key] ?? "")
        .replace("{want}", String(WANT))
        .replace("{ready}", String(ready().length))
        .replace("{node}", key === "empty" ? `node-${empty + 1}` : coming ? `node-${SLOTS[coming.slot]!.node + 1}` : "");
      if (story.textContent !== text) story.textContent = text;
    }
  }

  /* ---------------------------------------------------------------- the loop */

  let raf = 0;
  let idleTick = false;
  let onScreen = true;
  /** The reader stopped the scene (WCAG 2.2.2). Deleting a Pod starts it again: that is what the button is for. */
  let paused = false;
  let last = 0;
  function frame(t: number): void {
    raf = 0;
    // The clock only advances while the loop runs, so a hidden tab comes back where it left, not minutes on.
    clock += Math.min(64, last ? t - last : 16);
    last = t;
    step(clock);
    const idle = !busy();
    if (reduced.matches && idle) {
      // Nothing left to change: the settled state is always drawn before the loop stops.
      draw(clock);
      last = 0;
      return;
    }
    // While nothing but requests is moving, every other frame is enough (30 a second): half the drawing for the
    // long stretches when the cluster is simply running. Anything changing is drawn on every frame.
    idleTick = idle && !idleTick;
    if (!idleTick) draw(clock);
    wake();
  }
  function wake(): void {
    if (raf || paused || !onScreen || document.hidden) return;
    raf = requestAnimationFrame(frame);
  }
  function sleep(): void {
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
  }

  function setPaused(on: boolean): void {
    paused = on;
    if (pause) {
      pause.dataset.state = on ? "paused" : "playing";
      pause.querySelector("[data-hero-pause-label]")!.textContent = on ? pause.dataset.play! : pause.dataset.pause!;
    }
    if (on) sleep();
    else wake();
  }

  /* ---------------------------------------------------------------- start */

  readColours();
  for (const name of ICONS) void loadIcon(name);
  // The page opens on a cluster already running: every wanted Pod ready, so the first thing seen is traffic.
  for (let i = 0; i < WANT; i++) {
    schedule(0);
    const p = pods.at(-1)!;
    p.state = "ready";
    p.t0 = -Infinity;
  }
  lastSchedule = -Infinity;
  lastFail = -AUTO_FAIL_MS * 0.6;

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
    backdropStale = true;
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
    if (!pod) return;
    fail(pod, clock);
    setPaused(false);
  });
  kill?.addEventListener("click", () => {
    failOne(clock);
    setPaused(false);
  });
  pause?.addEventListener("click", () => setPaused(!paused));
  resize();
  wake();
}
