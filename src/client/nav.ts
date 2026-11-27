/*
 * The course nav (CourseNav.astro) and the bar's menu button (ProjectBar.astro), spec "2. Navigation shell".
 *
 * - Chapters: the build-time chapter links become toggles; one chapter is open at a time.
 * - Drawer (below 1260px): the menu button opens #course-drawer. While open the page behind (bar, skip link, main)
 *   is inert and the document does not scroll, and Tab stays in the drawer. It closes on Escape, the scrim, the
 *   close button, choosing a link, and crossing to 1260px (where the same nav is the sidebar). Focus goes to the
 *   current page's row on open and back to the menu button on close. Closed, the drawer is inert.
 * - Progress: paints the done marks from storage (progress.ts), again when another tab changes them.
 *
 * Without this module the bar shows a link to the course home instead of the button, and the nav stays a plain
 * list (the CSS shows only the current chapter's lessons).
 */
import { paintDone, readDone, safeStore } from "./progress";
import { SIDEBAR_LAYOUT as WIDE } from "./layout-queries";

const all = <T extends Element>(root: ParentNode, sel: string) => [...root.querySelectorAll<T>(sel)];

/** Can take focus right now: rendered, not hidden by visibility, not inside an inert subtree. */
function focusable(el: HTMLElement): boolean {
  if (el.closest("[inert]") || el.hidden || !el.getClientRects().length) return false;
  return getComputedStyle(el).visibility !== "hidden";
}

export function initNav(): void {
  const paint = () => paintDone(document, readDone(safeStore()));
  paint();
  addEventListener("storage", paint);
  addEventListener("pageshow", (e) => {
    if (e.persisted) paint();
  });

  const nav = document.querySelector<HTMLElement>("[data-course-nav]");
  if (!nav) return;
  const chapters = all<HTMLElement>(nav, "[data-nav-chapter]");
  chapters.forEach(wireChapter);

  /* ------------------------------------------------------------ chapters */

  function setOpen(ch: HTMLElement, open: boolean): void {
    ch.classList.toggle("is-open", open);
    ch.querySelector("[data-ch-toggle]")?.setAttribute("aria-expanded", String(open));
  }

  function wireChapter(ch: HTMLElement): void {
    const link = ch.querySelector<HTMLElement>("[data-ch-link]");
    const toggle = ch.querySelector<HTMLButtonElement>("[data-ch-toggle]");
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
        for (const other of chapters) setOpen(other, other === ch);
        // Skip the fold so the row is where it will stay before it is centred.
        ch.querySelector<HTMLElement>("[data-nav-lessons]")?.style.setProperty("transition", "none");
        ch.querySelector<HTMLElement>("[data-nav-lessons] > *")?.style.setProperty("transition", "none");
        ch.offsetHeight; // apply the open state now
        ch.querySelector<HTMLElement>("[data-nav-lessons]")?.style.removeProperty("transition");
        ch.querySelector<HTMLElement>("[data-nav-lessons] > *")?.style.removeProperty("transition");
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

  function openDrawer(): void {
    if (isOpen || wide.matches) return;
    isOpen = true;
    nav!.inert = false;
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
    nav!.removeAttribute("data-open");
    scrim?.removeAttribute("data-open");
    button!.setAttribute("aria-expanded", "false");
    for (const el of behind()) el.inert = false;
    root.removeAttribute("data-nav-open");
    nav!.inert = !wide.matches;
    if (restore) button!.focus();
  }

  button.addEventListener("click", () => (isOpen ? closeDrawer(true) : openDrawer()));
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
      trap(e);
    }
  });
  wide.addEventListener("change", () => {
    if (isOpen) closeDrawer(false);
    else nav.inert = !wide.matches;
  });

  /** Tab and Shift+Tab wrap around inside the open drawer. */
  function trap(e: KeyboardEvent): void {
    const items = all<HTMLElement>(nav!, "a[href], button").filter(focusable);
    if (!items.length) return;
    const first = items[0]!;
    const last = items[items.length - 1]!;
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
