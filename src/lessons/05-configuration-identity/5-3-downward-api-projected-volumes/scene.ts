import { caption, chip, chipSize, container, floor, link, lit, pod, podStatus, resource, rim, solid } from "../../../engine/builders";
import { frontOf, rightOf, seen, type Offset } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 5.3 scene: the open Pod `web` of 5.1 and 5.2. Its settings now come from the Pod itself: its own name as a
 * variable and its labels as a file. A ConfigMap joins in the same volume, and then the volume every Pod has.
 */
export interface SelfState {
  picture: "asks" | "variable" | "file" | "projected" | "builtin";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  asks: { picture: "asks" },
  variable: { picture: "variable" },
  file: { picture: "file" },
  projected: { picture: "projected" },
  builtin: { picture: "builtin" },
  recap: { picture: "projected" },
} satisfies Record<string, SelfState>;

type Picture = SelfState["picture"];

const OPEN = ["pod", "name-pod", "nginx"];
const HOLDS: Record<Picture, readonly string[]> = {
  asks: [...OPEN, "sheet", "nginx-asks"],
  variable: [...OPEN, "sheet", "to-nginx", "nginx-knows"],
  file: [...OPEN, "sheet", "nginx-plain", "to-volume", "volume", "mount", "one-file"],
  projected: [...OPEN, "sheet", "cm", "nginx-plain", "to-volume", "cm-to-volume", "volume", "mount", "two-files"],
  builtin: [...OPEN, "nginx-plain", "volume", "mount", "key", "own-files"],
};
const LIGHTS: Record<Picture, string> = { asks: "nginx", variable: "nginx", file: "volume", projected: "volume", builtin: "volume" };

/** The fact: the files in the volume. */
const FILES: Record<Picture, number> = { asks: 0, variable: 0, file: 1, projected: 2, builtin: 3 };
export const facts = (s: SelfState) => [{ id: "files", value: FILES[s.picture] }];

/* ---------------------------------------------------------------- layout (grid tiles) */

// The Pod and its parts stand where 5.1 had them.
const TRAY = seen(3.4, 0.8, { w: 4.6, d: 4.6, h: 0.45 });
const TOP = TRAY.h;
const NGINX = seen(3.4, -1.3, { w: 1.35, d: 1.35, h: 1.15 }, TOP);
const VOLUME = seen(3.4, 3.4, { w: 1.5, d: 1.5, h: 0.4 }, TOP);
const PAPER = note(2);
const SHEET = seen(-6, -2.6, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const CM = seen(-6, 3.2, { w: 1.8, d: 1.8, h: 0.55 });
const KEY = chipSize("token");

/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, 0];
};

const LABEL_KEYS = ["pod", "nginx", "asks", "knows", "sheet", "name", "labels", "volume", "fileLabels", "fileCa", "fileToken", "fileNamespace", "cm", "cmSub"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });

  const tray = pod(root, { kind: "pod", at: TRAY, size: TRAY, icon: { at: { x: 0.3, y: 0.3 }, size: 0.62 } });
  rim(tray, TRAY);
  actors.set("pod", tray);
  actors.set("name-pod", caption(root, { title: label("pod"), anchor: rightOf(TRAY), offset: [6, -70] }));

  // What the cluster knows about the Pod, on paper.
  actors.set("sheet", solid(root, { kind: "chip", cls: "chip", at: SHEET, h: SHEET.h, shape: PAPER, marks: PAPER.marks, sticker: { title: label("sheet"), sub: [label("name"), label("labels")], anchor: [SHEET.x + 0.3, SHEET.y + 0.3, SHEET.h], offset: [-20, -60] } }));
  actors.set("cm", resource(root, { kind: "config", at: CM, size: CM, icon: "cm", sticker: { title: label("cm"), sub: [label("cmSub")], anchor: frontOf(CM), offset: [-40, 84] } }));

  actors.set("to-nginx", link(root, point(-3.9, -2.6), [NGINX.x - 0.4, NGINX.y + NGINX.d + 0.05, TOP], { style: "call", cls: "link" }));
  actors.set("to-volume", link(root, point(-4, -1.6), [VOLUME.x - 0.3, VOLUME.y + VOLUME.d - 0.35, TOP], { style: "call", cls: "link" }));
  actors.set("cm-to-volume", link(root, point(-3.8, 3.6), [VOLUME.x + 0.15, VOLUME.y + VOLUME.d + 0.12, TOP], { style: "call", cls: "link" }));
  actors.set("mount", link(root, [VOLUME.x + 0.2, VOLUME.y + 0.2, TOP], [NGINX.x + NGINX.w - 0.1, NGINX.y + NGINX.d - 0.1, TOP], { style: "mount", cls: "link" }));
  actors.set("nginx", container(root, { at: NGINX, size: NGINX, cls: "container" }));
  const top = { title: label("nginx"), anchor: [NGINX.x + 0.02, NGINX.y + 0.02, TOP + NGINX.h] as Pt3, offset: [-30, -56] as Offset };
  actors.set("nginx-plain", caption(root, top));
  actors.set("nginx-asks", caption(root, { ...top, sub: [label("asks")] }));
  actors.set("nginx-knows", caption(root, { ...top, sub: [label("knows")] }));
  actors.set("volume", resource(root, { kind: "storage", at: VOLUME, size: VOLUME, icon: "vol" }));
  const files = (...keys: LabelKey[]) => caption(root, { title: label("volume"), sub: keys.map(label), anchor: frontOf(VOLUME), offset: [30, 60] });
  actors.set("one-file", files("fileLabels"));
  actors.set("two-files", files("fileLabels", "fileCa"));
  actors.set("own-files", files("fileToken", "fileCa", "fileNamespace"));
  // One of the files in the volume every Pod has is a token.
  actors.set("key", chip(root, { look: "token", at: { x: VOLUME.x - KEY.w - 0.25, y: VOLUME.y + 0.6, z: TOP } }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: SelfState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: SelfState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id === "pod") podStatus(el, "ready");
  }
}

export const scene: SceneScript<SelfState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<SelfState>({ view }) };
