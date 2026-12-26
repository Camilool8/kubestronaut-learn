/*
 * The home page for a reader who has been here before: "Continue" with the lesson they stopped in or the next one,
 * how much of the course is done, and how much of each chapter. All of it comes from browser storage (progress.ts,
 * lib/store.ts); without it the page says "Start lesson 0.1", as it was built.
 */
import { readResume, type Resume } from "../lib/store";
import { readDone, safeStore } from "./progress";
import { fill } from "./steps";

/**
 * The lesson to continue with: the one the reader was in last, if it is not finished; else the first unfinished one
 * after the lesson they finished last; else the first unfinished one. Null when nothing was started, or all is done.
 */
export function nextUp(order: readonly string[], done: ReadonlySet<string>, resume: Resume): string | null {
  const open = (id: string) => order.includes(id) && !done.has(id);
  const [last] = Object.entries(resume)
    .filter(([id]) => open(id))
    .sort((a, b) => b[1].at - a[1].at);
  if (last) return last[0];
  const finished = [...done].filter((id) => order.includes(id));
  if (finished.length === 0) return null;
  const from = order.indexOf(finished.at(-1)!) + 1;
  return [...order.slice(from), ...order.slice(0, from)].find(open) ?? null;
}

export function startContinue(root: HTMLElement): void {
  const start = root.querySelector<HTMLElement>("[data-start]");
  const links = [...document.querySelectorAll<HTMLAnchorElement>("[data-course-nav] [data-ready-lesson] a")];
  if (!start || links.length === 0) return;
  const idOf = (a: Element) => a.closest<HTMLElement>("[data-progress-id]")!.dataset.progressId!;
  const byId = new Map(links.map((a) => [idOf(a), a]));
  const order = [...byId.keys()];
  const cta = start.querySelector<HTMLAnchorElement>("[data-start-link]")!;
  const label = cta.querySelector<HTMLElement>("[data-start-label]")!;
  const note = start.querySelector<HTMLElement>("[data-start-note]")!;
  const meter = root.querySelector<HTMLElement>("[data-start-progress]")!;
  const built = { href: cta.getAttribute("href")!, label: label.textContent!, note: note.textContent! };

  const paint = () => {
    const store = safeStore();
    const done = readDone(store);
    const count = order.filter((id) => done.has(id)).length;
    const next = nextUp(order, done, readResume(store));
    const link = next ? byId.get(next) : undefined;
    cta.setAttribute("href", link?.getAttribute("href") ?? built.href);
    label.textContent = link ? fill(start.dataset.tContinue!, { id: next! }) : built.label;
    note.textContent = link ? link.querySelector(".lesson-title")!.textContent!.trim() : count === order.length ? start.dataset.tAll! : built.note;
    meter.hidden = count === 0;
    meter.style.setProperty("--done", String(count / order.length));
    meter.querySelector("[data-start-count]")!.textContent = fill(meter.dataset.tCount!, { done: count, total: order.length });
    for (const card of document.querySelectorAll<HTMLElement>("[data-chapter-lessons]")) {
      const ids = card.dataset.chapterLessons!.split(" ");
      const n = ids.filter((id) => done.has(id)).length;
      const text = card.querySelector<HTMLElement>("[data-chapter-progress]")!;
      text.textContent = n === 0 ? text.dataset.none! : n === ids.length ? text.dataset.all! : fill(text.dataset.some!, { done: n, total: ids.length });
      card.toggleAttribute("data-started", n > 0);
      card.toggleAttribute("data-finished", n === ids.length);
      card.style.setProperty("--done", String(n / ids.length));
    }
    document.documentElement.removeAttribute("data-returning");
  };
  paint();
  addEventListener("storage", paint);
  addEventListener("pageshow", (e) => {
    if (e.persisted) paint();
  });
}
