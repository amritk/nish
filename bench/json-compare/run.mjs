#!/usr/bin/env node
// JSON against other languages on the same machine: Nish's nish/json-tokenizer,
// nish/json-typed and nish/json beside simdjson, yyjson, RapidJSON, serde_json
// and Go's encoding/json, and Bun's and Node's JSON with hand-written checks,
// over nativejson-benchmark's twitter.json, citm_catalog.json and canada.json,
// and coerce.json beside this script.
//
//   npm run build && node bench/json-compare/run.mjs [options]
//     --rounds N        interleaved rounds at least (default 9); each case runs
//                       the next multiple of twice its implementations
//     --mb N            megabytes of input each run parses (default 128), which
//                       sets each corpus's iteration count
//     --only a,b        implementations to run (default all): nish, simdjson,
//                       simdjson-full, yyjson, rapidjson, serde,
//                       serde-native, go, bun, bun-checked, node,
//                       node-checked; nish's copy runs with nish
//     --record          also write the tables into docs/BENCHMARKS.md, between
//                       its json-compare markers
//     --compiler <nish> the compiler under test (default build/nish)
//
// It needs the network the first time (fetch.mjs pins the corpora and the C
// and C++ sources into bench/json-compare/cache/, fetching only what the
// selected implementations need) and clang, clang++, cargo, go, bun and node; a
// toolchain that does not answer --version (`go version` for Go) is skipped,
// loudly, and the report names it. It never runs in `npm test`: tests/run.js's
// "json-compare" checks build main.ts and hold it to sample.expected without a
// network.
//
// The builds: Nish with `--link --profile speed`; C and C++ with
// `-O3 -DNDEBUG` (RapidJSON asserts otherwise); serde_json with cargo's release
// profile plus LTO and one codegen unit (serde/cargo.toml); Go with `go build`.
// Bun and Node both run js-bench.mjs as it is.
//
// The workloads, each a program argument (`<program> <workload> <file>
// <iterations> <at>`), print a checksum line and then `ns <elapsed>`:
//
//   tokenize     every token of the document, on all three corpora; simdjson
//                On-Demand, yyjson's tree, RapidJSON's Reader (SAX), a serde
//                Visitor and Go's Decoder.Token
//   typed        citm_catalog's `performances` decoded into declared classes,
//                a fresh value every iteration in every language; serde
//                derive, Go structs, simdjson On-Demand into structs, and
//                `JSON.parse` in Bun and Node, alone and with a hand-written
//                type check (yyjson and RapidJSON have no typed layer)
//   typed-reuse  Nish only: the same decode into one value reused from one
//                iteration to the next, which nish/json-typed supports
//                (arrays, objects, a string equal to the one held); it must
//                print typed's checksum
//   typed-constrained  the same decode with limits on the fields: Nish's
//                classes give `constraints`, and Bun and Node check the same
//                limits by hand after `JSON.parse`. It must print typed's
//                checksum
//   coerce       coerce.json, a page of users some of whose numbers and
//                booleans are spelled as strings and some of whose members are
//                missing (coerce.mjs derives it from bench/json-api's), into
//                Nish's `coerce` classes, and by a hand-written conversion
//                after `JSON.parse` in Bun and Node
//   serialize    typed's classes, decoded once, written back minified, by
//                serde_json, Go, simdjson, and `JSON.stringify` in Bun and
//                Node; every one is held to the same fold of every byte of
//                every output (below). Only the writing is timed
//
// Every program reads the document as bytes and writes bytes, so Bun's and
// Node's figures hold the conversion between bytes and strings.
//
// The checksum is the same fold in every program, `h = h * 31 + v` wrapping
// in 64 bits:
//
//   tokenize   per token its kind (1 `{`, 2 `}`, 3 `[`, 4 `]`, 5 key,
//              6 string, 7 number, 8 true, 9 false, 10 null), and for a key
//              or string then its decoded length in bytes and its last byte
//              (0 when empty); every number is added to an f64 sum. Each
//              iteration's h is folded into the run's, and its sum added to
//              the run's. After the clock stops, one more pass over the last
//              input folds every byte of every key and string after its
//              length instead of the last byte alone. Printed:
//              `tokenize <h> <tokens> <sum> <every-byte h>`.
//   typed      per performance, in declaration order, each integer field, a
//              string field as 0 for null or its length plus one and then
//              every byte, each array's length before its elements; each
//              iteration's h folded into the run's. `typed <h> <count>`.
//   coerce     every field of the page and of each user the same way, a score
//              as whole hundredths, a boolean as 0 or 1; then how many values
//              were converted or given their default is folded into the run's
//              h after each iteration's. `coerce <h> <users> <repairs>`.
//   serialize  every byte of each iteration's output, folded from 0 and then
//              into the run's h, outside the clock, and the last output's
//              length. `serialize <h> <last output's length>`.
//
// Before each iteration but a serialize one the byte at `at` is set to the
// digit `iteration % 10`, so no iteration parses the input the one before
// did: for tokenize the last digit of the document that follows a digit, for
// typed the last digit of the first performance's `start`, for coerce the last
// digit of `total`. Before each
// serialize iteration, performance `iteration % count` has its `start` moved
// on by one. Every implementation must print the same checksum for a case in
// every round; the f64 sum is compared as the double it spells, since each
// language prints a round-tripping double its own way.
//
// Rounds are interleaved: each round runs every implementation once per
// case, in rounds.mjs's order (rotated each round, reversed every other block
// of rounds), so a slow stretch of a shared machine falls on all of them, and
// each case runs a multiple of twice its implementations so that every one
// runs in every position equally often. Nish runs as two byte-identical
// binaries, the copy halfway down the list, and the gap between their medians
// is the A-vs-A band (CLAUDE.md, `Measured:`): each column gets a verdict on
// medians, faster or slower past the band and level inside it. Each program
// times its own loop with a monotonic clock, so start-up and reading the file
// are not in the figure.
//
// --gate exits 1 when a case leaves Nish slower than a gate column past its
// band (simdjson-full, serde, serde-native and go; the partial-scan simdjson
// row is shown but does not gate), unless docs/perf-gaps.md marks the case
// escalated (`escalated: \`json typed, citm_catalog.json\``), which then
// fails only when slower than --base's build of the same program. It also
// exits 1 on a case a selected gate column has a program for but did not
// measure (its toolchain is missing or its build failed), on a case no gate
// column was measured for unless no gate implementation has that workload at
// all (typed-reuse is Nish's alone, and Bun and Node are not gate columns, so
// typed-reuse, typed-constrained and coerce are shown and not gated), on an
// escalated `json …` name no case has, and when no case ran. --base <compiler> (a path
// from the working directory) adds that build as one more side. Neither
// writes docs/BENCHMARKS.md.
//
// --judge <fixture> gives --gate's verdict on samples a test wrote, with no
// compiler, build or run: `{ gaps?, only?, cases: [{ workload, corpus,
// samples: { <implementation>: [ns], "nish-copy": [ns] } }] }`, `gaps`
// standing in for docs/perf-gaps.md and `only` for --only.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

