import { copyText } from "./copy";

const SIM_PROBE_URL = "http://localhost:8080/";
const PROBE_TIMEOUT_MS = 600;

async function isSimulatorReachable(): Promise<boolean> {
  try {
    await fetch(SIM_PROBE_URL, {
      mode: "no-cors",
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
    });
    return true;
  } catch {
    return false;
  }
}

export function initCheckpoint(navigate: (url: string) => void = (url) => window.location.assign(url)): void {
  const dialog = document.querySelector<HTMLDialogElement>("dialog[data-sim-preflight]");
  const cmdEl = dialog?.querySelector<HTMLElement>("[data-preflight-cmd]");
  const anywayEl = dialog?.querySelector<HTMLAnchorElement>("[data-preflight-anyway]");
  const copyBtn = dialog?.querySelector<HTMLButtonElement>("[data-preflight-copy]");
  const statusEl = dialog?.querySelector<HTMLElement>("[data-preflight-status]");
  if (!dialog || !cmdEl || !anywayEl || !copyBtn || !statusEl) return;

  const d = copyBtn.dataset;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let lastMsg = "";

  const resetCopy = () => {
    clearTimeout(timer);
    copyBtn.textContent = d.tCopy ?? "";
    delete copyBtn.dataset.state;
    statusEl.textContent = "";
  };

  for (const link of document.querySelectorAll<HTMLAnchorElement>("a[data-drill-link]")) {
    link.addEventListener("click", async (e) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.defaultPrevented) return;
      const href = link.href;
      const bank = link.dataset.bank ?? "";
      e.preventDefault();

      if (await isSimulatorReachable()) {
        navigate(href);
        return;
      }

      resetCopy();
      const program = Object.assign(document.createElement("span"), { className: "tok-key", textContent: "./sim" });
      cmdEl.replaceChildren(program, bank ? ` up ${bank}` : " up");
      anywayEl.href = href;
      if (!dialog.open) dialog.showModal();
    });
  }

  for (const btn of dialog.querySelectorAll<HTMLButtonElement>("[data-preflight-close]")) {
    btn.addEventListener("click", () => dialog.close());
  }

  copyBtn.addEventListener("click", async () => {
    const result = await copyText(cmdEl.textContent ?? "", navigator.clipboard);
    clearTimeout(timer);
    copyBtn.textContent = (result === "copied" ? d.tCopied : d.tFailed) ?? "";
    copyBtn.dataset.state = result;
    let msg = (result === "copied" ? d.tAnnounceCopied : d.tAnnounceFailed) ?? "";
    if (msg === lastMsg) msg += "\u00a0";
    lastMsg = msg;
    statusEl.textContent = "";
    requestAnimationFrame(() => (statusEl.textContent = msg));
    timer = setTimeout(resetCopy, 2500);
  });

  // Fallback light-dismiss where native dialog[closedby="any"] is unsupported.
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener("pointerdown", (e) => {
      pressedOutside = outside(e);
    });
    dialog.addEventListener("pointerup", (e) => {
      if (pressedOutside && outside(e)) dialog.close();
    });
  }
}
