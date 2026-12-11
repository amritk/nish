#!/usr/bin/env node
// The contributing pages under `docs/contributing/` map the repository file by
// file, and a map that misses a file is worse than none: a reader trusts it to
// be whole. This check fails when a map and the tree disagree:
//
//   - every `src/*.ts` is named, as a code span, in `compiler.md`, and every
//     bare `name.ts` that page names is a file in `src/`;
//   - every top-level entry of `runtime/` is named in `runtime.md` (a
//     directory as `name/`; a `.d.ts` or `.d.mts` counts as named when the
//     `.mjs` it declares is), and every `runtime*.c` that page names exists;
//   - every tracked top-level directory, dot-directories aside, is named in
//     `index.md` as `dir/` (or a path under it), and every `dir/` that page
//     names as a table row exists.
//
// It reads the tracked tree (`git ls-files`), so an untracked scratch file does
// not fail it. Run by `npm run lint`. Not shipped in the npm package.
//
//   node scripts/contributing-maps.mjs

import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const pages = join(root, "docs", "contributing")

const tracked = execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 })
  .split("\0")
  .filter((path) => path !== "")

/** The code spans of a page, each without its backticks. */
const spans = (page) => {
  const text = readFileSync(join(pages, page), "utf8")
  return new Set([...text.matchAll(/`([^`\n]+)`/g)].map((match) => match[1]))
}

/** The first column of each table row, where it is one code span. */
const rowNames = (page) => {
  const text = readFileSync(join(pages, page), "utf8")
  return [...text.matchAll(/^\| `([^`\n]+)` \|/gm)].map((match) => match[1])
}

const problems = []

// compiler.md and src/
const compilerSpans = spans("compiler.md")
const srcFiles = new Set(
  tracked.filter((path) => /^src\/[^/]+\.ts$/.test(path)).map((path) => path.slice("src/".length))
)
for (const file of srcFiles) {
  if (!compilerSpans.has(file)) {
    problems.push(`compiler.md does not name src/${file}`)
  }
}
for (const span of compilerSpans) {
  if (/^[a-z0-9-]+\.ts$/.test(span) && !srcFiles.has(span)) {
    problems.push(`compiler.md names ${span}, which is not in src/`)
  }
}

// runtime.md and runtime/
const runtimeSpans = spans("runtime.md")
const runtimeEntries = new Set()
for (const path of tracked) {
  if (!path.startsWith("runtime/")) {
    continue
  }
  const parts = path.split("/")
  runtimeEntries.add(parts.length > 2 ? `${parts[1]}/` : parts[1])
}
for (const entry of runtimeEntries) {
  const declared = entry.replace(/\.d\.m?ts$/, ".mjs")
  if (!runtimeSpans.has(entry) && !(declared !== entry && runtimeSpans.has(declared))) {
    problems.push(`runtime.md does not name runtime/${entry}`)
  }
}
for (const span of runtimeSpans) {
  if (/^runtime(-[a-z0-9]+)?\.c$/.test(span) && !runtimeEntries.has(span)) {
    problems.push(`runtime.md names ${span}, which is not in runtime/`)
  }
}

// index.md and the top-level directories
const indexSpans = [...spans("index.md")]
const topDirs = new Set()
for (const path of tracked) {
  const slash = path.indexOf("/")
  if (slash > 0 && !path.startsWith(".")) {
    topDirs.add(path.slice(0, slash))
  }
}
for (const dir of topDirs) {
  if (!indexSpans.some((span) => span === `${dir}/` || span.startsWith(`${dir}/`))) {
    problems.push(`index.md does not name ${dir}/`)
  }
}
for (const name of rowNames("index.md")) {
  const dir = name.split("/")[0]
  if (name.endsWith("/") && !topDirs.has(dir) && dir !== "build" && dir !== "node_modules") {
    problems.push(`index.md lists ${name}, which is not a tracked directory`)
  }
}

if (problems.length > 0) {
  for (const problem of problems) {
    console.error(`contributing-maps: ${problem}`)
  }
  console.error(
    `contributing-maps: ${problems.length} problem(s); update docs/contributing/ to match the tree`
  )
  process.exit(1)
}
console.log(
  `contributing-maps: ok (${srcFiles.size} src files, ${runtimeEntries.size} runtime entries, ${topDirs.size} directories)`
)
