import { caption, chip, chipSize, container, door, floor, link, lit, pod, podStatus, resource, rim, solid } from "../../../engine/builders";
import { frontOf, leftOf, rightOf, seen, type Box, type Offset } from "../../../engine/layout";
import { disc, note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 5.2 scene: the open Pod `web` of 5.1, now with the Secret `db`. Then the places where its password can be read:
 * in the Secret itself, by the people who may, and in etcd, until it is encrypted there.
 */
export interface SecretState {
  picture: "use" | "encoded" | "who" | "etcd" | "encrypted";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  use: { picture: "use" },
  encoded: { picture: "encoded" },
  who: { picture: "who" },
  etcd: { picture: "etcd" },
  encrypted: { picture: "encrypted" },
  recap: { picture: "use" },
} satisfies Record<string, SecretState>;

type Picture = SecretState["picture"];

const STORE = ["api", "etcd", "writes"];
const HOLDS: Record<Picture, readonly string[]> = {
  use: ["pod", "name-pod", "secret", "name-secret", "nginx", "volume", "mount", "to-nginx", "to-volume"],
  encoded: ["code", "decodes", "sheet"],
  who: ["reader", "maker", "guarded", "reads", "small", "makes", "gives"],
  etcd: [...STORE, "etcd-plain"],
  encrypted: [...STORE, "key", "etcd-hidden"],
};
const LIGHTS: Record<Picture, string> = { use: "secret", encoded: "sheet", who: "guarded", etcd: "etcd", encrypted: "key" };

/** The fact: the ways to read the password that the picture shows. */
const WAYS: Record<Picture, number> = { use: 2, encoded: 1, who: 2, etcd: 1, encrypted: 0 };
export const facts = (s: SecretState) => [{ id: "ways", value: WAYS[s.picture] }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const SLAB = { w: 2, d: 2, h: 0.6 };
// The Pod and its parts stand where 5.1 had them, and the Secret where its ConfigMap was.
const TRAY = seen(3.4, 0.8, { w: 4.6, d: 4.6, h: 0.45 });
const TOP = TRAY.h;
const SECRET = seen(-6.2, -1.6, SLAB);
const NGINX = seen(3.4, -1.3, { w: 1.35, d: 1.35, h: 1.15 }, TOP);
const VOLUME = seen(3.4, 3.4, { w: 1.5, d: 1.5, h: 0.4 }, TOP);

const CODE = seen(-4.6, 0, SLAB);
const PAPER = note(2);
const SHEET = seen(4.6, 0, { w: PAPER.w, d: PAPER.d, h: 0.1 });

const PERSON = chipSize("identity");
const READER = seen(-5.6, -3.4, PERSON);
const MAKER = seen(-5.6, 5.4, PERSON);
const GUARDED = seen(4.6, -3.4, SLAB);
const SMALL = seen(4.6, 5.4, { w: 2.5, d: 2.5, h: 0.35 });
const INNER = seen(4.6, 5.4, { w: 0.95, d: 0.95, h: 0.8 }, SMALL.h);

const API = seen(-4.6, 0.4, { w: 2.6, d: 2.4, h: 1.2 });
const ETCD = seen(4.8, 0.4, { w: 2.3, d: 2.3, h: 1.2 });
const KEY = chipSize("token");

/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, 0];
};

