// @vitest-environment node
import { JSDOM } from "jsdom";
import { resource } from "../../src/engine/builders";
import { iconRefs, iconSymbols, usedIcons } from "../../src/engine/icons";
import { createScene, setOpacity, type SceneScript } from "../../src/engine/scene";
import { drawDecal, ICON_IDS, type IconId } from "../../src/engine/shapes";
import { staticScene } from "../../src/engine/static";
import { loadLesson, registry } from "../../src/lessons/registry";

/**
 * Upstream: kubernetes/community at a620d469b204a55912856084eae1f92a299b4852 (2026-11-18), the unlabeled variants in
 * icons/svg/resources/unlabeled/ (node, control-plane and etcd: icons/svg/infrastructure_components/unlabeled/; the six
 * components from api on: icons/svg/control_plane_components/labeled/, the only variant upstream has). The git blob SHA-1 of each
 * upstream file, so a vendored copy is the upstream file byte for byte.
 */
const UPSTREAM: Record<IconId, string> = {
  pod: "f88d2dbca1900966a423974e9c172a01d2914cb3",
  rs: "facd3cacc55490683f93e02fcf5c23305e4705b2",
  deploy: "b11d2085f7c10d636bbafc241e7ef8a96c8d0894",
  svc: "779b6140582739e26f4f05673cb086ed6046c590",
  node: "c0f2b8e13d6004c3c518834b03083eb206b4ed4f",
  ds: "4602e630c8c061bc14c6944f792026693297284d",
  sts: "ab104f8d2b91e33a455411d1d5102ceb8b5bcb3c",
  job: "d4b7f85c47f729c6b2f96ae7c1094ab9b324e68a",
  cronjob: "db19b0abf39dd6c0a3bc42609f96c462591722b4",
  cm: "85ac9b4767bb7ddcfc00434d513575f1503c0560",
  secret: "195727e1e184b7a5ab02dabca5da04fd65ecf1c3",
  pvc: "bf7518eb53b6453e10e4922ad500c7127cef6088",
  pv: "dba1bd2d73dd65efcf83713ec5d1fe41efe9a999",
  sc: "012382062a14c19dfa6a2006b1fc2ce9fc349cdf",
  ing: "0dde2751422a87b4c286bf29d62b8cc7640d638d",
  ns: "231c21c9eb061b8e58335c1215d65084763b155e",
  vol: "2cbc4e7b7b18bcb5dbc650d42c58d24114f17e8f",
  sa: "3f2596b0a071e1fac96ec2185a77d51dfe52fa2c",
  role: "59c8cb566e21117e1d9e2bb56e477fc4a75b1cf4",
  "c-role": "cbeadbc446a97e5532d2ffbe69532a1b15b83528",
  rb: "e9ce8e592c9a06e32f78adb38ea76d2cc7f90bef",
  hpa: "214dbf5e8737d24b3be4f3e8da9aa0a66df53ea3",
  "control-plane": "94233bf968a6e4d4f77cc565aa8b24d0bc21bca1",
  etcd: "fe651b579ba05700ba5843469c8a03acb0ecc5c0",
  api: "e93ac6c0b8237889547f84cec420cbfaedef9c41",
  sched: "5e7bba4c4a99d7de2817d63681f910ab7969a106",
  "c-m": "550232ae321833da762936ba5054edcda8ff6daf",
  kubelet: "0433ff0d89fc7cbde5377e05c680ed01b43ab7a5",
  "k-proxy": "912ffe9214d51e65649fb7fd1991bcd7b8bd5c00",
  "c-c-m": "7b05258c1de8448dbc5e09491cf58c06e4378601",
};

/** The resource each icon names, as THIRD_PARTY_NOTICES.md lists it. */
const RESOURCE: Record<IconId, string> = {
  pod: "Pod",
  rs: "ReplicaSet",
  deploy: "Deployment",
  svc: "Service",
  node: "Node",
  ds: "DaemonSet",
  sts: "StatefulSet",
  job: "Job",
  cronjob: "CronJob",
  cm: "ConfigMap",
  secret: "Secret",
  pvc: "PersistentVolumeClaim",
  pv: "PersistentVolume",
  sc: "StorageClass",
  ing: "Ingress",
  ns: "Namespace",
  vol: "Volume",
  sa: "ServiceAccount",
  role: "Role",
  "c-role": "ClusterRole",
  rb: "RoleBinding",
  hpa: "HorizontalPodAutoscaler",
  "control-plane": "Control plane",
  etcd: "etcd",
  api: "API server",
  sched: "Scheduler",
  "c-m": "Controller manager",
  kubelet: "kubelet",
  "k-proxy": "kube-proxy",
  "c-c-m": "Cloud controller manager",
};

