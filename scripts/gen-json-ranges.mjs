#!/usr/bin/env node
/**
 * Generate `tests/json-ranges/ranges.json`: where jsonc-parser, driven as
 * `@stoplight/json` drives it, puts every value and key of the documents in
 * `tests/json-ranges/corpus.mjs`.
 *
 *   node scripts/gen-json-ranges.mjs           rewrite ranges.json
 *   node scripts/gen-json-ranges.mjs --check   exit 1 if it differs by a byte
 *
 * Spectral reports a finding at the range `@stoplight/json` keeps for its
 * path, so those are the ranges `nish/json-value`'s `parseRanged` has to give.
 * `tests/run.js` compares the two from this file, so neither CI nor an install
 * needs the packages: this script installs the versions below from the npm
 * registry into a scratch directory and removes it. To move to another
 * version, change it here and run the script.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import { createRequire } from "node:module"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { documents } from "../tests/json-ranges/corpus.mjs"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const target = path.join(root, "tests", "json-ranges", "ranges.json")

/** The version Spectral 6 resolves of each; `@stoplight/json` asks for jsonc-parser `~2.2.1`. */
const VERSIONS = { "@stoplight/json": "3.21.7", "jsonc-parser": "2.2.1" }

/** `@stoplight/json`, from `VERSIONS` installed into `dir`. */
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
  return load(stoplight)
}

/** The JSON Pointer of a path. */
const pointerOf = (steps) =>
  steps.map((step) => `/${String(step).replaceAll("~", "~0").replaceAll("/", "~1")}`).join("")

/**
 * Whether `getLocationForJsonPath` looks `step` up as it is spelled. It reads
 * one that `Number` takes for an integer as that integer, so it looks for the
 * keys `""` and `" "` as `"0"`, and can find neither.
 */
const isLookedUp = (step) => !Number.isInteger(Number(step)) || String(Number(step)) === String(step)

/**
 * The lines of `node`, the value at `steps`, and of everything in it:
 * `[pointer, offset, length]`, and an object's member adds `keyOffset,
 * keyLength`, all in UTF-16 units. `placed` is what `getLocationForJsonPath`
 * answers for a path, and has to be `node`'s own range: that is the function
 * Spectral places a finding with, and it gives lines and no offsets.
 */
const rangesOf = (placed, node, steps, key) => {
  const pointer = pointerOf(steps)
  if (steps.every(isLookedUp) && placed(steps)?.range !== node.range) {
    throw new Error(`getLocationForJsonPath does not answer the value recorded at "${pointer}"`)
  }
  const lines = [[pointer, node.offset, node.length, ...(key === null ? [] : [key.offset, key.length])]]
  if (node.type === "array") {
    for (const [i, child] of node.children.entries()) {
      lines.push(...rangesOf(placed, child, [...steps, i], null))
    }
  } else if (node.type === "object") {
    const seen = new Set()
    for (const { children } of node.children) {
      const [name, value] = children
      // `placed` answers the first property that has the key, so a later one
      // with the same key is at no path.
      if (!seen.has(name.value)) {
        seen.add(name.value)
        lines.push(...rangesOf(placed, value, [...steps, name.value], name))
      }
    }
  }
  return lines
}

const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "nish-json-ranges-"))
let recorded
try {
  const { getLocationForJsonPath, parseWithPointers } = install(scratch)
  recorded = documents.map(({ name, text }) => {
    const parsed = parseWithPointers(text)
    const { ast, diagnostics } = parsed
    if (diagnostics.length > 0) {
      throw new Error(`jsonc-parser refuses "${name}": ${JSON.stringify(diagnostics)}`)
    }
    return { name, text, ranges: rangesOf((steps) => getLocationForJsonPath(parsed, steps), ast, [], null) }
  })
} finally {
  fs.rmSync(scratch, { recursive: true, force: true })
}

// One document to a line, so a diff shows which one moved, and in ASCII, so it
// also shows a character no editor draws.
const ascii = (json) =>
  json.replace(/[^ -~]/g, (unit) => `\\u${unit.charCodeAt(0).toString(16).padStart(4, "0")}`)
const lines = recorded.map((document) => `    ${ascii(JSON.stringify(document))}`)
const fixture = `{\n  "versions": ${JSON.stringify(VERSIONS)},\n  "documents": [\n${lines.join(",\n")}\n  ]\n}\n`
const total = recorded.reduce((sum, { ranges }) => sum + ranges.length, 0)
const said = `${recorded.length} documents, ${total} values`

if (process.argv.includes("--check")) {
  const committed = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : ""
  if (committed !== fixture) {
    console.error("tests/json-ranges/ranges.json is stale: run node scripts/gen-json-ranges.mjs")
    process.exit(1)
  }
  console.log(`tests/json-ranges/ranges.json matches jsonc-parser ${VERSIONS["jsonc-parser"]}: ${said}`)
} else {
  fs.writeFileSync(target, fixture)
  console.log(`wrote tests/json-ranges/ranges.json: ${said}`)
}
