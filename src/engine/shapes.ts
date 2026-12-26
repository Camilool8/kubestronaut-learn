import { cornerRadius, extrusion, iso, levelMatrix, plate, prism, type BoxPaths, type BoxSpec, type Pt } from "./iso";
import { num2, ringPath } from "./num";
import { declare, keepStickerLayout, rectOf, STICKER, stickerFace, stickerHeight, stickerLayoutWidth } from "./bounds";
import { currentStickerFonts } from "./text";
import type { LinkStyle } from "./builders";

const NS = "http://www.w3.org/2000/svg";

/**
 * The one SVG element helper: creates `tag` in `parent`'s own document (so it works in a browser, under jsdom and at
 * build time without a global `document`), sets `attrs` and appends it to `parent`.
 */
export function svgEl<K extends keyof SVGElementTagNameMap>(
  parent: Element,
  tag: K,
  attrs: Record<string, string | number> = {},
): SVGElementTagNameMap[K] {
  const node = parent.ownerDocument.createElementNS(NS, tag) as SVGElementTagNameMap[K];
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  parent.appendChild(node);
  return node;
}

const el = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, parent: Element) =>
  svgEl(parent, tag, attrs);

/**
 * Shared paint for the scene, inlined once per page inside the SAME `<svg class="scene">` that contains the boxes,
 * next to iconSymbols(), e.g. `<svg class="scene"><defs>{iconSymbols()}{sceneDefs()}</defs>...`:
 * - `ks-shade`: a soft vertical darkening over a box's side faces (light from above);
 * - `ks-sheen`: a faint light across a box's top face, strongest at its back corner;
 * - `ks-turn-<kind>`: the right face's colour coming in across a rounded front corner, one per box kind (and one for
 *   each muted Pod), since a gradient cannot take its colour from the shape it fills.
 (Contact shadows are feathered by stacking, not blurred: an SVG blur is redrawn on every camera frame, and WebKit
 * cannot keep up with that on a phone.)
 * Gradients use black and white at low opacity, so they work over every face colour in both themes. Each peak lies
 * on the face's edge, under the ink, so scene.css sets it per theme (--shade-peak, --sheen-peak: lighter shade in the
 * light theme, fainter sheen in the dark one) and the ink keeps 3:1 there (tests/unit/scene-contrast.test.ts). The
 * peak stops' attributes here are the light theme's values, a fallback for a scene without scene.css.
 */
export function sceneDefs(): string {
  return (
    '<linearGradient id="ks-shade" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></linearGradient>' +
    '<linearGradient id="ks-sheen" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
    [...BOX_KINDS.filter((k) => k !== "ghost").map((k) => [k, ""]), ["pod", "-muted"], ["pod-alt", "-muted"]]
      .map(([kind, muted]) => {
        const stop = (at: number) => `<stop offset="${at}" stop-opacity="${at}" style="stop-color:var(--face-${kind}-right${muted})"/>`;
        return `<linearGradient id="ks-turn-${kind}${muted}">${stop(0)}${stop(1)}</linearGradient>`;
      })
      .join("")
  );
}

/**
 * The box kinds scene.css colours (`.box--<kind>` face rules over `--face-<kind>-*` tokens, held to 3:1 ink by
 * tests/unit/scene-contrast.test.ts). A kind names a role, the icon names the resource: `controller` (Deployment,
 * DaemonSet, StatefulSet, Job, CronJob), `set` (ReplicaSet: the slab that holds its Pods), `pod` and `pod-alt` (a Pod,
 * and one that differs from its neighbours, such as another version), `network` (Service, Ingress), `node` (a
 * machine: a wide low plate Pods stand on), `storage` (PersistentVolume, claim, StorageClass), `config` (ConfigMap,
 * Secret), `container` (a container inside its Pod), `control-plane` (the control plane: its plate and the components
 * that stand on it, such as the API server), `app` (a program that is not a Kubernetes object), `layer` (what other
 * things stand on and share: an operating system, a kernel), `chip` and `credential` (small flat things another actor carries, light in
 * both themes: a card, a tag; and a key; builders.ts `chip`); `ghost` is an outline only (an empty slot). Add a kind only for a new role, here and in
 * scene.css together (docs/LESSONS.md, "Add a box kind or an icon").
 */
