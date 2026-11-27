// @vitest-environment node
import { iconSymbols, usedIcons } from "../../src/engine/icons";
import { ICON_IDS, type IconId } from "../../src/engine/shapes";
import { staticScene } from "../../src/engine/static";
import { loadLesson } from "../../src/lessons/registry";

/**
 * Upstream: kubernetes/community at a620d469b204a55912856084eae1f92a299b4852 (2026-11-18), the unlabeled variants in
 * icons/svg/resources/unlabeled/ (node: icons/svg/infrastructure_components/unlabeled/). The git blob SHA-1 of each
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

test("the icon set is the sixteen ids, in this order", () => {
  expect(ICON_IDS).toEqual(["pod", "rs", "deploy", "svc", "node", "ds", "sts", "job", "cronjob", "cm", "secret", "pvc", "pv", "sc", "ing", "ns"]);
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
  expect([...all.matchAll(/<symbol id="k8s-([a-z]+)"/g)].map((m) => m[1])).toEqual([...ICON_IDS]);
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
  expect([...iconSymbols(["svc", "pod"]).matchAll(/<symbol id="k8s-([a-z]+)"/g)].map((m) => m[1])).toEqual(["pod", "svc"]);
  expect(iconSymbols([])).toBe("");
  expect(usedIcons('<use href="#k8s-rs"/><use href="#k8s-pod"/>')).toEqual(["pod", "rs"]);
  // A job is not a cronjob, a pv not a pvc; a reference repeated counts once; an unknown id is ignored.
  expect(usedIcons('<use href="#k8s-cronjob"/><use href="#k8s-pvc"/><use href="#k8s-pvc"/><use href="#k8s-nope"/>')).toEqual(["cronjob", "pvc"]);
  expect(usedIcons("<g></g>")).toEqual([]);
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
