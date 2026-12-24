#!/usr/bin/env node
// The self-build measurement of WP48 S5 (docs/wp48-ref32-classes.md §5.7):
// what the compiler's own run costs with the classes the rule picks in
// `src/` (it picks none) against the same compiler with the classes it misses
// that save the most marked `implements Compact`.
//
//   node bench/wp48-refs/self.mjs --rounds 9
//   NISH=build/seed/bin/nish node bench/wp48-refs/self.mjs --rounds 9
//
// The compiler that builds the variants is `build/nish`, or `$NISH` when it
// is set. Three variants are built from `src/compile.ts` with the self-build's
// flags (`--allow-panics --profile speed`, as scripts/bootstrap.sh):
//
//   rule      the compiler as `src/` writes it, at the rule's picks
//   rule-copy a byte-identical copy of `rule`'s binary (the noise band)
//   forced    a copy of `src/` and `std/` under build/wp48-self/tree with
//             `implements Compact` added to each class in MARKS
//
// `rule` is also built with `--compact off`; the script fails unless that
// binary is byte-identical to `rule`'s, the measured proof that the rule picks
// nothing in the compiler. Each variant then compiles `src/compile.ts` to IR
// once, and all three must write the same IR. Each round runs every variant
// once in a seeded shuffled order, in a fresh process under bench/rss.c, and
// times the process's lifetime (wall) with its peak resident set (ru_maxrss).
// A figure is the median over the rounds; the spread is max - min. The band is
// the widest per-round gap between `rule` and `rule-copy`, over every round.
//
// Linux only (ru_maxrss in KB), run from the repository root.
import { execFileSync, spawnSync } from "node:child_process"
import { copyFileSync, cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"

/**
 * The classes the rule leaves wide whose compact form saves the most bytes on
 * one object, 12 to 24, and `PanicSite`, the other class that saves bytes of
 * its own (§5.7).
 */
const MARKS = [
  ["src/support/map.ts", "StringSet"],
  ["src/checker/symbols.ts", "Local"],
  ["src/checker/program.ts", "FunctionSig"],
  ["src/analysis/panics.ts", "PanicSite"],
  ["src/analysis/attributes.ts", "ParamStance"],
  ["src/analysis/bounds.ts", "EntryFacts"],
  ["src/interop/napi.ts", "ScalarReader"],
]

const args = process.argv.slice(2)
const option = (name, fallback) => {
  const at = args.indexOf(name)
  return at >= 0 ? args[at + 1] : fallback
}
const rounds = Number(option("--rounds", "9"))
const nish = process.env.NISH ?? "build/nish"
const out = "build/wp48-self"
const flags = ["--allow-panics", "--profile", "speed"]
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })

// mulberry32, as range.mjs: a fixed seed, so a rerun shuffles in the same orders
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
const median = (xs) => {
  const s = [...xs].sort((p, q) => p - q)
  return s[s.length >> 1]
}

// a bound on each child, so a hung compile fails the run instead of hanging it
const buildTimeout = 1_800_000
const runTimeout = 600_000
execFileSync(process.env.CC ?? "clang", ["-O2", "bench/rss.c", "-o", `${out}/rss`], { timeout: runTimeout })

/**
 * Links `main` into `dir/nish` with `--explain-layout`, prints the build's
 * `explain-layout:` summary line under `name`, and returns the binary's path.
 */
const build = (name, main, dir, extra) => {
  mkdirSync(dir, { recursive: true })
  const child = spawnSync(
    nish,
    [main, ...flags, "-o", `${dir}/`, "--link", `${dir}/nish`, "--explain-layout", ...extra],
    { encoding: "utf8", stdio: ["ignore", "ignore", "pipe"], timeout: buildTimeout, maxBuffer: 1 << 28 }
  )
  if (child.status !== 0) {
    throw new Error(`${name}: ${main} did not build (${child.error?.message ?? `exit ${child.status}`})`)
  }
  const summary = child.stderr.split("\n").find((line) => line.startsWith("explain-layout: "))
  console.log(`${name}: ${summary ?? "no explain-layout summary"}`)
  return `${dir}/nish`
}
const rule = build("rule", "src/compile.ts", `${out}/rule`, [])
const off = build("off", "src/compile.ts", `${out}/off`, ["--compact", "off"])
if (!readFileSync(rule).equals(readFileSync(off))) {
  throw new Error("--compact off changed the compiler's binary: the rule picks a class in src/")
}
copyFileSync(rule, `${out}/rule-copy`)

