/*
 * Builders for Kubernetes scenes: what a lesson's `build` is made of. Each draws with the shape primitives
 * (shapes.ts), so it declares the geometry it draws (bounds.ts) and the camera frames it without reading the DOM:
 * - `resource`: one object (a Deployment, a ReplicaSet slab, a Service...): shadow, optional marker, box, icon and
 *   sticker, in its own group, which is usually the actor; its kind names the object's role (shapes.ts BOX_KINDS), its
 *   icon the resource;
 * - `pod`: a Pod block with its status face; `podStatus` shows its lifecycle state (render calls it);
 * - `slots`: a row of places on a slab (a ReplicaSet's Pods), with the dashed ghosts that mark the empty ones;
 * - `stamp`: a tilted label stamped on a slab (a rollout revision); `stampText` fills it in;
 * - `listSticker`: a sticker that lists up to N lines (a Service's addresses); `fillList` writes them and fits it;
 * - `link`: a line between two objects in one of the LINK_STYLES (an owner to what it owns, a selector to what it
 *   matches, a volume to where it is mounted), in its own group (usually the actor); `ownerLink` is its owner style;
 * - `region`: a line drawn around other actors, or a flat plate that holds them (a boundary, a Namespace, a ring);
 * - `solid`: an object that is not a box, told apart by its plan outline (outlines.ts: a cylinder for a datastore);
 * - `door`: a door on a block's front face (the API server: every request goes through it);
 * - `container`: a container, a block with ribbed sides; `rim`: the line that makes a slab a tray;
 * - `glyph`: a sign on a top face, for a thing that has no icon of its own (the scheduler, a controller manager);
 * - `chip`: a small flat thing another actor carries or wears (a token is a key, an identity a card, a label a tag);
 * - `app`: a program that is not a Kubernetes object, known by the window on its top; `layer`: the slab things stand on
 *   and share (an operating system, a kernel), with a gear; `machine`: a virtual machine, a node's tray with a dashed rim;
 * - `server`: a physical machine, with its front panel; `card`: a thing of the operating system that a program sees or shares;
 * - `laptop`: the reader's own computer, a deck with a raised screen; `image`: a container image, a stack of three layers
 *   with the app on top; `registry`: where images are stored, a block with a row of drawers;
 * - `caption`: a sticker in a group of its own, for a name that comes and goes while its block stays;
 * - `socket`: where a part plugs in, empty or filled (`app` with `plug` draws the part);
 * - `timeline`: a bar with points in time; `timelineTo` sets how many have been reached;
 * - `floor`: the ground grid;
 * - `flow` and `spot`: runtime effects, started from a lesson's `effects` hook (scene.ts SceneEffects) on the scene's
 *   tween loop, so they stop with the scene and at a jump: beads that travel a route (traffic, a watch stream) and a
 *   transient highlight plate.
 * Positions are grid tiles (iso.ts): x right-down, y left-down, z up.
 */
import { cornerRadius, faceMatrix, iso, plate, rimPoint, skirt, type Pt } from "./iso";
import { declare, rectOf, STICKER, stickerHeight, stickerLayoutOf, stickerWidth } from "./bounds";
import { TERMINATING_OPACITY } from "./motion";
import { num2, r2, ringPath } from "./num";
import { report } from "./report";
import { currentStickerFonts } from "./text";
import { drawBox, drawDecal, drawLink, drawMark, drawOutline, drawShadow, drawSolid, drawSticker, drawTopIcon, svgEl, type BoxKind, type IconId } from "./shapes";
import { badge, cardSign, disc, gearGlyph, key, moved, soften, tag, windowGlyph, type CardSign, type Ring } from "./outlines";
import { EASE, type Loop, type Pt3, type Segment } from "./tween";

type At = { x: number; y: number; z: number };
type Size = { w: number; d: number; h: number };

/**
 * Where a sticker's leader starts when it names no anchor: the top's corner on the side the sticker stands, so its dot
 * never covers the icon.
 */
const cornerOf = (b: At & Size, offset: Pt, radius?: number): Pt3 => rimPoint(b, offset[0] < 0 ? "left" : "right", radius);

/** A top icon's side as a fraction of the top face's shorter side. */
const ICON_FRAC = 0.78;

export interface ResourceOptions {
  /** The box kind (shapes.ts BOX_KINDS; scene.css colours it by `box--<kind>`). */
  kind: BoxKind;
  /** The group's class (scene.css and the page may select on it); the kind when left out. */
  cls?: string;
  at: At;
  size: Size;
  /** The block's corner radius in plan, in tiles; `cornerRadius(w, d)` when left out. */
  radius?: number;
  /** An icon centred on the top face, or one placed at `at` (tiles from the box's back corner) at `size` tiles. */
  icon?: IconId | { id: IconId; at: { x: number; y: number }; size: number };
  /**
   * A sticker: its leader starts at `anchor` (tiles; the top's corner on the sticker's side when left out) and its box's near corner
   * sits `offset` (screen units) from it.
   */
  sticker?: { title: string; sub?: string[]; offset: Pt; anchor?: Pt3; /** Other titles it will show (`stickerText`). */ alts?: string[] };
  /** A flat marker under the box, `pad` tiles out from its footprint (e.g. "a Service sends traffic here"). */
  mark?: { pad: number; cls: string };
}

/**
 * One object, in a group of its own appended to `parent`: contact shadow, the optional marker, the box, the icon and the
 * sticker, in that paint order. It declares the bounds of what it draws: the box's rings (plate() at base and top,
 * rounded by its corner radius), the shadow's plates, the marker's plate and the sticker's layout.
 */
export function resource(parent: SVGGElement, o: ResourceOptions): SVGGElement {
  const g = svgEl(parent, "g", { class: o.cls ?? o.kind });
  // Field by field: a caller may pass one whole box as `size`, and its position must not win over `at`.
  const { x, y, z } = o.at;
  const { w, d, h } = o.size;
  const b = { x, y, z, w, d, h, kind: o.kind, ...(o.radius === undefined ? {} : { radius: o.radius }) };
  if (o.kind !== "ghost") drawShadow(g, b);
  if (o.mark) drawOutline(g, b, o.mark.pad, o.mark.cls);
  drawBox(g, b);
  if (typeof o.icon === "string") drawTopIcon(g, o.icon, b, ICON_FRAC);
  else if (o.icon) drawDecal(g, o.icon.id, b.x + o.icon.at.x, b.y + o.icon.at.y, b.z + b.h, o.icon.size, o.icon.size);
  if (o.sticker) {
    const { title, sub, offset, alts, anchor = cornerOf(b, offset, o.radius) } = o.sticker;
    drawSticker(g, iso(...anchor), offset, title, sub, alts);
  }
  return g;
}

/**
 * Lights an actor or puts its light out (render calls it; the actor's `view` reports the same `lit`): a block's outline
 * and a region's line turn to the highlight colour and thicken (scene.css `[data-lit]`), so the cue is weight as well as
 * hue. Use it for the one thing a step is about (the API server every link ends at, the Pods a selector matches).
 */
