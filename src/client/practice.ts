import { copyText } from "./copy";

export type System = "mac" | "win" | "linux";

/** The reader's system, from what the browser says about itself. A phone, or anything unknown, reads as null. */
export function systemOf(agent: string): System | null {
  if (/android|iphone|ipad|mobile/i.test(agent)) return null;
  if (/windows/i.test(agent)) return "win";
  if (/mac os|macintosh/i.test(agent)) return "mac";
  if (/linux|cros|x11/i.test(agent)) return "linux";
  return null;
}

/**
 * The simulator guide: opens on the reader's own system (the switch itself is radio buttons and CSS, so it works
 * without this) and brings the copy buttons to life. The visible label and one live region both say how a copy went.
 */
export function startPractice(): void {
  const root = document.querySelector<HTMLElement>("[data-practice]");
  if (!root) return;
  const system = systemOf(navigator.userAgent);
  const radio = system && root.querySelector<HTMLInputElement>(`input[name="os"][value="${system}"]`);
  if (radio) radio.checked = true;
  const status = root.querySelector<HTMLElement>("[data-copy-status]");
  for (const box of root.querySelectorAll<HTMLElement>("[data-cmd]")) wireCopy(box, status);
}

function wireCopy(box: HTMLElement, status: HTMLElement | null): void {
  const button = box.querySelector<HTMLButtonElement>("[data-copy]");
  const label = button?.querySelector<HTMLElement>("[data-copy-label]");
  if (!button || !label || !status) return;
  const text = [...box.querySelectorAll("[data-command]")].map((line) => line.textContent!.replace(/\n$/, "")).join("\n");
  let timer: ReturnType<typeof setTimeout> | undefined;
  button.hidden = false;
  button.addEventListener("click", async () => {
    const result = await copyText(text, navigator.clipboard);
    clearTimeout(timer);
    label.textContent = result === "copied" ? button.dataset.copied! : button.dataset.failed!;
    button.dataset.state = result;
    // Emptied first, so that a repeat is announced too.
    status.textContent = "";
    requestAnimationFrame(() => (status.textContent = result === "copied" ? status.dataset.copied! : status.dataset.failed!));
    timer = setTimeout(() => {
      label.textContent = button.dataset.copyWord!;
      delete button.dataset.state;
      status.textContent = "";
    }, 2500);
  });
}
