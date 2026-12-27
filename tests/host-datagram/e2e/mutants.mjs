// Shows that check.mjs can fail: runs it once a mutant of mutant-list.mjs,
// with the same arguments, and expects its first failure to be the check the
// mutant names. Prints `ok <name>` or `not ok <name>\t<detail>` a mutant, then
// `checks: N`, and exits 0 only when every mutant was caught.
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MUTANTS } from "./mutant-list.mjs";

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "check.mjs");

const run = (index) =>
  new Promise((resolve) => {
    const child = spawn(process.execPath, [script, ...process.argv.slice(2)], {
      env: { ...process.env, HOST_DATAGRAM_E2E_MUTANT: String(index) },
      stdio: ["ignore", "pipe", "inherit"],
      // Past check.mjs's own watchdog, which names what hung.
      timeout: 70000,
      killSignal: "SIGKILL",
    });
    let out = "";
    child.stdout.on("data", (chunk) => {
      out += chunk;
    });
    child.on("error", (e) => resolve({ status: String(e), out }));
    child.on("close", (status) => resolve({ status, out }));
  });

/** How many run at once: each is a Chromium and a server. */
const AT_ONCE = 3;
const results = [];
for (let i = 0; i < MUTANTS.length; i += AT_ONCE) {
  results.push(...(await Promise.all(MUTANTS.slice(i, i + AT_ONCE).map((_, k) => run(i + k)))));
}

let failed = 0;
for (const [i, { status, out }] of results.entries()) {
  const { what, fails } = MUTANTS[i];
  const name = `a page-datagram.mjs ${what} fails "${fails}"`;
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
