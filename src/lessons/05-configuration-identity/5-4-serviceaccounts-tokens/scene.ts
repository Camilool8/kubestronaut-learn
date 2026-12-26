import { caption, chip, chipSize, container, door, floor, link, lit, pod, podStatus, resource, rim, stamp } from "../../../engine/builders";
import { frontOf, rightOf, seen, type Offset } from "../../../engine/layout";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 5.4 scene: the open Pod `web` with the volume that 5.3 ended on. First whose identity the Pod has, then the
 * token that proves it, what the API server answers, and the Pod without a token.
 */
export interface AccountState {
  picture: "default" | "own" | "token" | "call" | "none";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  default: { picture: "default" },
  own: { picture: "own" },
  token: { picture: "token" },
  call: { picture: "call" },
  none: { picture: "none" },
  recap: { picture: "call" },
} satisfies Record<string, AccountState>;

type Picture = AccountState["picture"];

const OPEN = ["pod", "name-pod", "nginx"];
const MOUNTED = ["volume", "mount", "key"];
const HOLDS: Record<Picture, readonly string[]> = {
  default: [...OPEN, "sa-first", "is-first"],
  own: [...OPEN, "sa-first", "sa-own", "is-own"],
  token: [...OPEN, ...MOUNTED, "name-key", "api", "name-api", "gives"],
  call: [...OPEN, ...MOUNTED, "api", "api-says", "asks", "refused"],
  none: [...OPEN, "sa-own", "is-own"],
};
const LIGHTS: Record<Picture, string> = { default: "sa-first", own: "sa-own", token: "key", call: "api", none: "pod" };

/** The fact: the ServiceAccounts of the namespace. */
export const facts = (s: AccountState) => [{ id: "accounts", value: s.picture === "default" ? 1 : 2 }];

/** The last line of the manifest: a comment until the step that turns the token off. */
export const codeLines = (s: AccountState): Record<number, string> => (s.picture === "none" ? { 12: "  automountServiceAccountToken: false" } : {});

/* ---------------------------------------------------------------- layout (grid tiles) */

// The Pod and its parts stand where 5.1 had them.
const TRAY = seen(3.4, 0.8, { w: 4.6, d: 4.6, h: 0.45 });
const TOP = TRAY.h;
const NGINX = seen(3.4, -1.3, { w: 1.35, d: 1.35, h: 1.15 }, TOP);
const VOLUME = seen(3.4, 3.4, { w: 1.5, d: 1.5, h: 0.4 }, TOP);
const KEY = chipSize("token");
const SLAB = { w: 1.9, d: 1.9, h: 0.55 };
const FIRST = seen(-6, -2.8, SLAB);
const OWN = seen(-6, 4.2, SLAB);
const API = seen(-6.2, 0.6, { w: 2.5, d: 2.3, h: 1.2 });

/** A point on the floor as it looks: `across` and `down` from the centre. */
const point = (across: number, down: number): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, 0];
};

const LABEL_KEYS = ["pod", "nginx", "account", "first", "own", "api", "knows", "token", "tokenSub", "refused"] as const;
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

  // The identities: the one of the namespace, and one made for this app. A dashed line goes to the Pod that uses it.
  actors.set("is-first", link(root, point(-3.8, -2.4), point(-1.3, -0.8), { style: "selector", cls: "link link--match" }));
  actors.set("is-own", link(root, point(-3.8, 3.8), point(-1.3, 2.4), { style: "selector", cls: "link link--match" }));
  actors.set("sa-first", resource(root, { kind: "config", at: FIRST, size: FIRST, icon: "sa", sticker: { title: label("account"), sub: [label("first")], anchor: [FIRST.x + 0.15, FIRST.y + 0.15, FIRST.h], offset: [-16, -50] } }));
  actors.set("sa-own", resource(root, { kind: "config", at: OWN, size: OWN, icon: "sa", sticker: { title: label("account"), sub: [label("own")], anchor: frontOf(OWN), offset: [-40, 66] } }));

  // The API server gives the token, and later asks for it.
  const api = resource(root, { kind: "control-plane", at: API, size: API, icon: { id: "api", at: { x: 1.25, y: 1.15 }, size: 1.25 } });
  door(api, { at: API, d: API.d, x: API.w * 0.33, w: API.w * 0.32, h: API.h * 0.66 });
  actors.set("api", api);
  const says = { title: label("api"), anchor: [API.x + API.w * 0.8, API.y + API.d, 0.2] as Pt3, offset: [-20, 76] as Offset };
  actors.set("name-api", caption(root, says));
  actors.set("api-says", caption(root, { ...says, sub: [label("knows")] }));
  const keyAt = { x: VOLUME.x - KEY.w - 0.25, y: VOLUME.y + 0.6, z: TOP };
  actors.set("gives", link(root, point(-3.2, 1.2), [keyAt.x - 0.15, keyAt.y + KEY.d / 2, TOP], { style: "call", cls: "link" }));
  actors.set("asks", link(root, [NGINX.x - 0.1, NGINX.y + NGINX.d - 0.3, TOP], point(-3.2, 0), { style: "call", cls: "link" }));
  actors.set("refused", stamp(root, { at: [...point(-2, -2.6).slice(0, 2), 0.6] as Pt3, text: label("refused") }));

  actors.set("mount", link(root, [VOLUME.x + 0.2, VOLUME.y + 0.2, TOP], [NGINX.x + NGINX.w - 0.1, NGINX.y + NGINX.d - 0.1, TOP], { style: "mount", cls: "link" }));
  actors.set("nginx", container(root, { at: NGINX, size: NGINX, cls: "container", sticker: { title: label("nginx"), anchor: [NGINX.x + 0.02, NGINX.y + 0.02, TOP + NGINX.h], offset: [-30, -56] } }));
  actors.set("volume", resource(root, { kind: "storage", at: VOLUME, size: VOLUME, icon: "vol" }));
  actors.set("key", chip(root, { look: "token", at: keyAt }));
  actors.set("name-key", caption(root, { title: label("token"), sub: [label("tokenSub")], anchor: frontOf(VOLUME), offset: [30, 60] }));
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: AccountState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: AccountState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id === "pod") podStatus(el, "ready");
  }
}

export const scene: SceneScript<AccountState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<AccountState>({ view }) };