type Fs = { readFileSync(p: string): Uint8Array; readFileSync(p: string, enc: string): string };
type Crypto = { createHash(alg: string): { update(b: Uint8Array | string): { digest(enc: string): string } } };

async function node<T>(name: string): Promise<T> {
  const mod = `node:${name}`; // variable specifier: no @types/node in this repo
  return (await import(/* @vite-ignore */ mod)) as T;
}

/** Git's blob id: SHA-1 over "blob <byte length>\0" and the bytes. */
function blobSha(crypto: Crypto, bytes: Uint8Array): string {
  const head = new TextEncoder().encode(`blob ${bytes.byteLength}\0`);
  const all = new Uint8Array(head.byteLength + bytes.byteLength);
  all.set(head);
  all.set(bytes, head.byteLength);
  return crypto.createHash("sha1").update(all).digest("hex");
}

const paths = (markup: string) => [...markup.matchAll(/\sd="([^"]*)"/g)].map((m) => m[1]);
const symbolOf = (all: string, id: string) => new RegExp(`<symbol id="k8s-${id}"[^>]*>([\\s\\S]*?)</symbol>`).exec(all)?.[1];

test("the icon set is these ids, in this order", () => {
  expect(ICON_IDS).toEqual([
    "pod", "rs", "deploy", "svc", "node", "ds", "sts", "job", "cronjob", "cm", "secret", "pvc", "pv", "sc", "ing", "ns",
    "vol", "sa", "role", "c-role", "rb", "hpa", "control-plane", "etcd", "api", "sched", "c-m", "kubelet", "k-proxy", "c-c-m",
  ]);
});

test("every vendored icon is the upstream file, byte for byte", async () => {
  const fs = await node<Fs>("fs");
  const crypto = await node<Crypto>("crypto");
  for (const id of ICON_IDS) {
    expect(blobSha(crypto, fs.readFileSync(`public/icons/k8s/${id}.svg`)), id).toBe(UPSTREAM[id]);
  }
});