export const BOX_KINDS = [
  "controller", "set", "pod", "pod-alt", "network", "node", "storage", "config", "container", "control-plane", "app", "layer", "chip", "credential", "ghost",
] as const;
export type BoxKind = (typeof BOX_KINDS)[number];

/**
 * The parts of a solid, in paint order: left, the turn of a rounded front corner, right, the steps that turn the left tone into the right one round a curve,
 * the shade over the sides, top, the sheen over the top, the bevel (light along the top's front rim), the inner edges,
 * then the outline (the silhouette). Faces are fills only; the ink is in the edges and the outline. The left fill also
 * runs under the right face, so the right face's antialiased edge blends into the left colour, never into the ground.
 */
function paint(g: SVGGElement, p: BoxPaths, kind: BoxKind): void {
  el("path", { class: "face-left", d: p.left + p.right }, g);
  if (p.corner) el("path", { class: "face-turn", d: p.corner, fill: `url(#ks-turn-${kind})` }, g);
  if (p.right) el("path", { class: "face-right", d: p.right }, g);
  for (const { d, alpha } of p.turn) el("path", { class: "face-right", d, "fill-opacity": alpha }, g);
  el("path", { class: "shade", d: p.left + p.right, fill: "url(#ks-shade)" }, g);
  el("path", { class: "face-top", d: p.top }, g);
  el("path", { class: "sheen", d: p.top, fill: "url(#ks-sheen)" }, g);
  el("path", { class: "bevel", d: p.bevel }, g);
  if (p.edges) el("path", { class: "edges", d: p.edges }, g);
  el("path", { class: "outline", d: p.outline }, g);
}

/**
 * A block, rounded in plan by its own corner radius (`cornerRadius`; see `prism`), or by `radius` tiles when given
 * (0 for a sharp one), drawn by `paint`. Colours and ink come
 * from scene.css by class. Declares (bounds.ts) the bounds of the rings it draws: plate() at its base and its top.
 */
export function drawBox(parent: SVGGElement, b: BoxSpec & { kind: BoxKind; radius?: number }): SVGGElement {
  const radius = b.radius ?? cornerRadius(b.w, b.d);
  const p = prism(b, radius);
  declare(parent, { object: rectOf([...plate(b, radius), ...plate({ ...b, z: b.z + b.h }, radius)]) });
  const g = el("g", { class: `box box--${b.kind}` }, parent) as SVGGElement;
  paint(g, p, b.kind);
  return g;
}

/**
 * A solid with any plan outline (iso.ts extrusion): the same parts, classes and paint order as `drawBox`, so scene.css
 * colours it by kind the same way. `ring` is in tiles on the plan; `bands` adds lines round the sides at those heights.
 */
export function drawSolid(
  parent: SVGGElement,
  s: { ring: readonly (readonly [number, number])[]; z: number; h: number; kind: BoxKind; bands?: readonly number[] },
): SVGGElement {
  const p = extrusion(s.ring, s.z, s.h, s.bands);
  declare(parent, { object: rectOf(p.points) });
  const g = el("g", { class: `box box--${s.kind}` }, parent) as SVGGElement;
  paint(g, p, s.kind);
  return g;
}

/** Marks drawn in edge on the plane z (a hole, a glyph on a top face): plan rings, filled even-odd. */
export function drawMark(parent: SVGGElement, rings: readonly (readonly (readonly [number, number])[])[], z: number): SVGPathElement {
  const d = rings.map((ring) => ringPath(ring.map(([x, y]) => iso(x, y, z)))).join("");
  return el("path", { class: "mark", d, "fill-rule": "evenodd" }, parent);
}

