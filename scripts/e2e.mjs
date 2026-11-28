import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
const baseEnv = { ...process.env };
if (baseEnv.PLAYWRIGHT_BROWSERS_PATH?.includes("cursor-sandbox-cache")) {
  delete baseEnv.PLAYWRIGHT_BROWSERS_PATH;
}
const env = { ...baseEnv, KS_E2E_PREBUILT: "1" };

const run = (cmd, cmdArgs, extraEnv = baseEnv) => {
  const res = spawnSync(cmd, cmdArgs, { stdio: "inherit", env: extraEnv });
  if (res.error) throw res.error;
  return res.status ?? 1;
};

const buildCode = run("pnpm", ["build"]);
if (buildCode !== 0) process.exit(buildCode);

const chromiumCode = run("pnpm", ["playwright", "test", "--project=chromium", ...args], env);
if (chromiumCode !== 0) process.exit(chromiumCode);

const quietCode = run(
  "pnpm",
  ["playwright", "test", "--project=quiet", "--pass-with-no-tests", ...args],
  env,
);
process.exit(quietCode);
