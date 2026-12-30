import { safeStore, writeJSON } from "../lib/store";

/** What the reader chose on the cluster guide: { way, os, distro }. The page's inline script reads it before the first paint. */
export const CLUSTER_KEY = "ks-cluster";

/**
 * Remembers the choices. Some steps end with a restart of the computer, and the reader must come back to the same page
 * they left. (Choosing itself is radio buttons and CSS: src/styles/guide.css.)
 */
export function startCluster(store: Pick<Storage, "setItem"> | null = safeStore()): void {
  const root = document.querySelector<HTMLElement>("[data-cluster]");
  root?.addEventListener("change", () => {
    const chosen = [...root.querySelectorAll<HTMLInputElement>("input[type=radio]:checked")].map((r) => [r.name, r.value]);
    writeJSON(store, CLUSTER_KEY, Object.fromEntries(chosen));
  });
}
