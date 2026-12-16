// Runs, natively on Windows, every .exe the windows section of tests/run.js
// built and passed under Wine: CI's windows-native job (.github/workflows/
// ci.yml) downloads build/windows-exe/ from the shard that wrote it, with
// tests/cases and the fixture directories the std_ tests/link programs read,
// and runs this from the artifact's root, where the programs find their
// fixtures at the paths they have in the repository.
//
//   node run-manifest.mjs <dir holding manifest.json and the .exe files>
//
// Each program is `{ exe, argv }`; an argument "{dir}" is replaced by that
// directory. A program passes by exiting 0, never by its output: Wine already
// compared every case's stdout with its .out, and this job answers whether the
// same files run on a real Windows. Every run is bounded, and a program that
// runs into the bound fails by name. Exits 1 when any program failed.

import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

const LIMIT_MS = 120_000

const dir = path.resolve(process.argv[2] ?? "")
const manifestFile = path.join(dir, "manifest.json")
if (!process.argv[2] || !fs.existsSync(manifestFile)) {
  console.error(`run-manifest: no manifest.json in ${dir}`)
  process.exit(2)
}
// `{ expected, programs }`: `expected` is how many programs the windows
// section would have listed had every one passed under Wine. One that failed
// there is left out of `programs`, so a shorter list fails here too, as does
// one without the spawn harness, rather than passing on what is left.
const { expected, programs: manifest } = JSON.parse(fs.readFileSync(manifestFile, "utf8"))
if (!Array.isArray(manifest) || manifest.length === 0) {
  console.error("run-manifest: the manifest lists no programs")
  process.exit(2)
}
if (!Number.isInteger(expected) || manifest.length < expected) {
  console.error(`run-manifest: the manifest lists ${manifest.length} programs, fewer than the ${expected} expected`)
  process.exit(2)
}
if (!manifest.some((p) => p.exe === "nish_spawn.exe")) {
  console.error("run-manifest: the manifest does not list the spawn harness, nish_spawn.exe")
  process.exit(2)
}

// The directory goes first on PATH, so a program that starts `argv_echo`
// by name finds the one beside it.
const pathKey = Object.keys(process.env).find((k) => k.toUpperCase() === "PATH") ?? "PATH"
const env = { ...process.env, [pathKey]: `${dir}${path.delimiter}${process.env[pathKey] ?? ""}` }

// A case that keeps state under build/test/ clears it with `rm -rf`, which
// Windows has no program for, and a fresh checkout has no build/test/ to make
// it in: make the directory, and clear the case's `<name>.*` there first, as
// the windows section does before each Wine run.
const testDir = path.resolve("build", "test")
fs.mkdirSync(testDir, { recursive: true })
const clearCaseState = (name) => {
  for (const entry of fs.readdirSync(testDir)) {
    if (entry.startsWith(`${name}.`)) {
      fs.rmSync(path.join(testDir, entry), { recursive: true, force: true })
    }
  }
}

let failed = 0
for (const { exe, argv } of manifest) {
  clearCaseState(exe.replace(/\.exe$/, ""))
  const args = argv.map((a) => (a === "{dir}" ? dir : a))
  const started = Date.now()
  const r = spawnSync(path.join(dir, exe), args, {
    env,
    stdio: ["ignore", "pipe", "pipe"],
    encoding: "utf8",
    timeout: LIMIT_MS,
    killSignal: "SIGKILL",
    maxBuffer: 64 * 1024 * 1024,
  })
  const ms = Date.now() - started
  if (r.status === 0) {
    console.log(`ok   ${exe} (${ms} ms)`)
    continue
  }
  failed++
  const why = r.error
    ? `${r.error.code === "ETIMEDOUT" ? `ran past ${LIMIT_MS / 1000} s` : r.error.message}`
    : `exit ${r.status}${r.signal ? ` signal ${r.signal}` : ""}`
  console.log(`FAIL ${exe} ${args.join(" ")}: ${why}`)
  // Both streams, labelled: a program that reports its stage on stdout and
  // exits without stderr still says where it stopped. Each is cut to its
  // last 40 lines so a chatty program cannot bury the summary.
  for (const [label, text] of [["stdout", r.stdout], ["stderr", r.stderr]]) {
    if (text) {
      const lines = text.trimEnd().split(/\r?\n/)
      console.log(`     ${label}${lines.length > 40 ? ` (last 40 of ${lines.length} lines)` : ""}:`)
      console.log(lines.slice(-40).join("\n").replace(/^/gm, "       "))
    }
  }
}
console.log(`run-manifest: ${manifest.length - failed} of ${manifest.length} programs exited 0`)
process.exit(failed === 0 ? 0 : 1)
