// Shows that check.mjs can fail: runs it once a mutant of mutant-list.mjs,
// with the same arguments, and expects its first failure to be the check the
// mutant names. Prints `ok <name>` or `not ok <name>\t<detail>` a mutant, then
// `checks: N`, and exits 0 only when every mutant was caught.
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fileOf, MUTANTS } from "./mutant-list.mjs";

/** The most one run may take. `AT_ONCE` at a time, every run hanging still ends inside the 240 s tests/suite/net.js gives this script, so each is named. */
const RUN_MS = 20000;

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "check.mjs");

const run = (index) =>
  new Promise((resolve) => {
    const child = spawn(process.execPath, [script, ...process.argv.slice(2)], {
      env: { ...process.env, HOST_DEVICE_MUTANT: String(index) },
      stdio: ["ignore", "pipe", "inherit"],
      timeout: RUN_MS,
      killSignal: "SIGKILL",
    });
    let out = "";
    child.stdout.on("data", (chunk) => {
      out += chunk;
    });
    child.on("error", (e) => resolve({ status: String(e), out }));
    child.on("close", (status) => resolve({ status, out }));
  });

/** How many run at once: each is one short Node process. */
const AT_ONCE = 4;
const results = [];
const next = async (i) => {
  if (i < MUTANTS.length) {
    results[i] = await run(i);
    await next(i + AT_ONCE);
  }
};
await Promise.all(Array.from({ length: AT_ONCE }, (_, lane) => next(lane)));

let failed = 0;
for (const [i, { status, out }] of results.entries()) {
  const { what, fails } = MUTANTS[i];
  const name = `a ${fileOf(i)} ${what} fails "${fails}"`;
  const first = /^not ok ([^\t\n]*)/m.exec(out)?.[1];
  if (status === 1 && first === fails) {
    console.log(`ok ${name}`);
  } else {
    failed++;
    console.log(`not ok ${name}\tstatus ${status}, first failure: ${first ?? "none"}`);
  }
}
console.log(`checks: ${results.length}`);
process.exit(failed === 0 ? 0 : 1);
