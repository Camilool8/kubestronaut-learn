/*
 * The site's search (SiteSearch.astro): opened by the bar's button, "/" or Ctrl/Cmd+K. It fetches search.json once, on
 * the first sign that the reader wants it, and lists what has every word typed: the best matches first in each group.
 * Down and Up move through the results, Enter opens the first, Escape closes (the dialog's own).
 */
import { fill } from "./steps";

export type Kind = "lesson" | "chapter" | "page" | "question";
export interface Entry {
  kind: Kind;
  /** What the result is called, the line under it, its address below the site base, and other words that find it. */
  name: string;
  about: string;
  path: string;
  more?: string;
}

/** Lower case, no accents or punctuation, but a number keeps its dot: 4.4 is found by "4.4", probe by "probe.". */
const plain = (text: string) =>
  text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9. ]+/g, " ").replace(/\.(?!\d)/g, " ");

/** kubectl's short names (`kubectl api-resources`), which readers type and the lessons spell out. */
const SHORT: Record<string, string> = {
  cj: "cronjob", cm: "configmap", crd: "customresourcedefinition", ds: "daemonset", ep: "endpoints", hpa: "horizontalpodautoscaler",
  netpol: "networkpolicy", ns: "namespace", pdb: "poddisruptionbudget", po: "pod", pv: "persistentvolume", pvc: "persistentvolumeclaim",
  rs: "replicaset", sa: "serviceaccount", sc: "storageclass", sts: "statefulset", svc: "service",
};

/** Whether `word` is the short name `q` itself, or what it stands for, one or many: svc is a Service, not a ServiceAccount. */
const isShort = (word: string, q: string): boolean => {
  const full = SHORT[q]!;
  // The lessons call a PersistentVolumeClaim a claim, as the Kubernetes docs do.
  if (q === "pvc" && /^claims?$/.test(word)) return true;
  return [q, full, `${full}s`, `${full}es`, full.replace(/y$/, "ies")].includes(word);
};

/** Whether every word of `query` starts a word of `text`, or sits inside a long one (4 letters and more). */
export function matches(text: string, query: string): boolean {
  const words = plain(text).split(/\s+/);
  return plain(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((q) => words.some((w) => (Object.hasOwn(SHORT, q) ? isShort(w, q) : w.startsWith(q) || (q.length >= 4 && w.includes(q)))));
}

/** The entries that have the words: in the name first, then with the line under it, then anywhere. */
export function search(entries: readonly Entry[], query: string): Entry[] {
  if (!plain(query).trim()) return [];
  const rank = (e: Entry) => (matches(e.name, query) ? 0 : matches(`${e.name} ${e.about}`, query) ? 1 : matches(`${e.name} ${e.about} ${e.more ?? ""}`, query) ? 2 : 3);
  return entries
    .map((e) => ({ e, r: rank(e) }))
    .filter(({ r }) => r < 3)
    .sort((a, b) => a.r - b.r)
    .map(({ e }) => e);
}

export function initSearch(): void {
  const dialog = document.querySelector<HTMLDialogElement>("dialog[data-search]");
  const button = document.querySelector<HTMLButtonElement>("[data-search-open]");
  if (!dialog || !button) return;
  const input = dialog.querySelector<HTMLInputElement>("[data-search-input]")!;
  const status = dialog.querySelector<HTMLElement>("[data-search-status]")!;
  const box = dialog.querySelector<HTMLElement>("[data-search-results]")!;
  const start = dialog.querySelector<HTMLElement>("[data-search-start]")!;
  const groups = [...dialog.querySelectorAll<HTMLElement>("[data-search-group]")];
  const base = dialog.dataset.index!.replace(/[^/]*$/, "");

  let entries: Entry[] | null = null;
  let loading: Promise<void> | null = null;
  /** Fetches the words once; a failure is forgotten, so the next try fetches again. */
  const load = () =>
    (loading ??= fetch(dialog.dataset.index!)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((list: Entry[]) => void (entries = list))
      .catch(() => void (loading = null)));

  function row(e: Entry): HTMLLIElement {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = base + e.path;
    for (const [cls, text] of [["name", e.name], ["about", e.about]] as const) {
      const span = document.createElement("span");
      span.className = cls;
      span.textContent = text;
      a.append(span);
    }
    li.append(a);
    return li;
  }

  async function show(): Promise<void> {
    const query = input.value.trim();
    if (query && !entries) {
      status.textContent = dialog!.dataset.tLoading!;
      await load();
    }
    if (query !== input.value.trim()) return; // the reader typed on while the words were on their way
    const found = query && entries ? search(entries, query) : [];
    start.hidden = query !== "";
    for (const g of groups) {
      const rows = found.filter((e) => e.kind === g.dataset.searchGroup);
      g.hidden = rows.length === 0;
      g.querySelector("ul")!.replaceChildren(...rows.map(row));
    }
    const d = dialog!.dataset;
    status.textContent = !query ? "" : !entries ? d.tFailed! : found.length === 0 ? d.tNone! : fill(found.length === 1 ? d.tOne! : d.tOther!, { count: found.length });
    box.scrollTop = 0;
  }

  function open(): void {
    if (dialog!.open) return;
    void load();
    dialog!.style.removeProperty("--_room");
    dialog!.showModal();
    input.focus();
    input.select();
  }

  // Safari lays the on-screen keyboard over the page without making it shorter: the results end where it begins.
  visualViewport?.addEventListener("resize", () => dialog.open && dialog.style.setProperty("--_room", `${visualViewport!.height}px`));

  button.addEventListener("click", open);
  button.addEventListener("pointerenter", () => void load(), { once: true });
  document.addEventListener("keydown", (e) => {
    const slash = e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey;
    const k = e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey;
    if (!slash && !k) return;
    // Not while the reader types, nor over another dialog or the open course menu.
    if (slash && (e.target as Element).closest?.("input, textarea, select, [contenteditable]")) return;
    if (document.querySelector("dialog[open]") || document.documentElement.hasAttribute("data-nav-open")) return;
    e.preventDefault();
    open();
  });

  input.addEventListener("input", () => void show());
  dialog.querySelector("[data-search-close]")!.addEventListener("click", () => dialog.close());
  dialog.addEventListener("keydown", (e) => {
    const links = [...box.querySelectorAll<HTMLAnchorElement>("a")].filter((a) => !a.closest("[hidden]"));
    const at = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (e.key === "ArrowDown" || (e.key === "ArrowUp" && at >= 0)) {
      e.preventDefault();
      (e.key === "ArrowDown" ? links[Math.min(at + 1, links.length - 1)] : (links[at - 1] ?? input))?.focus();
    } else if (e.key === "Enter" && e.target === input && input.value.trim()) {
      e.preventDefault();
      const query = input.value;
      void show().then(() => input.value === query && box.querySelector<HTMLAnchorElement>("[data-search-group]:not([hidden]) a")?.click());
    }
    // The lesson's own keys (← and → step it) stay out of the search.
    e.stopPropagation();
  });
  // A result may be on this very page, and Back must not return to an open search.
  box.addEventListener("click", (e) => {
    // Opened in a new tab, the results stay for the next one.
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    if ((e.target as Element).closest("a")) dialog.close();
  });
  // Where closedby="any" is not supported: a press outside the panel closes it.
  dialog.addEventListener("pointerdown", (e) => {
    if (e.target === dialog && !("closedBy" in HTMLDialogElement.prototype)) dialog.close();
  });
}
