/*
 * A short message in the page's toast region (Toast.astro: a role="status" element, so screen readers hear it).
 * The text goes in, [data-shown] fades it in (CSS), and both go again after SHOW_MS. Calling again restarts it.
 */
const SHOW_MS = 2600;
/** Longer than the fade-out in Toast.astro, so the text never vanishes while it is still drawn. */
const FADE_MS = 300;

const timers = new WeakMap<HTMLElement, number[]>();

export function showToast(el: HTMLElement, text: string): void {
  for (const id of timers.get(el) ?? []) clearTimeout(id);
  el.textContent = text;
  el.setAttribute("data-shown", "");
  const hide = window.setTimeout(() => el.removeAttribute("data-shown"), SHOW_MS);
  const clear = window.setTimeout(() => (el.textContent = ""), SHOW_MS + FADE_MS);
  timers.set(el, [hide, clear]);
}
