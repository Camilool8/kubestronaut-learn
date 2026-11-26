import { boxFaces, decalMatrix, iso, type BoxSpec, type Pt } from "./iso";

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

const pts = (a: Pt[]) => a.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(" ");
const num = (n: number) => String(Math.round(n * 100) / 100);

/**
 * Hatch pattern for the right faces. Inline once per page inside the SAME `<svg class="scene">` that
 * contains the boxes, next to iconSymbols(), e.g. `<svg class="scene"><defs>{iconSymbols()}{sceneDefs()}</defs>...`.
 * Pattern content inherits from the pattern's own ancestors, not from the polygon that references it, so the markup
 * is wrapped in `<g class="scene">` and the line sets `stroke: var(--hatch)` itself: it resolves the scene tokens
 * wherever the defs are placed (even in a separate hidden `<svg>`).
 */
export function sceneDefs(): string {
  return (
    '<g class="scene"><pattern id="ks-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">' +
    '<line x1="0" y1="0" x2="0" y2="7" class="hatch-line" style="stroke:var(--hatch)" stroke-width="2.4"/></pattern></g>'
  );
}

/** Paint order: left, right, hatch over right, top. Colours come from scene.css by class. */
export function drawBox(parent: SVGGElement, b: BoxSpec): SVGGElement {
  const f = boxFaces(b);
  const g = el("g", { class: `box box--${b.kind}` }, parent) as SVGGElement;
  el("polygon", { class: "face-left", points: pts(f.left) }, g);
  el("polygon", { class: "face-right", points: pts(f.right) }, g);
  el("polygon", { class: "hatch", points: pts(f.right), fill: "url(#ks-hatch)" }, g);
  el("polygon", { class: "face-top", points: pts(f.top) }, g);
  return g;
}

export type IconId = "pod" | "rs" | "deploy" | "svc";

/** Skews a resource icon onto the top-face plane via the decal matrix. */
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
    { class: `decal decal--${iconId}`, transform: `matrix(${decalMatrix(x, y, z, w, d).map(num).join(" ")})` },
    parent,
  ) as SVGGElement;
  el("use", { href: `#k8s-${iconId}`, width: 1, height: 1 }, g);
  return g;
}

const FONT = 13;
const SUB_FONT = 12;
const PAD = 11;
// Average advance of IBM Plex Sans bold / Plex Mono as a fraction of the font size.
const TITLE_FACTOR = 0.58;
const SUB_FACTOR = 0.6;

/** Real text length where the browser can measure it, a character-count estimate otherwise (jsdom). */
function measure(t: SVGTextElement, size: number, factor: number): number {
  try {
    const len = typeof t.getComputedTextLength === "function" ? t.getComputedTextLength() : 0;
    if (len > 0) return len;
  } catch {
    // not rendered yet; fall through to the estimate
  }
  return (t.textContent ?? "").length * size * factor;
}

const LINE = 15;

/**
 * A sticker label: leader line from the anchor, rounded box with a hard offset shadow, title and optional sub
 * lines (one string, or several lines as an array; the box grows 15px per extra line).
 * `offset` is where the box's anchor-side corner sits relative to the anchor: negative x puts the box to the left.
 */
export function drawSticker(
  parent: SVGGElement,
  anchor: Pt,
  offset: Pt,
  title: string,
  sub?: string | string[],
): SVGGElement {
  const subs = sub === undefined ? [] : Array.isArray(sub) ? sub : [sub];
  const g = el("g", { class: "sticker" }, parent) as SVGGElement;
  const [ax, ay] = anchor;
  const tx = ax + offset[0];
  const ty = ay + offset[1];
  const height = subs.length ? 44 + (subs.length - 1) * LINE : 30;
  el("line", { x1: ax, y1: ay, x2: tx, y2: ty }, g);
  const shadow = el("rect", { class: "sticker-shadow", rx: 9, height }, g);
  const face = el("rect", { class: "sticker-face", rx: 9, height }, g);
  const t = el("text", { class: "sticker-title" }, g);
  t.textContent = title;
  const lines = subs.map((line) => {
    const s = el("text", { class: "sticker-sub" }, g);
    s.textContent = line;
    return s;
  });
  el("circle", { class: "sticker-dot", cx: ax, cy: ay, r: 3.5 }, g);

  const width = Math.max(measure(t, FONT, TITLE_FACTOR), ...lines.map((s) => measure(s, SUB_FONT, SUB_FACTOR))) + PAD * 2;
  const x0 = offset[0] < 0 ? tx - width : tx;
  const y0 = ty - height / 2;
  face.setAttribute("x", num(x0));
  face.setAttribute("y", num(y0));
  face.setAttribute("width", num(width));
  shadow.setAttribute("x", num(x0 + 3));
  shadow.setAttribute("y", num(y0 + 3));
  shadow.setAttribute("width", num(width));
  t.setAttribute("x", num(x0 + PAD));
  t.setAttribute("y", num(y0 + (lines.length ? 18 : 20)));
  lines.forEach((s, k) => {
    s.setAttribute("x", num(x0 + PAD));
    s.setAttribute("y", num(y0 + 35 + k * LINE));
  });
  return g;
}

/**
 * A flat outline on the plane z, around the rectangle x..x+w, y..y+d grown by `pad` on every side. Used for
 * markers that sit under an object, such as "a Service sends traffic here". Styled in scene.css by `cls`.
 */
export function drawOutline(
  parent: SVGGElement,
  r: { x: number; y: number; z: number; w: number; d: number },
  pad: number,
  cls: string,
): SVGPolygonElement {
  const x0 = r.x - pad;
  const y0 = r.y - pad;
  const x1 = r.x + r.w + pad;
  const y1 = r.y + r.d + pad;
  const corners: Pt[] = [iso(x0, y0, r.z), iso(x1, y0, r.z), iso(x1, y1, r.z), iso(x0, y1, r.z)];
  return el("polygon", { class: cls, points: pts(corners) }, parent);
}

/** A sticker's sub lines as one caption line, comma-separated (a sticker may stack several; empty ones are skipped). */
export function stickerSub(sticker: Element): string {
  return [...sticker.querySelectorAll(".sticker-sub")]
    .map((t) => (t.textContent ?? "").trim())
    .filter(Boolean)
    .join(", ");
}

/** Owner link: a polyline that passes through `via`. Dashes and flow are styled in scene.css. */
export function drawLink(parent: SVGGElement, from: Pt, via: Pt, to: Pt): SVGPathElement {
  const d = `M${num(from[0])} ${num(from[1])}L${num(via[0])} ${num(via[1])}L${num(to[0])} ${num(to[1])}`;
  return el("path", { class: "owner-link", d }, parent);
}

/** Sets the viewBox to the padded union of the nodes' bounding boxes. Nodes that cannot be measured are skipped. */
export function fitViewBox(svg: SVGSVGElement, nodes: SVGGraphicsElement[], pad: number): void {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const n of nodes) {
    if (typeof n.getBBox !== "function") continue;
    let b: DOMRect | SVGRect;
    try {
      b = n.getBBox();
    } catch {
      continue;
    }
    if (!(b.width > 0 || b.height > 0)) continue;
    x0 = Math.min(x0, b.x);
    y0 = Math.min(y0, b.y);
    x1 = Math.max(x1, b.x + b.width);
    y1 = Math.max(y1, b.y + b.height);
  }
  if (!Number.isFinite(x0)) return;
  svg.setAttribute("viewBox", `${num(x0 - pad)} ${num(y0 - pad)} ${num(x1 - x0 + 2 * pad)} ${num(y1 - y0 + 2 * pad)}`);
}
