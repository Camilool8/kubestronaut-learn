import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    include: ["tests/unit/**/*.test.ts"],
    // Some tests read every lesson. On a busy or slow machine they need more than the default 5 seconds.
    testTimeout: 20_000,
  },
});
