/*
 * A short message in the page's toast region (Toast.astro: a role="status" element, so screen readers hear it).
 * After `delayMs` the text goes in and [data-shown] fades it in (CSS); both go again SHOW_MS later. Calling again
 * restarts it, cancelling a message still waiting for its delay.
 */
const SHOW_MS = 2600;
/** Longer than the fade-out in Toast.astro, so the text never vanishes while it is still drawn. */
const FADE_MS = 300;
/**
 * The default wait before the message: the lesson's own live region (#lesson-live) announces the step at the same
 * moment, and two live regions changing together get one of them dropped or run together by screen readers.
 */
export const TOAST_DELAY_MS = 500;

const timers = new WeakMap<HTMLElement, number[]>();

export function showToast(el: HTMLElement, text: string, delayMs = TOAST_DELAY_MS): void {
  for (const id of timers.get(el) ?? []) clearTimeout(id);
  const show = window.setTimeout(() => {
    el.textContent = text;
    el.setAttribute("data-shown", "");
  }, delayMs);
  const hide = window.setTimeout(() => el.removeAttribute("data-shown"), delayMs + SHOW_MS);
  const clear = window.setTimeout(() => (el.textContent = ""), delayMs + SHOW_MS + FADE_MS);
  timers.set(el, [show, hide, clear]);
}
