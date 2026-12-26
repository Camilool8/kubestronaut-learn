import { caption, floor, link, lit, pod, POD_SIZE, podStatus, region, resource, server, solid } from "../../../engine/builders";
import { seen, type Box, type Offset } from "../../../engine/layout";
import { note } from "../../../engine/outlines";
import { setOpacity, type ActorView, type SceneScript } from "../../../engine/scene";
import { pictures } from "../../../engine/storyboard";
import type { Pt3 } from "../../../engine/tween";

/**
 * Lesson 6.5 scene: Pod a asks CoreDNS for the address of a name, and then calls the Service. Then the file that tells the
 * Pod whom to ask, a Pod in another namespace, a name outside the cluster, and the settings of CoreDNS.
 */
export interface DnsState {
  picture: "asks" | "file" | "spaces" | "outside" | "settings";
}

/** Each step's state, by step id, in lesson order. */
export const STATES = {
  asks: { picture: "asks" },
  file: { picture: "file" },
  spaces: { picture: "spaces" },
  outside: { picture: "outside" },
  settings: { picture: "settings" },
  recap: { picture: "asks" },
} satisfies Record<string, DnsState>;

type Picture = DnsState["picture"];

const HOLDS: Record<Picture, readonly string[]> = {
  asks: ["pod-a", "name-asks", "ask", "answer", "pod-dns", "name-dns", "calls", "svc", "name-svc"],
  file: ["pod-a", "name-a", "ask", "answer", "pod-dns", "name-dns-ip", "sheet", "name-sheet"],
  spaces: ["shop", "tools", "pod-shop", "pod-tools", "name-shop", "name-tools", "plot-svc", "name-plot-svc", "shop-calls", "tools-calls"],
  outside: ["pod-a", "name-asks-out", "ask", "answer", "pod-dns", "name-dns", "server", "name-server", "forward"],
  settings: ["pod-dns", "name-dns", "server", "name-server", "forward", "cm", "name-cm", "reads"],
};
const LIGHTS: Record<Picture, string> = { asks: "pod-dns", file: "sheet", spaces: "pod-tools", outside: "server", settings: "cm" };

/** The fact: the names that are asked for in the picture. */
const ASKED: Record<Picture, number> = { asks: 1, file: 1, spaces: 2, outside: 1, settings: 0 };
export const facts = (s: DnsState) => [{ id: "asked", value: ASKED[s.picture] }];

/* ---------------------------------------------------------------- layout (grid tiles) */

const A = seen(-5.8, -0.6, { w: 1.2, d: 1.4, h: 1.15 });
const DNS = seen(1.6, -0.6, { w: 1.2, d: 1.4, h: 1.15 });
const SVC = seen(1.6, 5, { w: 1.7, d: 1.45, h: 0.5 });
const PAPER = note(1.7);
const SHEET = seen(-5.8, 4.6, { w: PAPER.w, d: PAPER.d, h: 0.1 });
const OUT = seen(7, -0.6, { w: 1.6, d: 1.6, h: 1 });
const CM = seen(1.6, 6, { w: 1.7, d: 1.7, h: 0.5 });
const SHOP = seen(3.8, 0.8, { w: 4.8, d: 4.8, h: 0 });
const TOOLS = seen(-5.6, 0.8, { w: 2.9, d: 2.9, h: 0 });
const IN_TOOLS = seen(-5.6, 0.8, POD_SIZE);
const IN_SHOP = seen(6, 0.8, POD_SIZE);
const PLOT_SVC = seen(1.7, 0.8, { w: 1.6, d: 1.4, h: 0.5 });

/** A point as it looks: `across` and `down` from the centre, on the floor or on a node. */
const point = (across: number, down: number, z = 0): Pt3 => {
  const b = seen(across, down, { w: 0, d: 0, h: 0 });
  return [b.x, b.y, z];
};

const LABEL_KEYS = ["podA", "asksWeb", "asksOut", "dns", "dnsIp", "svc", "svcIp", "file", "server", "search", "outside", "outsideSub", "cm", "cmSub", "shopPod", "toolsPod", "short", "long"] as const;
type LabelKey = (typeof LABEL_KEYS)[number];

/* ---------------------------------------------------------------- build */

