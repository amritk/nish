#!/usr/bin/env node
/**
 * Writes the `nish/glob` fixtures: what fast-glob and minimatch themselves
 * answer over the corpus of `tests/glob/corpus.js`.
 *
 *     node scripts/gen-glob-fixtures.mjs
 *     node scripts/gen-glob-fixtures.mjs --known <driver>
 *
 * The second form asks no package: it records in `known.json` what `nish/glob`
 * answers for each difference `tests/glob/known.js` lists, from the binary
 * `build/nish tests/link/std_glob/driver.ts --link <driver>` makes.
 *
 * The packages are installed at the versions below into a scratch directory
 * that is removed afterwards, with install scripts off, so neither the
 * repository nor CI depends on them: `tests/run.js glob` reads only the
 * fixtures. To follow a new version, change it here, run this and read the
 * diff.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import { createRequire } from "node:module"
import os from "node:os"
import path from "node:path"

import { knownAnswers } from "../tests/glob/check.js"
import { allPatterns, buildTree, DIALECTS, LISTS, PATHS, ROOT } from "../tests/glob/corpus.js"

// The first two are Spectral's; the rest are what decides their answers, which
// a range in a package.json would let move.
const VERSIONS = {
  "fast-glob": "3.2.12",
  minimatch: "3.1.2",
  micromatch: "4.0.8",
  picomatch: "2.3.2",
  "brace-expansion": "1.1.22",
  "balanced-match": "1.0.2",
}

const out = path.resolve(import.meta.dirname, "..", "tests", "glob")

/** Installs the packages into `at` and answers a `require` that reads them. */
const install = (at) => {
  const manifest = { private: true, dependencies: VERSIONS, overrides: VERSIONS }
  fs.writeFileSync(path.join(at, "package.json"), JSON.stringify(manifest))
  const run = spawnSync("npm", ["install", "--ignore-scripts", "--no-audit", "--no-fund"], {
    cwd: at,
    encoding: "utf8",
    timeout: 120000,
  })
  if (run.status !== 0) {
    throw new Error(`npm install failed: ${run.stderr}`)
  }
  const load = createRequire(path.join(at, "package.json"))
  for (const [name, version] of Object.entries(VERSIONS)) {
    const got = load(`${name}/package.json`).version
    if (got !== version) {
      throw new Error(`${name} ${got} was installed, not ${version}`)
    }
  }
  return load
}

/** A matcher of `pattern` in `dialect`, as fast-glob or Spectral would build it. */
const matcher = (load, dialect, pattern) => {
  if (dialect !== "fast") {
    const { Minimatch } = load("minimatch")
    const compiled = new Minimatch(pattern, { matchBase: dialect === "matchBase" })
    return (file) => compiled.match(file)
  }
  // The options fast-glob 3.2 compiles its patterns with, under `dot: true`.
  const compiled = load("micromatch").makeRe(pattern, { dot: true, posix: true, strictSlashes: false })
  // What picomatch falls back to when the text it made is no regular
  // expression: "matches nothing", though it does match the empty path.
  if (compiled.source === "$^") {
    return () => false
  }
  return (file) => compiled.test(file)
}

/** One character per path: "1" matched, "0" not; or "throws". */
const answers = (load, dialect, pattern) => {
  try {
    const matches = matcher(load, dialect, pattern)
    return PATHS.map((file) => (matches(file) ? "1" : "0")).join("")
  } catch {
    return "throws"
  }
}

const expansion = (load, root, list) => {
  const patterns = list.map((pattern) => pattern.replace(ROOT, root))
  try {
    const found = load("fast-glob").sync(patterns, { cwd: root, absolute: true, dot: true })
    const above = path.dirname(root)
    return [...new Set(found)]
      .map((file) => (file.startsWith(`${root}/`) ? file.slice(root.length + 1) : file.replace(above, "..")))
      .sort()
  } catch (error) {
    return `throws ${error.code}`
  }
}

/** An object of arrays with one element to a line, so a bump reads as a diff. */
const write = (name, value) => {
  const fields = Object.entries(value).map(([key, field]) => {
    const text = Array.isArray(field)
      ? `[\n${field.map((row) => `    ${JSON.stringify(row)}`).join(",\n")}\n  ]`
      : JSON.stringify(field)
    return `  ${JSON.stringify(key)}: ${text}`
  })
  fs.writeFileSync(path.join(out, name), `{\n${fields.join(",\n")}\n}\n`)
  console.log(`wrote tests/glob/${name}`)
}

const writeUpstream = () => {
  const packages = path.join(scratch, "packages")
  fs.mkdirSync(packages)
  const load = install(packages)
  const patterns = allPatterns()
  const rows = DIALECTS.map((dialect) => [
    dialect,
    patterns.map((pattern) => [pattern, answers(load, dialect, pattern)]),
  ])
  write("matches.json", { versions: VERSIONS, ...Object.fromEntries(rows) })
  const root = buildTree(path.join(scratch, "files"))
  write("trees.json", { versions: VERSIONS, lists: LISTS.map((list) => [list, expansion(load, root, list)]) })
}

const scratch = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), "nish-glob-"))
const [flag, driver] = process.argv.slice(2)
try {
  if (flag === "--known" && driver !== undefined) {
    write("known.json", knownAnswers(path.resolve(driver), scratch))
  } else if (flag !== undefined) {
    throw new Error("usage: gen-glob-fixtures.mjs [--known <driver>]")
  } else {
    writeUpstream()
  }
} finally {
  fs.rmSync(scratch, { recursive: true, force: true })
}