test("every icon id has a vendored file and a symbol", async () => {
  const fs = await node<Fs>("fs");
  const all = iconSymbols();
  expect([...all.matchAll(/<symbol id="k8s-([a-z-]+)"/g)].map((m) => m[1])).toEqual([...ICON_IDS]);
  for (const id of ICON_IDS) {
    const art = symbolOf(all, id);
    expect(art, id).toBeDefined();
    expect(art, id).not.toMatch(/\sid="/);
    const file = fs.readFileSync(`public/icons/k8s/${id}.svg`, "utf8");
    expect(paths(art!), id).toEqual(paths(file));
    expect(paths(art!).length, id).toBeGreaterThan(0);
  }
});

test("a page inlines only the icons it draws", () => {
  const one = iconSymbols(["pod"]);
  expect([...one.matchAll(/<symbol /g)]).toHaveLength(1);
  expect(one).toContain('<symbol id="k8s-pod"');
  // In ICON_IDS order, whatever order they are asked for or drawn in.
  expect([...iconSymbols(["svc", "pod"]).matchAll(/<symbol id="k8s-([a-z-]+)"/g)].map((m) => m[1])).toEqual(["pod", "svc"]);
  expect(iconSymbols([])).toBe("");
  expect(usedIcons('<use href="#k8s-rs"/><use href="#k8s-pod"/>')).toEqual(["pod", "rs"]);
  // A job is not a cronjob, a pv not a pvc; a reference repeated counts once.
  expect(usedIcons('<use href="#k8s-cronjob"/><use href="#k8s-pvc"/><use href="#k8s-pvc"/>')).toEqual(["cronjob", "pvc"]);
  expect(usedIcons("<g></g>")).toEqual([]);
});

test("an unknown icon id fails the build instead of drawing an empty decal", () => {
  expect(iconRefs('<use href="#k8s-pod"/><use href="#k8s-pods"/><use href="#k8s-pod"/>')).toEqual(["pod", "pods"]);
  expect(() => usedIcons('<use href="#k8s-pod"/><use href="#k8s-pods"/>')).toThrow(/Unknown icon id\(s\) "pods"/);
});

/**
 * What a lesson page would get wrong about its icons: `missing`, icons the live scene draws at some state that the
 * page does not inline (usedIcons of the build-time scene, as LessonStage.astro passes it); `unknown`, references to
 * ids that are not in ICON_IDS. The live scene is the real runner in a DOM of its own, jumped through every step's
 * state forwards and then backwards, collecting every `use` that points at an icon.
 */
async function iconGaps<S>(script: SceneScript<S>, states: readonly S[], labels: Record<string, string>) {
  const page = staticScene(script, states[states.length - 1]!, labels, states).markup;
  const inlined = new Set(iconRefs(page));
  const dom = new JSDOM("<!doctype html><body></body>");
  const svg = dom.window.document.createElementNS("http://www.w3.org/2000/svg", "svg") as unknown as SVGSVGElement;
  dom.window.document.body.appendChild(svg);
  const scene = createScene(svg, script, { labels, reducedMotion: () => true, effects: false });
  const drawn = new Set<string>();
  for (const state of [...states, ...[...states].reverse()]) {
    await scene.show(state, { animate: false });
    for (const use of svg.querySelectorAll('use[href^="#k8s-"]')) drawn.add(use.getAttribute("href")!.slice("#k8s-".length));
  }
  scene.destroy();
  dom.window.close();
  const known = new Set<string>(ICON_IDS);
  return {
    missing: [...drawn].filter((id) => !inlined.has(id)).sort(),
    unknown: [...new Set([...drawn, ...inlined])].filter((id) => !known.has(id)).sort(),
  };
}

test("every lesson page inlines every icon its live scene draws, at every step", async () => {
  const ids = Object.keys(registry);
  expect(ids.length).toBeGreaterThan(0);
  for (const id of ids) {
    const { def, text } = await loadLesson(id);
    const gaps = await iconGaps(def.scene, def.steps.map((s) => s.state), text.sceneLabels);
    expect(gaps, id).toEqual({ missing: [], unknown: [] });
  }
});

test("the icon guard fails for a scene that draws an icon only in render, or an unknown id", async () => {
  const box = { x: 0, y: 0, z: 0, w: 2, d: 2, h: 0.5 };
  // Built with the Pod icon; at state 1 render adds a ConfigMap decal and a mistyped reference, neither in build.
  const late: SceneScript<number> = {
    labelKeys: [],
    build: (root) => new Map([["a", resource(root, { kind: "pod", at: box, size: box, icon: "pod" })]]),
    view: () => ({ a: { o: 1 } }),
    render(actors, n) {
      const a = actors.get("a")!;
      setOpacity(a, 1);
      if (n === 1 && !a.querySelector(".decal--cm")) {
        drawDecal(a, "cm", 0, 0, 0.5, 1, 1);
        drawDecal(a, "nope" as IconId, 1, 1, 0.5, 1, 1);
      }
    },
    plan: () => [],
    reduce: (s) => s,
  };
  expect(await iconGaps(late, [0, 1, 2], {})).toEqual({ missing: ["cm", "nope"], unknown: ["nope"] });
});

test("THIRD_PARTY_NOTICES lists every vendored icon", async () => {
  const fs = await node<Fs>("fs");
  const notices = fs.readFileSync("THIRD_PARTY_NOTICES.md", "utf8");
  const start = notices.indexOf("## Kubernetes community icons");
  expect(start).toBeGreaterThanOrEqual(0);
  const rest = notices.slice(start + 3);
  const next = rest.indexOf("\n## ");
  const section = next < 0 ? rest : rest.slice(0, next);
  for (const id of ICON_IDS) expect(section, id).toMatch(new RegExp(`\\b${RESOURCE[id]}\\b`));
  expect(section).toContain("a620d469b204a55912856084eae1f92a299b4852");
  expect(section).toContain("icons/svg/resources/unlabeled");
  expect(section).toContain("icons/svg/infrastructure_components/unlabeled");
});

test("lesson 4.4's page carries exactly its four icons", async () => {
  const { def, text } = await loadLesson("4.4");
  const last = def.steps[def.steps.length - 1]!.state;
  const { markup } = staticScene(def.scene, last, text.sceneLabels);
  expect(usedIcons(markup)).toEqual(["pod", "rs", "deploy", "svc"]);
});
