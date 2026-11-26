import { defineConfig, devices } from "@playwright/test";

// KS_E2E_PORT lets several worktrees run the browser tests at once without sharing a server.
const port = Number(process.env.KS_E2E_PORT ?? 4321);
const url = `http://localhost:${port}/kubestronaut-learn/`;

export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL: url },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `pnpm build && pnpm preview --port ${port} --ignore-lock`,
    url,
    timeout: 120_000,
  },
});
