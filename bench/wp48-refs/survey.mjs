// The WP48 S5 survey (docs/wp48-ref32-classes.md §5.7): `nish --explain-layout`
// over every program of the nish-cmp corpus (`tests/self/corpus.js`'s
// `programs()` and the positive `linkPrograms()`), each built with `--link` so
// test 1 passes, and over the compiler itself (`src/compile.ts`). It prints one
// line per distinct class verdict, the std/ classes with the number of corpus
// programs that reach each, the std/ classes by file and name, their lines
// grouped by verdict, the picks, test-5 refusals and lines past test 3 among
// them, test 3's lines by whose bytes they save,
// then the compiler's classes grouped by verdict.
//
//   node bench/wp48-refs/survey.mjs [--nish build/nish] [--jobs 4] [--json out.json]
//   node bench/wp48-refs/survey.mjs --from out.json   (tally a saved run again)
import { spawn } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { withAllowPanics } from "../../tests/allow-panics.js"
import { extraArgs, linkPrograms, programs, root } from "../../tests/self/corpus.js"

const argv = process.argv.slice(2)
const flag = (name, fallback) => {
  const at = argv.indexOf(name)
  return at >= 0 && at + 1 < argv.length ? argv[at + 1] : fallback
}
const nish = path.resolve(root, flag("--nish", "build/nish"))
const jobs = Number(flag("--jobs", String(Math.max(1, os.cpus().length))))
const jsonOut = flag("--json", "")
// a `--json` file of an earlier run, tallied again with no build
const fromJson = flag("--from", "")
const scratch = fromJson.length > 0 ? "" : fs.mkdtempSync(path.join(os.tmpdir(), "nish-survey-"))

/**
 * The `layout:` lines of one build, or a string, why it did not build: "no
 * main" for a module with no entry point to link, else its first error line.
 */
const explain = (file, index, extra = extraArgs(file)) =>
  new Promise((resolve) => {
    const dir = path.join(scratch, String(index))
    fs.mkdirSync(dir)
    const args = withAllowPanics(nish, [
      file,
      "-o",
      `${dir}/`,
      "--link",
      path.join(dir, "a.out"),
      "--explain-layout",
      ...extra,
    ])
    const child = spawn(nish, args, {
      cwd: root,
      stdio: ["ignore", "ignore", "pipe"],
    })
    let stderr = ""
    child.stderr.on("data", (chunk) => {
      stderr += chunk
    })
    const timer = setTimeout(() => child.kill("SIGKILL"), 600_000)
    child.on("close", (status) => {
      clearTimeout(timer)
      fs.rmSync(dir, { recursive: true, force: true })
      const lines = stderr.split("\n").filter((line) => line.includes(": layout: "))
      if (status === 0) {
        resolve(lines.map((line) => line.split(`${root}/`).join("")))
        return
      }
      if (stderr.includes("must declare `export const main")) {
        resolve("no main")
        return
      }
      const error = stderr.split("\n").find((line) => line.includes("error")) ?? `exit ${status}`
      resolve(error.split(`${root}/`).join(""))
    })
  })

