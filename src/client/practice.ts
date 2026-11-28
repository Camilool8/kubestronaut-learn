import { copyText } from "./copy";

/**
 * The setup page's copy button. The button stays hidden until this runs (without JavaScript the commands are
 * still there to select). The visible label and a dedicated live region both report the real outcome.
 */
export function startPractice(): void {
  const root = document.querySelector<HTMLElement>("[data-practice]");
  if (root) wireCopy(root);
}

function wireCopy(root: HTMLElement): void {
  const btn = root.querySelector<HTMLButtonElement>("[data-copy]");
  const src = root.querySelector<HTMLElement>("[data-commands]");
  const status = root.querySelector<HTMLElement>("[data-copy-status]");
  if (!btn || !src || !status) return;
  const d = btn.dataset;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let last = "";
  btn.hidden = false;
  btn.addEventListener("click", async () => {
    const result = await copyText(src.dataset.copyText ?? "", navigator.clipboard);
    clearTimeout(timer);
    const label = btn.querySelector("[data-copy-label]");
    if (label) label.textContent = result === "copied" ? d.tCopied! : d.tFailed!;
    btn.dataset.state = result;
    let msg = result === "copied" ? d.tAnnounceCopied! : d.tAnnounceFailed!;
    if (msg === last) msg += " "; // a repeat is announced too
    last = msg;
    status.textContent = "";
    requestAnimationFrame(() => (status.textContent = msg));
    timer = setTimeout(() => {
      const label = btn.querySelector("[data-copy-label]");
      if (label) label.textContent = d.tCopy!;
      delete btn.dataset.state;
      status.textContent = "";
    }, 2500);
  });
}
