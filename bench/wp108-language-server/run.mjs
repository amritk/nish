#!/usr/bin/env node
// Reproduces the figures in docs/wp108-language-server-memory.md: the same
// language server with nothing freed (`server-arena.ts`), with one region for
// each file (`server-one-region.ts`) and with two (`server-region.ts`), and
// what copying text a byte at a time and a closure's captures cost.
//
//   npm run build && node bench/wp108-language-server/run.mjs [--rounds 5]
//   node bench/wp108-language-server/run.mjs --instructions
//
// `--instructions` counts the instructions an edit takes in place of the
// timing, under callgrind: the figure a noisy machine cannot move.
//
// About a minute. Each round runs every variant once, in a fresh process and in
// an order shuffled afresh (a seeded shuffle, so a rerun repeats it). A figure
// is the median over the rounds, and its spread the least and the most. The
// noise band is the median over the rounds of the gap between a server and a
// byte-identical copy of it, timed in the same rounds. The servers must print
// the same checksum, or the run fails. The long runs that show where memory
// levels off are one run each: their figure is a resident set, not a time.
//
// Linux only (/proc), run from the repository root. `refusals.mjs` checks the
// diagnostics the note quotes.
import { execFile, execFileSync } from "node:child_process"
import { copyFileSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { cpus } from "node:os"
import { promisify } from "node:util"
import { withAllowPanics } from "../../tests/allow-panics.js"

const args = process.argv.slice(2)
const at = args.indexOf("--rounds")
const rounds = at >= 0 ? Number(args[at + 1]) : 5
const here = "bench/wp108-language-server"
const out = "build/wp108"
mkdirSync(out, { recursive: true })

// mulberry32: a fixed seed, so a rerun shuffles in the same orders
let seed = 0x6e697368
const random = () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const shuffled = (xs) => {
  const s = [...xs]
  for (let i = s.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[s[i], s[j]] = [s[j], s[i]]
  }
  return s
}

const run = (file, argv) => execFileSync(file, argv, { encoding: "utf8", timeout: 300_000 }).trim()
const build = (source, name) => {
  rmSync(`${out}/${name}`, { force: true })
  run(
    "build/nish",
    withAllowPanics("build/nish", [source, "--no-warn-performance", "--link", `${out}/${name}`])
  )
}
const median = (xs) => {
  const s = [...xs].toSorted((p, q) => p - q)
  return s[s.length >> 1]
}
const field = (line, name) => {
  const m = line.match(new RegExp(`\\b${name} (\\S+)`))
  if (m === null) {
    throw new Error(`no ${name} in: ${line}`)
  }
  return Number(m[1])
}
const mb = (bytes) => (bytes / 1e6).toFixed(1)
/** `median (least to most)`. */
const spread = (xs, digits) =>
  `${median(xs).toFixed(digits)} (${Math.min(...xs).toFixed(digits)} to ${Math.max(...xs).toFixed(digits)})`

build(`${here}/server-arena.ts`, "arena")
build(`${here}/server-one-region.ts`, "one-region")
build(`${here}/server-region.ts`, "region")
build(`${here}/captures.ts`, "captures")
copyFileSync(`${out}/arena`, `${out}/arena2`)
copyFileSync(`${out}/region`, `${out}/region2`)

const lang = readFileSync(`${here}/lang.ts`, "utf8")
/** Builds `server` as `name`, with `ownText` replaced by `ownText`'s text here. */
const buildCopying = (server, name, ownText, imports = "") => {
  rmSync(`${out}/${name}-src`, { recursive: true, force: true })
  cpSync(here, `${out}/${name}-src`, { recursive: true })
  const changed = lang.replace(/const ownText = \(s: string\): string => \{[\s\S]*?\n\}\n/, ownText)
  if (changed === lang) {
    throw new Error("lang.ts has no ownText to replace")
  }
  writeFileSync(`${out}/${name}-src/lang.ts`, imports + changed)
  build(`${out}/${name}-src/${server}.ts`, name)
}
// The arena server with `ownText` as the copy NL2610 refuses in a region: one
// `slice`, which is what a region would run if it were accepted.
buildCopying("server-arena", "arena-slice", "const ownText = (s: string): string => s.slice(0, s.length)\n")
// The region server with the copy a region accepts since 0.75.0: a helper that
// answers a builder's text.
buildCopying(
  "server-region",
  "region-builder",
  "const ownText = (s: string): string => {\n  const b = builder()\n  b.append(s)\n  return b.toString()\n}\n",
  'import { builder } from "nish:string"\n'
)

if (args.includes("--instructions")) {
  const count = async (v, edits) => {
    const argv = [
      "--tool=callgrind",
      "--callgrind-out-file=/dev/null",
      `${out}/${v}`,
      "200",
      String(edits),
      "100",
    ]
    const { stderr } = await promisify(execFile)("valgrind", argv, { timeout: 300_000 })
    return Number(stderr.match(/Collected : (\d+)/)[1])
  }
  console.log("| server | instructions an edit and its ten queries, millions |\n| --- | ---: |")
  for (const v of ["arena", "arena-slice", "one-region", "region", "region-builder"]) {
    // Opening the files is in both runs, so the difference is 90 edits alone.
    const [few, many] = await Promise.all([count(v, 10), count(v, 100)])
    console.log(`| ${v} | ${((many - few) / 90 / 1e6).toFixed(2)} |`)
  }
  process.exit(0)
}

console.log(`CPU: ${cpus()[0].model}, ${cpus().length} cores; ${rounds} rounds\n`)

const EDITS = 1000
const servers = ["arena", "arena2", "arena-slice", "one-region", "region", "region2"]
const samples = Object.fromEntries(
  servers.map((v) => [v, { edit: [], ask: [], worst: [], open: [], anon: [] }])
)
const captures = { inline: [], bundle: [], counting: [], moved: [] }
const sums = new Set()
for (let r = 0; r < rounds; r++) {
  for (const v of shuffled([...servers, "captures"])) {
    if (v === "captures") {
      const line = run(`${out}/captures`, [])
      for (const name of ["inline", "bundle", "counting"]) {
        captures[name].push(field(line, `${name}_ps`) / 1000)
      }
      captures.moved.push(field(line, "moved"))
      continue
    }
    const lines = run(`${out}/${v}`, ["200", String(EDITS), String(EDITS)]).split("\n")
    const last = lines.at(-1)
    sums.add(field(last, "checksum"))
    samples[v].edit.push(field(last, "edit_ns") / 1000)
    samples[v].ask.push(field(last, "ask_ns") / 1000)
    samples[v].worst.push(field(last, "worst_ns") / 1e6)
    samples[v].open.push(field(last, "opened_ns") / 1e6)
    samples[v].anon.push(field(lines[0], "anon") / 1e6)
  }
}
if (sums.size !== 1) {
  throw new Error("the servers disagree on the checksum")
}

const band = (a, b, name) => {
  const gaps = samples[a][name].map((x, r) => Math.abs(x - samples[b][name][r]) / x)
  return `${(median(gaps) * 100).toFixed(1)}%`
}
console.log(`## 200 files, ${EDITS} edits, median (least to most)\n`)
console.log(
  "| server | edit, µs | ten queries, µs | slowest edit, ms | opening 200 files, ms | resident, MB |"
)
console.log("| --- | ---: | ---: | ---: | ---: | ---: |")
for (const v of servers) {
  const s = samples[v]
  const cells = [
    spread(s.edit, 0),
    spread(s.ask, 0),
    spread(s.worst, 1),
    spread(s.open, 1),
    spread(s.anon, 1),
  ]
  console.log(`| ${v} | ${cells.join(" | ")} |`)
}
for (const v of ["arena", "region"]) {
  console.log(
    `\nnoise band, ${v} against ${v}2: edit ${band(v, `${v}2`, "edit")}, queries ${band(v, `${v}2`, "ask")}`
  )
}

console.log("\n## What a stored handler's state costs, ns a call\n")
console.log("| handler | median (least to most) |\n| --- | ---: |")
console.log(`| four captures | ${spread(captures.inline, 2)} |`)
console.log(`| one captured object of four fields | ${spread(captures.bundle, 2)} |`)
console.log(`| one captured object, and a count written to it | ${spread(captures.counting, 2)} |`)
console.log(`\narena moved while making and calling them: ${Math.max(...captures.moved)} bytes`)

console.log("\n## Resident memory over a long run, MB (one run each)\n")
const long = {
  arena: run(`${out}/arena`, ["200", "4000", "2000"]),
  "one-region": run(`${out}/one-region`, ["200", "8000", "2000"]),
  region: run(`${out}/region`, ["200", "20000", "2000"]),
}
const points = Object.fromEntries(
  Object.entries(long).map(([v, text]) => [v, text.split("\n").filter((l) => l.startsWith("edits "))])
)
console.log("| edits | arena | one-region | region | region: arena mark moved, bytes |")
console.log("| ---: | ---: | ---: | ---: | ---: |")
const first = points.region[0].match(/mark (\d+)/)[1]
points.region.forEach((line, k) => {
  const cells = ["arena", "one-region", "region"].map((v) =>
    k < points[v].length ? mb(field(points[v][k], "anon")) : ""
  )
  const moved = BigInt(line.match(/mark (\d+)/)[1]) - BigInt(first)
  console.log(`| ${field(line, "edits")} | ${cells.join(" | ")} | ${moved} |`)
})
