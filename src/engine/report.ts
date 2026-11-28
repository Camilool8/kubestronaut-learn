/** Surfaces an error without rejecting a show promise or stopping the clock (reportError, else the console). */
export function report(err: unknown): void {
  if (typeof globalThis.reportError === "function") globalThis.reportError(err);
  else console.error(err);
}
