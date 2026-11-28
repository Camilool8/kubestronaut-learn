import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
const env = { ...process.env, KS_E2E_PREBUILT: "1" };

const run = (cmd, cmdArgs, extraEnv = process.env) => {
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