import { resolveSeed } from "../../tests/self/seed.js"
import { compileArgv, compilerFrom } from "../compiler.mjs"
import { escalatedRows, judgeRow, medianOf, timeSpread, unknownRows } from "../par-reading.mjs"
import { CACHE, fetchAll } from "./fetch.mjs"
import { canonical, DEFAULT_ROUNDS, GATE_COLUMNS, roundOrder, roundsFor } from "./rounds.mjs"

const here = import.meta.dirname
const root = path.resolve(here, "..", "..")
const outDir = path.join(root, "build", "json-compare")
const fail = (msg) => {
  console.error(`bench/json-compare/run.mjs: ${msg}`)
  process.exit(2)
}

// Options are read and refused before the compiler is looked up, so a bad
// command line is refused on a host with no build/nish, and --judge needs none.
const argv = process.argv.slice(2)
const opts = {
  rounds: DEFAULT_ROUNDS,
  mb: 128,
  only: null,
  record: false,
  gate: false,
  base: null,
  judge: null,
}
const given = new Set()
for (let i = 0; i < argv.length; i++) {
  const arg = argv[i]
  given.add(arg)
  if (arg === "--compiler") {
    i++
  } else if (arg === "--rounds") {
    opts.rounds = Number(argv[++i])
  } else if (arg === "--mb") {
    opts.mb = Number(argv[++i])
  } else if (arg === "--only") {
    opts.only = String(argv[++i]).split(",")
  } else if (arg === "--record") {
    opts.record = true
  } else if (arg === "--gate") {
    opts.gate = true
  } else if (arg === "--base") {
    opts.base = String(argv[++i])
  } else if (arg === "--judge") {
    opts.judge = path.resolve(String(argv[++i]))
  } else {
    fail(`unknown option ${arg}`)
  }
}
if (!(Number.isInteger(opts.rounds) && opts.rounds >= 1 && opts.mb > 0)) {
  fail("--rounds needs a positive integer and --mb a positive number")
}
if (opts.record && (opts.gate || opts.base !== null)) {
  fail("--gate and --base never write docs/BENCHMARKS.md: drop --record")
}
if (opts.judge !== null) {
  const clash = ["--rounds", "--mb", "--only", "--record", "--base", "--compiler"].filter((o) => given.has(o))
  if (clash.length > 0) {
    fail(`--judge takes its cases, their samples and its gaps from the fixture: drop ${clash.join(", ")}`)
  }
  opts.gate = true
}
const nishc = opts.judge === null ? compilerFrom(argv) : null

/**
 * The workloads: the offset of the digit each iteration rewrites (-1 for
 * none), whether a document's bytes are what it writes rather than reads, and
 * the case whose checksum it must print, when not its own. Serialize is sized
 * by the length its checksum line reports, which one uncounted iteration of
 * the first implementation measures.
 */
const WORKLOADS = {
  tokenize: { at: (doc) => tokenizeAt(doc), written: false },
  typed: { at: (doc) => startAt(doc), written: false },
  "typed-reuse": { at: (doc) => startAt(doc), written: false, sameAs: "typed" },
  "typed-constrained": { at: (doc) => startAt(doc), written: false, sameAs: "typed" },
  coerce: { at: (doc) => totalAt(doc), written: false },
  serialize: { at: () => -1, written: true },
}
/** Each workload's documents: fetch.mjs's corpora, or `dir`'s where it is given. */
const CASES = [
  { workload: "tokenize", corpus: "twitter.json" },
  { workload: "tokenize", corpus: "citm_catalog.json" },
  { workload: "tokenize", corpus: "canada.json" },
  { workload: "typed", corpus: "citm_catalog.json" },
  { workload: "typed-reuse", corpus: "citm_catalog.json" },
  { workload: "typed-constrained", corpus: "citm_catalog.json" },
  { workload: "coerce", corpus: "coerce.json", dir: here },
  { workload: "serialize", corpus: "citm_catalog.json" },
]