/** The plates of a contact shadow, outermost first: how far each grows (tiles) and its share of --scene-shadow. */
export const SHADOW_LAYERS = [
  { grow: 0.2, opacity: 0.12 },
  { grow: 0.16, opacity: 0.18 },
  { grow: 0.12, opacity: 0.24 },
  { grow: 0.08, opacity: 0.32 },
  { grow: 0.04, opacity: 0.5 },
] as const;

/** A closed plan ring moved outwards by `by` tiles, each point along the mean normal of its two sides. */
function grown(ring: readonly (readonly [number, number])[], by: number): [number, number][] {
  const n = ring.length;
  const area = ring.reduce((sum, [x, y], i) => sum + x * ring[(i + 1) % n]![1] - ring[(i + 1) % n]![0] * y, 0);
  const out = area < 0 ? -by : by;
  return ring.map(([x, y], i) => {
    const [ax, ay] = ring[(i + n - 1) % n]!;
    const [bx, by2] = ring[(i + 1) % n]!;
    const len = Math.hypot(bx - ax, by2 - ay) || 1;
    return [x + ((by2 - ay) / len) * out, y - ((bx - ax) / len) * out];
  });
}

/**
 * A soft contact shadow under a box: its footprint on the plane z, nudged towards the viewer, drawn as plates that grow
 * and thin out (SHADOW_LAYERS), so the edge feathers without a blur filter. Each is rounded in plan by the footprint's
 * corner radius plus its growth (a true offset). A solid that is not a box gives its plan outline (`ring`), so its
 * shadow has its shape. Draw it before the box it belongs to. Declares the union of its plates.
 */
export function drawShadow(
  parent: SVGGElement,
  r: { x: number; y: number; z: number; w: number; d: number; radius?: number; ring?: readonly (readonly [number, number])[] },
): SVGGElement {
  const shift = 0.1;
  const radius = r.radius ?? cornerRadius(r.w, r.d);
  const g = el("g", { class: "ground-shadow" }, parent) as SVGGElement;
  const drawn: Pt[] = [];
  for (const { grow, opacity } of SHADOW_LAYERS) {
    if (r.ring) {
      const ring = grown(r.ring, grow).map(([x, y]) => iso(x + shift, y + shift, r.z));
      drawn.push(...ring);
      el("path", { d: ringPath(ring), "fill-opacity": opacity }, g);
      continue;
    }
    const layer = { x: r.x - grow + shift, y: r.y - grow + shift, z: r.z, w: r.w + 2 * grow, d: r.d + 2 * grow };
    const ring = plate(layer, radius + grow);
    drawn.push(...ring);
    el("path", { d: ringPath(ring), "fill-opacity": opacity }, g);
  }
  declare(parent, { object: rectOf(drawn) });
  return g;
}

/**
 * The resource icons a scene can draw: Kubernetes community icons vendored in public/icons/k8s/<id>.svg and inlined by
 * icons.ts (which must hold one for every id). The last three are components, which upstream only ships
 * with their name drawn under the glyph; icons.ts leaves that text out of the inlined copy. Upstream draws the API server,
 * the scheduler and both controller managers with one and the same glyph, so only the API server wears it here; the
 * others carry a sign of their own (outlines.ts slotsGlyph, loopGlyph). Add an id here and its artwork there together (docs/LESSONS.md, "Add a box kind
 * or an icon").
 */
export const ICON_IDS = [
  "pod", "rs", "deploy", "svc", "node", "ds", "sts", "job", "cronjob", "cm", "secret", "pvc", "pv", "sc", "ing", "ns",
  "vol", "sa", "role", "c-role", "rb", "hpa", "control-plane", "etcd", "api", "kubelet", "k-proxy", "crd",
] as const;
export type IconId = (typeof ICON_IDS)[number];

/**
 * A resource icon centred on a box's top face, as a square `frac` of the face's shorter side, so it keeps its
 * proportions and clears the rounded corners on every side.
 */
export function drawTopIcon(parent: SVGGElement, iconId: IconId, b: BoxSpec, frac: number): SVGGElement {
  const size = Math.min(b.w, b.d) * frac;
  return drawDecal(parent, iconId, b.x + (b.w - size) / 2, b.y + (b.d - size) / 2, b.z + b.h, size, size);
}

