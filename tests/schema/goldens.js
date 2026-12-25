#!/usr/bin/env node
/**
 * What `nish schema` answers for the JSON Schemas in this directory, checked
 * in (WP62 S2, docs/wp62-json-schema-classes.md).
 *
 *   node tests/schema/goldens.js                   every file against its golden
 *   node tests/schema/goldens.js --update          rewrite the goldens from the compiler's output
 *   node tests/schema/goldens.js --nish <binary>   the compiler to ask (default build/nish-test)
 *
 * Each `<name>.json` here is written, from this directory with relative
 * paths, as `<name>.ts`, which is then moved aside: the golden is
 * `<name>.ts.expected`, since a `.ts` file here would be a module no program
 * imports. A `<name>.args` beside it holds the flags to pass, split on
 * spaces, and a `<name>.warn` holds the warnings the run must print on
 * stderr (none when absent). Each `refused/<name>.json` must exit 1, write
 * nothing and print exactly `refused/<name>.err` on stderr: the keyword and
 * its JSON Pointer. A `refused/<name>.args` passes flags the same way.
 *
 * Every module is then read back with `--emit-schema` and must come out of its
 * own schema unchanged (`round-trip.js`). A `<name>.schema.expected`, where
 * there is one, holds that schema; to start one, create it empty and pass
 * `--update`. `edits.js` holds the modules `--emit-schema` refuses.
 *
 * Prints one line per file, `ok <name>` or `FAIL <name>` with the first
 * differing line, and exits 1 when any fails or a golden has no `.json`.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

import { EDITS } from "./edits.js"
import { reverse, roundTrip } from "./round-trip.js"

const here = path.dirname(new URL(import.meta.url).pathname)
const root = path.resolve(here, "..", "..")
const argv = process.argv.slice(2)
const update = argv.includes("--update")
const nishAt = argv.indexOf("--nish")
const nish = nishAt >= 0 ? path.resolve(argv[nishAt + 1]) : path.join(root, "build", "nish-test")

const work = fs.mkdtempSync(path.join(os.tmpdir(), "nish-schema-goldens-"))
process.on("exit", () => fs.rmSync(work, { recursive: true, force: true }))

let failed = 0

/**
 * `ok`, or `FAIL` with the first line where `before` and `after` differ.
 * `rewritten` is false for an answer `--update` has no golden to write to.
 */
const compare = (name, before, after, rewritten = update) => {
  if (rewritten || before === after) {
    console.log(`${rewritten ? "wrote" : "ok"} ${name}`)
    return
  }
  failed++
  const was = (before ?? "").split("\n")
  const now = after.split("\n")
  let line = 0
  while (line < was.length && was[line] === now[line]) {
    line++
  }
  console.log(
    `FAIL ${name}: line ${line + 1}\n  golden: ${was[line] ?? "(end)"}\n  now:    ${now[line] ?? "(end)"}`
  )
}

/** The file's text, or null when it is not there. */
const readOrNull = (file) => (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null)

/** The flags `<name>.args` holds, or none. */
const flagsOf = (name) => {
  const text = readOrNull(path.join(here, `${name}.args`))
  return text === null ? [] : text.trim().split(/\s+/)
}

const sources = (dir) =>
  fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()

/** Run `nish schema` on `<name>.json`; its exit, stderr and the module it wrote, if any. */
const generate = (name) => {
  const written = path.join(here, `${name}.ts`)
  fs.rmSync(written, { force: true })
  const run = spawnSync(nish, ["schema", `${name}.json`, "-o", `${name}.ts`, ...flagsOf(name)], {
    cwd: here,
    encoding: "utf8",
    timeout: 60_000,
  })
  const module = readOrNull(written)
  fs.rmSync(written, { force: true })
  return { status: run.status, stderr: run.stderr ?? "", module }
}

for (const source of sources(here)) {
  const name = source.slice(0, -".json".length)
  const run = generate(name)
  if (run.status !== 0 || run.module === null) {
    failed++
    console.log(`FAIL ${name}: exit ${run.status}\n${run.stderr}`)
    continue
  }
  const golden = path.join(here, `${name}.ts.expected`)
  const warnings = path.join(here, `${name}.warn`)
  const before = readOrNull(golden)
  const warnedBefore = readOrNull(warnings) ?? ""
  if (update) {
    fs.writeFileSync(golden, run.module)
    if (run.stderr === "") {
      fs.rmSync(warnings, { force: true })
    } else {
      fs.writeFileSync(warnings, run.stderr)
    }
  }
  compare(name, before, run.module)
  if (!update && warnedBefore !== run.stderr) {
    compare(`${name} warnings`, warnedBefore, run.stderr)
  }
  const back = roundTrip({ nish, work, module: run.module, flags: flagsOf(name) })
  if (back.error !== null) {
    failed++
    console.log(`FAIL ${name} round trip: ${back.error}`)
  }
  const reversed = path.join(here, `${name}.schema.expected`)
  const schemaBefore = readOrNull(reversed)
  if (schemaBefore !== null && back.schema !== null) {
    if (update) {
      fs.writeFileSync(reversed, back.schema)
    }
    compare(`${name} schema`, schemaBefore, back.schema)
  }
}

for (const source of sources(path.join(here, "refused"))) {
  const name = `refused/${source.slice(0, -".json".length)}`
  const run = generate(name)
  if (run.status !== 1 || run.module !== null) {
    failed++
    console.log(
      `FAIL ${name}: exit ${run.status}, ${run.module === null ? "no" : "wrote a"} module\n${run.stderr}`
    )
    continue
  }
  const golden = path.join(here, `${name}.err`)
  const before = readOrNull(golden)
  if (update) {
    fs.writeFileSync(golden, run.stderr)
  }
  compare(name, before, run.stderr)
}

// One edit each to a module nish schema wrote, and the refusal it must get.
for (const { golden, from, to, message } of EDITS) {
  const module = readOrNull(path.join(here, `${golden}.ts.expected`)) ?? ""
  const name = `edited ${golden}: ${JSON.stringify(to).slice(0, 120)}`
  const edited = module.replace(from, () => to)
  if (edited === module) {
    failed++
    console.log(`FAIL ${name}: the golden holds no ${from}`)
    continue
  }
  const run = reverse(nish, work, edited)
  if (run.status !== 1 || run.text !== null) {
    failed++
    console.log(
      `FAIL ${name}: exit ${run.status}, ${run.text === null ? "no" : "wrote a"} schema\n${run.stderr}`
    )
    continue
  }
  compare(name, `schema: reversed.ts: ${message}\n`, run.stderr, false)
}

// A golden whose schema was renamed or removed would pass silently forever.
const orphans = (dir, prefix, suffixes) => {
  for (const file of fs.readdirSync(dir).sort()) {
    const suffix = suffixes.find((s) => file.endsWith(s))
    if (suffix !== undefined && !fs.existsSync(path.join(dir, `${file.slice(0, -suffix.length)}.json`))) {
      failed++
      console.log(`FAIL ${prefix}${file}: no ${prefix}${file.slice(0, -suffix.length)}.json beside it`)
    }
  }
}
orphans(here, "", [".ts.expected", ".schema.expected", ".warn", ".args"])
orphans(path.join(here, "refused"), "refused/", [".err", ".args"])
process.exit(failed === 0 ? 0 : 1)