// ---- Toolchains and builds ---------------------------------------------------------

/** The first line a tool prints for `args`, or null when it cannot be run. */
const versionOf = (cmd, args) => {
  const r = spawnSync(cmd, args, { encoding: "utf8" })
  return r.error === undefined && r.status === 0 ? r.stdout.split("\n")[0].trim() : null
}

/** Runs a build step; exits on failure, since a comparator that will not build is a broken bench. */
const build = (what, cmd, args, cwd = root) => {
  const r = spawnSync(cmd, args, { cwd, encoding: "utf8" })
  if (r.error !== undefined || r.status !== 0) {
    fail(`building ${what} failed (exit ${r.status})\n${r.error?.message ?? ""}${r.stderr}`)
  }
}

/** Each toolchain's command and the version it answers, null when it is not installed. */
const tool = (cmd, args) => ({ cmd, version: versionOf(cmd, args) })
const tools = {
  nish: nishc === null ? { cmd: null, version: null } : tool(nishc.cmd, [...nishc.prefix, "--version"]),
  cc: tool(process.env.CC ?? "clang", ["--version"]),
  cxx: tool(process.env.CXX ?? "clang++", ["--version"]),
  cargo: tool("cargo", ["--version"]),
  // What cargo builds serde with: recorded beside cargo, not instead of it.
  rustc: tool("rustc", ["--version"]),
  // The go tool has no --version.
  go: tool("go", ["version"]),
  bun: tool("bun", ["--version"]),
  node: tool("node", ["--version"]),
}

const NATIVE_FLAGS = ["-O3", "-DNDEBUG"]

/**
 * A C or C++ comparator: the bench source beside this script compiled with
 * the cached library sources. Rebuilt only when the command line or the
 * compiler's version differs from the stamp the last build left, or a source
 * is newer than the program, since simdjson's single header alone takes ten
 * seconds at -O3.
 */
const native = (name, compiler, flags, include, sources) => () => {
  const exe = path.join(outDir, name)
  const inputs = [path.join(here, `${name}-bench.${compiler === "cc" ? "c" : "cpp"}`), ...sources]
  const args = [...flags, ...NATIVE_FLAGS, `-I${include}`, ...inputs, "-o", exe]
  const stamp = JSON.stringify([tools[compiler].cmd, tools[compiler].version, args])
  const stampFile = `${exe}.stamp`
  const fresh =
    fs.existsSync(exe) &&
    fs.existsSync(stampFile) &&
    fs.readFileSync(stampFile, "utf8") === stamp &&
    inputs.every((f) => fs.statSync(f).mtimeMs <= fs.statSync(exe).mtimeMs)
  if (!fresh) {
    build(name, tools[compiler].cmd, args)
    fs.writeFileSync(stampFile, stamp)
  }
  return exe
}

/** The serde_json version cargo.lock pins. */
const serdeJsonVersion = () => {
  const lock = fs.readFileSync(path.join(here, "serde", "cargo.lock"), "utf8")
  return /name = "serde_json"\nversion = "([^"]+)"/.exec(lock)?.[1] ?? "?"
}

/** Nish's program built by `compiler` into build/json-compare/<dir>/main. */
const buildNish = (compiler, dir) => {
  const exe = path.join(outDir, dir, "main")
  build(
    `Nish (${dir})`,
    compiler.cmd,
    compileArgv(compiler, [
      path.join(here, "main.ts"),
      "-o",
      `${path.dirname(exe)}${path.sep}`,
      "--link",
      exe,
      "--profile",
      "speed",
    ])
  )
  return exe
}

/** simdjson's program, built once for both of its sides. */
let simdjsonExe = null
const simdjson = () => {
  simdjsonExe ??= native("simdjson", "cxx", ["-std=c++17"], path.join(CACHE, "simdjson"), [
    path.join(CACHE, "simdjson", "simdjson.cpp"),
  ])()
  return simdjsonExe
}

/**
 * serde_json's program, built into `target` under build/json-compare/serde
 * with `env` added to cargo's. Cargo reads only Cargo.toml and Cargo.lock,
 * names the repository's kebab-case rule refuses, so the sources are copied
 * there under those names.
 */
const serde = (target, env) => {
  const dir = path.join(outDir, "serde")
  fs.mkdirSync(dir, { recursive: true })
  fs.copyFileSync(path.join(here, "serde", "cargo.toml"), path.join(dir, "Cargo.toml"))
  fs.copyFileSync(path.join(here, "serde", "cargo.lock"), path.join(dir, "Cargo.lock"))
  fs.copyFileSync(path.join(here, "serde", "main.rs"), path.join(dir, "main.rs"))
  const args = ["build", "--release", "--locked", "--quiet", "--target-dir", target]
  // A RUSTFLAGS from the shell would turn the portable build into a native
  // one, so cargo hears only the flags `env` gives it.
  const inherited = { ...process.env }
  delete inherited.RUSTFLAGS
  delete inherited.CARGO_ENCODED_RUSTFLAGS
  const r = spawnSync("cargo", args, { cwd: dir, encoding: "utf8", env: { ...inherited, ...env } })
  if (r.error !== undefined || r.status !== 0) {
    fail(`building serde_json (${target}) failed (exit ${r.status})\n${r.error?.message ?? ""}${r.stderr}`)
  }
  return path.join(dir, target, "release", "serde-bench")
}

/**
 * A JavaScript runtime's two sides, both js-bench.mjs: `JSON.parse` and
 * `JSON.stringify` alone, and `JSON.parse` with the checks or conversions a
 * service writes by hand.
 */