export function lit(el: SVGGElement, on: boolean): void {
  el.toggleAttribute("data-lit", on);
}

/**
 * `count` places in a row along x, `pitch` tiles apart, for boxes of `size`, the row centred on the area `on` (a
 * slab's top, or the part of it the row should use) and standing on its z. Draws a dashed ghost box in each, into
 * `parent` under any sticker it already carries; `at(i)` is where the i-th box stands.
 */
export function slots(
  parent: SVGGElement,
  o: { on: At & { w: number; d: number }; count: number; size: Size; pitch: number },
): { at(i: number): At; ghosts: SVGGElement[] } {
  const x0 = o.on.x + (o.on.w - ((o.count - 1) * o.pitch + o.size.w)) / 2;
  const y0 = o.on.y + (o.on.d - o.size.d) / 2;
  const at = (i: number): At => ({ x: x0 + i * o.pitch, y: y0, z: o.on.z });
  const label = parent.querySelector(":scope > .sticker");
  const ghosts = Array.from({ length: o.count }, (_, i) => {
    const ghost = drawBox(parent, { ...at(i), ...o.size, kind: "ghost" });
    ghost.classList.add("ghost");
    if (label) parent.insertBefore(ghost, label);
    return ghost;
  });
  return { at, ghosts };
}

/* ---------------------------------------------------------------- regions and chips */

/** How a region's line reads (scene.css `.region--<line>`): told apart by the line, never by hue. */
export const REGION_LINES = ["solid", "dashed", "dotted"] as const;
export type RegionLine = (typeof REGION_LINES)[number];

/** Points per full turn of a round region's outline. */
const ROUND_STEPS = 72;

export interface RegionOptions {
  /** The back corner of the region's bounding rectangle, and the plane it lies on. */
  at: At;
  size: { w: number; d: number };
  /** `rect` (rounded by `radius`) or `round` (the ellipse inscribed in the rectangle: a circle when w equals d). */
  shape?: "rect" | "round";
  line?: RegionLine;
  /** The thinner label weight, for an inner or lesser region. */
  thin?: boolean;
  /** A faint tint inside the line: a plate that holds things (a Namespace), not only a line around them. */
  fill?: boolean;
  /** A rect's corner radius in tiles (0.3 when left out, and never more than half its shorter side). */
  radius?: number;
  /** Added to the group's class. */
  cls?: string;
  /** A resource icon lying on the plane at the back corner, `size` tiles a side (0.6 when left out). */
  icon?: IconId | { id: IconId; size: number };
  /** A sticker, as `resource`'s: its leader starts at `anchor` (the back corner when left out). */
  sticker?: ResourceOptions["sticker"];
}

/**
 * A region: a flat outline on the plane `at.z`, in a group of its own (`region region--<line>`, plus `region--thin` and
 * `region--filled`) appended to `parent`. It is a mark around other actors, so it draws in ink and casts no shadow;
 * draw it before what stands in it. With `fill` it is a plate (a Namespace, with the `ns` icon); without, a boundary
 * (a cgroup, a trust zone, a ring). Declares its outline's bounds and its sticker's layout.
 */
export function region(parent: SVGGElement, o: RegionOptions): SVGGElement {
  const { at, size, shape = "rect", line = "solid" } = o;
  const g = svgEl(parent, "g", { class: ["region", `region--${line}`, o.thin && "region--thin", o.fill && "region--filled", o.cls].filter(Boolean).join(" ") });
  const ring: Pt[] =
    shape === "round"
      ? Array.from({ length: ROUND_STEPS }, (_, i) => {
          const a = (i / ROUND_STEPS) * 2 * Math.PI;
          return iso(at.x + (size.w / 2) * (1 + Math.cos(a)), at.y + (size.d / 2) * (1 + Math.sin(a)), at.z);
        })
      : plate({ ...at, ...size }, Math.min(o.radius ?? 0.3, size.w / 2, size.d / 2));
  declare(g, { object: rectOf(ring) });
  const d = ringPath(ring);
  if (o.fill) svgEl(g, "path", { class: "region-fill", d });
  svgEl(g, "path", { class: "region-line", d });
  if (o.icon) {
    const { id, size: s } = typeof o.icon === "string" ? { id: o.icon, size: 0.6 } : o.icon;
    const inset = shape === "round" ? 0 : 0.15;
    // A round region has no back corner to lie in: the icon sits at its centre.
    const [ix, iy] = shape === "round" ? [at.x + (size.w - s) / 2, at.y + (size.d - s) / 2] : [at.x + inset, at.y + inset];
    drawDecal(g, id, ix, iy, at.z, s, s);
  }
  if (o.sticker) {
    const { title, sub, offset, alts, anchor = shape === "round" ? [at.x + size.w / 2, at.y, at.z] : [at.x, at.y, at.z] } = o.sticker;
    drawSticker(g, iso(...anchor), offset, title, sub, alts);
  }
  return g;
}

/**
 * A solid that is not a box: the plan outline `shape.ring` (outlines.ts, in its own frame of `w` by `d` tiles) standing
 * at `at`, `h` tall, in a group of its own (`cls`, the kind when left out). Shadow, solid, marks on its top (plan rings
 * in the outline's frame, drawn in edge), icon and sticker, in that order. `bands` draws lines round its sides at those
 * heights (a datastore's stacked discs). Declares the solid's points, the shadow's
 * plates and the sticker's layout.
 */
export function solid(
  parent: SVGGElement,
  o: {
    kind: BoxKind; cls?: string; at: At; h: number; shape: { ring: Ring; w: number; d: number }; marks?: Ring[]; bands?: number[];
    icon?: IconId; iconFrac?: number; sticker?: ResourceOptions["sticker"];
  },
): SVGGElement {
  const { at, h, shape } = o;
  const g = svgEl(parent, "g", { class: o.cls ?? o.kind });
  const b = { ...at, w: shape.w, d: shape.d, h, kind: o.kind };
  drawShadow(g, { ...b, ring: moved(shape.ring, at.x, at.y) });
  drawSolid(g, { ring: moved(shape.ring, at.x, at.y), z: at.z, h, kind: o.kind, ...(o.bands ? { bands: o.bands } : {}) });
  if (o.marks?.length) drawMark(g, o.marks.map((m) => moved(m, at.x, at.y)), at.z + h);
  if (o.icon) drawTopIcon(g, o.icon, b, o.iconFrac ?? ICON_FRAC);
  if (o.sticker) {
    // The outline's own leftmost or rightmost point, as seen: a disc has no corner.
    const side = o.sticker.offset[0] < 0 ? -1 : 1;
    const [px, py] = shape.ring.reduce((best, p) => ((p[0] - p[1]) * side > (best[0] - best[1]) * side ? p : best));
    const { title, sub, offset, alts, anchor = [at.x + px, at.y + py, at.z + h] } = o.sticker;
    drawSticker(g, iso(...anchor), offset, title, sub, alts);
  }
  return g;
}

/** Ribs on a container, this far apart (tiles). */
const RIB = 0.2;
/** A container is squarer than other blocks, as a shipping container is, but not sharp (tiles). */
const CONTAINER_RADIUS = 0.08;

