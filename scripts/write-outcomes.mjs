/** Ask real R about every exercise line and save what it says. Works the same in every shell. */
import { spawnSync } from "node:child_process";

const { status } = spawnSync("npx vitest run tests/r-tasks.test.ts", { stdio: "inherit", shell: true, env: { ...process.env, WRITE_OUTCOMES: "1" } });
process.exit(status ?? 1);