const javascript = (name, runtime) => {
  const side = { tool: name, sources: [], prefix: [path.join(here, "js-bench.mjs")], build: () => name }
  return [
    {
      ...side,
      name,
      label: `${runtime} (\`JSON.parse\` alone)`,
      labels: { serialize: `${runtime} (\`JSON.stringify\`)` },
      workloads: ["typed", "serialize"],
    },
    {
      ...side,
      name: `${name}-checked`,
      label: `${runtime} (\`JSON.parse\` + hand-written type check)`,
      labels: {
        "typed-constrained": `${runtime} (\`JSON.parse\` + hand-written type and constraint check)`,
        coerce: `${runtime} (\`JSON.parse\` + hand-written coercion and defaults)`,
      },
      workloads: ["typed", "typed-constrained", "coerce"],
      arg: { typed: "typed-checked" },
    },
  ]
}

/**
 * Every implementation: its name for --only, its label in the tables (and a
 * label per workload where that workload uses another API), the workloads it
 * has a program for, the toolchain it needs, the cached sources it needs
 * (fetch.mjs's directories), and `build`, which answers the program's path.
 * Nish's entry also runs as a byte-identical copy, the noise band. `arg`
 * names the workload a program is run with where it is not the case's, and
 * `prefix` the arguments before it: the script, for a runtime.
 */
const IMPLS = [
  {
    name: "nish",
    label: "Nish",
    labels: { "typed-reuse": "Nish, decoding into the same objects" },
    workloads: Object.keys(WORKLOADS),
    tool: "nish",
    sources: [],
    build: () => buildNish(nishc, "nish"),
  },
  {
    name: "simdjson",
    label: "simdjson 4.4.2 (On-Demand)",
    labels: {
      typed:
        "simdjson 4.4.2 (On-Demand; partial scan: reads only `performances`, MB/s over the whole document)",
      serialize: "simdjson 4.4.2 (builder::string_builder, written by hand field by field)",
    },
    workloads: ["tokenize", "typed", "serialize"],
    tool: "cxx",
    sources: ["simdjson"],
    build: () => simdjson(),
  },
  {
    name: "simdjson-full",
    label: "simdjson 4.4.2 (On-Demand, full: `performances` read, every other member skipped to the end)",
    workloads: ["typed"],
    // The same program as simdjson's, run on its whole-document workload.
    arg: { typed: "typed-full" },
    tool: "cxx",
    sources: ["simdjson"],
    build: () => simdjson(),
  },
  {
    name: "yyjson",
    label: "yyjson 0.12.0",
    workloads: ["tokenize"],
    tool: "cc",
    sources: ["yyjson"],
    build: native("yyjson", "cc", [], path.join(CACHE, "yyjson"), [path.join(CACHE, "yyjson", "yyjson.c")]),
  },
  {
    name: "rapidjson",
    label: "RapidJSON (Reader, SAX)",
    workloads: ["tokenize"],
    tool: "cxx",
    sources: ["rapidjson"],
    build: native("rapidjson", "cxx", ["-std=c++17"], path.join(CACHE, "rapidjson", "include"), []),
  },
  {
    name: "serde",
    label: `serde_json ${serdeJsonVersion()}`,
    workloads: ["tokenize", "typed", "serialize"],
    tool: "cargo",
    sources: [],
    build: () => serde("target", {}),
  },
  {
    name: "serde-native",
    label: `serde_json ${serdeJsonVersion()} native (\`-C target-cpu=native\`)`,
    workloads: ["tokenize", "typed", "serialize"],
    tool: "cargo",
    sources: [],
    // Its own target directory, so neither build's flags evict the other's.
    build: () => serde("target-native", { RUSTFLAGS: "-C target-cpu=native" }),
  },
  {
    name: "go",
    label: "Go encoding/json",
    workloads: ["tokenize", "typed", "serialize"],
    tool: "go",
    sources: [],
    build: () => {
      const exe = path.join(outDir, "go-bench")
      build("Go", "go", ["build", "-o", exe, path.join(here, "go-bench.go")])
      return exe
    },
  },
  ...javascript("bun", "Bun"),
  ...javascript("node", "Node"),
]

for (const name of GATE_COLUMNS) {
  if (!IMPLS.some((i) => i.name === name)) {
    fail(`rounds.mjs's gate column ${name} names no implementation`)
  }
}

/** The noise band's binary: a byte-for-byte copy of Nish's, run as one more implementation. */
const copyOf = (nish) => {
  const copy = `${nish.exe}-copy`
  fs.copyFileSync(nish.exe, copy)
  if (!fs.readFileSync(nish.exe).equals(fs.readFileSync(copy))) {
    fail("the copy is not byte-identical to the build")
  }
  return { ...nish, name: "nish-copy", label: "Nish (byte-identical copy)", labels: {}, exe: copy }
}

// ---- Inputs ---------------------------------------------------------------------------

const isDigit = (b) => b >= 0x30 && b <= 0x39

/** The last digit of the document that follows a digit: changing it keeps the text JSON. */
const tokenizeAt = (doc) => {
  for (let i = doc.length - 1; i > 0; i--) {
    if (isDigit(doc[i]) && isDigit(doc[i - 1])) {
      return i
    }
  }
  return -1
}

/** The last digit of the first match of `member`, a member and its number, at or after byte `from`, or -1. */
const lastDigit = (text, member, from) => {
  const match = member.exec(text.slice(from))
  return match === null ? -1 : from + match.index + match[0].length - 1
}