/**
 * A container: a block with ribbed sides, like a shipping container, so it is known by its form and not by its colour.
 * Takes what `resource` takes, without a kind or an icon; its sticker names it.
 */
export function container(parent: SVGGElement, o: { at: At; size: Size; cls?: string; sticker?: ResourceOptions["sticker"] }): SVGGElement {
  const g = resource(parent, { kind: "container", cls: o.cls ?? "container", at: o.at, size: o.size, radius: CONTAINER_RADIUS, ...(o.sticker ? { sticker: o.sticker } : {}) });
  const { x, y, z } = o.at;
  const { w, d, h } = o.size;
  const [lo, hi] = [z + h * 0.14, z + h * 0.86];
  const even = (len: number): number[] => {
    const n = Math.max(2, Math.round(len / RIB));
    return Array.from({ length: n - 1 }, (_, i) => ((i + 1) * len) / n);
  };
  const line = (a: Pt, b: Pt) => `M${r2(a[0])} ${r2(a[1])}L${r2(b[0])} ${r2(b[1])}`;
  const ribs = [...even(w).map((k) => line(iso(x + k, y + d, lo), iso(x + k, y + d, hi))), ...even(d).map((k) => line(iso(x + w, y + k, lo), iso(x + w, y + k, hi)))];
  const path = svgEl(g, "path", { class: "ribs", d: ribs.join("") });
  g.querySelector(":scope > .box")!.after(path);
  return g;
}

/** A rim line inside the edge of a slab's top: it makes the slab a tray that things stand in (a Pod seen from inside). */
export function rim(parent: SVGGElement, b: At & Size, inset = 0.16): void {
  const ring = plate({ x: b.x + inset, y: b.y + inset, z: b.z + b.h, w: b.w - 2 * inset, d: b.d - 2 * inset }, Math.max(0, cornerRadius(b.w, b.d) - inset / 2));
  const path = svgEl(parent, "path", { class: "rim", d: ringPath(ring) });
  parent.querySelector(":scope > .box")!.after(path);
}

/** A glyph on a top face, in ink: plan rings in tiles, placed at `at` (outlines.ts slotsGlyph, loopGlyph). */
export function glyph(parent: SVGGElement, rings: Ring[], at: At): void {
  drawMark(parent, rings.map((r) => moved(r, at.x, at.y)), at.z).classList.add("mark--ink");
  const label = parent.querySelector(":scope > .sticker");
  if (label) parent.appendChild(label); // the sticker stays on top
}

/**
 * A door on a block's left face (the y+d side, the one that faces the viewer's left): an arch `w` wide and `h` tall,
 * `x` tiles along the face from its left end, filled in edge. `at` and `d` are the block's own. Draw it after the
 * block, into the same actor. Declares nothing: it lies inside the block's face.
 */
export function door(parent: SVGGElement, o: { at: At; d: number; x: number; w: number; h: number }): SVGGElement {
  const g = svgEl(parent, "g", { class: "door" });
  const r = o.w / 2;
  // Projected point by point, not by a matrix: in tiles, two decimals would leave the arch visibly stepped.
  // It stands on a sill, so it never cuts the block's own outline.
  const sill = 0.05;
  const on = (u: number, v: number) => iso(o.at.x + u, o.at.y + o.d, o.at.z + v);
  const arch = Array.from({ length: 33 }, (_, i) => {
    const a = Math.PI - (Math.PI * i) / 32;
    return on(o.x + r + r * Math.cos(a), o.h - r + r * Math.sin(a));
  });
  svgEl(g, "path", { d: ringPath([on(o.x, sill), ...arch, on(o.x + o.w, sill)]) });
  return g;
}

/**
 * What a chip is, told apart by its outline (outlines.ts): `token` (a credential: a key), `identity` (who is calling: a
 * card with a head and shoulders) and `tag` (a label, a taint, a badge: a luggage tag).
 */
export const CHIP_LOOKS = ["token", "identity", "tag"] as const;
export type ChipLook = (typeof CHIP_LOOKS)[number];

/** A chip's thickness in tiles. */
export const CHIP_H = 0.1;

const CHIP_SHAPES: Record<ChipLook, () => { ring: Ring; marks: Ring[]; w: number; d: number }> = {
  token: () => {
    const k = key();
    return { ...k, marks: [k.hole] };
  },
  identity: badge,
  tag: () => {
    const t = tag();
    return { ...t, marks: [t.hole] };
  },
};

/** A chip's footprint in tiles, for placing it on or beside another actor. */
export const chipSize = (look: ChipLook): { w: number; d: number; h: number } => {
  const { w, d } = CHIP_SHAPES[look]();
  return { w, d, h: CHIP_H };
};

/**
 * A chip: a small flat thing another actor carries, wears or hands over, in a group of its own (`chip chip--<look>`)
 * that is usually the actor (a token travels). A token is of the `credential` kind (gold), the others of the `chip`
 * kind (white); both are light in both themes, so a chip stands out against the ground and the blocks. It carries no
 * text of its own: its word, when it has one, is its sticker. The sticker's leader starts at the chip's back corner
 * unless it names an anchor, so its dot does not cover the chip's shape. Declares what `solid` declares.
 */
export function chip(
  parent: SVGGElement,
  o: { look: ChipLook; at: At; cls?: string; sticker?: ResourceOptions["sticker"] },
): SVGGElement {
  const shape = CHIP_SHAPES[o.look]();
  const { at } = o;
  const sticker = o.sticker && { anchor: [at.x + shape.w * 0.85, at.y + shape.d * 0.15, at.z + CHIP_H] as Pt3, ...o.sticker };
  return solid(parent, {
    kind: o.look === "token" ? "credential" : "chip",
    cls: ["chip", `chip--${o.look}`, o.cls].filter(Boolean).join(" "),
    at, h: CHIP_H, shape, marks: shape.marks, ...(sticker ? { sticker } : {}),
  });
}

/* ---------------------------------------------------------------- before Kubernetes: programs, systems, sockets, time */

/** The side a socket faces, and so the side its plug comes in from: x (right-down) or y (left-down). */
export type Facing = "x" | "y";
/** A socket's plate: how far it stands out of its block, how wide and how tall it is; and its two slots (tiles). */
export const SOCKET = { deep: 0.24, wide: 1.2, h: 0.62 } as const;
const SLOT = { wide: 0.13, h: 0.26, z: 0.25, at: [0.36, 0.71], reach: 0.4 } as const;

/**
 * A program that is not a Kubernetes object (a process, a client, `kubectl`): a block with a window on its top. It has no
 * icon, and its sticker says which program it is. With `plug` it has two prongs, on the side towards a `socket` that
 * faces that way; `plugged` hides them once they are in.
 */
