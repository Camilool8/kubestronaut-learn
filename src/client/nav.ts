/*
 * The course nav (CourseNav.astro) and the bar's menu button (ProjectBar.astro).
 *
 * - Chapters: the build-time chapter links become toggles; one chapter is open at a time, with closed chapters inert.
 * - Drawer (below 1260px): the menu button opens #course-drawer with role="dialog" and aria-modal="true". While open
 *   the page behind (bar, skip link, main) is inert and the document does not scroll, and Tab stays in the drawer.
 *   It closes on Escape, the scrim, the close button, swiping left > 60px, choosing a link, and crossing to 1260px.
 * - Fold (1260px and up, lesson pages only): the same button folds the sidebar away and brings it back; a lesson
 *   opens with it folded ([lesson].astro sets data-nav-fold before the first paint) and the choice is stored.
 * - Search: the field over the list keeps the lessons whose name, number or chapter has the words; Escape clears it
 *   first, and closes the drawer only when it is empty.
 * - Progress: paints the done marks from storage (progress.ts).
 *
 * Without this module the bar shows a link to the course home instead of the button, and the nav stays a plain
 * list (the CSS shows only the current chapter's lessons).
 */
import { paintDone, readDone, safeStore } from "./progress";
import { fill } from "./steps";
import { SIDEBAR_LAYOUT as WIDE } from "./layout-queries";
import { writeJSON } from "../lib/store";

/** The lesson sidebar's fold, "open" or "closed" ([lesson].astro reads it by hand before the first paint). */
const NAV_KEY = "ks-nav";

const all = <T extends Element>(root: ParentNode, sel: string) => [...root.querySelectorAll<T>(sel)];
const SWIPE_DISMISS_PX = 60;
/** Longer than the sidebar's fold (global.css: --dur-3 plus the nav's fade), after which its easing mark is cleared. */
const FOLD_MS = 520;
/** The drawer has slid away by then (--dur-2, CourseNav.astro), with room to spare. */
const CLOSE_MS = 400;
const SWIPE_LOCK_PX = 8;

/** Lower case, no accents or punctuation: "ReplicaSets & Deployments" is found by "replicaset", 4.4 by "4.4". */
const plain = (text: string) => text.normalize("NFKD").toLowerCase().replace(/[^a-z0-9. ]+/g, " ");