/** The last digit of the first performance's `start`, or -1 when there is none. */
const startAt = (doc) => {
  const text = doc.toString("latin1")
  return lastDigit(text, /"start"\s*:\s*\d+/, Math.max(0, text.indexOf('"performances"')))
}

/** The last digit of the page's `total`, or -1 when there is none. */
const totalAt = (doc) => lastDigit(doc.toString("latin1"), /"total"\s*:\s*\d+/, 0)

// ---- Running --------------------------------------------------------------------------

/** One run: the checksum line and the loop's ns. */
const runOnce = ({ exe, prefix = [] }, args) => {
  const r = spawnSync(exe, [...prefix, ...args.map(String)], { encoding: "utf8", maxBuffer: 1 << 20 })
  const lines = (r.stdout ?? "").trim().split("\n")
  const ns = /^ns (\d+)$/.exec(lines[1] ?? "")
  if (r.error !== undefined || r.status !== 0 || ns === null) {
    fail(
      `${path.isAbsolute(exe) ? path.relative(root, exe) : exe} ${args.join(" ")} exited ${r.status}:\n${r.stdout}${r.stderr}`
    )
  }
  return { checksum: lines[0], ns: Number(ns[1]) }
}

/** `impls` with Nish's copy put halfway down, so it does not always run straight after Nish. */
const withCopy = (impls) => {
  const nish = impls.find((i) => i.name === "nish")
  if (nish === undefined) {
    return impls
  }
  const at = Math.ceil(impls.length / 2)
  return [...impls.slice(0, at), copyOf(nish), ...impls.slice(at)]
}

const main = () => {
  const unknown = (opts.only ?? []).filter((n) => !IMPLS.some((i) => i.name === n))
  if (unknown.length > 0) {
    fail(
      `--only names no implementation: ${unknown.join(", ")} (known: ${IMPLS.map((i) => i.name).join(", ")})`
    )
  }
  const selected = IMPLS.filter((i) => opts.only === null || opts.only.includes(i.name))
  try {
    fetchAll(selected.flatMap((i) => i.sources))
  } catch (e) {
    fail(e.message)
  }
  fs.mkdirSync(outDir, { recursive: true })

  const skipped = []
  const built = []
  for (const impl of selected) {
    if (tools[impl.tool].version === null) {
      process.stderr.write(
        `SKIP ${impl.label}: ${tools[impl.tool].cmd} is not installed (it did not answer its version)\n`
      )
      skipped.push(impl.label)
      continue
    }
    process.stderr.write(`building ${impl.label}\n`)
    built.push({ ...impl, exe: impl.build() })
  }
  if (opts.base !== null) {
    const base = resolveSeed(path.resolve(opts.base))
    if (base.error !== undefined) {
      fail(`--base: ${base.error}`)
    }
    const nish = built.find((i) => i.name === "nish")
    if (nish === undefined) {
      fail("--base compares Nish's build: keep nish in --only")
    }
    process.stderr.write(`building Nish with --base ${opts.base}\n`)
    built.push({
      ...nish,
      name: "base",
      label: `Nish built by --base ${opts.base}`,
      labels: {},
      exe: buildNish(base, "nish-base"),
    })
  }
  const ready = withCopy(built)

  const cases = CASES.map((c) => {
    const file = path.join(c.dir ?? path.join(CACHE, "corpus"), c.corpus)
    const doc = fs.readFileSync(file)
    const impls = ready.filter((impl) => impl.workloads.includes(c.workload))
    const at = WORKLOADS[c.workload].at(doc)
    if (at < 0 && c.workload !== "serialize") {
      fail(
        `${c.corpus} has no digit for ${c.workload} to rewrite, so every iteration would parse the same input`
      )
    }
    const bytes =
      WORKLOADS[c.workload].written && impls.length > 0
        ? Number(runOnce(impls[0], [c.workload, file, 1, at]).checksum.split(" ")[2])
        : doc.length
    return {
      ...c,
      file,
      bytes,
      at,
      iterations: Math.max(1, Math.round((opts.mb * 1024 * 1024) / bytes)),
      rounds: roundsFor(impls.length, opts.rounds),
      impls,
      runs: new Map(impls.map((impl) => [impl.name, []])),
    }
  }).filter((c) => c.impls.length > 0)

  const rounds = Math.max(...cases.map((c) => c.rounds))
  for (let round = 0; round < rounds; round++) {
    process.stderr.write(`round ${round + 1} of ${rounds}\n`)
    for (const c of cases.filter((x) => round < x.rounds)) {
      for (const impl of roundOrder(c.impls, round)) {
        c.runs
          .get(impl.name)
          .push(runOnce(impl, [impl.arg?.[c.workload] ?? c.workload, c.file, c.iterations, c.at]))
      }
    }
  }

  // A case's checksums, with those of every case that must print the same.
  const group = (c) => WORKLOADS[c.workload].sameAs ?? c.workload
  for (const c of cases) {
    const peers = cases.filter((x) => group(x) === group(c) && x.corpus === c.corpus)
    const seen = new Set(peers.flatMap((x) => [...x.runs.values()].flat().map((r) => canonical(r.checksum))))
    if (seen.size > 1) {
      c.disagreement = [...c.runs]
        .map(([name, runs]) => `${name}: ${[...new Set(runs.map((r) => r.checksum))].join(" | ")}`)
        .join("; ")
      process.stderr.write(`checksums disagree on ${c.workload} ${c.corpus}: ${c.disagreement}\n`)
    }
  }
  const disagreed = cases.some((c) => c.disagreement !== undefined)

  const report = tables(cases, skipped)
  process.stdout.write(`${report}\n`)
  if (opts.record && !disagreed) {
    record(report)
  }
  if (disagreed) {
    process.exitCode = 1
  }
  if (opts.gate) {
    gateVerdict(cases, escalated)
  }
}