const LABEL_KEYS = ["pod", "secret", "nginx", "variable", "volume", "file", "encoded", "decoded", "plain", "reader", "mayRead", "maker", "mayMake", "api", "etcd", "hidden", "key"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  const secret = (b: Box, sub?: string, offset: Offset = [-24, -56]) =>
    resource(root, { kind: "config", at: b, size: b, icon: "secret", ...(sub === undefined ? {} : { sticker: { title: label("secret"), ...(sub ? { sub: [sub] } : {}), anchor: [b.x + 0.15, b.y + 0.15, b.h] as Pt3, offset } }) });
  const tray = (b: Box, icon: number) => {
    const g = pod(root, { kind: "pod", at: b, size: b, icon: { at: { x: 0.3, y: 0.3 }, size: icon } });
    rim(g, b);
    return g;
  };

  // The open Pod of 5.1, with the Secret in the place of the ConfigMap.
  actors.set("pod", tray(TRAY, 0.62));
  actors.set("name-pod", caption(root, { title: label("pod"), anchor: rightOf(TRAY), offset: [6, -70] }));
  actors.set("secret", secret(SECRET));
  actors.set("name-secret", caption(root, { title: label("secret"), sub: [label("encoded")], anchor: leftOf(SECRET), offset: [-10, 80] }));
  actors.set("to-nginx", link(root, [SECRET.x + SECRET.w + 0.15, SECRET.y + 0.5, 0], [NGINX.x - 0.1, NGINX.y + NGINX.d - 0.3, TOP], { style: "call", cls: "link" }));
  actors.set("to-volume", link(root, [SECRET.x + SECRET.w + 0.15, SECRET.y + SECRET.d - 0.2, 0], [VOLUME.x - 0.1, VOLUME.y + VOLUME.d - 0.3, TOP], { style: "call", cls: "link" }));
  actors.set("mount", link(root, [VOLUME.x + 0.2, VOLUME.y + 0.2, TOP], [NGINX.x + NGINX.w - 0.1, NGINX.y + NGINX.d - 0.1, TOP], { style: "mount", cls: "link" }));
  actors.set("nginx", container(root, { at: NGINX, size: NGINX, cls: "container", sticker: { title: label("nginx"), sub: [label("variable")], anchor: [NGINX.x + 0.02, NGINX.y + 0.02, TOP + NGINX.h], offset: [-30, -56] } }));
  actors.set("volume", resource(root, { kind: "storage", at: VOLUME, size: VOLUME, icon: "vol", sticker: { title: label("volume"), sub: [label("file")], anchor: frontOf(VOLUME), offset: [30, 60] } }));

  // What the Secret holds, and the same word as plain text.
  actors.set("code", secret(CODE, label("encoded"), [-20, -64]));
  actors.set("decodes", link(root, point(-2.2, 0), point(2.1, 0), { style: "call", cls: "link" }));
  actors.set("sheet", solid(root, { kind: "chip", cls: "chip", at: SHEET, h: SHEET.h, shape: PAPER, marks: PAPER.marks, sticker: { title: label("decoded"), sub: [label("plain")], anchor: [SHEET.x + 0.3, SHEET.y + 0.3, SHEET.h], offset: [20, -64] } }));

  // Two people: one may read the Secret, and the other may make a Pod that reads it.
  const person = (b: Box, title: string, sub: string, offset: Offset) => chip(root, { look: "identity", at: b, sticker: { title, sub: [sub], anchor: [b.x + 0.1, b.y + b.d - 0.1, b.h], offset } });
  actors.set("reads", link(root, point(-3.9, -3.4), point(2.2, -3.4), { style: "call", cls: "link" }));
  actors.set("makes", link(root, point(-3.9, 5.4), point(1.7, 5.4), { style: "call", cls: "link" }));
  actors.set("gives", link(root, point(4.6, -0.9), point(4.6, 1.5), { style: "call", cls: "link" }));
  actors.set("reader", person(READER, label("reader"), label("mayRead"), [-24, -84]));
  actors.set("maker", person(MAKER, label("maker"), label("mayMake"), [-16, 50]));
  actors.set("guarded", secret(GUARDED, "", [24, -46]));
  const small = tray(SMALL, 0.5);
  container(small, { at: INNER, size: INNER, cls: "container" });
  actors.set("small", small);

  // The API server writes the Secret to etcd.
  actors.set("writes", link(root, point(-1.6, 0.4), point(2.2, 0.4), { style: "call", cls: "link" }));
  const api = resource(root, { kind: "control-plane", at: API, size: API, icon: { id: "api", at: { x: 1.3, y: 1.2 }, size: 1.3 }, sticker: { title: label("api"), anchor: [API.x + API.w * 0.8, API.y + API.d, 0.2], offset: [-20, 66] } });
  door(api, { at: API, d: API.d, x: API.w * 0.33, w: API.w * 0.32, h: API.h * 0.66 });
  actors.set("api", api);
  actors.set("etcd", solid(root, { kind: "control-plane", cls: "etcd", at: ETCD, h: ETCD.h, shape: { ring: disc(ETCD.w), w: ETCD.w, d: ETCD.d }, bands: [ETCD.h * 0.34, ETCD.h * 0.68], icon: "etcd", iconFrac: 0.6 }));
  const inEtcd = { title: label("etcd"), anchor: [ETCD.x + 0.35, ETCD.y + 0.35, ETCD.h] as Pt3, offset: [10, -64] as Offset };
  actors.set("etcd-plain", caption(root, { ...inEtcd, sub: [label("plain")] }));
  actors.set("etcd-hidden", caption(root, { ...inEtcd, sub: [label("hidden")] }));
  const k = seen(-4.6, -4.4, KEY);
  actors.set("key", chip(root, { look: "token", at: k, sticker: { title: label("key"), anchor: [k.x + KEY.w * 0.6, k.y + 0.1, KEY.h], offset: [-40, -46] } }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: SecretState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: SecretState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id === "pod" || id === "small") podStatus(el, "ready");
  }
}

export const scene: SceneScript<SecretState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<SecretState>({ view }) };
