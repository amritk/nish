#!/usr/bin/env node
/**
 * Generate `tests/json-recover/recovered.json`: the errors jsonc-parser
 * reports in the documents of `tests/json-recover/corpus.mjs`, and the tree it
 * leaves, driven as `@stoplight/json` drives it.
 *
 *   node scripts/gen-json-recover.mjs           rewrite recovered.json
 *   node scripts/gen-json-recover.mjs --check   exit 1 if it differs by a byte
 *
 * Spectral lints a broken document from what `@stoplight/json` recovers of it,
 * so that is what `nish/json-recover` has to answer. `tests/run.js` compares
 * the two from this file, so neither CI nor an install needs the packages:
 * this script installs the versions below from the npm registry into a scratch
 * directory and removes it. To move to another version, change it here and run
 * the script.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import { createRequire } from "node:module"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { documents } from "../tests/json-recover/corpus.mjs"
import { upstreamOf } from "../tests/json-recover/upstream.mjs"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const target = path.join(root, "tests", "json-recover", "recovered.json")

/** The version Spectral 6 resolves of each; `@stoplight/json` asks for jsonc-parser `~2.2.1`. */
const VERSIONS = { "@stoplight/json": "3.21.7", "jsonc-parser": "2.2.1" }

/** The two functions `upstreamOf` drives, from `VERSIONS` installed into `dir`. */
const install = (dir) => {
  fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify({ private: true, dependencies: VERSIONS }))
  const npm = spawnSync("npm", ["install", "--ignore-scripts", "--no-audit", "--no-fund"], {
    cwd: dir,
    encoding: "utf8",
    timeout: 300_000,
  })
  if (npm.status !== 0) {
    throw new Error(`npm install failed: ${npm.error?.message ?? npm.stderr}`)
  }
  const stoplight = createRequire(path.join(dir, "package.json")).resolve("@stoplight/json")
  // Resolved from `@stoplight/json`, so a second copy nested under it is the one checked.
  const load = createRequire(stoplight)
  const { version } = load("jsonc-parser/package.json")
  if (version !== VERSIONS["jsonc-parser"]) {
    throw new Error(`@stoplight/json runs jsonc-parser ${version}, not ${VERSIONS["jsonc-parser"]}`)
  }
  return { parseWithPointers: load(stoplight).parseWithPointers, visit: load("jsonc-parser").visit }
}

const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "nish-json-recover-"))
let recorded
try {
  const upstream = install(scratch)
  recorded = documents.map((document) => upstreamOf(upstream, document))
} finally {
  fs.rmSync(scratch, { recursive: true, force: true })
}

// One document to a line, so a diff shows which one moved, and in ASCII, so it
// also shows a character no editor draws.
const ascii = (json) =>
  json.replace(/[^ -~]/g, (unit) => `\\u${unit.charCodeAt(0).toString(16).padStart(4, "0")}`)
const lines = recorded.map((document) => `    ${ascii(JSON.stringify(document))}`)
const fixture = `{\n  "versions": ${JSON.stringify(VERSIONS)},\n  "documents": [\n${lines.join(",\n")}\n  ]\n}\n`
const count = (of) => recorded.reduce((sum, document) => sum + document[of].length, 0)
const said = `${recorded.length} documents, ${count("errors")} errors, ${count("rows")} values`

if (process.argv.includes("--check")) {
  const committed = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : ""
  if (committed !== fixture) {
    console.error("tests/json-recover/recovered.json is stale: run node scripts/gen-json-recover.mjs")
    process.exit(1)
  }
  console.log(`tests/json-recover/recovered.json matches jsonc-parser ${VERSIONS["jsonc-parser"]}: ${said}`)
} else {
  fs.writeFileSync(target, fixture)
  console.log(`wrote tests/json-recover/recovered.json: ${said}`)
}