/**
 * The gate's answer on judged cases: each failing case and each escalated
 * `json ` row that names no case on stderr, and exit status 1 when there is
 * any, or when no case was measured.
 */
const gateVerdict = (cases, held) => {
  const failed = cases.filter((c) => !c.gate.pass)
  for (const c of failed) {
    process.stderr.write(`gate: ${caseRow(c)}: ${c.gate.why}\n`)
  }
  // The other escalated rows are bench/run.mjs's to check.
  const ours = new Set([...held].filter((name) => name.startsWith("json ")))
  const typos = unknownRows(ours, CASES.map(caseRow))
  for (const name of typos) {
    process.stderr.write(`gate: docs/perf-gaps.md escalates \`${name}\`, which no case is named\n`)
  }
  if (cases.length === 0) {
    process.stderr.write("gate: no case was measured, so nothing was judged\n")
  }
  if (failed.length > 0 || typos.length > 0 || cases.length === 0) {
    process.exitCode = 1
  }
}

/** A case's row name in docs/perf-gaps.md: `json <workload>, <corpus>`. */
const caseRow = (c) => `json ${c.workload}, ${c.corpus}`

/** The rows docs/perf-gaps.md marks escalated, none when the file is missing. */
const escalated = (() => {
  const file = path.join(root, "docs", "perf-gaps.md")
  return fs.existsSync(file) ? escalatedRows(fs.readFileSync(file, "utf8")) : new Set()
})()

// ---- Reporting ------------------------------------------------------------------------

const fmt = (x) => Math.round(x).toLocaleString("en-US")
const pct = (x) => `${(x * 100).toFixed(1)}%`

/** The CPU's name as bench/run.mjs reads it for the table at the head of docs/BENCHMARKS.md: /proc/cpuinfo first. */
const cpuModel = () => {
  try {
    const m = /^model name\s*:\s*(.+)$/m.exec(fs.readFileSync("/proc/cpuinfo", "utf8"))
    if (m !== null) {
      return m[1].trim()
    }
  } catch {
    // Not Linux: os.cpus() below.
  }
  return os.cpus()[0]?.model ?? "unknown CPU"
}

/**
 * The commit the measured code is at: the last one that changes anything but
 * docs/BENCHMARKS.md, so that committing the recorded section afterwards does
 * not make it name a commit it was not measured at, with a note when the
 * working tree has other changes.
 */
const commit = () => {
  const outside = ["--", ".", ":(exclude)docs/BENCHMARKS.md"]
  const at = versionOf("git", ["-C", root, "log", "-1", "--format=%h", "--abbrev=8", ...outside]) ?? "unknown"
  const dirty = versionOf("git", ["-C", root, "status", "--porcelain", ...outside])
  return dirty === null || dirty === "" ? at : `${at} with uncommitted changes`
}

/** The command that reproduces this run, without a local --compiler path. */
const command = () =>
  [
    "node bench/json-compare/run.mjs",
    `--rounds ${opts.rounds}`,
    `--mb ${opts.mb}`,
    ...(opts.only === null ? [] : [`--only ${opts.only.join(",")}`]),
    ...(opts.record ? ["--record"] : []),
    ...(opts.gate ? ["--gate"] : []),
    ...(opts.base === null ? [] : [`--base ${opts.base}`]),
  ].join(" ")

/**
 * Judges one case against the gate columns with judgeRow and sets `c.gate`:
 * Nish against its copy for the band, every gate column the run asked for
 * expected, and `held` the rows docs/perf-gaps.md escalates.
 */
const judgeCase = (c, held) => {
  const per = (name) => (c.runs.get(name) ?? []).map((r) => r.ns / c.iterations)
  const samples = new Map(c.impls.map((impl) => [impl.name, per(impl.name)]))
  const copy = per("nish-copy")
  const columns = c.impls
    .filter((impl) => !["nish", "nish-copy", "base"].includes(impl.name))
    .map((impl) => ({
      id: impl.name,
      label: impl.labels?.[c.workload] ?? impl.label,
      gate: GATE_COLUMNS.includes(impl.name),
    }))
  // A gate column the run asked for (--only) that has this workload must
  // answer: one whose toolchain is missing or whose build failed fails the case.
  const gateImpls = IMPLS.filter((impl) => opts.only === null || opts.only.includes(impl.name)).filter(
    (impl) => GATE_COLUMNS.includes(impl.name) && impl.workloads.includes(c.workload)
  )
  const ungated = !IMPLS.some(
    (impl) => GATE_COLUMNS.includes(impl.name) && impl.workloads.includes(c.workload)
  )
  const judged =
    copy.length > 0 && samples.has("nish")
      ? judgeRow({
          name: caseRow(c),
          samples,
          columns,
          pairs: [[per("nish"), copy]],
          escalated: held,
          expected: gateImpls.map((impl) => impl.name),
          nishOnly: ungated,
        })
      : null
  // judgeRow says "Nish only", which a case Bun and Node have too is not, and
  // with --base "any gate column", when that build is all the case was judged by.
  if (judged !== null && ungated && judged.gate.pass) {
    if (judged.base !== null && !judged.held) {
      judged.gate.why = "not slower than --base past the band; no gate column has this case"
    } else if (judged.base === null && columns.length > 0) {
      judged.gate.why = "not gated: no gate column has this case"
    }
  }
  c.gate = judged?.gate ?? { pass: false, why: "no A-vs-A band: run with nish in --only" }
  return judged
}

