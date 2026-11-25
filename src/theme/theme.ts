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