export function app(parent: SVGGElement, o: { at: At; size: Size; plug?: Facing; cls?: string; sticker?: ResourceOptions["sticker"] }): SVGGElement {
  const { at, size, plug } = o;
  const g = resource(parent, { kind: "app", cls: o.cls ?? "app", at, size, ...(o.sticker ? { sticker: o.sticker } : {}) });
  const s = Math.min(size.w, size.d) * 0.74;
  glyph(g, windowGlyph(s), { x: at.x + (size.w - s) / 2, y: at.y + (size.d - s * 0.86) / 2, z: at.z + size.h });
  if (plug) {
    const prongs = svgEl(g, "g", { class: "prongs" });
    const side = ((plug === "x" ? size.d : size.w) - SOCKET.wide) / 2;
    for (const k of SLOT.at) {
      const [x, y] = plug === "x" ? [at.x - SLOT.reach, at.y + side + k] : [at.x + side + k, at.y - SLOT.reach];
      const [w, d] = plug === "x" ? [SLOT.reach, SLOT.wide] : [SLOT.wide, SLOT.reach];
      drawBox(prongs, { kind: "chip", x, y, z: at.z + SLOT.z, w, d, h: SLOT.h, radius: 0 });
    }
    g.querySelector(":scope > .box")!.before(prongs); // behind the block they come out of
  }
  return g;
}

/** Whether a program's prongs are in a socket (hidden) or out. */
export function plugged(el: SVGGElement, on: boolean): void {
  el.querySelector(":scope > .prongs")!.setAttribute("opacity", on ? "0" : "1");
}

/**
 * What other things stand on and share: an operating system or a kernel. A flat slab with a groove round it and a gear
 * at `gear` (tiles from its back corner), where nothing stands on it.
 */
export function layer(
  parent: SVGGElement,
  o: { at: At; size: Size; cls?: string; gear?: { x: number; y: number; size: number }; sticker?: ResourceOptions["sticker"] },
): SVGGElement {
  const { at, size } = o;
  const g = resource(parent, { kind: "layer", cls: o.cls ?? "layer", at, size, ...(o.sticker ? { sticker: o.sticker } : {}) });
  const mid = at.z + size.h * 0.5;
  const groove = skirt({ ...at, ...size }, cornerRadius(size.w, size.d), mid - 0.015, mid + 0.015);
  g.querySelector(":scope > .box")!.after(svgEl(g, "path", { class: "groove", d: ringPath(groove) }));
  if (o.gear) glyph(g, gearGlyph(o.gear.size), { x: at.x + o.gear.x, y: at.y + o.gear.y, z: at.z + size.h });
  return g;
}

/** A physical server: a machine (the node's grey) with a front panel, two lights and a row of vents on its left face. */
export function server(parent: SVGGElement, o: { at: At; size: Size; cls?: string; sticker?: ResourceOptions["sticker"] }): SVGGElement {
  const { at, size } = o;
  const g = resource(parent, { kind: "node", cls: o.cls ?? "server", at, size, ...(o.sticker ? { sticker: o.sticker } : {}) });
  const on = (u: number, v: number) => iso(at.x + u, at.y + size.d, at.z + v);
  const slot = (u: number, w: number, lo: number, hi: number) => ringPath([on(u, size.h * lo), on(u + w, size.h * lo), on(u + w, size.h * hi), on(u, size.h * hi)]);
  const lights = [0.4, 0.62].map((u) => slot(u, 0.12, 0.38, 0.68));
  const vents = Array.from({ length: 6 }, (_, i) => slot(size.w - 1.35 + i * 0.17, 0.07, 0.24, 0.78));
  g.querySelector(":scope > .box")!.after(svgEl(g, "path", { class: "mark", d: [...lights, ...vents].join("") }));
  return g;
}

/** A laptop's screen: how thick it is and how high it stands (tiles). */
const SCREEN = { d: 0.14, h: 1.5 } as const;

/** The reader's own computer: a machine (the node's grey) with a raised screen along its back edge and a touchpad. */
export function laptop(parent: SVGGElement, o: { at: At; size: Size; cls?: string; sticker?: ResourceOptions["sticker"] }): SVGGElement {
  const { at, size } = o;
  const g = svgEl(parent, "g", { class: o.cls ?? "laptop" });
  drawShadow(g, { ...at, ...size });
  drawBox(g, { ...at, ...size, kind: "node" });
  const top = at.z + size.h;
  drawBox(g, { x: at.x + 0.1, y: at.y + 0.04, z: top, w: size.w - 0.2, d: SCREEN.d, h: SCREEN.h, kind: "node", radius: 0.05 });
  const on = (u: number, v: number) => iso(at.x + u, at.y + 0.04 + SCREEN.d, top + v);
  const glass = ringPath([on(0.28, 0.16), on(size.w - 0.28, 0.16), on(size.w - 0.28, SCREEN.h - 0.16), on(0.28, SCREEN.h - 0.16)]);
  svgEl(g, "path", { class: "mark", d: glass });
  if (o.sticker) {
    const { title, sub, offset, alts, anchor = cornerOf({ ...at, ...size }, offset) } = o.sticker;
    drawSticker(g, iso(...anchor), offset, title, sub, alts);
  }
  return g;
}

/** One layer of an image: a flat tile. The app's own layer (`top`) has the window that every program has. */
export function imageLayer(parent: SVGGElement, o: { at: At; size: Size; top?: boolean; cls?: string; sticker?: ResourceOptions["sticker"] }): SVGGElement {
  const { at, size } = o;
  const g = resource(parent, { kind: "storage", cls: o.cls ?? "image-layer", at, size, ...(o.sticker ? { sticker: o.sticker } : {}) });
  const side = Math.min(size.w, size.d) * 0.6;
  if (o.top) glyph(g, windowGlyph(side), { x: at.x + (size.w - side) / 2, y: at.y + (size.d - side) / 2, z: at.z + size.h });
  return g;
}

/** The layers of an image, bottom first: `size.h` is one layer's, and `gap` the space between two. */
export const imageLayers = ({ x, y, z }: At, { w, d, h }: Size, gap: number): (At & Size)[] => [0, 1, 2].map((i) => ({ x, y, z: z + i * (h + gap), w, d, h }));

/** A container image: three layers in one stack, the app on top. */
export function image(parent: SVGGElement, o: { at: At; size: Size; gap?: number; cls?: string; sticker?: ResourceOptions["sticker"] }): SVGGElement {
  const g = svgEl(parent, "g", { class: o.cls ?? "image" });
  imageLayers(o.at, o.size, o.gap ?? 0.05).forEach((b, i) => imageLayer(g, { at: b, size: o.size, top: i === 2, ...(i === 2 && o.sticker ? { sticker: o.sticker } : {}) }));
  return g;
}