// The class line without its position's program, keyed by `std/<file>:L:C`.
const std = new Map()
let built = 0
const failed = []
const compiler = []
/** Builds every corpus program and the compiler, filling `std`, `built`, `failed` and `compiler`. */
const build = async () => {
  const files = [
    ...programs().filter((file) => !file.startsWith(path.join(root, "src") + path.sep)),
    ...linkPrograms()
      .filter((each) => each.expectedErr === null)
      .map((each) => each.main),
  ]

  let next = 0
  const worker = async () => {
    while (next < files.length) {
      const index = next
      next += 1
      const lines = await explain(files[index], index)
      if (typeof lines === "string") {
        failed.push([path.relative(root, files[index]), lines])
        continue
      }
      built += 1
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

  // the self-build's profile (scripts/bootstrap.sh); withAllowPanics adds the
  // rest of its flags
  const self = await explain(path.join(root, "src", "compile.ts"), "compiler", ["--profile", "speed"])
  if (typeof self === "string") {
    throw new Error(`src/compile.ts did not build: ${self}`)
  }
  compiler.push(...self)
  fs.rmSync(scratch, { recursive: true, force: true })
}

if (fromJson.length > 0) {
  const saved = JSON.parse(fs.readFileSync(fromJson, "utf8"))
  built = saved.built
  failed.push(...saved.failed)
  compiler.push(...saved.compiler)
  for (const [line, seen] of Object.entries(saved.std)) {
    std.set(line, new Set(seen))
  }
} else {
  await build()
}

const noMain = failed.filter(([, why]) => why === "no main").length
console.log(
  `corpus: ${built} programs built with --link, ${noMain} modules with no main, ${failed.length - noMain} did not build`
)
for (const [file, why] of failed) {
  if (why !== "no main") {
    console.log(`  did not build: ${file}: ${why}`)
  }
}
console.log(`std/: ${std.size} distinct class lines`)
for (const [line, seen] of [...std.entries()].sort()) {
  console.log(`  ${line}  [${seen.size} programs]`)
}
const verdictOf = (line) => line.replace(/^.*?: layout: [^:]*: /, "").replace(/, \d+ → \d+ bytes$/, "")
const stdLines = [...std.keys()]
const stdClasses = new Set(
  stdLines.map((line) => {
    const match = /^(\S+?):\d+:\d+: layout: ([^:<]+)/.exec(line)
    return match === null ? line : `${match[1]} ${match[2].replace(/ \(std\)$/, "")}`
  })
)
console.log(`std/: ${stdClasses.size} distinct classes by file and name (generic arguments dropped)`)
const stdGroups = new Map()
for (const line of stdLines) {
  const key = verdictOf(line)
    .replace(/:.*$/, "")
    .replace(/ \(.*$/, "")
  stdGroups.set(key, (stdGroups.get(key) ?? 0) + 1)
}
for (const [key, count] of [...stdGroups.entries()].sort()) {
  console.log(`  ${count}  ${key}`)
}
const refused = stdLines.filter((line) => verdictOf(line).startsWith("5 ")).length
const picked = stdLines.filter((line) => verdictOf(line).startsWith("compact")).length
// a line past test 3 has a verdict from test 4 on, or is compact
const past = stdLines.filter((line) => /^(4 |5 |compact)/.test(verdictOf(line))).length
console.log(`std/: ${picked} lines compact, ${refused} refused by test 5, ${past} past test 3`)
// Test 3's lines: a class's own saving under the floor is named first
// (`<class> saves A → B, under ...`), and a holder's is named only when the
// class saves none of its own (src/analysis/compact-rule.ts).
/** Test 3's verdicts in `lines`, counted by whose bytes they save. */
const thirds = (lines) => {
  const third = lines.map(verdictOf).filter((verdict) => verdict.startsWith("3 "))
  const none = third.filter((verdict) => verdict === "3 no saving").length
  const holder = third.filter((verdict) => / itself$/.test(verdict)).length
  const under = third.filter((verdict) => /, under [^,]*$/.test(verdict)).length
  return `of ${third.length} test-3 lines, ${none} save no bytes, ${holder} save only a holder's, ${under} save some of their own under the floor`
}
console.log(`std/: ${thirds(stdLines)}`)
const groups = new Map()
for (const line of compiler) {
  const key = verdictOf(line).replace(/:.*$/, "")
  groups.set(key, (groups.get(key) ?? 0) + 1)
}
console.log(`compiler (src/compile.ts): ${compiler.length} classes`)
for (const [key, count] of [...groups.entries()].sort()) {
  console.log(`  ${count}  ${key}`)
}
console.log(`compiler: ${thirds(compiler)}`)
for (const line of compiler) {
  if (!verdictOf(line).startsWith("2 ")) {
    console.log(`  ${line}`)
  }
}
if (jsonOut.length > 0) {
  const stdOut = Object.fromEntries([...std.entries()].map(([line, seen]) => [line, [...seen].sort()]))
  fs.writeFileSync(jsonOut, `${JSON.stringify({ built, failed, std: stdOut, compiler }, null, 2)}\n`)
}
