import pod from "../../public/icons/k8s/pod.svg?raw";
import rs from "../../public/icons/k8s/rs.svg?raw";
import deploy from "../../public/icons/k8s/deploy.svg?raw";
import svc from "../../public/icons/k8s/svc.svg?raw";

/**
 * Kubernetes community icons (Apache-2.0 or CC-BY-4.0), vendored unaltered in public/icons/k8s/.
 * Only the XML prolog, the outer <svg> wrapper and the editor metadata before the first
 * artwork group are removed; the artwork is untouched.
 */
const ICONS = { pod, rs, deploy, svc } as const;

function toSymbol(name: string, svg: string): string {
  const viewBox = /\sviewBox="([^"]+)"/.exec(svg)?.[1];
  const start = svg.search(/<g\b/);
  const end = svg.lastIndexOf("</svg>");
  if (!viewBox || start < 0 || end < 0) throw new Error(`Unexpected icon markup for ${name}`);
  return `<symbol id="k8s-${name}" viewBox="${viewBox}">${svg.slice(start, end).trim()}</symbol>`;
}

/** The four <symbol> elements, to be inlined once per page inside a hidden <svg><defs>. */
export function iconSymbols(): string {
  return Object.entries(ICONS)
    .map(([name, svg]) => toSymbol(name, svg))
    .join("\n");
}