/** Whether every word of `query` starts a word of `text`, or sits inside a long one (4 letters and more). */
export function matches(text: string, query: string): boolean {
  const words = plain(text).split(/\s+/);
  return plain(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((q) => words.some((w) => w.startsWith(q) || (q.length >= 4 && w.includes(q))));
}

export function initNav(): void {
  const nav = document.querySelector<HTMLElement>("[data-course-nav]");
  const paint = () => paintDone(document, readDone(safeStore()));
  paint();
  addEventListener("storage", paint);
  addEventListener("pageshow", (e) => {
    if (e.persisted) paint();
  });

  if (!nav) return;
  const chapters = all<HTMLElement>(nav, "[data-nav-chapter]");
  chapters.forEach(wireChapter);

  /* ------------------------------------------------------------ chapters */

  function setOpen(ch: HTMLElement, open: boolean): void {
    ch.classList.toggle("is-open", open);
    ch.querySelector("[data-ch-toggle]")?.setAttribute("aria-expanded", String(open));
    const group = ch.querySelector<HTMLElement>("[data-nav-lessons]");
    if (group) group.inert = !open;
  }

  function wireChapter(ch: HTMLElement): void {
    const link = ch.querySelector<HTMLElement>("[data-ch-link]");
    const toggle = ch.querySelector<HTMLButtonElement>("[data-ch-toggle]");
    const group = ch.querySelector<HTMLElement>("[data-nav-lessons]");
    if (group) group.inert = !ch.classList.contains("is-open");
    if (!link || !toggle) return;
    // Keep focus on the row if it was on the link (the module can load after the reader starts tabbing).
    const hadFocus = document.activeElement === link;
    toggle.hidden = false;
    link.hidden = true;
    if (hadFocus) toggle.focus();
    toggle.addEventListener("click", () => {
      const open = !ch.classList.contains("is-open");
      for (const other of chapters) if (other !== ch) setOpen(other, false);
      setOpen(ch, open);
    });
  }

  /* ------------------------------------------------------------ search */

  const search = nav.querySelector<HTMLInputElement>("[data-nav-search]");
  const found = nav.querySelector<HTMLElement>("[data-nav-found]");
  const lessons = chapters.flatMap((ch) => {
    const name = ch.querySelector(".ch-title")!.textContent!;
    return all<HTMLElement>(ch, "[data-progress-id]").map((row) => ({ ch, row, text: `${row.dataset.progressId} ${row.querySelector(".lesson-title")!.textContent} ${name}` }));
  });
  /** The chapters that were open before the search, to go back to. */
  let before: HTMLElement[] | null = null;
  function find(): void {
    const query = search!.value.trim();
    nav!.setAttribute("data-instant", "");
    requestAnimationFrame(() => nav!.removeAttribute("data-instant"));
    if (query && !before) before = chapters.filter((ch) => ch.classList.contains("is-open"));
    const hits = new Set(query ? lessons.filter((l) => matches(l.text, query)).map((l) => l.row) : []);
    for (const { row } of lessons) row.toggleAttribute("data-off", query !== "" && !hits.has(row));
    for (const ch of chapters) {
      const has = lessons.some((l) => l.ch === ch && hits.has(l.row));
      ch.toggleAttribute("data-off", query !== "" && !has);
      setOpen(ch, query ? has : (before ?? []).includes(ch));
    }
    for (const part of all<HTMLElement>(nav!, "[data-nav-part]")) part.toggleAttribute("data-off", query !== "" && !part.querySelector("[data-nav-chapter]:not([data-off])"));
    for (const row of all<HTMLElement>(nav!, "[data-nav-practice], .overview")) row.toggleAttribute("data-off", query !== "");
    if (!query) before = null;
    if (found) found.textContent = !query ? "" : hits.size === 0 ? found.dataset.none! : fill(hits.size === 1 ? found.dataset.one! : found.dataset.other!, { count: hits.size });
    if (query) nav!.querySelector("[data-nav-tree]")!.scrollTop = 0;
  }
  function clearSearch(): boolean {
    if (!search?.value) return false;
    search.value = "";
    find();
    return true;
  }
  if (search) {
    nav.querySelector<HTMLElement>("[data-nav-find]")!.hidden = false;
    search.addEventListener("input", find);
    search.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && clearSearch()) {
        e.preventDefault();
        e.stopPropagation();
      }
      // Enter opens the only lesson, or goes to the first.
      if (e.key !== "Enter" || !search.value.trim()) return;
      const [first, second] = all<HTMLAnchorElement>(nav, "[data-progress-id]:not([data-off]) a");
      e.preventDefault();
      if (first && !second) first.click();
      else first?.focus();
    });
  }

  /* ------------------------------------------------------------ drawer */

  const button = document.querySelector<HTMLButtonElement>("button[data-menu]");
  if (!button) return;
  const link = document.querySelector<HTMLElement>("[data-menu-link]");
  const scrim = document.querySelector<HTMLElement>("[data-nav-scrim]");
  const close = nav.querySelector<HTMLButtonElement>("[data-nav-close]");
  const tree = nav.querySelector<HTMLElement>("[data-nav-tree]");
  const wide = matchMedia(WIDE);
  const root = document.documentElement;
  const behind = () =>
    [document.querySelector(".skip-link"), document.querySelector(".project-bar"), document.querySelector("main")].filter(
      (el): el is HTMLElement => el instanceof HTMLElement && !el.contains(nav),
    );
  let isOpen = false;

  button.hidden = false;
  if (link) link.hidden = true;
  if (close) close.hidden = false;
  nav.inert = !wide.matches;

  /** The row to focus on open: the current page's link, else the first chapter. Its chapter is opened at once. */
  function target(): HTMLElement | null {
    const current = nav!.querySelector<HTMLElement>('[data-nav-tree] [aria-current="page"]');
    const ch = current?.closest<HTMLElement>("[data-nav-chapter]");
    if (current && ch) {
      if (!ch.classList.contains("is-open")) {
        nav!.setAttribute("data-instant", "");
        for (const other of chapters) setOpen(other, other === ch);
        requestAnimationFrame(() => nav!.removeAttribute("data-instant"));
      }
      return current;
    }
    return nav!.querySelector<HTMLElement>("[data-ch-toggle]");
  }

  /** Scroll the drawer (never the page) so `el` sits in the middle of whichever part of it scrolls. */
  function centre(el: HTMLElement): void {
    for (const box of [tree, nav]) {
      if (!box || box.scrollHeight <= box.clientHeight) continue;
      const r = el.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      box.scrollTop += r.top - b.top - (b.height - r.height) / 2;
      return;
    }
  }

  let closeTimer = 0;
  function openDrawer(): void {
    if (isOpen || wide.matches) return;
    isOpen = true;
    nav!.inert = false;
    nav!.setAttribute("role", "dialog");
    nav!.setAttribute("aria-modal", "true");
    nav!.setAttribute("data-open", "");
    scrim?.setAttribute("data-open", "");
    button!.setAttribute("aria-expanded", "true");
    for (const el of behind()) el.inert = true;
    root.setAttribute("data-nav-open", "");
    const el = target();
    if (el) {
      centre(el);
      el.focus({ preventScroll: true });
    }
  }

  /** `restore`: put focus back on the menu button (not when the button is gone, at 1260px and up). */
  function closeDrawer(restore: boolean): void {
    if (!isOpen) return;
    isOpen = false;
    clearSearch();
    nav!.removeAttribute("data-open");
    nav!.removeAttribute("role");
    nav!.removeAttribute("aria-modal");
    scrim?.removeAttribute("data-open");
    button!.setAttribute("aria-expanded", "false");
    for (const el of behind()) el.inert = false;
    root.removeAttribute("data-nav-open");
    // While it slides away the bar is still under it: a page change that starts now must not lift the bar above it.
    root.setAttribute("data-nav-closing", "");
    clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => root.removeAttribute("data-nav-closing"), CLOSE_MS);
    nav!.inert = !wide.matches;
    if (restore) button!.focus();
  }

  /* The sidebar's fold on a lesson page, 1260px and up: not a dialog, the column simply leaves or returns. */
  root.setAttribute("data-nav-ready", "");
  const folds = root.hasAttribute("data-nav-fold");
  const folded = () => root.getAttribute("data-nav-fold") === "closed";
  const syncFold = () => {
    if (!folds) return;
    if (wide.matches) button.setAttribute("aria-expanded", String(!folded()));
    nav.inert = wide.matches ? folded() : !isOpen;
  };
  let foldTimer = 0;
  function toggleFold(): void {
    const open = folded();
    // The change is eased (global.css) only while this mark is on: a resize or the first paint never animates.
    root.setAttribute("data-nav-anim", "");
    clearTimeout(foldTimer);
    foldTimer = window.setTimeout(() => root.removeAttribute("data-nav-anim"), FOLD_MS);
    root.setAttribute("data-nav-fold", open ? "open" : "closed");
    writeJSON(safeStore(), NAV_KEY, open ? "open" : "closed");
    syncFold();
    if (open) target()?.focus({ preventScroll: true });
  }
  syncFold();

  button.addEventListener("click", () => {
    if (folds && wide.matches) toggleFold();
    else if (isOpen) closeDrawer(true);
    else openDrawer();
  });
  close?.addEventListener("click", () => closeDrawer(true));
  scrim?.addEventListener("click", () => closeDrawer(true));
  nav.addEventListener("click", (e) => {
    if (isOpen && (e.target as Element).closest("a[href]")) closeDrawer(false);
  });
  document.addEventListener("keydown", (e) => {
    if (!isOpen) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeDrawer(true);
    } else if (e.key === "Tab") {
      wrapFocus(e);
    }
  });
  wide.addEventListener("change", () => {
    if (isOpen) closeDrawer(false);
    else nav.inert = !wide.matches;
    if (!wide.matches) button.setAttribute("aria-expanded", "false");
    syncFold();
  });

  /* ------------------------------------------------------------ swipe-left dismissal */

  let swipe: { id: number; startX: number; startY: number; dx: number; locked: "x" | "y" | null } | null = null;

  nav.addEventListener("pointerdown", (e) => {
    if (!isOpen || (e.pointerType === "mouse" && e.button !== 0)) return;
    swipe = { id: e.pointerId, startX: e.clientX, startY: e.clientY, dx: 0, locked: null };
  });

  document.addEventListener("pointermove", (e) => {
    if (!swipe || e.pointerId !== swipe.id || !isOpen) return;
    const dx = e.clientX - swipe.startX;
    const dy = e.clientY - swipe.startY;
    if (!swipe.locked) {
      if (Math.abs(dx) < SWIPE_LOCK_PX && Math.abs(dy) < SWIPE_LOCK_PX) return;
      swipe.locked = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }
    if (swipe.locked !== "x") return;
    swipe.dx = Math.min(0, dx);
    nav.style.setProperty("transition", "none");
    nav.style.setProperty("translate", `${swipe.dx}px 0`);
  });

  const endSwipe = (e: PointerEvent, cancelled: boolean) => {
    if (!swipe || e.pointerId !== swipe.id) return;
    const { locked, dx } = swipe;
    swipe = null;
    nav.style.removeProperty("transition");
    nav.style.removeProperty("translate");
    if (!cancelled && locked === "x" && dx < -SWIPE_DISMISS_PX) {
      closeDrawer(true);
    }
  };
  document.addEventListener("pointerup", (e) => endSwipe(e, false));
  document.addEventListener("pointercancel", (e) => endSwipe(e, true));

  /** Keep Tab and Shift+Tab wrapping at the drawer boundaries while siblings and closed chapters are inert. */
  function wrapFocus(e: KeyboardEvent): void {
    const candidates = all<HTMLElement>(nav!, "a[href]:not([hidden]), button:not([hidden]):not(:disabled), input").filter(
      (el) => !el.closest("[inert]") && el.checkVisibility(),
    );
    if (!candidates.length) return;
    const first = candidates[0]!;
    const last = candidates[candidates.length - 1]!;
    const active = document.activeElement as HTMLElement | null;
    const inside = !!active && nav!.contains(active);
    if (e.shiftKey && (!inside || active === first)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (!inside || active === last)) {
      e.preventDefault();
      first.focus();
    }
  }
}
