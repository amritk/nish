// The WP48 S5 survey (docs/wp48-ref32-classes.md §5.7): `nish --explain-layout`
// over every program of the nish-cmp corpus (`tests/self/corpus.js`'s
// `programs()` and the positive `linkPrograms()`), each built with `--link` so
// test 1 passes, and over the compiler itself (`src/compile.ts`). It prints one
// line per distinct class verdict, the std/ classes with the number of corpus
// programs that reach each, then the compiler's classes grouped by verdict.
//
//   node bench/wp48-refs/survey.mjs [--nish build/nish] [--jobs 4] [--json out.json]
import { spawn } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { extraArgs, linkPrograms, programs, root } from "../../tests/self/corpus.js"

const argv = process.argv.slice(2)
const flag = (name, fallback) => {
  const at = argv.indexOf(name)
  return at >= 0 && at + 1 < argv.length ? argv[at + 1] : fallback
}
const nish = path.resolve(root, flag("--nish", "build/nish"))
const jobs = Number(flag("--jobs", String(Math.max(1, os.cpus().length))))
const jsonOut = flag("--json", "")
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "nish-survey-"))

/** The `layout:` lines of one build, or null when it did not compile. */
const explain = (file, index) =>
  new Promise((resolve) => {
    const dir = path.join(scratch, String(index))
    fs.mkdirSync(dir)
    const args = [
      file,
      "-o",
      `${dir}/`,
      "--link",
      path.join(dir, "a.out"),
      "--explain-layout",
      ...extraArgs(file),
    ]
    const child = spawn(nish, args, { cwd: root, stdio: ["ignore", "ignore", "pipe"] })
    let stderr = ""
    child.stderr.on("data", (chunk) => {
      stderr += chunk
    })
    const timer = setTimeout(() => child.kill("SIGKILL"), 600_000)
    child.on("close", (status) => {
      clearTimeout(timer)
      fs.rmSync(dir, { recursive: true, force: true })
      const lines = stderr.split("\n").filter((line) => line.includes(": layout: "))
      resolve(status === 0 ? lines.map((line) => line.split(`${root}/`).join("")) : null)
    })
  })

const files = [
  ...programs().filter((file) => !file.startsWith(path.join(root, "src") + path.sep)),
  ...linkPrograms()
    .filter((each) => each.expectedErr === null)
    .map((each) => each.main),
]

// The class line without its position's program, keyed by `std/<file>:L:C`.
const std = new Map()
let built = 0
let failed = 0
let next = 0
const worker = async () => {
  while (next < files.length) {
    const index = next
    next = next + 1
    const lines = await explain(files[index], index)
    if (lines === null) {
      failed = failed + 1
      continue
    }
    built = built + 1
    for (const line of lines) {
      if (!line.startsWith("std/")) {
        continue
      }
      const seen = std.get(line) ?? new Set()
      seen.add(path.relative(root, files[index]))
      std.set(line, seen)
    }
  }
}
await Promise.all(Array.from({ length: jobs }, worker))

const compiler = (await explain(path.join(root, "src", "compile.ts"), "compiler")) ?? []
fs.rmSync(scratch, { recursive: true, force: true })

console.log(`corpus: ${built} programs built with --link, ${failed} did not build`)
console.log(`std/: ${std.size} distinct class lines`)
for (const [line, seen] of [...std.entries()].sort()) {
  console.log(`  ${line}  [${seen.size} programs]`)
}
const verdictOf = (line) => line.replace(/^.*?: layout: [^:]*: /, "").replace(/, \d+ → \d+ bytes$/, "")
const groups = new Map()
for (const line of compiler) {
  const key = verdictOf(line).replace(/:.*$/, "")
  groups.set(key, (groups.get(key) ?? 0) + 1)
}
console.log(`compiler (src/compile.ts): ${compiler.length} classes`)
for (const [key, count] of [...groups.entries()].sort()) {
  console.log(`  ${count}  ${key}`)
}
for (const line of compiler) {
  if (!verdictOf(line).startsWith("2 ")) {
    console.log(`  ${line}`)
  }
}
if (jsonOut.length > 0) {
  const stdOut = Object.fromEntries([...std.entries()].map(([line, seen]) => [line, [...seen].sort()]))
  fs.writeFileSync(jsonOut, `${JSON.stringify({ built, failed, std: stdOut, compiler }, null, 2)}\n`)
}