/** Where images are stored: a storage block with a row of drawers on its left face. */
export function registry(parent: SVGGElement, o: { at: At; size: Size; cls?: string; sticker?: ResourceOptions["sticker"] }): SVGGElement {
  const { at, size } = o;
  const g = resource(parent, { kind: "storage", cls: o.cls ?? "registry", at, size, ...(o.sticker ? { sticker: o.sticker } : {}) });
  const on = (u: number, v: number) => iso(at.x + u, at.y + size.d, at.z + size.h * v);
  const n = 4;
  const wide = (size.w - 0.5) / n;
  const line = (points: Pt[]) => points.map(([x, y], i) => `${i ? "L" : "M"}${r2(x)} ${r2(y)}`).join("");
  const drawers = Array.from({ length: n }, (_, i) => {
    const [a, b] = [0.25 + i * wide + 0.05, 0.25 + (i + 1) * wide - 0.05];
    const mid = (a + b) / 2;
    return line([on(a, 0.2), on(b, 0.2), on(b, 0.82), on(a, 0.82)]) + "Z" + line([on(mid - 0.1, 0.55), on(mid + 0.1, 0.55)]);
  });
  g.querySelector(":scope > .box")!.after(svgEl(g, "path", { class: "ribs", d: drawers.join("") }));
  return g;
}

/**
 * A white card with a sign (outlines.ts CARD_SIGNS), 1 by 1 tiles: a thing of the operating system that a program sees,
 * shares or is held to (its files, the process list, the network, the CPU and memory, a limit).
 */
export function card(parent: SVGGElement, o: { sign: CardSign; at: At; cls?: string; sticker?: ResourceOptions["sticker"] }): SVGGElement {
  const shape = cardSign(o.sign);
  return solid(parent, { kind: "chip", cls: ["card", `card--${o.sign}`, o.cls].filter(Boolean).join(" "), at: o.at, h: CHIP_H, shape, marks: shape.marks, ...(o.sticker ? { sticker: o.sticker } : {}) });
}

/** A sticker in a group of its own: the name of a block that stays on stage while its name comes and goes. */
export function caption(parent: SVGGElement, o: { title: string; sub?: string[]; anchor: Pt3; offset: Pt }): SVGGElement {
  const g = svgEl(parent, "g", { class: "caption" });
  drawSticker(g, iso(...o.anchor), o.offset, o.title, o.sub);
  return g;
}

/** A virtual machine: a machine (the node's grey) seen from inside, whose dashed rim says that it is not hardware. */
export function machine(parent: SVGGElement, o: { at: At; size: Size; cls?: string; sticker?: ResourceOptions["sticker"] }): SVGGElement {
  const g = resource(parent, { kind: "node", cls: o.cls ?? "machine", at: o.at, size: o.size, ...(o.sticker ? { sticker: o.sticker } : {}) });
  rim(g, { ...o.at, ...o.size }, 0.1);
  g.querySelector(":scope > .rim")!.classList.add("rim--dashed");
  return g;
}

/**
 * Where a part plugs in (an interface: CRI, CNI, CSI): a white outlet with two slots, on the side of a block. Empty, its
 * slots show; filled, a part stands against it (`app` with `plug`, `SOCKET.deep` tiles further on, `plugged`).
 */
export function socket(parent: SVGGElement, o: { at: At; facing?: Facing; cls?: string; sticker?: ResourceOptions["sticker"] }): SVGGElement {
  const { at, facing = "x" } = o;
  const { deep, wide, h } = SOCKET;
  const size = facing === "x" ? { w: deep, d: wide, h } : { w: wide, d: deep, h };
  const g = resource(parent, { kind: "chip", cls: o.cls ?? "socket", at, size, radius: 0.05, ...(o.sticker ? { sticker: o.sticker } : {}) });
  const on = (u: number, v: number) => (facing === "x" ? iso(at.x + deep, at.y + u, at.z + v) : iso(at.x + u, at.y + deep, at.z + v));
  const slots = SLOT.at.map((k) => ringPath([on(k, SLOT.z), on(k + SLOT.wide, SLOT.z), on(k + SLOT.wide, SLOT.z + SLOT.h), on(k, SLOT.z + SLOT.h)]));
  g.querySelector(":scope > .box")!.after(svgEl(g, "path", { class: "mark", d: slots.join("") }));
  return g;
}

/** A timeline's bar: its width and thickness, and the size of a point in time (tiles). */
const TIME = { d: 0.34, h: 0.1, stop: 0.62, peg: 0.24 } as const;

/**
 * A bar along x with points in time. A point not reached yet is an empty ring on the bar; one that is reached is a raised
 * white disc with its sticker (`timelineTo`). `stops` are tiles from the bar's start.
 */
export function timeline(
  parent: SVGGElement,
  o: { at: At; length: number; stops: { x: number; sticker?: ResourceOptions["sticker"] }[]; cls?: string },
): SVGGElement {
  const { x, y, z } = o.at;
  const g = resource(parent, { kind: "layer", cls: o.cls ?? "timeline", at: o.at, size: { w: o.length, d: TIME.d, h: TIME.h } });
  const at = (k: number, size: number): At => ({ x: x + k - size / 2, y: y + TIME.d / 2 - size / 2, z: z + TIME.h });
  for (const s of o.stops) {
    solid(g, { kind: "layer", cls: "stop", at: { ...at(s.x, TIME.stop), z }, h: TIME.h + 0.02, shape: { ring: disc(TIME.stop), w: TIME.stop, d: TIME.stop }, marks: [moved(disc(TIME.stop * 0.6), TIME.stop * 0.2, TIME.stop * 0.2)] });
  }
  for (const s of o.stops) {
    solid(g, { kind: "chip", cls: "stop-reached", at: at(s.x, TIME.stop), h: TIME.peg, shape: { ring: disc(TIME.stop), w: TIME.stop, d: TIME.stop }, ...(s.sticker ? { sticker: s.sticker } : {}) });
  }
  return g;
}

/** Shows the first `n` points of a timeline as reached, the rest as still to come. */
export function timelineTo(el: SVGGElement, n: number): void {
  el.querySelectorAll<SVGGElement>(":scope > .stop-reached").forEach((s, i) => s.setAttribute("opacity", i < n ? "1" : "0"));
}

/**
 * How a link reads, each its own line in scene.css: `owner` (an owner to what it owns: dotted ink), `selector` (a
 * selector to what it matches: dashed, thinner), `mount` (a volume or config to the Pod that mounts it: solid),
 * `call` (who sends a request to whom: a thin solid line that ends in an arrowhead at the receiver).
 */
export const LINK_STYLES = ["owner", "selector", "mount", "call"] as const;
export type LinkStyle = (typeof LINK_STYLES)[number];

/**
 * A link from `from` to `to` (tiles), through `via` when given (one bend, or several in order, to go round a block),
 * straight otherwise: a `<style>-link` path (`owner` when
 * left out) in a group of its own (class `cls`, "link" by default) appended to `parent`, which is usually the actor.
 * Declares its points.
 */
