import pod from "../../public/icons/k8s/pod.svg?raw";
import rs from "../../public/icons/k8s/rs.svg?raw";
import deploy from "../../public/icons/k8s/deploy.svg?raw";
import svc from "../../public/icons/k8s/svc.svg?raw";
import type { IconId } from "./shapes";

/**
 * Kubernetes community icons (The Kubernetes Authors, used under Apache-2.0), vendored unaltered in public/icons/k8s/.
 * Only the XML prolog, the outer <svg> wrapper, the editor metadata before the first
 * artwork group and the upstream id attributes (inlined copy only) are removed; the artwork is untouched.
 */
const ICONS: Record<IconId, string> = { pod, rs, deploy, svc };

function toSymbol(name: string, svg: string): string {
  const viewBox = /\sviewBox="([^"]+)"/.exec(svg)?.[1];
  const start = svg.search(/<g\b/);
  const end = svg.lastIndexOf("</svg>");
  if (!viewBox || start < 0 || end < 0) throw new Error(`Unexpected icon markup for ${name}`);
  // Upstream element ids (layer1, path3055, ...) would repeat across the four symbols on one page. Nothing
  // references them (no url(#...) or href), so they are dropped from the inlined copy only.
  const art = svg.slice(start, end).trim().replace(/\sid="[^"]*"/g, "");
  return `<symbol id="k8s-${name}" viewBox="${viewBox}">${art}</symbol>`;
}

/** One <symbol> per icon (ICON_IDS), to be inlined once per page inside a hidden <svg><defs>. */
export function iconSymbols(): string {
  return Object.entries(ICONS)
    .map(([name, svg]) => toSymbol(name, svg))
    .join("\n");
}
