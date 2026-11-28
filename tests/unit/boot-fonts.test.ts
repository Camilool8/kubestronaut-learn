// @vitest-environment jsdom
/*
 * The lesson waits briefly for the web fonts before it builds the live scene (boot.ts init): sticker widths are
 * measured by canvas in those fonts. fontsSettled is that wait and its one decision: carry on (true), or stop because
 * the page fell back to the no-JavaScript reading or the lesson ended while it waited (false).
 */
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { fontsSettled } from "../../src/client/lesson/boot";

const MS = 1500;
let root: HTMLElement;

beforeEach(() => {
  vi.useFakeTimers();
  document.body.innerHTML = "<div data-lesson></div>";
  root = document.querySelector<HTMLElement>("[data-lesson]")!;
});
afterEach(() => {
  vi.useRealTimers();
});

/** A promise that never settles: fonts that never finish loading. */
const never = () => new Promise<never>(() => {});

test("true once the fonts are ready", async () => {
  const got = fontsSettled(root, new AbortController().signal, Promise.resolve(), MS);
  await expect(got).resolves.toBe(true);
});

test("true after `ms` when the fonts never get ready", async () => {
  let done: boolean | undefined;
  void fontsSettled(root, new AbortController().signal, never(), MS).then((v) => (done = v));
  await vi.advanceTimersByTimeAsync(MS - 1);
  expect(done).toBeUndefined();
  await vi.advanceTimersByTimeAsync(1);
  expect(done).toBe(true);
});

test("true at once with no font API at all: there is nothing to wait for", async () => {
  let done: boolean | undefined;
  void fontsSettled(root, new AbortController().signal, undefined, MS).then((v) => (done = v));
  await vi.advanceTimersByTimeAsync(0); // microtasks only: the timer has not run
  expect(done).toBe(true);
});

test("false when the lesson ends during the wait", async () => {
  const c = new AbortController();
  let done: boolean | undefined;
  void fontsSettled(root, c.signal, never(), MS).then((v) => (done = v));
  await vi.advanceTimersByTimeAsync(100);
  c.abort();
  await vi.advanceTimersByTimeAsync(MS);
  expect(done).toBe(false);
});

test("false when the page fell back during the wait", async () => {
  let done: boolean | undefined;
  void fontsSettled(root, new AbortController().signal, never(), MS).then((v) => (done = v));
  root.setAttribute("data-fallback", "");
  await vi.advanceTimersByTimeAsync(MS);
  expect(done).toBe(false);
});

test("false when the page has already fallen back, even with the fonts ready", async () => {
  root.setAttribute("data-fallback", "");
  await expect(fontsSettled(root, new AbortController().signal, Promise.resolve(), MS)).resolves.toBe(false);
});
