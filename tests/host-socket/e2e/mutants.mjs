// Shows that the end-to-end check fails when a guard of
// runtime/page-socket.mjs is removed: runs check.mjs once for each entry of
// mutant-hook.mjs's MUTANTS, with that edit made in memory, and expects the
// first check that fails to be the one the entry names. Run by
// `node tests/run.js host-socket-e2e` with the directory check.mjs takes.
// Prints `ok <name>` or `not ok <name>\t<detail>` a mutant, then `checks: N`.
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { MUTANTS } from "./mutant-hook.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = path.resolve(process.argv[2]);

/** Runs check.mjs under mutant `index`; resolves to its exit status and output. */
const run = (index) =>
  new Promise((resolve) => {
    const child = spawn(
      process.execPath,
      ["--import", pathToFileURL(path.join(here, "mutant-hook.mjs")).href, path.join(here, "check.mjs"), dir],
      { env: { ...process.env, HOST_SOCKET_E2E_MUTANT: String(index) }, stdio: ["ignore", "pipe", "pipe"] },
    );
    let out = "";
    child.stdout.on("data", (chunk) => (out += chunk));
    child.stderr.on("data", (chunk) => (out += chunk));
    child.on("close", (status) => resolve({ status, out }));
  });

// Each has a server and a port of its own, so they run side by side.
const runs = await Promise.all(MUTANTS.map((_, index) => run(index)));
let failed = 0;
MUTANTS.forEach((mutant, index) => {
  const { status, out } = runs[index];
  const first = out.split("\n").find((line) => line.startsWith("not ok "));
  const name = `a page-socket.mjs ${mutant.what} fails "${mutant.fails}"`;
  if (status === 1 && first?.slice(7).split("\t")[0] === mutant.fails) {
    console.log(`ok ${name}`);
  } else {
    failed++;
    console.log(`not ok ${name}\tstatus ${status}, first failure: ${first ?? "none"}; ${out.slice(-400).replaceAll("\n", " | ")}`);
  }
});
console.log(`checks: ${MUTANTS.length}`);
process.exit(failed === 0 ? 0 : 1);
