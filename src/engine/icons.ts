import pod from "../../public/icons/k8s/pod.svg?raw";
import rs from "../../public/icons/k8s/rs.svg?raw";
import deploy from "../../public/icons/k8s/deploy.svg?raw";
import svc from "../../public/icons/k8s/svc.svg?raw";
import node from "../../public/icons/k8s/node.svg?raw";
import ds from "../../public/icons/k8s/ds.svg?raw";
import sts from "../../public/icons/k8s/sts.svg?raw";
import job from "../../public/icons/k8s/job.svg?raw";
import cronjob from "../../public/icons/k8s/cronjob.svg?raw";
import cm from "../../public/icons/k8s/cm.svg?raw";
import secret from "../../public/icons/k8s/secret.svg?raw";
import pvc from "../../public/icons/k8s/pvc.svg?raw";
import pv from "../../public/icons/k8s/pv.svg?raw";
import sc from "../../public/icons/k8s/sc.svg?raw";
import ing from "../../public/icons/k8s/ing.svg?raw";
import ns from "../../public/icons/k8s/ns.svg?raw";
import vol from "../../public/icons/k8s/vol.svg?raw";
import sa from "../../public/icons/k8s/sa.svg?raw";
import role from "../../public/icons/k8s/role.svg?raw";
import cRole from "../../public/icons/k8s/c-role.svg?raw";
import rb from "../../public/icons/k8s/rb.svg?raw";
import hpa from "../../public/icons/k8s/hpa.svg?raw";
import controlPlane from "../../public/icons/k8s/control-plane.svg?raw";
import etcd from "../../public/icons/k8s/etcd.svg?raw";
import api from "../../public/icons/k8s/api.svg?raw";
import sched from "../../public/icons/k8s/sched.svg?raw";
import cM from "../../public/icons/k8s/c-m.svg?raw";
import kubelet from "../../public/icons/k8s/kubelet.svg?raw";
import kProxy from "../../public/icons/k8s/k-proxy.svg?raw";
import cCM from "../../public/icons/k8s/c-c-m.svg?raw";
import { ICON_IDS, type IconId } from "./shapes";

/**
 * Kubernetes community icons (The Kubernetes Authors, used under Apache-2.0), vendored unaltered in public/icons/k8s/
 * from kubernetes/community at a620d469 (tests/unit/icons.test.ts checks each file's git blob against upstream).
 * Only the XML prolog, the outer <svg> wrapper, the editor metadata before the first artwork group and the upstream id
 * attributes (inlined copy only) are removed; the artwork is untouched. The six component icons (api, sched, c-m,
 * kubelet, k-proxy, c-c-m) exist upstream only in the labelled variant, whose name is one `<text>` element under the
 * glyph: that element is left out of the inlined copy too, since a scene's artwork carries no text.
 */
const ICONS: Record<IconId, string> = {
  pod, rs, deploy, svc, node, ds, sts, job, cronjob, cm, secret, pvc, pv, sc, ing, ns,
  vol, sa, role, "c-role": cRole, rb, hpa, "control-plane": controlPlane, etcd, api, sched, "c-m": cM, kubelet, "k-proxy": kProxy, "c-c-m": cCM,
};

function toSymbol(name: string, svg: string): string {
  const viewBox = /\sviewBox="([^"]+)"/.exec(svg)?.[1];
  const start = svg.search(/<g\b/);
  const end = svg.lastIndexOf("</svg>");
  if (!viewBox || start < 0 || end < 0) throw new Error(`Unexpected icon markup for ${name}`);
  // Upstream element ids (layer1, path3055, ...) would repeat across the symbols on one page. Nothing references them
  // (no url(#...) or href), so they are dropped from the inlined copy only.
  const art = svg.slice(start, end).trim().replace(/\sid="[^"]*"/g, "").replace(/<text\b[\s\S]*?<\/text>/g, "");
  return `<symbol id="k8s-${name}" viewBox="${viewBox}">${art}</symbol>`;
}

/**
 * One <symbol> per icon, to be inlined once per page inside a hidden <svg><defs>: only `ids` (in ICON_IDS order,
 * each once), or every icon when left out. A lesson page passes `usedIcons` of its scene, so the set can grow without
 * adding weight to pages that do not draw the new icons.
 */
export function iconSymbols(ids: Iterable<IconId> = ICON_IDS): string {
  const want = new Set<IconId>(ids);
  return ICON_IDS.filter((id) => want.has(id))
    .map((id) => toSymbol(id, ICONS[id]))
    .join("\n");
}

/** Every distinct icon id the markup references (`#k8s-<id>`, as drawDecal's <use> writes it), known or not. */
export function iconRefs(svgMarkup: string): string[] {
  return [...new Set([...svgMarkup.matchAll(/#k8s-([a-z0-9-]+)/g)].map((m) => m[1]!))];
}

/**
 * Every icon the markup references, in ICON_IDS order. Throws on a reference to an id that is not in ICON_IDS, so a
 * mistyped icon fails the build instead of drawing an empty decal. A scene builds all its actors once (hidden ones at
 * opacity 0), so the build-time markup names every icon the live scene draws; tests/unit/icons.test.ts steps every
 * lesson's live scene through its states to hold that.
 */
export function usedIcons(svgMarkup: string): IconId[] {
  const found = new Set(iconRefs(svgMarkup));
  const unknown = [...found].filter((id) => !(ICON_IDS as readonly string[]).includes(id));
  if (unknown.length) throw new Error(`Unknown icon id(s) ${unknown.map((id) => `"${id}"`).join(", ")}; known: ${ICON_IDS.join(", ")}`);
  return ICON_IDS.filter((id) => found.has(id));
}
