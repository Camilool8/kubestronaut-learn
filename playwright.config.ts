import { defineConfig, devices } from "@playwright/test";

// KS_E2E_PORT lets several worktrees run the browser tests at once without sharing a server.
// (The project has no @types/node, so `process` is declared for this one read.)
declare const process: { env: Record<string, string | undefined> };
const port = Number(process.env.KS_E2E_PORT ?? 4321);
const prebuilt = process.env.KS_E2E_PREBUILT === "1";
const url = `http://localhost:${port}/kubestronaut-learn/`;

export default defineConfig({
  testDir: "tests/e2e",
  use: {
    baseURL: url,
    // Scrollbars lie over the page, as on phones and on macOS. On Linux they would take 15px of a phone's width.
    launchOptions: { args: ["--enable-features=OverlayScrollbar"] },
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] }, grepInvert: /@quiet/ },
    // Timing tests that a loaded machine can fail on its own (frame-cost's 4x CPU long-task check, and the frame by
    // frame checks of an interrupted step), tagged @quiet.
    // `pnpm e2e` and `pnpm check` run this project on its own after the chromium project, so nothing else competes
    // for the CPU; a bare `playwright test` runs both projects together.
    { name: "quiet", use: { ...devices["Desktop Chrome"] }, grep: /@quiet/ },
  ],
  webServer: {
    command: prebuilt
      ? `pnpm preview --port ${port} --ignore-lock`
      : `pnpm build && pnpm preview --port ${port} --ignore-lock`,
    url,
    // Build plus preview can take minutes when several worktrees run suites at once.
    timeout: 300_000,
  },
});