/** A resource icon lying on the plane z in the rectangle x..x+w, y..y+d, facing the reader (iso.ts levelMatrix). */
export function drawDecal(
  parent: SVGGElement,
  iconId: IconId,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
): SVGGElement {
  const g = el(
    "g",
    { class: `decal decal--${iconId}`, transform: `matrix(${levelMatrix(x + w / 2, y + d / 2, z, Math.min(w, d)).map(num2).join(" ")})` },
    parent,
  ) as SVGGElement;
  el("use", { href: `#k8s-${iconId}`, width: 1, height: 1 }, g);
  return g;
}

const { pad: PAD, line: LINE, radius: STICKER_RADIUS, shadow: SHADOW } = STICKER;
/** The floor's edges on screen rise or fall 1 unit for every tan 30° across (the isometric projection, iso.ts). */
const ISO_SLOPE = Math.tan(Math.PI / 6);

/**
 * A sticker label: leader line from the anchor, rounded box with a hard offset shadow, title and optional sub
 * lines (one string, or several lines as an array; the box grows 15px per extra line).
 * `offset` is where the box's anchor-side corner sits relative to the anchor: negative x puts the box to the left.
 * `alts` are other titles it will show (`stickerText` writes them): the box is drawn as wide as the widest.
 * Its width is its widest text by canvas measurement (text.ts textWidth, in the page's sticker fonts), so drawing it
 * reads no layout. Declares its layout (bounds.ts), which the camera sizes the same way.
 */
export function drawSticker(
  parent: SVGGElement,
  anchor: Pt,
  offset: Pt,
  title: string,
  sub?: string | string[],
  alts?: readonly string[],
): SVGGElement {
  const subs = sub === undefined ? [] : Array.isArray(sub) ? sub : [sub];
  const [ax, ay] = anchor;
  // On narrow stages scene.css scales stickers by --label-scale about their anchor dot, so the leader still starts
  // at the object. Under the default transform-box (view-box) these lengths are user units.
  const g = el("g", { class: "sticker", style: `transform-origin: ${num2(ax)}px ${num2(ay)}px` }, parent) as SVGGElement;
  const tx = ax + offset[0];
  const ty = ay + offset[1];
  const height = stickerHeight(subs.length);
  el("line", { x1: ax, y1: ay, x2: tx, y2: ty }, g);
  const shadow = el("rect", { class: "sticker-shadow", rx: STICKER_RADIUS, height }, g);
  const face = el("rect", { class: "sticker-face", rx: STICKER_RADIUS, height }, g);
  const t = el("text", { class: "sticker-title" }, g);
  t.textContent = title;
  const lines = subs.map((line) => {
    const s = el("text", { class: "sticker-sub" }, g);
    s.textContent = line;
    return s;
  });
  el("circle", { class: "sticker-dot", cx: ax, cy: ay, r: STICKER.dot }, g);

  const layout = { anchor: [ax, ay] as Pt, offset: [offset[0], offset[1]] as Pt, title, lines: subs.length, sub: [...subs], ...(alts?.length ? { alts: [...alts] } : {}) };
  const width = stickerLayoutWidth(layout, currentStickerFonts());
  const { x: x0, y: y0 } = stickerFace(anchor, offset, width, subs.length);
  declare(parent, { sticker: layout });
  keepStickerLayout(g, layout);
  face.setAttribute("x", num2(x0));
  face.setAttribute("y", num2(y0));
  face.setAttribute("width", num2(width));
  shadow.setAttribute("x", num2(x0 + SHADOW));
  shadow.setAttribute("y", num2(y0 + SHADOW));
  shadow.setAttribute("width", num2(width));
  t.setAttribute("x", num2(x0 + PAD));
  t.setAttribute("y", num2(y0 + (lines.length ? 18 : 20)));
  lines.forEach((s, k) => {
    s.setAttribute("x", num2(x0 + PAD));
    s.setAttribute("y", num2(y0 + 35 + k * LINE));
  });
  return g;
}