export function link(parent: SVGGElement, from: Pt3, to: Pt3, o: { style?: LinkStyle; via?: Pt3 | Pt3[]; cls?: string } = {}): SVGGElement {
  const g = svgEl(parent, "g", { class: o.cls ?? "link" });
  const via = o.via ?? ([0, 1, 2].map((k) => (from[k]! + to[k]!) / 2) as Pt3);
  const bends = (typeof via[0] === "number" ? [via] : via) as Pt3[];
  const path = drawLink(g, iso(...from), bends.map((p) => iso(...p)), iso(...to), o.style ?? "owner");
  if (o.style === "call") {
    // The head is drawn on screen, not on the plane, so it is the same arrow whichever way the call runs.
    const [tip, last] = [iso(...to), iso(...(bends.at(-1) ?? from))];
    const n = Math.hypot(tip[0] - last[0], tip[1] - last[1]) || 1;
    const [ux, uy] = [(tip[0] - last[0]) / n, (tip[1] - last[1]) / n];
    const on = (back: number, side: number): Pt => [tip[0] - ux * back - uy * side, tip[1] - uy * back + ux * side];
    // The line stops inside the head, so its round end never shows past the tip.
    path.setAttribute("d", `M${[iso(...from), ...bends.map((p) => iso(...p)), on(8, 0)].map((p) => `${num2(p[0])} ${num2(p[1])}`).join("L")}`);
    svgEl(g, "path", { class: "call-head", d: ringPath(soften([on(0, 0), on(13, 5.5), on(10.5, 0), on(13, -5.5)], 1.6)) });
  }
  return g;
}

/** An owner link (`link` in the `owner` style): from an owner to what it owns. */
export function ownerLink(parent: SVGGElement, from: Pt3, to: Pt3, o: { via?: Pt3; cls?: string } = {}): SVGGElement {
  return link(parent, from, to, { ...o, style: "owner" });
}

/**
 * The ground grid on z 0: a line along y at every whole x from x0 to x1, and one along x at every whole step from y0
 * up to y1, each running the extent's full length. One path of separate segments (not a pattern, and not one element
 * per line): the stage's edge fade strokes it with a gradient (client/lesson/stage/fade.ts edgeFade), and WebKit pays
 * for a gradient stroke once per element on every repaint. As 144 `<line>`s lesson 4.4 dropped about one frame in
 * seven on iOS Safari while a step played; as one path it drops none. Declares nothing: the camera frames the
 * objects, not the floor.
 */
export function floor(parent: SVGGElement, e: { x0: number; y0: number; x1: number; y1: number }): SVGGElement {
  const g = svgEl(parent, "g", { class: "ground" });
  let d = "";
  const line = (a: Pt, b: Pt) => {
    d += `M${r2(a[0])} ${r2(a[1])}L${r2(b[0])} ${r2(b[1])}`;
  };
  for (let i = e.x0; i <= e.x1; i++) line(iso(i, e.y0, 0), iso(i, e.y1, 0));
  for (let j = e.y0; j <= e.y1; j++) line(iso(e.x0, j, 0), iso(e.x1, j, 0));
  svgEl(g, "path", { class: "ground-grid", d });
  return g;
}

/* ---------------------------------------------------------------- Pods */

/** The Pod block every lesson uses (tiles): a little deeper than wide, about as tall as wide. */
export const POD_SIZE = { w: 0.88, d: 0.88 * 1.2, h: 0.86 };

/**
 * The lifecycle states a Pod's status face shows, each by its light and its ring, never hue alone. `absent` is a Pod
 * that does not exist (render hides it: opacity 0); `pending` is accepted but not yet placed or started (hollow light,
 * dashed ring); `starting` is created but not ready (amber light, dashed ring); `ready` passes its readiness probe
 * (green light, solid ring); `terminating` is shutting down (hollow light, dotted ring, struck through, muted faces);
 * `succeeded` ran to completion (a solid ink dot, solid ring, muted faces); `failed` ended in error (red light, solid
 * ring, crossed out with both strikes). Colours and ink are scene.css's, keyed on `data-status` and the Pod's
 * `.is-terminating`, `.is-done` and `.is-failed`.
 */
export type PodStatus = "absent" | "pending" | "starting" | "ready" | "terminating" | "succeeded" | "failed";

/** A Pod's resting opacity in each state, for a lesson's `view` and `render` (a terminating Pod fades back). */
export const POD_OPACITY: Record<PodStatus, number> = {
  absent: 0,
  pending: 1,
  starting: 1,
  ready: 1,
  terminating: TERMINATING_OPACITY,
  succeeded: 1,
  failed: 1,
};

/**
 * A Pod: a `resource` with the Pod icon and its status face, a group of its own (class `cls`, "pod" by default) that is
 * usually the actor. Stand it in a slot (`slots(...).at(i)`). `kind` colours it ("pod", or "pod-alt" for one that
 * differs from its neighbours, such as another version); `mark` draws a marker under it (a Service's traffic marker);
 * `sticker` labels it, as `resource`'s does; `id` is written as `data-pod`. The face lies on the front (left) face,
 * inside its edges: the status ring, the status light (which pops about its own centre, scene.css) and the two strikes
 * (`strike` rising, `strike-back` falling: one strikes a terminating Pod through, both cross a failed one out), each
 * on a casing (`strike-casing`, `strike-back-casing`; both casings under both strikes, so an X reads as one mark).
 * A lesson that looks inside one Pod draws it as a low slab (`size`) its containers stand on, with `icon` in a corner.
 * Declares what `resource` declares (the face lies inside the box). Set its state with `podStatus`.
 */
export function pod(
  parent: SVGGElement,
  o: {
    kind: BoxKind; at: At; cls?: string; size?: Size; mark?: { pad: number; cls: string }; id?: string; sticker?: ResourceOptions["sticker"];
    /** Where the Pod icon lies on a Pod drawn as a slab that holds its containers; centred when left out. */
    icon?: { at: { x: number; y: number }; size: number };
  },
): SVGGElement {
  const { at, size = POD_SIZE } = o;
  const icon = o.icon ? { id: "pod" as const, ...o.icon } : ("pod" as const);
  const g = resource(parent, { kind: o.kind, cls: o.cls ?? "pod", at, size, icon, mark: o.mark, sticker: o.sticker });
  if (o.kind === "pod-alt") {
    // A band round its foot, so the Pod that differs is told apart by more than its hue.
    const ring = skirt({ ...at, ...size }, cornerRadius(size.w, size.d), at.z + size.h * 0.07, at.z + size.h * 0.17);
    g.querySelector(":scope > .box")!.after(svgEl(g, "path", { class: "band", d: ringPath(ring) }));
  }
  // Face units run along +x and up from the face's bottom-left corner.
  const face = svgEl(g, "g", { class: "pod-face", transform: `matrix(${faceMatrix(at.x, at.y, at.z, size.d).map(r2).join(" ")})` });
  const [cx, cy] = [r2(size.w / 2), r2(size.h / 2)];
  // In proportion to the Pod, and on a low slab never taller than the face.
  const ring = Math.min(size.w * 0.24, size.h * 0.4);
  svgEl(face, "circle", { class: "status-ring", cx, cy, r: r2(ring) });
  svgEl(face, "circle", { class: "status-light", cx, cy, r: r2(ring * 0.57) });
  const rising = { x1: 0.12, y1: r2(size.h - 0.12), x2: r2(size.w - 0.12), y2: 0.12 };
  const falling = { x1: 0.12, y1: 0.12, x2: r2(size.w - 0.12), y2: r2(size.h - 0.12) };
  svgEl(face, "line", { class: "strike-casing", ...rising });
  svgEl(face, "line", { class: "strike-back-casing", ...falling });
  svgEl(face, "line", { class: "strike", ...rising });
  svgEl(face, "line", { class: "strike-back", ...falling });
  if (o.id !== undefined) g.dataset.pod = o.id;
  return g;
}