const tables = (cases, skipped) => {
  // The toolchains the run used, not every one installed.
  const used = new Set(cases.flatMap((c) => c.impls.map((impl) => impl.tool)))
  const names = { nish: "Nish", cc: "C", cxx: "C++", cargo: "Rust", go: "Go", bun: "Bun", node: "Node" }
  const toolchain = (t) => {
    if (t === "cargo") {
      return `Rust: ${tools.cargo.version}, ${tools.rustc.version}`
    }
    // Nish's command is a local path (--compiler or build/nish); its version names it.
    return t === "nish"
      ? `Nish: ${tools.nish.version}`
      : `${names[t]}: \`${tools[t].cmd}\` ${tools[t].version}`
  }
  const toolchains = [...used].map(toolchain)
  const lines = [
    "| | |",
    "| --- | --- |",
    `| Date | ${new Date().toISOString().slice(0, 10)} |`,
    `| nish | ${tools.nish.version} (commit ${commit()}) |`,
    `| CPU | ${cpuModel()}, ${os.cpus().length} logical cores |`,
    `| OS | ${os.type().toLowerCase()} ${os.release()} (${os.arch()}) |`,
    `| Toolchains | ${toolchains.join("; ")} |`,
    `| Command | \`npm run build && ${command()}\` |`,
    `| Runs | interleaved rounds, at least ${opts.rounds} and for each case the next multiple of twice its implementations (the round count is in each heading), ${opts.mb} MB of input per run; ns per document, median and spread ((max - min) / median) over the rounds; verdicts on medians against the A-vs-A band |`,
  ]
  if (skipped.length > 0) {
    lines.push(`| Skipped | ${skipped.join(", ")}: toolchain missing |`)
  }
  for (const c of cases) {
    const per = (name) => (c.runs.get(name) ?? []).map((r) => r.ns / c.iterations)
    const judged = judgeCase(c, escalated)
    const band = judged?.band ?? Number.NaN
    const verdicts = judged?.verdicts ?? []
    const base = judged?.base ?? null
    const what = `${fmt(c.bytes)} bytes${WORKLOADS[c.workload].written ? " written" : ""}`
    lines.push(
      "",
      `### ${c.workload}, ${c.corpus} (${what}, ${c.iterations} per run, ${c.rounds} rounds)`,
      "",
      c.disagreement === undefined
        ? `Checksum \`${[...c.runs.values()][0][0].checksum}\`, the same from every implementation.`
        : `**Checksums disagree**: ${c.disagreement}.`,
      "",
      "| Implementation | ns/doc median | spread | MB/s (median) | Nish median / its median | verdict |",
      "| --- | ---: | ---: | ---: | ---: | --- |"
    )
    for (const impl of c.impls) {
      const xs = per(impl.name)
      const med = medianOf(xs)
      const v = [...verdicts, ...(base === null ? [] : [base])].find((x) => x.id === impl.name)
      let ratio = "-"
      let verdict = "-"
      if (impl.name === "nish") {
        ratio = "1.00x"
      } else if (impl.name === "nish-copy") {
        ratio = `${(medianOf(per("nish")) / med).toFixed(2)}x`
        verdict = "the A-vs-A band"
      } else if (v !== undefined) {
        ratio = `${v.ratio.toFixed(2)}x`
        verdict = v.gate ? v.verdict : `${v.verdict} (not a gate column)`
      }
      lines.push(
        `| ${impl.labels?.[c.workload] ?? impl.label} | ${fmt(med)} | ${pct(timeSpread(xs))} | ${((c.bytes / med) * 1000).toFixed(0)} | ${ratio} | ${verdict} |`
      )
    }
    if (Number.isFinite(band)) {
      lines.push(
        "",
        `A-vs-A band, Nish against its byte-identical copy: ±${pct(band)} on the medians. A ratio above 1 is Nish slower; inside the band is level. Gate (\`${caseRow(c)}\`): ${c.gate.pass ? "pass" : "fail"}, ${c.gate.why}.`
      )
    }
  }
  return lines.join("\n")
}

const BEGIN = "<!-- json-compare:begin -->"
const END = "<!-- json-compare:end -->"