/**
 * Writes a sticker's text (render calls it): its `title`, and its `sub` lines by position (missing ones empty). The box
 * keeps the size it was drawn with, so draw the sticker with every title it will show (`alts`) and its longest lines.
 * An actor's `view` then reports the same `title` and `sub`, so the caption list follows.
 */
export function stickerText(sticker: Element, text: { title?: string; sub?: readonly string[] }): void {
  const title = sticker.querySelector(".sticker-title");
  if (title && text.title !== undefined && title.textContent !== text.title) title.textContent = text.title;
  if (text.sub) [...sticker.querySelectorAll(".sticker-sub")].forEach((t, k) => (t.textContent = text.sub![k] ?? ""));
}

/**
 * Keeps a sticker's box (face, shadow and text; never its anchor dot) inside `frame`, `inset` units from each edge,
 * for a sticker that scene.css scales by `scale` about its anchor. Idempotent: it always starts from the box as
 * drawSticker placed it.
 * - Whatever overflows sideways slides in, and moves along the floor's slope while it does, away from the anchor (up
 *   for a box above it, down for one below), so it travels along the scene's edge rather than into the objects beside
 *   it; then it slides vertically as far as needed. (Flipping the box to the anchor's other side was tried: on the
 *   isometric floor that side is where the anchor's own object lies, so the box landed on it.)
 * - A moved box's leader runs from the anchor to the nearest point of the box's edge, kept clear of its rounded
 *   corners: straight up or down when the anchor lies under or over the box, so it does not cut across the object
 *   beside it. An unmoved box keeps its drawn leader.
 * - `nudge` moves the box further, in scene units: the stage keeps the stickers of one picture apart with it
 *   (client/lesson/stage/slides.ts). Returns the box as it then shows, or null for a group that is not a sticker.
 * Only the sticker's own parts change (a `transform` on the face, shadow and text; the leader's end): actor groups
 * keep no transform (the scene contract).
 */
export function slideSticker(
  sticker: SVGGElement,
  frame: { x: number; y: number; w: number; h: number },
  scale: number,
  inset: number,
  nudge: readonly [number, number] = [0, 0],
): { x: number; y: number; w: number; h: number } | null {
  const face = sticker.querySelector<SVGRectElement>(".sticker-face");
  const dot = sticker.querySelector<SVGCircleElement>(".sticker-dot");
  const line = sticker.querySelector<SVGLineElement>("line");
  if (!face || !dot || !line || !(scale > 0)) return null;
  const n = (e: Element, a: string) => Number(e.getAttribute(a));
  const ax = n(dot, "cx");
  const ay = n(dot, "cy");
  const fx = n(face, "x");
  const fy = n(face, "y");
  const fw = n(face, "width");
  const fh = n(face, "height");
  if (![ax, ay, fx, fy, fw, fh].every(Number.isFinite)) return null;
  /** A local coordinate (the sticker's own, before its scale) in scene units. */
  const ux = (v: number) => ax + (v - ax) * scale;
  const uy = (v: number) => ay + (v - ay) * scale;
  const shift = (lo: number, hi: number, min: number, max: number) =>
    hi - lo > max - min ? min - lo : lo < min ? min - lo : hi > max ? max - hi : 0;
  const sx0 = shift(ux(fx), ux(fx + fw + SHADOW), frame.x + inset, frame.x + frame.w - inset);
  const away = fy + fh / 2 < ay ? -1 : 1;
  const along = away * Math.abs(sx0) * ISO_SLOPE;
  const sy0 = along + shift(uy(fy) + along, uy(fy + fh + SHADOW) + along, frame.y + inset, frame.y + frame.h - inset);
  const [sx, sy] = [sx0 + nudge[0], sy0 + nudge[1]];
  /** The box as it now shows (face and shadow), in scene units. */
  const box = { x: ux(fx) + sx, y: uy(fy) + sy, w: (fw + SHADOW) * scale, h: (fh + SHADOW) * scale };
  const dx = sx / scale;
  const dy = sy / scale;
  const moved = Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01;

  const transform = moved ? `translate(${num2(dx)} ${num2(dy)})` : null;
  for (const part of sticker.children) {
    if (part === line || part === dot) continue;
    if (transform) part.setAttribute("transform", transform);
    else part.removeAttribute("transform");
  }
  line.dataset.x2 ??= line.getAttribute("x2") ?? "0";
  line.dataset.y2 ??= line.getAttribute("y2") ?? "0";
  if (!moved) {
    line.setAttribute("x2", line.dataset.x2);
    line.setAttribute("y2", line.dataset.y2);
    return box;
  }
  const clampTo = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
  const [bx, by] = [fx + dx, fy + dy];
  const r = STICKER_RADIUS;
  // The nearest point of the box's edge: its top or bottom edge, straight above or below the anchor, when the box
  // spans the anchor's x; otherwise its near side, level with the anchor.
  const spans = ax >= bx && ax <= bx + fw;
  const x2 = spans ? clampTo(ax, bx + r, bx + fw - r) : ax < bx ? bx : bx + fw;
  const y2 = spans ? (ay < by + fh / 2 ? by : by + fh) : clampTo(ay, by + r, by + fh - r);
  line.setAttribute("x2", num2(x2));
  line.setAttribute("y2", num2(y2));
  return box;
}