/**
 * Shows a Pod's state (render calls it, with the opacity from POD_OPACITY): `data-state`, the face's `data-status`, and
 * `.is-terminating`, `.is-done` (succeeded) or `.is-failed` while the Pod is in that state.
 */
export function podStatus(el: SVGGElement, state: PodStatus): void {
  el.dataset.state = state;
  el.classList.toggle("is-terminating", state === "terminating");
  el.classList.toggle("is-done", state === "succeeded");
  el.classList.toggle("is-failed", state === "failed");
  for (const part of el.querySelectorAll(".status-light, .status-ring")) part.setAttribute("data-status", state);
}

/* ---------------------------------------------------------------- stamp */

/**
 * A stamp centred on `at` (tiles), tilted `tilt` degrees (clockwise positive, as SVG rotates): a rounded face, an
 * inner rule and its text. Its width fits `text` at the stamp's 16px type, 72 at least, so draw it with the widest
 * text it will show (render then writes the real one with `stampText`). `template` (e.g. "rev {n}") is kept as
 * `data-template`. Declares the tilted face's corners (its rule and text lie inside).
 */
export function stamp(parent: SVGGElement, o: { at: Pt3; text: string; template?: string; tilt?: number }): SVGGElement {
  const { tilt = -8 } = o;
  const g = svgEl(parent, "g", { class: "stamp" });
  const [cx, cy] = iso(...o.at);
  const width = Math.max(o.text.length * 16 * 0.62 + 24, 72);
  const body = svgEl(g, "g", { class: "stamp-body" });
  const inner = svgEl(body, "g", { class: "stamp-tilt", transform: `rotate(${tilt} ${r2(cx)} ${r2(cy)})` });
  const a = (tilt * Math.PI) / 180;
  const turn = ([x, y]: Pt): Pt => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  const [hw, hh] = [r2(width) / 2, 17];
  declare(g, { object: rectOf([turn([-hw, -hh]), turn([hw, -hh]), turn([hw, hh]), turn([-hw, hh])]) });
  svgEl(inner, "rect", { class: "stamp-face", x: r2(cx - width / 2), y: r2(cy - 17), width: r2(width), height: 34, rx: 6 });
  svgEl(inner, "rect", { class: "stamp-inner", x: r2(cx - width / 2 + 4), y: r2(cy - 13), width: r2(width - 8), height: 26, rx: 4 });
  svgEl(inner, "text", { class: "stamp-text", x: r2(cx), y: r2(cy + 6), "text-anchor": "middle" }).textContent = o.text;
  if (o.template !== undefined) g.dataset.template = o.template;
  return g;
}

/** Writes a stamp's text: its `data-template` with each `{key}` replaced by `values[key]`. */
export function stampText(el: SVGGElement, values: Record<string, string | number>): void {
  const text = el.querySelector(".stamp-text");
  if (text) text.textContent = (el.dataset.template ?? "").replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m));
}

/* ---------------------------------------------------------------- list sticker */

/** `lines` padded with empty strings (or cut) to `n`: a list sticker's sub lines, as `view` reports them. */
export const padLines = (lines: readonly string[], n: number): string[] => Array.from({ length: n }, (_, k) => lines[k] ?? "");

/**
 * A sticker that lists up to `lines` sub lines (a Service's addresses), drawn at `anchor` (tiles) and `offset` with
 * `lines` copies of `widest`, so it is as wide as its widest list. The camera frames it at that size whatever it lists
 * (it declares the full list, and a hidden `.sticker-room` rect keeps the room), so a line arriving mid-step has room to
 * show. `cls` is added to its class. `fillList` writes the lines and fits the box's height to those in use.
 */
export function listSticker(
  parent: SVGGElement,
  o: { anchor: Pt3; offset: Pt; title: string; lines: number; widest: string; cls?: string },
): SVGGElement {
  const g = drawSticker(parent, iso(...o.anchor), o.offset, o.title, padLines([], o.lines).fill(o.widest));
  if (o.cls) g.classList.add(o.cls);
  for (const rect of g.querySelectorAll<SVGRectElement>(".sticker-face, .sticker-shadow")) rect.dataset.height = rect.getAttribute("height") ?? "";
  const at = (sel: string, k: string) => Number(g.querySelector(sel)!.getAttribute(k));
  const [x0, y0] = [at(".sticker-face", "x"), at(".sticker-face", "y")];
  const [x1, y1] = [at(".sticker-shadow", "x") + at(".sticker-shadow", "width"), at(".sticker-shadow", "y") + at(".sticker-shadow", "height")];
  svgEl(g, "rect", { class: "sticker-room", x: x0, y: y0, width: x1 - x0, height: y1 - y0, fill: "none", visibility: "hidden" });
  return g;
}

/**
 * Writes a list sticker's lines (missing ones empty) and fits its box (face and shadow) to them (`fitList`). Idempotent.
 */
export function fillList(sticker: Element, lines: readonly string[]): void {
  [...sticker.querySelectorAll(".sticker-sub")].forEach((t, k) => (t.textContent = lines[k] ?? ""));
  fitList(sticker);
}

/**
 * Fits a list sticker's box to the lines it shows now: as tall as they need (a title alone when it lists nothing) and as
 * wide as the widest of them. The top edge and the edge on the anchor's side stay where they were drawn; the leader ends
 * at the middle of the box as it is. The room of the full list is kept by its hidden `.sticker-room`.
 */
export function fitList(sticker: Element): void {
  const layout = stickerLayoutOf(sticker);
  const faces = [...sticker.querySelectorAll<SVGRectElement>(".sticker-face[data-height], .sticker-shadow[data-height]")];
  const face = faces.find((r) => r.classList.contains("sticker-face"));
  const room = sticker.querySelector(".sticker-room");
  if (!layout || !face || !room) return;
  const lines = [...sticker.querySelectorAll(".sticker-sub")].map((t) => t.textContent ?? "").filter(Boolean);
  const height = stickerHeight(lines.length);
  const full = Number(room.getAttribute("width")) - STICKER.shadow;
  const width = Math.min(full, stickerWidth(layout.title, lines, currentStickerFonts()));
  const x = Number(room.getAttribute("x")) + (layout.offset[0] < 0 ? full - width : 0);
  for (const rect of faces) {
    rect.setAttribute("height", String(height));
    rect.setAttribute("width", num2(width));
    rect.setAttribute("x", num2(x + (rect === face ? 0 : STICKER.shadow)));
  }
  for (const t of sticker.querySelectorAll(".sticker-title, .sticker-sub")) t.setAttribute("x", num2(x + STICKER.pad));
  const line = sticker.querySelector<SVGLineElement>("line");
  if (!line) return;
  const [x2, y2] = [num2(layout.anchor[0] + layout.offset[0]), num2(Number(face.getAttribute("y")) + height / 2)];
  line.dataset.x2 = x2;
  line.dataset.y2 = y2;
  if (face.hasAttribute("transform")) return; // a moved box's leader is slideSticker's
  line.setAttribute("x2", x2);
  line.setAttribute("y2", y2);
}