/** What every recorded section says about the comparison before its tables. */
const preamble = () => [
  "## JSON against other languages",
  "",
  "Written by `node bench/json-compare/run.mjs --record`, not by `bench/run.mjs`, which carries this section over when it rewrites the file. The run is its own, so the host below may not be the one in the table at the head of this file. The workloads, the checksums and the measurement rules are in [that script's header](https://github.com/amritk/nish/blob/main/bench/json-compare/run.mjs), and the Nish program is [main.ts](https://github.com/amritk/nish/blob/main/bench/json-compare/main.ts).",
  "",
  "The ratio column divides the Nish median by that implementation's median: above 1.00x it is faster than Nish. The verdict reads the ratio against the A-vs-A band, the gap between the medians of Nish and a byte-identical copy of its binary: faster or slower past it, level inside it.",
  "",
  `Builds: Nish \`--link --profile speed\`; C \`${tools.cc.cmd} -O3 -DNDEBUG\` and C++ \`${tools.cxx.cmd} -O3 -DNDEBUG\`; serde_json cargo \`--release\` with LTO and one codegen unit, and again with \`RUSTFLAGS="-C target-cpu=native"\` (Nish's \`--profile speed\` sets no \`-march\`); Go \`go build\`; Bun and Node run [js-bench.mjs](https://github.com/amritk/nish/blob/main/bench/json-compare/js-bench.mjs).`,
  "",
  "What differs between the rows:",
  "",
  "- **Tokenize** is each library's own way of visiting every value. Nish's tokenizer copies every key and string out with `stringInto`; yyjson builds a whole tree, reading a copy of the input rather than in place; RapidJSON's Reader (SAX) calls back per value; serde_json drives a Visitor; Go's `Decoder.Token` makes an `interface{}` per token. simdjson On-Demand materialises every value as it is visited. What must agree: in the timed loop, each token's kind and each key's and string's length and last byte, folded, and the sum of the numbers as a double; in an untimed pass over the last iteration's input, every byte of every key and string.",
  "- **Typed decode** has no yyjson or RapidJSON row: neither has a typed layer. Every row decodes into a fresh value each iteration. simdjson On-Demand reads `performances` and nothing after it, while serde_json, Go and Nish scan the whole document, so simdjson's MB/s divides the whole document's bytes by a time that did not read all of them. Its full row reads `performances` the same way and skips every other top-level member to the end of the document, the work the other rows do; the partial-scan row is shown and is not a gate column. The extra Nish row decodes into one value reused across iterations, which nish/json-typed supports and the others' APIs do not. What must agree: every decoded field of every performance, each string byte by byte, folded each iteration. Bun and Node build whatever the document holds with `JSON.parse`, unknown members included, and check nothing; their second row then checks the type of every declared field by hand, which every other row's decoder does as it reads.",
  "- **Typed decode with constraints** puts a limit on the fields of the same classes: Nish checks it in the decode, Bun and Node in the hand-written check after `JSON.parse`. The checksum is typed decode's.",
  "- **Coerce** reads a page of users with some values spelled as strings and some members missing, by the rule in [coerce.mjs](https://github.com/amritk/nish/blob/main/bench/json-compare/coerce.mjs). What must agree is every field after the conversion, and how many values were converted or defaulted.",
  "- **Bun and Node** are handed bytes and hand back bytes like every other row, so decoding the UTF-8 before `JSON.parse` and encoding it after `JSON.stringify` are in their figures.",
  "- **Serialize** times the writing alone, from the same decoded values. Nish (`jsonEncode`) and serde_json (derive) write from the type, Go by reflection (its encoder's trailing newline is trimmed), and simdjson's row is builder calls written by hand, field by field, since simdjson has no type-driven writer without C++26 reflection; Bun and Node run `JSON.stringify`. What must agree is a 64-bit `h * 31 + v` fold of every byte of every iteration's output, and the last output's length.",
  "",
]

/**
 * Writes the report into docs/BENCHMARKS.md between the markers, or after the
 * file when they are missing. bench/run.mjs writes the rest of that file and
 * carries this section over when it does.
 */
const record = (report) => {
  const file = path.join(root, "docs", "BENCHMARKS.md")
  const text = fs.readFileSync(file, "utf8")
  const section = [BEGIN, ...preamble(), report, END].join("\n")
  const from = text.indexOf(BEGIN)
  const to = text.indexOf(END)
  const next =
    from >= 0 && to > from
      ? `${text.slice(0, from)}${section}${text.slice(to + END.length)}`
      : `${text.trimEnd()}\n\n${section}\n`
  fs.writeFileSync(file, next)
  process.stderr.write(`recorded in ${path.relative(root, file)}\n`)
}

/**
 * `--judge <fixture>`: the gate on samples a test wrote, with no compiler,
 * build or run. The fixture is `{ gaps?, only?, cases: [{ workload, corpus,
 * samples: { <implementation>: [ns, ...], "nish-copy": [...] } }] }`; `gaps`
 * stands in for docs/perf-gaps.md and `only` for --only, which --judge
 * refuses on its command line. Each case goes through judgeCase and
 * gateVerdict, the code main() judges a measured run with.
 */
const judgeFixture = () => {
  const fixture = JSON.parse(fs.readFileSync(opts.judge, "utf8"))
  const held = fixture.gaps === undefined ? escalated : escalatedRows(fixture.gaps)
  if (fixture.only !== undefined) {
    opts.only = fixture.only
  }
  const nish = IMPLS.find((impl) => impl.name === "nish")
  const known = [
    ...IMPLS,
    { ...nish, name: "nish-copy", label: "Nish (byte-identical copy)", labels: {} },
    { ...nish, name: "base", label: "Nish built by --base", labels: {} },
  ]
  const cases = (fixture.cases ?? []).map((f) => {
    if (!CASES.some((k) => k.workload === f.workload && k.corpus === f.corpus)) {
      fail(`--judge: json ${f.workload}, ${f.corpus} is no case this bench times`)
    }
    const impls = Object.keys(f.samples).map(
      (name) => known.find((impl) => impl.name === name) ?? fail(`--judge: ${name} is no implementation`)
    )
    const runs = new Map(
      impls.map((impl) => [impl.name, f.samples[impl.name].map((ns) => ({ ns, checksum: "" }))])
    )
    const c = { workload: f.workload, corpus: f.corpus, iterations: 1, impls, runs }
    judgeCase(c, held)
    process.stdout.write(`${caseRow(c)}: ${c.gate.pass ? "pass" : "fail"}, ${c.gate.why}\n`)
    return c
  })
  gateVerdict(cases, held)
}

if (opts.judge === null) {
  main()
} else {
  judgeFixture()
}
