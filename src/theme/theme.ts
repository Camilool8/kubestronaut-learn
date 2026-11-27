export type ThemePref = "system" | "light" | "dark";
export const THEME_KEY = "ks-theme";

/** Stored value to preference. Missing, invalid or unreadable storage means "system". */
export function readPref(storage: Pick<Storage, "getItem"> | null): ThemePref {
  try {
    const v = storage?.getItem(THEME_KEY);
    return v === "light" || v === "dark" || v === "system" ? v : "system";
  } catch {
    return "system";
  }
}

/** Mirror the preference into the color-scheme meta and, when pinned, data-theme on <html>. */
export function applyPref(doc: Document, pref: ThemePref): void {
  const meta = doc.querySelector('meta[name="color-scheme"]');
  if (pref === "system") {
    meta?.setAttribute("content", "light dark");
    doc.documentElement.removeAttribute("data-theme");
  } else {
    meta?.setAttribute("content", pref);
    doc.documentElement.dataset.theme = pref;
  }
}

/** Persist the preference ("system" removes the key). Never throws. */
export function savePref(storage: Pick<Storage, "setItem" | "removeItem"> | null, pref: ThemePref): void {
  try {
    if (pref === "system") storage?.removeItem(THEME_KEY);
    else storage?.setItem(THEME_KEY, pref);
  } catch {
    // Storage blocked or full: the choice still applies for this page.
  }
}

/**
 * Page background of each theme: the resolved value of the --bg token in src/styles/tokens.css (what body paints).
 * A unit test parses tokens.css so these cannot drift; the pre-paint script in Base.astro repeats them.
 */
export const THEME_COLOR = { light: "#f6f8fc", dark: "#101728" } as const;

/** Point the browser chrome colour at the resolved theme. No meta tag, no effect. */
export function setThemeColor(doc: Document, resolved: "light" | "dark"): void {
  doc.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[resolved]);
}

type ViewTransitionDoc = Document & {
  startViewTransition?: (cb: () => void) => { finished?: Promise<unknown> };
};

/** Counts theme transitions so only the latest one to finish clears data-theme-fade. */
let fades = 0;

/**
 * Run `apply` inside a same-document view transition (a 220ms cross-fade of the page, --dur-2, styled in global.css), or
 * straight away when the API is missing or the reader prefers reduced motion. The attribute scopes the fade to
 * this transition so cross-document lesson navigation keeps its own timing. A second switch before the first
 * finishes keeps the attribute: the first transition's end must not strip it from the one still running.
 */
export function switchTheme(doc: Document, apply: () => void, reduce: boolean): void {
  const start = (doc as ViewTransitionDoc).startViewTransition;
  if (reduce || typeof start !== "function") {
    apply();
    return;
  }
  const root = doc.documentElement;
  root.setAttribute("data-theme-fade", "");
  const id = ++fades;
  const done = () => {
    if (id === fades) root.removeAttribute("data-theme-fade");
  };
  const tr = start.call(doc, apply);
  if (tr?.finished) tr.finished.then(done, done);
  else done();
}