/** A bead's radius (screen units) and the share of its trip over which it fades in. */
const BEAD_R = 4;
const BEAD_FADE = 0.15;
/** The shortest bead interval: one frame. A shorter `every` would make the emitter's runs end at once, back to back. */
const MIN_EVERY = 16;

/**
 * Beads along `route` (tiles), one every `every` ms (at least one frame), at `speed` tiles per second, each a `.bead`
 * circle in `parent` (before `before` when given, so it passes under what follows: pass the first actor to keep beads
 * under the actors; last otherwise) that leaves at the route's end. Runs on the scene's loop (a lesson's `effects`
 * hook passes `fx.loop`), so the beads stop with the scene, and a jump ends them; `stop()` ends them earlier. Each bead
 * leaves the loop when it leaves the route (Loop.forget), so a flow that runs for an hour holds only the beads on
 * screen. Under reduced motion (`reduced`, read before every bead) nothing is sent and no frame is requested: the
 * emitter listens for a `prefers-reduced-motion` change instead of polling. `live()` is false once it has stopped, by
 * `stop()`, by its loop's end or by a jump.
 */
export function flow(
  loop: Loop,
  parent: SVGGElement,
  o: { route: Pt3[]; every: number; speed: number; reduced: () => boolean; before?: Element | null; /** Beads to send, then no more; endless when left out. */ count?: number },
): { stop(): void; live(): boolean } {
  let left = o.count ?? Infinity;
  const beads = new Set<SVGCircleElement>();
  const [first, ...rest] = o.route;
  const last = rest.at(-1);
  let stopped = !first || !last;
  const length = o.route.slice(1).reduce((n, p, i) => n + Math.hypot(...([0, 1, 2].map((k) => p[k]! - o.route[i]![k]!) as Pt3)), 0);
  const ms = (length / Math.max(o.speed, 1e-6)) * 1000;
  const every = o.every >= MIN_EVERY ? o.every : MIN_EVERY;
  if (!(o.every >= MIN_EVERY)) report(new RangeError(`flow: every ${o.every}ms is under one frame; using ${MIN_EVERY}ms`));

  const send = () => {
    const bead = svgEl(parent, "circle", { class: "bead", r: BEAD_R });
    if (o.before?.parentNode === parent) parent.insertBefore(bead, o.before);
    beads.add(bead);
    loop.snap(bead, { x: first![0], y: first![1], z: first![2], o: 0 });
    const trip: Segment = { to: { x: last![0], y: last![1], z: last![2], o: 1 }, ms, ease: EASE.linear, path: rest.slice(0, -1), opaqueBy: BEAD_FADE };
    void loop.run(bead, [trip]).then(() => {
      loop.forget(bead);
      beads.delete(bead);
      bead.remove();
    });
  };
  // The emitter is a node of its own on the loop, never drawn: each run is one interval. A run that did not reach its
  // end (halted, forgotten by a jump, or its loop destroyed) sends no more. Under reduced motion it sleeps on a media listener.
  const clock = parent.ownerDocument.createElementNS("http://www.w3.org/2000/svg", "g") as SVGGElement;
  let unlisten: (() => void) | null = null;
  const end = () => {
    stopped = true;
    unlisten?.();
    unlisten = null;
    loop.forget(clock);
    for (const bead of beads) {
      loop.forget(bead);
      bead.remove();
    }
    beads.clear();
  };
  const tick = () => {
    if (stopped || !loop.has(clock)) return end();
    if (o.reduced()) {
      if (!unlisten && typeof globalThis.matchMedia === "function") {
        const mql = globalThis.matchMedia("(prefers-reduced-motion: reduce)");
        if (typeof mql?.addEventListener === "function") {
          const onChange = () => {
            unlisten?.();
            unlisten = null;
            tick();
          };
          mql.addEventListener("change", onChange);
          unlisten = () => mql.removeEventListener("change", onChange);
        }
      }
      return;
    }
    if (left <= 0) {
      // The beads still on their way finish on their own; the emitter is done.
      stopped = true;
      loop.forget(clock);
      return;
    }
    left--;
    send();
    loop.snap(clock, { x: 0 });
    void loop.run(clock, [{ to: { x: 1 }, ms: every, ease: EASE.linear }]).then(() => {
      if (loop.has(clock) && loop.props(clock).x === 1) tick();
      else end();
    });
  };
  if (!stopped) loop.add(clock, [0, 0]);
  tick();
  return { stop: end, live: () => !stopped && loop.has(clock) };
}

/** How far a spot's plate reaches past the rectangle, in tiles. */
const SPOT_PAD = 0.18;

/**
 * A transient highlight plate under the rectangle x..x+w, y..y+d on the plane z (0 when left out): a `.spot` path that
 * fades in (growing from 0.92 about its centre), holds, and fades out over `ms` (900 by default), then is removed. It
 * goes under everything `parent` holds but the spots already lit: after the last `.spot` child, else right after its
 * floor (a `.ground` child) when it has one, else first; so a second spot paints over the first, and passing the
 * scene's root (`fx.root` in a lesson's `effects` hook) lights the ground under the actors. Under reduced motion
 * (`reduced`, as the hook's `fx.reduced`) it only fades. Runs on the scene's loop and leaves it when done; resolves
 * when it ends, is halted, a jump ends it or the loop is destroyed.
 */
export async function spot(
  loop: Loop,
  parent: SVGGElement,
  r: { x: number; y: number; w: number; d: number; z?: number },
  o: { ms?: number; reduced: () => boolean },
): Promise<void> {
  const { ms = 900 } = o;
  const z = r.z ?? 0;
  const ring = plate({ x: r.x - SPOT_PAD, y: r.y - SPOT_PAD, z, w: r.w + 2 * SPOT_PAD, d: r.d + 2 * SPOT_PAD }, cornerRadius(r.w, r.d) + SPOT_PAD);
  const el = svgEl(parent, "path", { class: "spot", d: ringPath(ring) });
  const under = [...parent.querySelectorAll(":scope > .spot")].filter((s) => s !== el).at(-1) ?? parent.querySelector(":scope > .ground");
  parent.insertBefore(el, under ? under.nextSibling : parent.firstChild);
  const reduced = o.reduced();
  loop.add(el, iso(r.x + r.w / 2, r.y + r.d / 2, z));
  loop.snap(el, { o: 0, s: reduced ? 1 : 0.92 });
  await loop.run(el, [
    { to: { o: 1, s: 1 }, ms: ms * 0.3, ease: EASE.out },
    { to: { o: 1 }, ms: ms * 0.3 },
    { to: { o: 0 }, ms: ms * 0.4, ease: EASE.inOut },
  ]);
  loop.forget(el);
  el.remove();
}