/**
 * A flat outline on the plane z, around the rectangle x..x+w, y..y+d grown by `pad` on every side and rounded in plan
 * by the rectangle's corner radius plus `pad` (a true offset of the object's footprint). Used for markers that sit
 * under an object, such as "a Service sends traffic here". Styled in scene.css by `cls`. Declares its plate.
 */
export function drawOutline(
  parent: SVGGElement,
  r: { x: number; y: number; z: number; w: number; d: number },
  pad: number,
  cls: string,
): SVGPathElement {
  const grown = { x: r.x - pad, y: r.y - pad, z: r.z, w: r.w + 2 * pad, d: r.d + 2 * pad };
  const ring = plate(grown, cornerRadius(r.w, r.d) + pad);
  declare(parent, { object: rectOf(ring) });
  return el("path", { class: cls, d: ringPath(ring) }, parent);
}

/** A sticker's sub lines as one caption line, comma-separated (a sticker may stack several; empty ones are skipped). */
export function stickerSub(sticker: Element): string {
  return [...sticker.querySelectorAll(".sticker-sub")]
    .map((t) => (t.textContent ?? "").trim())
    .filter(Boolean)
    .join(", ");
}

/** How far from a bend a link starts to turn, in scene units. */
const BEND = 14;

/** A line through `pts` whose bends are rounded. */
function bendPath(pts: readonly Pt[]): string {
  const at = (p: Pt) => `${num2(p[0])} ${num2(p[1])}`;
  const towards = (p: Pt, q: Pt): Pt => {
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const k = len ? Math.min(BEND, len / 2) / len : 0;
    return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  };
  const straight = (a: Pt, p: Pt, b: Pt) => Math.abs((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0])) < 1e-6;
  return pts.reduce((d, p, i) => {
    const [a, b] = [pts[i - 1], pts[i + 1]];
    if (!a) return `M${at(p)}`;
    return !b || straight(a, p, b) ? `${d}L${at(p)}` : `${d}L${at(towards(p, a))}Q${at(p)} ${at(towards(p, b))}`;
  }, "");
}

/**
 * A link: a polyline that passes through `via` (one bend, or several in order, each rounded), a `<style>-link` path (builders.ts LINK_STYLES: an owner's dotted line
 * by default, a selector's dashes, a mount's solid line). Dashes and flow are styled in scene.css. Declares its points.
 */
export function drawLink(parent: SVGGElement, from: Pt, via: Pt | readonly Pt[], to: Pt, style: LinkStyle = "owner"): SVGPathElement {
  const bends = (typeof via[0] === "number" ? [via] : via) as readonly Pt[];
  const pts = [from, ...bends, to];
  declare(parent, { object: rectOf(pts) });
  return el("path", { class: `${style}-link`, d: bendPath(pts) }, parent);
}
