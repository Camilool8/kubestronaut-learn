import { defineConfig, devices } from "@playwright/test";

const url = "http://localhost:4321/kubestronaut-learn/";

export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL: url },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "pnpm build && pnpm preview --port 4321 --ignore-lock",
    url,
    timeout: 120_000,
  },
});
