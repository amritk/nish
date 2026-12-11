#!/usr/bin/env node
// The compiler's stage folders import only from their own stage or an earlier
// one: a file in `src/emit/` may read `src/checker/`, never the reverse.
// `.claude/selfhost.md` → "The modules" names the folders; the ranks
// below are their order. Folders of one rank (the checker and its features and
// modules) import each other freely.
//
//   node scripts/stage-order.mjs            check the tree (npm run lint)
//   node scripts/stage-order.mjs --root D   check the copy at D, its files found by walking
//                                           D/src rather than git (tests/run.js plants a
//                                           backward import in one and expects exit 1)
//
// An import, `import type` and `export ... from` included, is read with
// TypeScript's own scanner, so a `from "..."` inside a string or a comment is
// not one. Only a relative specifier that lands in `src/` is an edge; `nish:`
// and `std/` imports are not stages.
//
// Each backward edge that existed when the folders were drawn is listed in
// scripts/stage-order-allowed.txt as `src/a/x.ts -> src/b/y.ts`. The script
// fails on an edge that list does not hold, on a line of it no edge matches
// (an edge that is gone is taken off, so the list only shrinks) or that
// repeats, and on a `src/` folder with no rank. There is no `--update`: an
// edge is added to the list by hand, in review.
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import ts from "typescript"

/** Each stage folder of `src/` and its place in the pipeline; `.` is `src/compile.ts`, the driver. */
const RANKS = new Map([
  [".", 7],
  ["base", 0],
  ["syntax", 1],
  ["checker", 2],
  ["features", 2],
  ["modules", 2],
  ["analysis", 3],
  ["emit", 4],
  ["emit-ts", 5],
  ["interop", 5],
  ["break", 6],
  ["cli", 6],
  ["dump", 6],
  ["tools", 6],
])

const usage = "the only flag is --root D"
const usageError = (message) => {
  console.error(`stage-order: ${message}; ${usage}`)
  process.exit(2)
}
let rootArg
const args = process.argv.slice(2)
for (let i = 0; i < args.length; i++) {
  const a = args[i]
  if (a === "--root") {
    const value = args[i + 1]
    if (value === undefined || value.startsWith("--")) {
      usageError("--root needs a value")
    }
    rootArg = value
    i++
  } else {
    usageError(`unknown argument ${a}`)
  }
}
const root = path.resolve(rootArg ?? path.join(import.meta.dirname, ".."))
if (!fs.existsSync(path.join(root, "src")) || !fs.statSync(path.join(root, "src")).isDirectory()) {
  usageError(`${root} has no src/ directory`)
}
const allowedFile = "scripts/stage-order-allowed.txt"

/** Every `.ts` file under `dir`, as a path relative to `root` with `/` separators. */
const walk = (dir) =>
  fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    const rel = `${dir}/${entry.name}`
    if (entry.isDirectory()) {
      return walk(rel)
    }
    return entry.name.endsWith(".ts") ? [rel] : []
  })

const files = (
  rootArg === undefined
    ? execFileSync("git", ["ls-files", "--", "src/*.ts"], { cwd: root, encoding: "utf8" })
        .split("\n")
        .filter((f) => f.endsWith(".ts"))
    : walk("src")
).sort()

/** The stage folder of a `src/` file: its first directory under `src/`, or `.` for one directly in it. */
const stageOf = (file) => {
  const parts = file.split("/")
  return parts.length === 2 ? "." : parts[1]
}

const problems = []
for (const stage of new Set(files.map(stageOf))) {
  if (!RANKS.has(stage)) {
    problems.push(
      `src/${stage}/ has no rank: add it to RANKS in scripts/stage-order.mjs and to .claude/selfhost.md`
    )
  }
}

let imports = 0
const backward = []
for (const file of files) {
  const text = fs.readFileSync(path.join(root, file), "utf8")
  for (const { fileName } of ts.preProcessFile(text, true, true).importedFiles) {
    if (!fileName.startsWith(".")) {
      continue
    }
    const target = `${path.posix.normalize(path.posix.join(path.posix.dirname(file), fileName))}.ts`
    if (!target.startsWith("src/")) {
      continue
    }
    imports++
    const from = RANKS.get(stageOf(file))
    const to = RANKS.get(stageOf(target))
    if (from !== undefined && to !== undefined && to > from) {
      backward.push(`${file} -> ${target}`)
    }
  }
}

const allowedPath = path.join(root, allowedFile)
const allowedLines = fs.existsSync(allowedPath)
  ? fs
      .readFileSync(allowedPath, "utf8")
      .split("\n")
      .map((line, at) => ({ line: line.trim(), number: at + 1 }))
      .filter(({ line }) => line !== "" && !line.startsWith("#"))
  : []
const allowed = new Set()
for (const { line, number } of allowedLines) {
  if (allowed.has(line)) {
    problems.push(`${allowedFile}:${number}: ${line} is listed twice`)
  }
  allowed.add(line)
}
const found = new Set(backward)
for (const edge of backward) {
  if (!allowed.has(edge)) {
    const [from, to] = edge.split(" -> ")
    problems.push(
      `${from} imports ${to}, a later stage (src/${stageOf(from)}/ is rank ${RANKS.get(stageOf(from))}, src/${stageOf(to)}/ is rank ${RANKS.get(stageOf(to))}): move the shared code to the earlier stage`
    )
  }
}
for (const { line, number } of allowedLines) {
  if (!found.has(line)) {
    problems.push(`${allowedFile}:${number}: ${line} is no longer a backward import: take the line out`)
  }
}

if (problems.length > 0) {
  for (const problem of problems) {
    console.error(`stage-order: ${problem}`)
  }
  process.exit(1)
}
console.log(
  `stage-order: ${files.length} src/ files, ${imports} imports within src/, ${backward.length} backward, each listed in ${allowedFile}`
)