cpSync("src", `${out}/tree/src`, { recursive: true })
cpSync("std", `${out}/tree/std`, { recursive: true })
for (const [file, name] of MARKS) {
  const at = `${out}/tree/${file}`
  const text = readFileSync(at, "utf8")
  const decl = new RegExp(`^((?:export )?class ${name}) \\{`, "m")
  if (!decl.test(text)) {
    throw new Error(`${file}: no \`class ${name} {\` to mark`)
  }
  const marked = text.replace(decl, "$1 implements Compact {")
  const imported = /^import \{[^}]*\bCompact\b[^}]*\} from "nish:compact"/m.test(text)
  writeFileSync(at, imported ? marked : `import { Compact } from "nish:compact"\n${marked}`)
}
const forced = build("forced", `${out}/tree/src/compile.ts`, `${out}/forced`, [])

const variants = { rule, "rule-copy": `${out}/rule-copy`, forced }
const names = Object.keys(variants)
const workload = (name) => [variants[name], "src/compile.ts", ...flags, "-o", `${out}/ir-${name}/`]
const irOf = (name) => {
  const dir = `${out}/ir-${name}`
  return readdirSync(dir)
    .sort()
    .map((file) => `${file}\n${readFileSync(`${dir}/${file}`, "utf8")}`)
    .join("\n")
}
for (const name of names) {
  mkdirSync(`${out}/ir-${name}`, { recursive: true })
  execFileSync(workload(name)[0], workload(name).slice(1), { stdio: "ignore", timeout: runTimeout })
}
const want = irOf("rule")
for (const name of names) {
  if (irOf(name) !== want) {
    throw new Error(`${name} writes different IR for src/compile.ts from rule's`)
  }
}

const runs = Object.fromEntries(names.map((name) => [name, { wall: [], kb: [] }]))
const gaps = []
// forced's signed gap from rule in each round
const forcedGaps = []
for (let round = 0; round < rounds; round++) {
  const wall = {}
  for (const name of shuffled(names)) {
    const t0 = process.hrtime.bigint()
    const text = execFileSync(`${out}/rss`, workload(name), {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: runTimeout,
    })
    wall[name] = Number(process.hrtime.bigint() - t0) / 1e6
    runs[name].wall.push(wall[name])
    runs[name].kb.push(Number(text.trim().split("\n").at(-1)))
  }
  gaps.push(Math.abs(wall["rule-copy"] - wall.rule) / wall.rule)
  forcedGaps.push(wall.forced / wall.rule - 1)
  console.error(
    `round ${round + 1}: ${names.map((name) => `${name} ${wall[name].toFixed(0)} ms`).join(", ")}`
  )
}

const base = median(runs.rule.wall)
const band = Math.max(...gaps)
console.log(`compiler self-build (src/compile.ts to IR), ${rounds} rounds, ${nish}`)
console.log("| variant | wall ms (median) | spread ms | vs rule | peak RSS MB (median) | spread MB |")
console.log("| --- | ---: | ---: | ---: | ---: | ---: |")
for (const name of names) {
  const { wall, kb } = runs[name]
  const mb = (x) => (x / 1024).toFixed(1)
  console.log(
    `| ${name} | ${median(wall).toFixed(0)} | ${(Math.max(...wall) - Math.min(...wall)).toFixed(0)} | ` +
      `${((median(wall) / base - 1) * 100).toFixed(1)}% | ${mb(median(kb))} | ${mb(Math.max(...kb) - Math.min(...kb))} |`
  )
}
console.log(`A-vs-A band (widest rule vs rule-copy gap): ${(band * 100).toFixed(1)}%`)
const pct = (x) => `${x >= 0 ? "+" : ""}${(x * 100).toFixed(1)}%`
console.log(
  `forced vs rule per round: ${pct(Math.min(...forcedGaps))} to ${pct(Math.max(...forcedGaps))}, median ${pct(median(forcedGaps))}`
)
const cost = Math.abs(median(runs.forced.wall) / base - 1)
console.log(`forced vs rule: ${cost <= band ? "within" : "outside"} the band`)
