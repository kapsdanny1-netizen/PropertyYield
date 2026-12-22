import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

function run(script, args) {
  const result = spawnSync(process.execPath, [require.resolve(script), ...args], {
    stdio: "inherit",
    env: process.env,
  });
  if (result.error) throw result.error;
  if (result.signal) process.kill(process.pid, result.signal);
  if (result.status !== 0) process.exit(result.status ?? 1);
}

// Vercel caches dependencies, so @prisma/client's install hook is not enough:
// generate explicitly on each Vercel build before Next traces server functions.
// Local demo builds do not need the Prisma engines or a database connection.
if (process.env.VERCEL === "1") {
  console.log("Generating Prisma Client for Vercel deployment...");
  run("prisma/build/index.js", ["generate"]);
}
run("next/dist/bin/next", ["build"]);