function build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement> {
  const label = (k: LabelKey) => labels[k] ?? "";
  const actors = new Map<string, SVGGElement>();
  floor(root, { x0: -24, y0: -24, x1: 36, y1: 28 });
  const call = (id: string, from: Pt3, to: Pt3, cls = "link") => actors.set(id, link(root, from, to, { style: "call", cls }));
  const text = (id: string, title: LabelKey, sub: LabelKey[], anchor: Pt3, offset: Offset) => actors.set(id, caption(root, { title: label(title), ...(sub.length ? { sub: sub.map(label) } : {}), anchor, offset }));
  const above = (b: Box): Pt3 => [b.x + 0.1, b.y + 0.1, b.z + b.h];
  const below = (b: Box): Pt3 => [b.x + b.w - 0.1, b.y + b.d - 0.1, b.z];

  // The question, the answer, and then the call.
  call("ask", point(-4.2, -0.9), point(-0.1, -0.9));
  call("answer", point(-0.1, 0.2), point(-4.2, 0.2));
  call("calls", point(-4.7, 1.1), point(-0.4, 4.6));
  actors.set("pod-a", pod(root, { kind: "pod", at: A, size: A, id: "a" }));
  text("name-a", "podA", [], above(A), [-6, -56]);
  text("name-asks", "podA", ["asksWeb"], above(A), [-6, -60]);
  text("name-asks-out", "podA", ["asksOut"], above(A), [-6, -60]);
  actors.set("pod-dns", pod(root, { kind: "pod-alt", at: DNS, size: DNS, id: "dns" }));
  text("name-dns", "dns", [], above(DNS), [10, -60]);
  text("name-dns-ip", "dns", ["dnsIp"], above(DNS), [10, -60]);
  actors.set("svc", resource(root, { kind: "network", at: SVC, size: SVC, icon: "svc" }));
  text("name-svc", "svc", ["svcIp"], [SVC.x + SVC.w, SVC.y + 0.2, 0.2], [60, 30]);

  // The file in the Pod that says whom to ask.
  actors.set("sheet", solid(root, { kind: "chip", cls: "chip", at: SHEET, h: SHEET.h, shape: PAPER, marks: PAPER.marks }));
  text("name-sheet", "file", ["server", "search"], [SHEET.x + SHEET.w - 0.2, SHEET.y + 0.4, SHEET.h], [120, 20]);

  // A name outside the cluster, and the settings that say where it goes.
  call("forward", point(3.3, -0.6), point(5.2, -0.6));
  actors.set("server", server(root, { at: OUT, size: OUT }));
  text("name-server", "outside", ["outsideSub"], [OUT.x + OUT.w - 0.1, OUT.y + OUT.d - 0.1, 0], [0, 70]);
  call("reads", point(1.6, 4), point(1.6, 1.5));
  actors.set("cm", resource(root, { kind: "config", at: CM, size: CM, icon: "cm" }));
  text("name-cm", "cm", ["cmSub"], [CM.x + 0.1, CM.y + CM.d - 0.1, 0.2], [-70, 20]);

  // Two namespaces: the short name works in one, and the other needs the longer name.
  actors.set("shop", region(root, { at: { ...SHOP, z: 0 }, size: SHOP, fill: true, icon: { id: "ns", size: 0.8 } }));
  actors.set("tools", region(root, { at: { ...TOOLS, z: 0 }, size: TOOLS, fill: true, icon: { id: "ns", size: 0.8 } }));
  call("tools-calls", point(-4.3, 0.8), point(-0.1, 0.8));
  call("shop-calls", point(4.7, 0.8), point(3.4, 0.8));
  actors.set("plot-svc", resource(root, { kind: "network", at: PLOT_SVC, size: PLOT_SVC, icon: "svc" }));
  text("name-plot-svc", "svc", [], above(PLOT_SVC), [0, -90]);
  actors.set("pod-shop", pod(root, { kind: "pod", at: IN_SHOP, id: "shop" }));
  text("name-shop", "shopPod", ["short"], [IN_SHOP.x + IN_SHOP.w, IN_SHOP.y + IN_SHOP.d, 0.1], [0, 90]);
  actors.set("pod-tools", pod(root, { kind: "pod", at: IN_TOOLS, id: "tools" }));
  text("name-tools", "toolsPod", ["long"], below(IN_TOOLS), [0, 90]);
  return actors;
}

/* ---------------------------------------------------------------- pictures */

const ACTORS = [...new Set(Object.values(HOLDS).flat())];

function view(s: DnsState): Record<string, ActorView> {
  return Object.fromEntries(ACTORS.map((id) => [id, { o: HOLDS[s.picture].includes(id) ? 1 : 0, lit: LIGHTS[s.picture] === id }]));
}

function render(actors: Map<string, SVGGElement>, s: DnsState): void {
  for (const [id, a] of Object.entries(view(s))) {
    const el = actors.get(id);
    if (!el) continue;
    setOpacity(el, a.o);
    lit(el, !!a.lit);
    if (id.startsWith("pod-")) podStatus(el, "ready");
  }
}

export const scene: SceneScript<DnsState> = { labelKeys: LABEL_KEYS, build, render, view, ...pictures<DnsState>({ view }) };
