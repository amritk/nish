#!/usr/bin/env node
// Nish benchmark runner (WP9). Builds every benchmark in bench/ for
// Nish, C, Go and Rust, checks that all of them print the same checksum,
// times the binaries and writes docs/BENCHMARKS.md. See bench/README.md.
//
//   npm run build && node bench/run.mjs [options]
//     --runs N          timed runs per binary (default 5), after --warmup N (default 1)
//     --only a,b        benchmark names to include (default: all); `awfy` names
//                       the Are We Fast Yet ports in bench/awfy/, which run only
//                       when named, `maps` the WP32 map programs (see
//                       bench/README.md), and `crypto` the crypto twins, run by
//                       bench/crypto/run.mjs: --record (--validate when
//                       validating, the section alone into --out when given)
//     --n name=value    override a benchmark's size (the `bench:n` line in its
//                       sources); `maps=<n>` sizes all the map programs at once
//     --validate        build and compare checksums only: no timing, no docs written
//     --no-rust         skip Rust even when rustc is installed
//     --no-go           skip Go even when the go tool is installed
//     --no-rayon        skip the Rayon twins of the data-parallel kernels
//                       even when cargo is installed and crates.io answers
//     --twin-runs N     how many times the twins' comparison is run whole
//                       (default 3), so its table can say how far apart runs fall
//     --out <file>      where to write the report (default docs/BENCHMARKS.md);
//                       a run of the data-parallel kernels alone (--only par)
//                       rewrites only their two tables and keeps the rest
//     --interleaved     time the headline rows (fib, nbody, spectral, sieve,
//                       strbuild, vec3, result unless --only names others, and
//                       the par twins with --only par) in interleaved rounds,
//                       each binary beside a byte-identical copy: per row, each
//                       side's median and spread, the A-vs-A band (the widest
//                       binary-to-copy gap) and a faster/level/slower verdict
//                       per column, to --out or stdout, never docs/BENCHMARKS.md
//     --rounds N        timed rounds of --interleaved's headline rows
//                       (default 5, at least 5); the par twins keep their own
//                       rounds (--runs, default 11) times --twin-runs passes
//     --base <nish>     with --interleaved: also build each row, the par twins
//                       included, with this compiler (a path from the working
//                       directory) and give it a verdict against Nish
//     --gate            run --interleaved and exit 1 on a row slower than any
//                       gate column past its band, a row with nothing to judge
//                       it by, or no row at all; a row docs/perf-gaps.md marks
//                       `escalated: \`<row>\`` (outside a fenced example) fails
//                       only when slower than --base, and an escalated name no
//                       row has fails the gate
//     --no-regress      with --gate: every row fails only when slower than --base
//     --judge <file>    the --gate verdict on samples a fixture holds, with no
//                       compiler, build or run: { gaps?, rows: [{ name, samples:
//                       { <column>: [ms], <column>-copy: [ms] } }] }, gaps
//                       standing in for docs/perf-gaps.md; --rust, --go,
//                       --no-rayon and --no-regress set what is expected
//     --compiler <nish> the compiler under test (default build/nish; a
//                       native nish runs directly, a .js entry under node)
//     --instructions    count the instructions each of the 123 programs, and the
//                       compiler building itself, executes
//                       (the crypto kernels among them) under valgrind's cachegrind, at the sizes in
//                       bench/instructions.json; nothing is timed. With --check,
//                       fail when one exceeds its baseline by more than the
//                       tolerance; with --update, rewrite the baseline (a PR that
//                       refuses a count above its baseline by more than the
//                       tolerance unless --raise names the row). --runs N
//                       repeats each run (default 1). Here --only also takes
//                       `std`, `gfx`, `json`, `ui`, `sound` and `net`, which name the std/ programs,
//                       the nish/gfx program, the JSON field-mix writer, the token importer,
//                       the measured ear table and nish/net/dispatch
//     --entries         print the counted programs' entry files as JSON
//                       ([{ name, entry, args }], in bench/instructions.json's order,
//                       args the compiler flags the counted run builds it with)
//                       and exit; tests/run.js's instruction-coverage check reads it
//     --raise a,b       with --update: the rows allowed to rise; each gets a
//                       `raises` entry in bench/instructions.json. Needs --why
//     --why <text>      with --raise: the reason the entries record
//     --pr <n>          with --raise: the pull request the entries name (left
//                       null when not given, for the pull request to fill in)
//     --baseline <file> test hook: read and write this file in place of
//                       bench/instructions.json
//     --counts <file>   test hook: take the counts from this JSON object of
//                       program name to count in place of building and running
//                       anything, so --update's refusal runs without valgrind
//     --metrics <file>  with --instructions: also run each counted program
//                       under valgrind's dhat and llvm-size its binary, and write
//                       { rows: { <name>: { instructions, text, peak, total } } }
//                       to <file>: text is the .text bytes (for self-compile the
//                       compiler's own), peak dhat's t-gmax bytes and total the
//                       bytes it allocated in all; scripts/no-regress.mjs reads it
//     --tree <dir>      count the programs of the checkout at <dir> in place of
//                       this one: its sources, std/ through its compiler, its
//                       build/; scripts/no-regress.mjs passes its base worktree
//
// The WP32 map programs are the four layout prototypes (bench/map_proto_*.ts)
// and the three measurements of the global `Map` (map-wordcount, map-presize,
// map-vs-stringmap), each beside a Node twin. Every checksum line is one of the
// ten bench/map-node.mjs prints from Node's `Map`, so every program runs a
// workload of docs/wp32-map.md §2 exactly; each workload is timed by the
// program itself. They run at 2^16 and 2^20 keys, in and out of the cache, and
// their tables, comparisons (a) to (d), go to docs/BENCHMARKS.md with the rest;
// `--only maps` prints them instead. `--n maps=<power of two>` picks one size.
// See bench/README.md.
//
// The data-parallel kernels (bench/par-*.ts) are one Nish binary each, run
// twice, as the loop (`seq`) and as the parallel form (`par`), and the two runs
// must print the same checksum. Five of them also have Rust twins
// (`std::thread::scope`, and Rayon through cargo) and Go twins (goroutines and
// a sync.WaitGroup), timed against the Nish `par` run in interleaved rounds,
// each beside a byte-identical copy of itself for the noise band; every twin
// must print Nish's checksum. They run with the rest, or when `--only` names
// one (`par` names all of them), and are left out of --instructions: see
// bench/README.md.
//
// Every benchmark prints one checksum (one or more lines of numbers). Outputs
// are compared token by token; numeric tokens must agree to 1e-9 relative so
// that `%.17g`, Rust's `{}`, Go's `%v` and Nish's JavaScript-style
// formatting of the same double all count as equal. The Are We Fast Yet ports
// have no twins to compare with: each checks its own result, and the harness
// panics when one is wrong.
import { execFileSync, spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { defaultJobs, pool, run as runAsync } from "../tests/pool.js"
import { compileArgv, compilerFrom } from "./compiler.mjs"
import { resolveSeed } from "../tests/self/seed.js"
import { programsProblems, raisesProblems } from "../scripts/instruction-raises.mjs"
import {
  BAND_EDGE,
  TWIN_COLUMNS,
  cgroupCpus,
  judge,
  medianOf,
  readAcross,
  spreadOf,
  times3,
} from "./par-reading.mjs"
import {
  HEADLINE_COLUMNS,
  cpuModel,
  headCommit,
  headlineExpected,
  judgeTable,
  pinnedTo,
  twinsExpected,
} from "./headline/gate.mjs"

// `--tree` is read here rather than with the other options, because every path
// below is built from it.
const treeAt = process.argv.indexOf("--tree")
const root =
  treeAt >= 0 && process.argv[treeAt + 1] !== undefined
    ? path.resolve(process.argv[treeAt + 1])
    : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const benchDir = path.join(root, "bench")
const outDir = path.join(root, "build", "bench")
const srcDir = path.join(outDir, "src")

// ---- Benchmarks -------------------------------------------------------------------

/**
 * `extraC` lists further C sources that print the same checksum (the
 * naive malloc/free string builder). `kernels` names the arguments a program
 * takes to run one of its loops alone: each is timed as its own row,
 * `<name>/<kernel>`, from the binaries built once. `counted: false` keeps a
 * program out of `--instructions` and so out of bench/instructions.json.
 *
 * The compiler flags a benchmark needs are not listed here: they live in
 * `bench/<name>.args`, the sidecar `tests/cases` uses, so that the stage1
 * oracles compile the same source the same way (`tests/self/corpus.js`).
 */
/** The rows of the README headline, which `--interleaved` times by default. */
const HEADLINE = ["fib", "nbody", "spectral", "sieve", "strbuild", "vec3", "result"]
const BENCHMARKS = [
  { name: "fib", what: "fib(40), recursive calls" },
  { name: "nbody", what: "n-body, 5 bodies, 2e7 steps (class + array, f64)" },
  { name: "spectral", what: "spectral norm, n = 3000 (number[] + f64)" },
  { name: "sieve", what: "sieve of Eratosthenes, n = 1e7, 20 passes (boolean[])" },
  {
    name: "strbuild",
    what: "string building, 131072 template pieces joined into 806 KB",
    extraC: ["strbuild-naive"],
  },
  { name: "vec3", what: "Vec3 class with methods, 5e7 iterations (f64)" },
  {
    name: "result",
    what: "Result<number, number> returned and passed, 2e8 calls (WP17 packing)",
  },
  {
    name: "math",
    what: "Math builtins, one kernel per argument, folded through f32 bits (f64)",
    kernels: [
      "atan2",
      "tan",
      "hypot",
      "sign-int",
      "sign-float",
      "imul",
      "round",
      "min",
      "max",
      "f32-to-bits",
    ],
  },
  {
    name: "treesum",
    what: "depth-20 tree of class nodes summed 60 times, as a function and as a method",
    kernels: ["fn", "method"],
    counted: false,
  },
]

/**
 * The Are We Fast Yet ports in bench/awfy/, one harness binary for all seven,
 * at the inner iteration counts the AWFY suite runs them with. `--only awfy`
 * runs each for `AWFY_ITERATIONS` outer iterations and reports the median of
 * the last `AWFY_KEPT`; the ones before are the warm-up.
 */
const AWFY = [
  { name: "Permute", inner: 1000 },
  { name: "Queens", inner: 1000 },
  { name: "Towers", inner: 600 },
  { name: "List", inner: 1500 },
  { name: "Bounce", inner: 1500 },
  { name: "Mandelbrot", inner: 500 },
  { name: "Storage", inner: 1000 },
]
const AWFY_ITERATIONS = 30

/**
 * The wp29 kernels in bench/par-*.ts: one binary each, timed as the loop
 * (`seq`) and as `parallelMapInto` or a scope (`par`) on every core the
 * machine has. `twins` marks the ones ported to Rust and Go
 * (bench/par-<name>.rs, par-<name>-rayon.rs and par-<name>.go), which the
 * cross-language table times against the `par` run.
 */
const PARALLEL = [
  { name: "par-compute", what: "64 square roots per element, 2^21 elements (f64)", twins: true },
  {
    name: "par-alloc",
    what: "a string formatted and summed per element, 2^22 elements; the body allocates (NL9012)",
  },
  {
    name: "par-json-lines",
    what: "NDJSON records found by `jsonLineSpans`, each decoded into a class by a `JsonDecoder` in the caller's own `parallelFrom`, 400,000 records; the body allocates (NL9012)",
  },
  {
    name: "par-nbody",
    what: "n-body partitioned: 1024 bodies, 16 steps, one map of 3n probes per step",
    twins: true,
  },
  { name: "par-short", what: "an 8-element map called 2^20 times, each call fed by the last" },
  {
    name: "par-regions",
    what: "a 2^17-element map called 1,000 times, each call fed by the last: what a region costs",
    twins: true,
  },
  {
    name: "par-histogram",
    what: "4 tasks bin 50,000 values each into one `Mutex`, a lock per value, 16 rounds: a contended lock",
    twins: true,
  },
  {
    name: "par-histogram-atomic",
    what: "par-histogram with an `AtomicI32` per bin, one `add` per value: contended atomics, no lock",
    twins: true,
  },
  {
    name: "par-heavy",
    what: "16 integer scramble rounds per element, 2^22 elements, 40 calls; the order-sensitive fold runs on one thread",
  },
  {
    name: "par-heavy-fold",
    what: "par-heavy with a fold that vectorises: the same map, a smaller undivided part",
  },
  {
    name: "par-heavy4",
    what: "par-heavy with 64 scramble rounds: four times the divided work, the same fold",
  },
  { name: "par-scale", what: "`x * k` over 2^22 elements, 40 calls: a memory-bound map" },
  { name: "par-single", what: "one `x * 3` map over 2^25 elements: a single large region" },
]
const AWFY_KEPT = 20

/**
 * The WP32 layout prototypes in bench/map_proto_*.ts, in the order of
 * docs/wp32-map.md §2, and the Node twin every one of them must agree with.
 */
const MAPS = [
  { name: "map-proto-ordered", label: "ordered" },
  { name: "map-proto-ordered-fp", label: "ordered+i64 fp" },
  { name: "map-proto-ordered-fp32", label: "ordered+u32 fp" },
  { name: "map-proto-unordered", label: "unordered" },
]
const MAPS_NODE = "map-node"

/**
 * The global `Map` measured in docs/wp32-map.md §10: comparisons (b), (c) and
 * (d). Each program runs the variants it names, one per process when timed
 * (`<name> time <variant>`), and prints what its twin prints; `map-node` is
 * the twin of `map-vs-stringmap` because they run the same ten workloads.
 */
const MAP_MEASURES = [
  { name: "map-wordcount", twin: "map-wordcount", variants: ["fused", "double"] },
  { name: "map-presize", twin: "map-presize", variants: ["grow", "reserve"] },
  { name: "map-vs-stringmap", twin: MAPS_NODE, variants: ["map", "stringmap"] },
]

/** The key counts the map tables are timed at: inside the last-level cache, and well outside it. */
const MAP_SIZES = ["65536", "1048576"]

/**
 * Flags a counted program is built with beyond its `.args` sidecar, which an
 * `ENTRY_COUNTED` program has none of.
 * `std-temporal-format` names no time zone, so building it with
 * `--embed-tzdata=named` embeds no zone and leaves its work as it was, while
 * the instruction-coverage rule sees a counted program reach
 * `std/temporal-tzdata-embedded.ts`; the other two temporal programs still
 * reach the host's `std/temporal-tzdata.ts`. The WP95 coverage rows and `net-dispatch` call
 * functions that hold unproven panic sites, as their shipped callers do, so
 * they build with `--allow-panics` as the `.args` rows before them do.
 */
const EXTRA_ARGS = {
  "net-dispatch": ["--allow-panics"],
  "std-temporal-format": ["--embed-tzdata=named"],
  "std-cli-flags": ["--allow-panics"],
  "std-crypto-bcrypt": ["--allow-panics"],
  "std-net-dns-config": ["--allow-panics"],
  "std-net-multipart": ["--allow-panics"],
  "std-net-multipart-random": ["--allow-panics"],
  "std-net-protobuf": ["--allow-panics"],
  "std-net-qpack": ["--allow-panics"],
}

/** The compiler flags `bench/<name>.ts` is built with, from its `.args` sidecar and `EXTRA_ARGS`. */
const sourceArgs = (name) => {
  const file = path.join(benchDir, `${name}.args`)
  const extra = EXTRA_ARGS[name] ?? []
  if (!fs.existsSync(file)) {
    return extra
  }
  return [...fs.readFileSync(file, "utf8").trim().split(/\s+/).filter(Boolean), ...extra]
}

// ---- Options ------------------------------------------------------------------------

const opts = {
  runs: 5,
  runsGiven: false,
  warmup: 1,
  only: null,
  sizes: new Map(),
  validate: false,
  instructions: false,
  entries: false,
  check: false,
  update: false,
  raise: new Set(),
  why: null,
  pr: null,
  baseline: null,
  counts: null,
  metrics: null,
  rust: true,
  go: true,
  rayon: true,
  twinRuns: 3,
  out: path.join(root, "docs", "BENCHMARKS.md"),
  outGiven: false,
  interleaved: false,
  rounds: 5,
  roundsGiven: false,
  base: null,
  gate: false,
  noRegress: false,
  judge: null,
}
const fail = (msg) => {
  console.error(`bench/run.mjs: ${msg}`)
  process.exit(2)
}

// The options are read, and refused, before the compiler is looked up, so a
// bad option answers where build/nish has not been built.
const compilerAt = process.argv.indexOf("--compiler")
const argv =
  compilerAt >= 0
    ? [...process.argv.slice(0, compilerAt), ...process.argv.slice(compilerAt + 2)]
    : process.argv
for (let i = 2; i < argv.length; i++) {
  const a = argv[i]
  const next = () => {
    const v = argv[++i]
    if (v === undefined) {
      fail(`${a} needs a value`)
    }
    return v
  }
  if (a === "--runs") {
    opts.runs = Number(next())
    opts.runsGiven = true
  } else if (a === "--warmup") {
    opts.warmup = Number(next())
  } else if (a === "--only") {
    opts.only = new Set(next().split(",").filter(Boolean))
  } else if (a === "--n") {
    for (const pair of next().split(",")) {
      const [name, value] = pair.split("=")
      if (!name || !/^\d+$/.test(value ?? "")) {
        fail(`--n expects name=integer, got \`${pair}\``)
      }
      opts.sizes.set(name, value)
    }
  } else if (a === "--validate") {
    opts.validate = true
  } else if (a === "--instructions") {
    opts.instructions = true
  } else if (a === "--entries") {
    opts.entries = true
  } else if (a === "--check") {
    opts.check = true
  } else if (a === "--update") {
    opts.update = true
  } else if (a === "--raise") {
    for (const name of next().split(",").filter(Boolean)) {
      opts.raise.add(name)
    }
  } else if (a === "--why") {
    opts.why = next()
  } else if (a === "--pr") {
    opts.pr = Number(next())
    if (!Number.isSafeInteger(opts.pr) || opts.pr < 1) {
      fail("--pr expects a pull request number")
    }
  } else if (a === "--baseline") {
    opts.baseline = path.resolve(next())
  } else if (a === "--counts") {
    opts.counts = path.resolve(next())
  } else if (a === "--metrics") {
    opts.metrics = path.resolve(next())
  } else if (a === "--tree") {
    next()
  } else if (a === "--no-rust") {
    opts.rust = false
  } else if (a === "--no-go") {
    opts.go = false
  } else if (a === "--no-rayon") {
    opts.rayon = false
  } else if (a === "--twin-runs") {
    opts.twinRuns = Number(next())
    if (!Number.isInteger(opts.twinRuns) || opts.twinRuns < 1) {
      fail("--twin-runs expects a positive integer")
    }
  } else if (a === "--out") {
    opts.out = path.resolve(next())
    opts.outGiven = true
  } else if (a === "--interleaved") {
    opts.interleaved = true
  } else if (a === "--rounds") {
    opts.roundsGiven = true
    opts.rounds = Number(next())
    if (!Number.isInteger(opts.rounds) || opts.rounds < 5) {
      fail("--rounds expects an integer of 5 or more: a median of fewer is not a table")
    }
  } else if (a === "--base") {
    opts.base = next()
  } else if (a === "--gate") {
    opts.gate = true
  } else if (a === "--no-regress") {
    opts.noRegress = true
  } else if (a === "--judge") {
    opts.judge = path.resolve(next())
  } else if (a === "-h" || a === "--help") {
    // The banner is this file's leading comment block, minus the shebang: it
    // ends at the first line that is not a comment, so adding an option above
    // does not need a line count here changed to match.
    const banner = fs
      .readFileSync(fileURLToPath(import.meta.url), "utf8")
      .split("\n")
      .slice(1)
    const end = banner.findIndex((l) => !l.startsWith("//"))
    console.log(
      banner
        .slice(0, end)
        .map((l) => l.replace(/^\/\/ ?/, ""))
        .join("\n")
    )
    process.exit(0)
  } else {
    fail(`unknown option ${a}`)
  }
}

if ((opts.check || opts.update) && !opts.instructions) {
  fail("--check and --update belong to --instructions")
}
if (opts.metrics !== null && (!opts.instructions || opts.counts !== null)) {
  fail("--metrics belongs to --instructions, and measures runs --counts does not make")
}
if (opts.check && opts.update) {
  fail("--check and --update are exclusive: update the baseline or check it")
}
if ((opts.raise.size > 0 || opts.why !== null || opts.pr !== null) && !opts.update) {
  fail("--raise, --why and --pr belong to --instructions --update")
}
if (opts.raise.size > 0 !== (opts.why !== null && opts.why.trim() !== "")) {
  fail("--raise and --why go together: name the rows that rise and say why")
}
if (opts.pr !== null && opts.raise.size === 0) {
  fail("--pr names the pull request of a --raise")
}
// `--judge` is `--gate` on samples it is given: the fixture's `base` samples
// stand for `--base`'s build, and nothing is built or timed.
if (opts.judge !== null && (opts.base !== null || opts.roundsGiven || opts.only !== null || opts.outGiven)) {
  fail(
    "--judge takes its rows, their samples and its base from the fixture: no --base, --rounds, --only or --out"
  )
}
if (opts.judge !== null) {
  opts.gate = true
}
// `--gate` judges the interleaved table, so it runs one; `--base` and
// `--no-regress` only mean something to that table.
if (opts.gate) {
  opts.interleaved = true
}
if ((opts.base !== null || opts.noRegress || opts.roundsGiven) && !opts.interleaved) {
  fail("--base, --no-regress and --rounds belong to --interleaved (or --gate)")
}
// `--no-regress` changes what passes the gate; without `--gate` nothing is
// judged, so it would print a table that looks held and is not.
if (opts.noRegress && !opts.gate) {
  fail("--no-regress belongs to --gate: --interleaved alone judges nothing")
}
// The interleaved table is a verdict, not a recorded table: it never
// overwrites the report a plain run writes.
if (opts.interleaved && opts.outGiven && opts.out === path.join(root, "docs", "BENCHMARKS.md")) {
  fail("--interleaved writes its table to --out or stdout, never docs/BENCHMARKS.md")
}
if (opts.interleaved && (opts.instructions || opts.validate)) {
  fail("--interleaved times the headline rows; it takes no --instructions or --validate")
}
// `awfy`, `maps` and `crypto` are reports of their own: each runs its
// table and exits (crypto rewrites docs/BENCHMARKS.md), so under the
// interleaved table they would pass a gate that judged nothing.
if (opts.interleaved && opts.only) {
  for (const name of ["awfy", "maps", "crypto"]) {
    if (opts.only.has(name)) {
      fail(`--interleaved times benchmark rows; ${name} is a report of its own, so leave it out`)
    }
  }
}
// The interleaved table's default rows are the seven of the README headline.
if (opts.interleaved && !opts.only) {
  opts.only = new Set(HEADLINE)
}
// A row with kernels runs each kernel as its own argument, which the
// interleaved rounds do not pass, so they take only single-kernel rows.
if (opts.interleaved) {
  for (const name of opts.only) {
    if (BENCHMARKS.some((b) => b.name === name && b.kernels !== undefined)) {
      fail(`--interleaved times single-kernel rows; ${name} runs kernels, so leave it out`)
    }
  }
  // Only a single-kernel row or a par kernel with twins gets a row here: any
  // other name (a map program, a par kernel with no twins) would be built,
  // timed by nothing and leave the gate passing on no row of its own.
  for (const name of opts.only) {
    const timed =
      name === "par" ||
      BENCHMARKS.some((b) => b.name === name && b.kernels === undefined) ||
      PARALLEL.some((b) => b.name === name && b.twins)
    if (
      !timed &&
      (BENCHMARKS.some((b) => b.name === name) ||
        PARALLEL.some((b) => b.name === name) ||
        MAPS.some((b) => b.name === name) ||
        MAP_MEASURES.some((b) => b.name === name))
    ) {
      fail(
        `--interleaved times single-kernel rows and par kernels with twins; ${name} is neither, so leave it out`
      )
    }
  }
}
// `--base`, resolved once: the twins' table and the interleaved table both
// build with it, so a bad path fails before anything is built. A path is read from the working directory, as a shell user
// typed it.
const baseCompiler = opts.base === null ? null : resolveSeed(path.resolve(opts.base))
if (baseCompiler?.error !== undefined) {
  fail(`--base: ${baseCompiler.error}`)
}

/**
 * The interleaved table's report and verdict over `rows` (see
 * bench/headline/gate.mjs's `judgeTable`), after the `preamble` lines; `missing`
 * are failures found before any row was judged and `gaps` is
 * docs/perf-gaps.md's text. Writes `--out` or stdout and exits: under
 * `--gate`, 1 on any failure.
 */
/**
 * A headline row for the gate: its samples, and every column its definition
 * and the run's flags expect, so a column that was not measured fails it. A
 * timed run and `--judge` both build their rows here.
 */
const headlineRow = (bench, ids, samples) => ({
  name: bench.name,
  ids,
  samples,
  labels: new Map(HEADLINE_COLUMNS),
  expected: headlineExpected(bench, { benchDir, rust: opts.rust, go: opts.go }),
})

/** A par row with twins, built as headlineRow builds a headline row. */
const twinsRow = (name, ids, samples) => ({
  name,
  ids,
  samples,
  labels: new Map(TWIN_COLUMNS),
  expected: twinsExpected(opts),
})

const gateReport = (rows, preamble, missing, gaps) => {
  // Only a row this table can time can be held to --base: a single-kernel
  // row or a par kernel with twins.
  const timeable = [
    ...BENCHMARKS.filter((b) => b.kernels === undefined).map((b) => b.name),
    ...PARALLEL.filter((b) => b.twins).map((b) => b.name),
  ]
  const { lines, failures } = judgeTable({ rows, gaps, timeable, noRegress: opts.noRegress })
  const report = `${[...preamble, ...lines].join("\n")}\n`
  if (opts.outGiven) {
    fs.writeFileSync(opts.out, report)
    console.error(`wrote ${path.relative(root, opts.out)}`)
  } else {
    process.stdout.write(report)
  }
  if (opts.gate) {
    for (const f of [...missing, ...failures]) {
      console.error(`gate: ${f}`)
    }
    process.exit(missing.length + failures.length === 0 ? 0 : 1)
  }
  process.exit(0)
}

/**
 * `--judge <fixture>`: the gate run on the fixture's samples, a JSON
 * `{ gaps?, rows: [{ name, samples: { <id>: [ms…], <id>-copy: [ms…] } }] }`,
 * with each row's expected columns taken from its definition here as a timed
 * run takes them. `gaps` stands for docs/perf-gaps.md's text, which is read
 * when it is left out.
 */
const judgeFixture = () => {
  let fixture
  try {
    fixture = JSON.parse(fs.readFileSync(opts.judge, "utf8"))
  } catch (e) {
    fail(`--judge: ${e.message}`)
  }
  const rows = (fixture.rows ?? []).map((r) => {
    const samples = new Map(Object.entries(r.samples))
    const ids = [...samples.keys()].filter((id) => !id.endsWith("-copy"))
    const bench = BENCHMARKS.find((b) => b.name === r.name && b.kernels === undefined)
    if (bench !== undefined) {
      return headlineRow(bench, ids, samples)
    }
    if (PARALLEL.some((b) => b.name === r.name && b.twins)) {
      return twinsRow(r.name, ids, samples)
    }
    return fail(`--judge: ${r.name} is no row the interleaved table times`)
  })
  const gapsPath = path.join(root, "docs", "perf-gaps.md")
  const gaps = fixture.gaps ?? (fs.existsSync(gapsPath) ? fs.readFileSync(gapsPath, "utf8") : "")
  gateReport(rows, [], [], gaps)
}

if (opts.judge !== null) {
  judgeFixture()
}
const nishc = compilerFrom(process.argv)

// Counting runs only the Nish builds, so the other languages are not looked up.
if (opts.instructions) {
  opts.rust = false
  opts.go = false
  opts.rayon = false
}

// ---- Toolchain ------------------------------------------------------------------------

const which = (tool, extraDirs = []) => {
  for (const dir of [...process.env.PATH.split(path.delimiter), ...extraDirs]) {
    const p = path.join(dir, tool)
    try {
      fs.accessSync(p, fs.constants.X_OK)
      return p
    } catch {
      // Not there, or not executable: try the next directory.
    }
  }
  return null
}

const version = (cmd, args = ["--version"]) => {
  const r = spawnSync(cmd, args, { encoding: "utf8" })
  return r.status === 0 ? r.stdout.split("\n")[0].trim() : `${cmd}: not found`
}

const CC = process.env.CC || which("clang") || (opts.entries ? null : fail("clang not found (set CC)"))
const RUSTC = opts.rust
  ? process.env.RUSTC || which("rustc", [path.join(os.homedir(), ".cargo", "bin")])
  : null
const GO = opts.go
  ? process.env.GO || which("go", ["/usr/local/go/bin", path.join(os.homedir(), "go", "bin")])
  : null
// Rayon is a crate, so its twins are built by cargo, which fetches it from
// crates.io on the first run; `rustc` alone builds the `std::thread::scope` twins.
const CARGO =
  opts.rust && opts.rayon
    ? process.env.CARGO || which("cargo", [path.join(os.homedir(), ".cargo", "bin")])
    : null
// Peak RSS of a child comes from bench/rss.c (fork, exec, wait4): `/usr/bin/time`
// is not installed everywhere and an interpreter's fork would count its own pages.
const RSS_HELPER = opts.entries
  ? null
  : (() => {
      const exe = path.join(outDir, "rss")
      fs.mkdirSync(outDir, { recursive: true })
      const r = spawnSync(CC, ["-O2", path.join(benchDir, "rss.c"), "-o", exe], { encoding: "utf8" })
      if (r.status !== 0) {
        console.error(`note: bench/rss.c did not build; the memory table is skipped\n${r.stderr}`)
      }
      return r.status === 0 ? exe : null
    })()
if (!RUSTC && opts.rust) {
  console.error("note: rustc not found; Rust columns are skipped (set RUSTC=<path> or install rustup)")
}
if (!GO && opts.go) {
  console.error("note: the go tool was not found; Go columns are skipped (set GO=<path> or install Go)")
}

// ---- Build ----------------------------------------------------------------------------

const SPEED = ["-C", "opt-level=3", "-C", "panic=abort", "-C", "codegen-units=1", "-C", "strip=symbols"]

/**
 * Copy a source into `dir` (build/bench/src), rewriting the number on its
 * `bench:n` line when a size override is given.
 */
const prepare = (file, size, dir = srcDir) => {
  let text = fs.readFileSync(path.join(benchDir, file), "utf8")
  if (size !== undefined) {
    const lines = text.split("\n")
    const at = lines.findIndex((l) => l.includes("bench:n"))
    if (at < 0) {
      fail(`${file} has no \`bench:n\` line to override`)
    }
    lines[at] = lines[at].replace(/\b\d+\b/, size)
    text = lines.join("\n")
  }
  const dst = path.join(dir, file)
  fs.writeFileSync(dst, text)
  return dst
}

const run = (cmd, args, what) => {
  const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] })
  if (r.status !== 0) {
    console.error(`${what}: ${cmd} ${args.join(" ")} failed (exit ${r.status})\n${r.stdout}${r.stderr}`)
    process.exit(1)
  }
  return r
}

/**
 * Build every variant of one benchmark. A variant is { id, label, exe, cmd,
 * timed }: `timed` variants appear in the time table, the rest
 * (the size-profile binary) only in the size table.
 */
const build = (bench, baseWith = null) => {
  const size = opts.sizes.get(bench.name)
  const ts = prepare(`${bench.name}.ts`, size)
  const c = prepare(`${bench.name}.c`, size)
  const rs = fs.existsSync(path.join(benchDir, `${bench.name}.rs`)) ? prepare(`${bench.name}.rs`, size) : null
  const go = fs.existsSync(path.join(benchDir, `${bench.name}.go`)) ? prepare(`${bench.name}.go`, size) : null
  const rel = (p) => path.relative(root, p)
  const variants = []
  const modeFlags = sourceArgs(bench.name)

  const nish = (id, label, extra, profile, timed) => {
    const exe = path.join(outDir, `${bench.name}-${id}`)
    const args = [rel(ts), ...modeFlags, ...extra, "--link", rel(exe), "--profile", profile]
    const compile = compileArgv(nishc, args)
    run(nishc.cmd, compile, `${bench.name}/${id}`)
    variants.push({ id, label, exe, timed, cmd: `nish ${compile.slice(nishc.prefix.length).join(" ")}` })
  }
  nish("nish", "Nish", [], "speed", true)
  nish("nish-size", "Nish (size profile)", [], "size", false)
  if (baseWith !== null) {
    // `--base`: the same source and flags under the compiler a change is
    // judged against. Only the interleaved table times it.
    const exe = path.join(outDir, `${bench.name}-nish-base`)
    const args = [rel(ts), ...modeFlags, "--link", rel(exe), "--profile", "speed"]
    run(baseWith.cmd, compileArgv(baseWith, args), `${bench.name}/nish-base`)
    variants.push({ id: "base", label: "--base", exe, timed: false, cmd: "the --base compiler" })
  }

  const cc = (id, label, source) => {
    const exe = path.join(outDir, `${bench.name}-${id}`)
    const args = ["-O3", "-s", rel(source), "-lm", "-o", rel(exe)]
    run(CC, args, `${bench.name}/${id}`)
    variants.push({ id, label, exe, timed: true, cmd: `${path.basename(CC)} ${args.join(" ")}` })
  }
  cc("c", "C -O3", c)
  for (const extra of bench.extraC ?? []) {
    cc(
      `c-${extra.replace(`${bench.name}_`, "")}`,
      `C -O3 (${extra.replace(`${bench.name}_`, "")})`,
      prepare(`${extra}.c`, size)
    )
  }

  if (RUSTC && rs) {
    const rustc = (id, label, extra) => {
      const exe = path.join(outDir, `${bench.name}-${id}`)
      const args = [...SPEED, ...extra, rel(rs), "-o", rel(exe)]
      run(RUSTC, args, `${bench.name}/${id}`)
      variants.push({ id, label, exe, timed: true, cmd: `rustc ${args.join(" ")}` })
    }
    rustc("rust", "Rust -O3", [])
    rustc("rust-native", "Rust -O3 native", ["-C", "target-cpu=native"])
  }

  // `go build` is always -O-equivalent: the gc compiler has one optimisation
  // level. `-trimpath` keeps the binary independent of build/bench/src, and
  // `-ldflags=-s -w` strips it as every other column is stripped.
  if (GO && go) {
    const exe = path.join(outDir, `${bench.name}-go`)
    const args = ["build", "-trimpath", "-ldflags=-s -w", "-o", rel(exe), rel(go)]
    run(GO, args, `${bench.name}/go`)
    variants.push({ id: "go", label: "Go", exe, timed: true, cmd: `go ${args.join(" ")}` })
  }
  return variants
}

// ---- Run and compare ------------------------------------------------------------------

/** Run once; returns { ms, stdout }. Exit status other than 0 is a failure. */
const timeOnce = (exe, args = [], env = process.env) => {
  const t0 = process.hrtime.bigint()
  const r = spawnSync(exe, args, { encoding: "utf8", env, stdio: ["ignore", "pipe", "pipe"] })
  const ms = Number(process.hrtime.bigint() - t0) / 1e6
  if (r.status !== 0) {
    console.error(`${exe} exited with ${r.status}\n${r.stderr}`)
    process.exit(1)
  }
  return { ms, stdout: r.stdout }
}

/** Peak resident set in KB (see bench/rss.c), or null when the helper is unavailable. */
const peakRssKb = (exe, args = []) => {
  if (!RSS_HELPER) {
    return null
  }
  const r = spawnSync(RSS_HELPER, [exe, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })
  const m = r.stdout.trim()
  return r.status === 0 && /^\d+$/.test(m) ? Number(m) : null
}

/**
 * `exe args` run `--warmup` times and then `--runs` times (once under
 * `--validate`): { min, median } of the timed runs in ms, the peak RSS of one
 * more run (null under `--validate`), and the last run's stdout.
 */
const timeRuns = (exe, args = []) => {
  const times = []
  let stdout = ""
  const total = opts.validate ? 1 : opts.warmup + opts.runs
  for (let i = 0; i < total; i++) {
    const r = timeOnce(exe, args)
    stdout = r.stdout
    if (i >= opts.warmup || opts.validate) {
      times.push(r.ms)
    }
  }
  return {
    min: Math.min(...times),
    median: median(times),
    rss: opts.validate ? null : peakRssKb(exe, args),
    stdout,
  }
}

/** Token-wise comparison; numbers agree when within 1e-9 relative (or 1e-12 absolute). */
const sameOutput = (a, b) => {
  const ta = a.trim().split(/\s+/)
  const tb = b.trim().split(/\s+/)
  if (ta.length !== tb.length) {
    return false
  }
  return ta.every((x, i) => {
    const y = tb[i]
    const nx = Number(x)
    const ny = Number(y)
    if (Number.isFinite(nx) && Number.isFinite(ny) && x !== "" && y !== "") {
      return Math.abs(nx - ny) <= Math.max(1e-12, 1e-9 * Math.max(Math.abs(nx), Math.abs(ny)))
    }
    return x === y
  })
}

const median = medianOf

// ---- Instruction counts -------------------------------------------------------------------

/**
 * The build of the AWFY harness into `dir` exactly as the timing mode does it:
 * checked, `--profile speed` and nothing else. Answers the executable's path
 * and the `nish` arguments that build it.
 */
const awfyBuild = (dir) => {
  const exe = path.join(dir, "awfy-harness")
  const args = [
    "bench/awfy/main.ts",
    "-o",
    `${path.relative(root, path.join(dir, "awfy"))}/`,
    "--link",
    path.relative(root, exe),
    "--profile",
    "speed",
  ]
  return { exe, args }
}

/** Builds the AWFY harness into `dir` ({@link awfyBuild}) and answers the executable's path. */
const buildAwfy = (dir) => {
  const { exe, args } = awfyBuild(dir)
  run(nishc.cmd, compileArgv(nishc, args), "awfy")
  return exe
}

const BASELINE_FILE = opts.baseline ?? path.join(benchDir, "instructions.json")

/**
 * The one environment variable a counted run is given. glibc picks its
 * `memcpy` and `memset` by the CPU it finds and switches strategy at
 * thresholds taken from the cache sizes, and each choice executes a different
 * number of instructions for the same copy: left alone, strbuild counted 30%
 * fewer with ERMS switched off than with it on. These tunables take every host
 * to the SSE2 baseline routines with no `rep movsb`/`rep stosb` and no
 * non-temporal path, so a count measured on one x86-64 machine holds on
 * another. It changes which libc routine runs, never the program's own code.
 */
const PINNED_LIBC = [
  "glibc.cpu.hwcaps=-AVX_Fast_Unaligned_Load,-AVX2,-AVX512F,-AVX512VL,-ERMS,-FSRM,-SSSE3",
  "glibc.cpu.x86_non_temporal_threshold=0x0fffffffffffffff",
  "glibc.cpu.x86_rep_movsb_threshold=0x0fffffffffffffff",
  "glibc.cpu.x86_rep_stosb_threshold=0x0fffffffffffffff",
].join(":")

/**
 * The runtime's own choice, pinned the same way. runtime/runtime-simd.c picks a
 * scalar, a baseline vector or an AVX2 path on a kernel's first call, by the
 * CPU it finds, and each path runs a different number of instructions for the
 * same search. `base` is the SSE2 path every x86-64 machine has, as
 * `PINNED_LIBC` is glibc's, so the count does not depend on whether the host
 * has AVX2. A program that never calls a kernel never reads it.
 */
const PINNED_SIMD = "base"

/**
 * The crypto kernels' choice, pinned the same way. runtime-aes.c,
 * runtime-chacha20.c and runtime-sha256.c each take the CPU's AES, AVX2 or SHA
 * instructions when it has them, and a portable path when it does not or when
 * the variable says `soft`. Each path runs a different number of instructions
 * for the same block, so the count pins `soft`: the bitsliced AES with its
 * carry-less multiply in scalar code, the scalar ChaCha20 and the scalar
 * SHA-256 block, which every x86-64 host runs alike. They are the paths the
 * crypto twins' Nish portable column times (bench/crypto/README.md).
 */
const PINNED_CRYPTO = { NISH_AES: "soft", NISH_CHACHA20: "soft", NISH_SHA256: "soft" }

/**
 * The checksum kernels' choice, pinned the same way. runtime-checksum.c takes
 * the CPU's carry-less multiply for CRC-32 and its vector adds for Adler-32
 * when it has them, and the Nish walks of std/compress/checksum.ts when it
 * does not or when the variable says `soft`. The count pins `soft`, so every
 * x86-64 host runs the same walks and a fix to one of their panic sites shows.
 */
const PINNED_CHECKSUM = { NISH_CRC32: "soft", NISH_ADLER32: "soft" }

/**
 * The crypto kernels the count gates: one run of a family's Nish program,
 * bench/crypto/<family>/main.ts, under the contract of bench/crypto/README.md
 * (`main <kernel> <size> <iterations>`), at the size and iterations
 * bench/instructions.json names beside the count. One kernel stands for each
 * code path std/crypto has: AES-GCM, ChaCha20-Poly1305, SHA-256, SHA-512,
 * SHA3-256, HMAC-SHA-256, an HKDF extract and expand, the three curves, a TLS
 * 1.3 handshake, an X.509 parse and an ML-KEM-768 decapsulation;
 * `crypto-jwt-verify` is bench/jwt-verify's program (`main`), whose `size` is
 * its token shape. `--only crypto` names them all.
 */
const CRYPTO_COUNTED = [
  { name: "crypto-aes128gcm-seal", family: "aead", kernel: "aes128gcm-seal" },
  { name: "crypto-chacha20poly1305-seal", family: "aead", kernel: "chacha20poly1305-seal" },
  { name: "crypto-sha256", family: "hash", kernel: "sha256" },
  { name: "crypto-sha512", family: "hash", kernel: "sha512" },
  { name: "crypto-sha3-256", family: "hash", kernel: "sha3-256" },
  { name: "crypto-hmac-sha256", family: "hash", kernel: "hmac-sha256" },
  { name: "crypto-hkdf-sha256", family: "hash", kernel: "hkdf-sha256" },
  { name: "crypto-x25519", family: "curves", kernel: "x25519" },
  { name: "crypto-p256-verify", family: "curves", kernel: "p256-verify" },
  { name: "crypto-ed25519-sign", family: "curves", kernel: "ed25519-sign" },
  { name: "crypto-tls13", family: "handshake", kernel: "tls13" },
  { name: "crypto-x509-parse", family: "x509", kernel: "x509-parse" },
  { name: "crypto-mlkem768-decaps", family: "kem", kernel: "mlkem768-decaps" },
  { name: "crypto-mldsa65-verify", family: "mldsa", kernel: "mldsa65-verify" },
  { name: "crypto-jwt-verify", family: "jwt-verify", kernel: "verify", main: "jwt-verify/main.ts" },
]

/**
 * The hash key, pinned the same way. A string-keyed `Map` or `Set` seeds its
 * key from `getentropy` before `main`, and a different key lays out the same
 * keys differently, so the count moved by up to 0.35% from run to run.
 * bench/fixed-key.c answers that call with fixed bytes, preloaded from the
 * program's own directory under a relative name so that, like argv[0], the
 * checkout's path never reaches the loader.
 */
const FIXED_KEY = "fixed-key.so"

/**
 * The pool's size, pinned the same way. A parallel region divides its work
 * among as many threads as the host has CPUs, and each thread is instructions
 * of its own, so `std-threads` would count differently on a runner of four
 * cores and a laptop of sixteen. `NISH_NUM_THREADS` (runtime/runtime-os.c)
 * lowers the count to one on every host; no other counted program starts a
 * thread.
 */
const PINNED_THREADS = "1"

/** The font bench/std-font.ts and bench/std-ui-text.ts read, placed in `dir`, where the program runs. */
const fontFile = (dir) => {
  fs.copyFileSync(path.join(root, "tests", "fonts", "roboto-subset.ttf"), path.join(dir, "font.ttf"))
  return {}
}

/** The pictures bench/std-png.ts reads, placed in `dir`, where the program runs. */
const pngFiles = (dir) => {
  for (const name of ["rgb.png", "indexed.png", "deep.png"]) {
    fs.copyFileSync(path.join(root, "bench", `std-png.${name}`), path.join(dir, name))
  }
  return {}
}

/**
 * The store bench/std-credential.ts reads, planted in `dir` as
 * std/credential.ts lays one out, and the environment that names it. The
 * program only reads: a write draws a random token, whose count would differ
 * from run to run. The modes are set here because git keeps neither 0700 nor
 * 0600, and the path is `/proc/self/cwd` so that the count holds no part of the
 * checkout's.
 */
const credentialStore = (dir) => {
  const store = path.join(dir, "credential-store")
  fs.rmSync(store, { recursive: true, force: true })
  fs.mkdirSync(store, { mode: 0o700 })
  const write = (name, bytes) => fs.writeFileSync(path.join(store, name), bytes, { flag: "wx", mode: 0o600 })
  const names = []
  for (const [account, length] of [
    ["alice@example.com", 40],
    ["bob@example.com", 2048],
    ["ci", 4096],
    ["empty", 0],
  ]) {
    const name = Buffer.from(account).toString("hex")
    names.push(name)
    write(name, Buffer.alloc(length, `${account}:`))
  }
  write(
    "credentials.index",
    `nish-credential 1\n${names.map((name) => `file ${name}\n`).join("")}end ${names.length}\n`
  )
  return { XDG_CONFIG_HOME: "/proc/self/cwd" }
}

/**
 * The std/ modules whose panic sites the std-panics ratchet counts and a fix
 * would touch, each under a program of its own: `bench/<name>.ts`, built from
 * its `.args` and run at the `n` bench/instructions.json names, like the
 * counted bench/ programs. They have no twin and are not timed; the count
 * only says whether a fix to a site moves the cost of the code around it.
 * `--only std` names them all.
 */
const STD_COUNTED = [
  { name: "std-threads", what: "scope spawns into proven slots, and parallelMapInto" },
  { name: "std-json-typed", what: "jsonDecode of a nested document into fresh objects" },
  { name: "std-json-constraints", what: "jsonDecode checking each constraints keyword, pass and fail" },
  { name: "std-json-coerce", what: "jsonDecodeCoerce of clean, string-spelled and incomplete records" },
  { name: "std-cli-args", what: "Cli.parse of three command lines over one tree" },
  { name: "std-http1", what: "Http1Parser requests, written responses and an Http1Connection round trip" },
  { name: "std-router", what: "Router.match of twelve targets over a table of forty routes" },
  { name: "std-ring", what: "SpscRing and MpscRing pushes and pops in one process" },
  {
    name: "builder-loop",
    what: "string builders a loop's callees make and let go, and scopes that make none",
  },
  { name: "std-net-quic-packet", what: "QUIC headers written and parsed, varints and packet numbers" },
  { name: "std-net-tls-record", what: "TLS 1.3 records sealed and opened under AES-128-GCM" },
  {
    name: "std-net-tls12",
    what: "TLS 1.2 key derivation, and records sealed and opened under its three AEADs",
  },
  { name: "std-net-dns-message", what: "DNS queries built and captured replies parsed" },
  { name: "std-net-http2-frame", what: "HTTP/2 frames parsed and their HPACK header blocks decoded" },
  {
    name: "std-net-http2-client",
    what: "HTTP/2 requests sent on a client connection and their responses read",
  },
  { name: "std-net-static", what: "StaticFiles answering a cached file, as its .br and as itself" },
  {
    name: "std-net-quic-streams",
    what: "QUIC packets filled from 100 open streams with one of them sending",
  },
  {
    name: "pg-codec",
    what: "PgConnection Bind/Execute build and binary/text DataRow decode on canned bytes",
  },
  { name: "pg-carrier", what: "PgCarrier plain and batched queries against a loopback stand-in server" },
  { name: "std-compress-deflate", what: "Deflater at levels 1, 6 and 9 over 64 KiB of generated text" },
  { name: "std-compress-inflate", what: "Inflater over the three streams of std-compress-deflate" },
  { name: "std-compress-checksum", what: "Crc32.update and adler32Update over 64 KiB, whole and in pieces" },
  {
    name: "std-compress-gzip",
    what: "gzip and zlib round trips, one-shot and through GzipWriter and GzipReader",
  },
  {
    name: "std-compress-inflate-reader",
    what: "InflateReader over gzip, zlib and bare DEFLATE streams fed 1500 bytes at a time",
  },
  {
    name: "std-term-frame",
    what: "Screen text, clear and flush of an 80x24 frame, half of it changed each frame",
  },
  {
    name: "std-raster",
    what: "rasterGradient, rects, discs, glows, text, a trail and particles into GAME_FRAME at 320x180",
  },
  {
    name: "std-synth",
    what: "synthSilence and synthTone buffers through gameWriteSamples, the sound ring and host text",
  },
  {
    name: "sound-foley",
    what: "footsteps, impacts, scrapes, breaks and named effects, every surface and material",
  },
  {
    name: "sound-guns",
    what: "gunshots near, far, indoors and suppressed, handling, grenades, a bomb, bullets and a shot in the world",
  },
  {
    name: "sound-ambience",
    what: "a second of each bed of nish/sound/ambience at full strength, and of a battle in a mixed world",
  },
  { name: "sound-parts", what: "every part of nish/sound/parts over blocks of 128 samples, settings moving" },
  {
    name: "sound-mixer",
    what: "nish/sound/mixer: 80 moving sounds, 64 heard, a tune, a live voice, walls and a duck, 60 blocks",
  },
  {
    name: "sound-room",
    what: "nish/sound/room: 62 moving sounds and 2 notes in rooms that change, echoes off five walls, 60 blocks",
  },
  {
    name: "sound-music",
    what: "nish/sound/music: seven instruments made, then 1500 blocks of a song of seven tracks in four layers",
  },
  {
    name: "sound-compose",
    what: "nish/sound/compose: 4000 bars written in six moods while the tension goes up and down",
  },
  {
    name: "std-temporal-arith",
    what: "PlainDate, PlainDateTime, Duration and Instant add, until and since over 256 values",
  },
  { name: "std-temporal-format", what: "toString of 256 dates, times, date-times, durations and instants" },
  {
    name: "std-temporal-parse",
    what: "the five *FromOrNull readers over 256 strings each, one in eight refused",
  },
  { name: "std-base64-encode", what: "base64Encode of 4 KiB whole, and base64EncodeInto in pieces" },
  { name: "std-fsm-step", what: "Machine.step over a connection lifecycle of six states and six events" },
  {
    name: "std-math-kernel",
    what: "sin, cos, tan, atan2, hypot, exp, log, pow and fmod, and the exact decimal readers",
  },
  { name: "std-yaml-parse", what: "parseYaml of one document of block, flow, quoted and block scalars" },
  {
    name: "std-yaml-json",
    what: "YamlJsonLoader.load and stringifyYaml of a merged document, with line and column",
  },
  { name: "std-json-equal", what: "jsonEqual, hash, canonical text and duplicate check of two spellings" },
  {
    name: "std-json-value-parse",
    what: "parseText and parseTextRanged of 2 MiB, each into a fresh JsonDocument",
  },
  { name: "std-json-value-reuse", what: "parseText of 2 MiB into one JsonDocument, grown once" },
  { name: "std-json-value-read", what: "get, at, keyAt, string, keyStart and start over every node" },
  {
    name: "std-yaml-json-load",
    what: "parseYaml and YamlJsonLoader.load of 1 MiB of merged YAML, fresh each time",
  },
  { name: "std-collate", what: "collateCompare over ASCII, accented, out-of-order and contracted names" },
  { name: "std-case", what: "toUpperCase and toLowerCase of ASCII, mapped, growing and sigma-ending words" },
  { name: "std-regex", what: "regexCompile, test and findAll of a prefixed and an unprefixed pattern" },
  { name: "std-glob", what: "globCompile, minimatchCompile and matches of four patterns over 200 paths" },
  {
    name: "std-property",
    what: "checkProperty over 20,000 cases that hold, each drawing ints, a bool and bytes",
  },
  { name: "std-text", what: "splitLines, trim and indexOfAny over 1 MiB of padded lines" },
  {
    name: "std-failure",
    what: "Failure, new Error, wrap and r.context over string, enum and Failure errors, each chain walked",
  },
  {
    name: "temporal-tzif",
    what: "tzifParse of three zic builds of two zones and an edited file, and each zone's offsets, transitions and candidates",
  },
  {
    name: "json-feed",
    what: "feeds of twenty post objects written from copyBytes fragments, jsonPutString strings and putDecimalI32 ids",
  },
  {
    name: "record-json",
    what: "twenty records written to JSON a byte at a time through a field writer's buf and end",
  },
  {
    name: "std-bytes-index-of-byte",
    what: "indexOfByte over 64 KiB of NDJSON-shaped lines, every newline and comma and one absent byte",
  },
  {
    name: "std-json-lines",
    what: "jsonLineSpans and jsonLinesCheck over 64 KiB of NDJSON with CRLF, blank and cut-short records",
  },
  {
    name: "std-date",
    what: "dateUTC, the UTC field readers and toISOString of 256 dates across four centuries",
  },
  {
    name: "std-cli-flags",
    what: "a FlagTable of a git-lite command set parsing argument lists with flags, values and subcommands",
  },
  {
    name: "std-json-pointer",
    what: "jsonPointerEscape, jsonPointerParse and jsonPointerResolve over a schema document",
  },
  {
    name: "std-json-recover",
    what: "parseTextRanged refusing 4,000 members with mistakes, and JsonRecoverReader.read of them",
  },
  {
    name: "std-json-schema",
    what: "SchemaCompiler.compile of a 2020-12 schema and Schema.validate of 64 orders, a quarter of them invalid",
  },
  {
    name: "std-json-schema-file",
    what: "SchemaFileLoader.compileFile of a schema split over five files, three YAML and two JSON, under a root",
  },
  {
    name: "std-release",
    what: "release base and tag checks, the update cache's parse and freshness, and version compares",
  },
  {
    name: "std-net-protobuf",
    what: "a ProtoWriter and ProtoReader round trip of a SumRequest and a message with an embedded one",
  },
  {
    name: "std-net-multipart",
    what: "a MultipartReader over a three-part upload form, and the part count and field lookups",
  },
  {
    name: "std-net-multipart-random",
    what: "a MultipartWriter over two fields and a file, on boundaries multipart-random draws",
  },
  {
    name: "std-net-sse",
    what: "an SseParser over a stream of 32 events, fed 1400 bytes at a time",
  },
  {
    name: "std-net-dns-config",
    what: "resolv.conf and hosts parsing, A and AAAA lookups in the hosts table, and address literals",
  },
  {
    name: "std-crypto-bcrypt",
    what: "bcryptHash at the minimum cost and bcryptVerify of the right and a wrong password",
  },
  {
    name: "std-net-qpack",
    what: "an HTTP/3 SETTINGS frame round trip and a QPACK-encoded response field section, framed and decoded",
  },
  {
    name: "std-term-rate",
    what: "the terminal rate controller's per-frame calls, as runTerminal makes them, on a link that grows slower",
  },
  {
    name: "std-term-probe",
    what: "probeQueries and a TermProbe fed three terminals' answers, as runTerminal starts one",
  },
  {
    name: "std-gfx-scale",
    what: "the gfx resolution controller's side and observe calls a frame, under a frame time that swings past budget",
  },
  {
    name: "std-gfx-math",
    what: "a 3D frame's arithmetic: an eased camera, 64 turned things placed and culled, and a click's ray against those in view",
  },
  {
    name: "std-gfx-skin",
    what: "nish/gfx/skin's frame of a crowd: 18 characters of 17 joints mixed from two poses, posed, and each one's hand found",
  },
  {
    name: "std-gfx-noise",
    what: "nish/gfx/noise at each place of a stretch of ground: its height in five octaves, a gust of wind and the stones on it",
  },
  {
    name: "std-gfx-models",
    what: "models made in code: one of every shape of nish/gfx/solids a round, and four placed and coloured copies of each folded into one mesh",
  },
  {
    name: "std-gfx-models.curves",
    what: "one curve of every kind of nish/gfx/curve a round, the three shapes of nish/gfx/sweep along them, and a ride along the smooth one",
  },
  {
    name: "std-gfx-drawing",
    what: "nish/gfx/drawing painting a grass texture: 15,000 short strokes on a 1,024 by 1,024 picture under 90 radial gradients, and a scoreboard of four lines of text repainted 20 times",
    fixture: fontFile,
  },
  {
    name: "std-signals",
    what: "a 64-row list over nish/signals: writes, a moved selection, a batch and a row remade a round, and a text edit one round in 16",
  },
  {
    name: "std-signals-list",
    what: "a list signal of 10,000 items: one retain that drops about 4,000, as many pushes, 64 writes, and an insert and a remove near the end a round",
  },
  {
    name: "std-ui-node",
    what: "a page of 64 bound rows over nish/ui/node: a row's text, a theme colour and a frame a round, and the page's gap and the opacity one round in 16",
  },
  {
    name: "std-ui-layout",
    what: "a wrapping page of 24 cards over nish/ui/layout: a title of another width and a frame a round, and the window's width one round in 16",
  },
  {
    name: "std-ui-app",
    what: "a column of 16 bound rows drawn by nish/ui/app: one dirty frame and three clean ones a round, and a key press one round in 16",
  },
  {
    name: "std-ui-paint",
    what: "a panel of 8 bordered rows over nish/ui/paint and nish/ui/paint-cpu: one row recoloured and its rectangle redrawn a round, a text one round in 8 and the panel's gap one in 64",
  },
  {
    name: "std-ui-controls",
    what: "a page of 8 rows of controls over nish/ui/controls, nish/ui/events and nish/ui/focus: a checkbox clicked, a slider dragged, a Tab, a Space and two frames a round",
  },
  {
    name: "std-ui-scroll",
    what: "a list of 1,000,000 rows over nish/ui/scroll and nish/ui/virtual-list, and a measured one of 4,096: a wheel turn over each, a Page Down one round in 8, a jump one in 64 and a frame a round",
  },
  {
    name: "std-ui-text-input",
    what: "a field of one line and one of many over nish/ui/text-input: a letter typed into each and a frame a round, a paste one round in 8, a selection cut and undone one in 16 and a composition one in 32",
  },
  {
    name: "std-ui-tokens",
    what: "a design token file of 8 groups over nish/ui/tokens and nish/ui/theme: read, made into a theme and one token looked up in it a round",
  },
  {
    name: "std-font",
    what: "nish/font/ttf and nish/font/raster over a Roboto subset: a line measured with its kerning and a glyph drawn a round, and the font read again one round in 32",
    fixture: fontFile,
  },
  {
    name: "std-png",
    what: "nish/png over three small pictures, one a round: 8-bit RGB, an interlaced 4-bit palette and 16-bit RGBA, each with all five filters",
    fixture: pngFiles,
  },
  {
    name: "std-ui-text",
    what: "a column of 8 texts in a font over nish/ui/text and nish/ui/atlas: a text changed, broken into lines and redrawn a round, the width one round in 32 and a font size one in 64",
    fixture: fontFile,
  },
  {
    name: "std-ui-editor-text",
    what: "50,000 lines over nish/ui/editor: characters typed, one erased, a line commented and all of it undone, at the first line, the middle one and the last in turn",
  },
  {
    name: "std-ui-editor-tokens",
    what: "2,000 lines over nish/ui/editor/tokens, expand and complete: a word begun and its line lexed, 40 lines coloured, a brace's partner and the names that go on found, the selection grown and the word erased a round",
  },
  {
    name: "await-all-nowait",
    what: "awaitAll of two calls that can wait and never do, so neither takes a region",
  },
  {
    name: "std-credential",
    what: "CredentialStore over a store of four accounts: its accounts listed and each read into a Secret, one of them missing",
    fixture: credentialStore,
  },
]

/**
 * The programs counted from a directory's `main.ts`: each is its `entry`,
 * compiled where it stands (gfx-raytrace imports its demo's kernel by a
 * relative path, so it is not copied as `bench/<name>.ts` is), and run with
 * `args` built from the `n` bench/instructions.json names. The count takes in
 * the program's set-up and the process's start, a small part of it.
 * `--only <group>` names every row of that group: `gfx` the nish/gfx program
 * counted with nothing drawn, `json` the JSON field-mix writer, `ui` the
 * design token importer, `sound` the measured ear table, `net` nish/net/dispatch
 * answering requests with no socket.
 */
const ENTRY_COUNTED = [
  {
    name: "gfx-raytrace",
    group: "gfx",
    entry: "bench/gfx-raytrace/main.ts",
    what: "tracing n samples a pixel of a 160x90 ray tracer frame",
    args: (n) => ["--size", "160x90", "--samples", String(n)],
  },
  {
    name: "json-fields",
    group: "json",
    entry: "bench/json-fields/main.ts",
    what: "n feeds of twenty posts, each body, timestamp and author through jsonPutString and each key through copyBytes",
    args: (n) => [String(n)],
  },
  {
    // A program of the standard library, so no other program can import it.
    name: "std-ui-import-tokens",
    group: "ui",
    entry: "std/ui/import-tokens.ts",
    what: "one design token file of 8 groups written as a theme module",
    fixture: "bench/std-ui-tokens.json",
    args: () => ["std-ui-tokens.json"],
  },
  {
    // The module is a table and the mixer does not read it, so it has a program of its own.
    name: "sound-ears-measured",
    group: "sound",
    entry: "tests/link/sound_mixer/measured.ts",
    what: "the measured ear table of nish/sound/ears-measured made n times",
    args: (n) => [String(n)],
  },
  {
    name: "net-dispatch",
    group: "net",
    entry: "tests/link/net_dispatch/counted.ts",
    what: "n rounds of six requests answered by nish/net/dispatch, with and without a deadline",
    args: (n) => [String(n)],
  },
]

/**
 * The compiler's own speed: the instructions the compiler under test (the
 * `--compiler`, `build/nish` by default; `node tests/run.js instructions` hands
 * it build/nish-test, which the seed links) executes compiling src/compile.ts to
 * IR alone, `-o <dir>/` with no `--link`, so no LLVM tool runs and the count is
 * the compiler's own process: parsing, checking, the analyses and emitting the
 * `.ll` of every module src/ reaches. Its input is src/ itself, so a src/ change
 * moves it two ways, by what the compiler now runs and by what it now reads;
 * WP95's rewrites of src/ may not raise it (docs/wp14-selfhost.md §2). The last
 * row of bench/instructions.json, counted under `--only self`.
 */
const SELF_COMPILE = "self-compile"

/**
 * Every counted program, in bench/instructions.json's order, with the file its
 * build compiles: `bench/<name>.ts` for most, the one AWFY harness for the AWFY
 * rows and a family's `main.ts` for the crypto kernels.
 */
const countedEntries = () => {
  // A program built from `bench/<name>.ts` takes its `.args` sidecar, as
  // runInstructions compiles it; the awfy harness and the crypto families take none.
  const own = (b) => ({ name: b.name, entry: `bench/${b.name}.ts`, args: sourceArgs(b.name) })
  return [
    ...BENCHMARKS.filter((b) => b.counted !== false).map(own),
    ...MAPS.map(own),
    ...MAP_MEASURES.map(own),
    ...AWFY.map((b) => ({ name: b.name, entry: "bench/awfy/main.ts", args: [] })),
    ...CRYPTO_COUNTED.map((b) => ({
      name: b.name,
      entry: `bench/${b.main ?? `crypto/${b.family}/main.ts`}`,
      args: [],
    })),
    ...STD_COUNTED.map(own),
    ...ENTRY_COUNTED.map((b) => ({ name: b.name, entry: b.entry, args: EXTRA_ARGS[b.name] ?? [] })),
    { name: SELF_COMPILE, entry: "src/compile.ts", args: [] },
  ]
}

/** How far `count` is from `base`, as a fraction of `base`: positive when it runs more. */
const change = (count, base) => (count - base) / base

/**
 * One run of `exe` under valgrind's `tool`, in the pinned environment
 * countInstructions describes. Answers the tool's output file,
 * `<outDir>/<name>.<tool>`; exits on a failed run.
 */
const underValgrind = async (
  valgrind,
  tool,
  exe,
  args,
  name,
  { cwd = path.dirname(exe), outDir: at = cwd, env = {} } = {}
) => {
  const out = path.join(at, `${name}.${tool}`)
  const preload = path.relative(cwd, path.join(at, FIXED_KEY))
  const toolArgs =
    tool === "cachegrind"
      ? ["--tool=cachegrind", "--cache-sim=no", `--cachegrind-out-file=${out}`]
      : [`--tool=${tool}`, `--${tool}-out-file=${out}`]
  const r = await runAsync(valgrind, [...toolArgs, `./${path.relative(cwd, exe)}`, ...args], {
    cwd,
    env: {
      GLIBC_TUNABLES: PINNED_LIBC,
      NISH_SIMD: PINNED_SIMD,
      ...PINNED_CRYPTO,
      ...PINNED_CHECKSUM,
      NISH_NUM_THREADS: PINNED_THREADS,
      LD_PRELOAD: `./${preload}`,
      ...env,
    },
    encoding: "utf8",
  })
  if (r.status !== 0) {
    console.error(
      `${name}: ${tool} ${exe} ${args.join(" ")} failed (exit ${r.status})\n${r.stdout}${r.stderr}`
    )
    process.exit(1)
  }
  return out
}

/**
 * The heap one run uses, as dhat measures it: `peak` the bytes live at its
 * high-water mark (t-gmax) and `total` the bytes it allocated in all.
 */
const measureHeap = async (valgrind, exe, args, name, at = {}) => {
  const out = await underValgrind(valgrind, "dhat", exe, args, name, at)
  const dhat = JSON.parse(fs.readFileSync(out, "utf8"))
  let peak = 0
  let total = 0
  for (const pp of dhat.pps) {
    peak += pp.gb
    total += pp.tb
  }
  return { peak, total }
}

/** The `.text` section's bytes in `exe`, read by llvm-size. */
const textBytes = (exe) => {
  const r = spawnSync("llvm-size", ["-A", exe], { encoding: "utf8", timeout: 60_000 })
  const m = r.status === 0 ? r.stdout.match(/^\.text\s+(\d+)/m) : null
  if (!m) {
    fail(`llvm-size -A ${exe} printed no .text row (exit ${r.status})\n${r.stderr ?? ""}`)
  }
  return Number(m[1])
}

/**
 * The instructions one run executes, counted by cachegrind over the whole
 * process: the dynamic loader and libc's start-up included, because nothing
 * separates them from the program's own code in a stripped `--profile speed`
 * binary on a host without libc's debug symbols. They are about 120 thousand
 * of a count in the hundreds of millions. What varies with the host is pinned
 * instead: the child's environment is `PINNED_LIBC`, `PINNED_SIMD`,
 * `PINNED_CRYPTO`, `PINNED_CHECKSUM`, `PINNED_THREADS`, `FIXED_KEY`, what a row's `fixture` adds and nothing else, and its argv[0] is relative (`./fib`, run from its own directory), so neither the
 * caller's variables nor the checkout's path reach the loader. bench/README.md
 * has the measurements that show what is left.
 */
const countInstructions = async (valgrind, exe, args, name, at = {}) => {
  const out = await underValgrind(valgrind, "cachegrind", exe, args, name, at)
  const m = fs.readFileSync(out, "utf8").match(/^summary: (\d+)$/m)
  if (!m) {
    fail(`${name}: no summary line in ${path.relative(root, out)}`)
  }
  return Number(m[1])
}

/**
 * `--instructions`: build the eight counted bench/ programs, the four map layout
 * prototypes, the three `Map` measurements, the seven AWFY ports and the
 * crypto families' programs and the std/ module programs, and run them at the sizes bench/instructions.json
 * names (each crypto kernel once, at its own size and iterations); count each run, and print the counts against the baseline. `--check` fails on any count above it by more than the
 * tolerance, and `--update` writes the counts back. Answers the exit status.
 */
const runInstructions = async () => {
  const valgrind = which("valgrind")
  if (!valgrind && !opts.counts) {
    fail("--instructions needs valgrind on PATH (Linux only; see bench/README.md)")
  }
  const baseline = JSON.parse(fs.readFileSync(BASELINE_FILE, "utf8"))
  // Every raise a baseline carries is recorded beside it (bench/README.md,
  // "Raising a baseline"), so a file without the list, or with an entry
  // scripts/instruction-raises.mjs could not match, is refused, as is a
  // stored count that is not a positive integer, which would compare as
  // neither above nor below its tolerance.
  if (!Array.isArray(baseline.raises)) {
    fail(`${path.relative(root, BASELINE_FILE)} has no \`raises\` array`)
  }
  const malformed = [...programsProblems(baseline.programs), ...raisesProblems(baseline.raises)]
  if (malformed.length > 0) {
    fail(`${path.relative(root, BASELINE_FILE)}: ${malformed.join("; ")}`)
  }
  const host = `${process.platform}-${process.arch}`
  if ((opts.check || opts.update) && host !== baseline.platform) {
    fail(
      `the baseline is counted on ${baseline.platform}, so this ${host} host can neither check nor update it`
    )
  }
  const counted = BENCHMARKS.filter((b) => b.counted !== false)
  const names = countedEntries().map((e) => e.name)
  const listed = Object.keys(baseline.programs)
  if (listed.join(",") !== names.join(",")) {
    fail(`bench/instructions.json must list ${names.join(", ")} in that order; it lists ${listed.join(", ")}`)
  }
  // `awfy`, `maps` and `crypto` name their whole group, as they do outside
  // --instructions; `std` names the std/ programs and each ENTRY_COUNTED
  // group (`gfx`, `json`, `ui`, `sound`, `net`) its rows, which only this mode counts.
  const wanted = (name, group) => !opts.only || opts.only.has(name) || (group !== "" && opts.only.has(group))
  for (const name of opts.only ?? []) {
    if (
      name !== "awfy" &&
      name !== "maps" &&
      name !== "crypto" &&
      name !== "std" &&
      name !== "self" &&
      !ENTRY_COUNTED.some((b) => b.group === name) &&
      !names.includes(name)
    ) {
      fail(`unknown benchmark \`${name}\``)
    }
  }

  for (const name of opts.raise) {
    if (!names.includes(name)) {
      fail(`--raise names \`${name}\`, which bench/instructions.json does not list`)
    }
  }
  const runs = opts.runsGiven ? opts.runs : 1
  const rows = opts.counts
    ? injectedRows(baseline, names, wanted)
    : await countRows(valgrind, baseline, counted, wanted, runs)
  return reportInstructions(valgrind, baseline, names, rows, runs)
}

/**
 * The rows `--counts` names, as `countRows` would answer them: the test hook
 * that lets `--update`'s refusal run without valgrind or a build.
 */
const injectedRows = (baseline, names, wanted) => {
  const counts = JSON.parse(fs.readFileSync(opts.counts, "utf8"))
  const rows = []
  for (const [name, count] of Object.entries(counts)) {
    if (!names.includes(name) || !Number.isSafeInteger(count) || count < 1) {
      fail(`--counts: \`${name}\` is not a listed program with a positive integer count`)
    }
    if (wanted(name, "")) {
      const base = baseline.programs[name].instructions
      rows.push({ name, size: "-", count, spread: 0, base, change: change(count, base) })
    }
  }
  return rows
}

/**
 * Builds the wanted programs, runs each under cachegrind and answers one row a
 * program.
 *
 * The builds, and then the counts, run one per core: each build writes only
 * its own binary and its own `-o` directory, and a count is one process whose
 * instructions nothing beside it can move, so the rows are what a serial run
 * answers. They were serial, and on a four-core CI runner that was most of the
 * two and a half minutes this check took. A program's repeated runs under
 * `--runs` stay one after another, because they write the same `.cachegrind`.
 */
const countRows = async (valgrind, baseline, counted, wanted, runs) => {
  const dir = path.join(outDir, "instructions")
  const src = path.join(dir, "src")
  fs.mkdirSync(src, { recursive: true })
  const rel = (p) => path.relative(root, p)
  run(
    CC,
    ["-O2", "-shared", "-fPIC", path.join(benchDir, "fixed-key.c"), "-o", path.join(dir, FIXED_KEY)],
    "fixed-key"
  )
  const jobs = [] // { name, size, exe, args }
  const builds = [] // { args, what }: a `nish` build, run once every one is listed
  process.stderr.write("instructions: building")
  const programs = [
    ...counted.filter((x) => wanted(x.name, "")),
    ...[...MAPS, ...MAP_MEASURES].filter((x) => wanted(x.name, "maps")),
    ...STD_COUNTED.filter((x) => wanted(x.name, "std")),
  ]
  for (const b of programs) {
    const n = baseline.programs[b.name].n
    const ts = prepare(`${b.name}.ts`, String(n), src)
    const exe = path.join(dir, b.name)
    builds.push({
      args: [rel(ts), ...sourceArgs(b.name), "--link", rel(exe), "--profile", "speed"],
      what: `${b.name}/instructions`,
    })
    jobs.push({
      name: b.name,
      size: `n=${n}`,
      exe,
      args: [],
      at: b.fixture ? { env: b.fixture(dir) } : undefined,
    })
  }
  const awfy = AWFY.filter((b) => wanted(b.name, "awfy"))
  if (awfy.length > 0) {
    const { exe, args } = awfyBuild(dir)
    builds.push({ args, what: "awfy" })
    for (const b of awfy) {
      const inner = baseline.programs[b.name].inner
      jobs.push({ name: b.name, size: `inner=${inner}`, exe, args: [b.name, "1", String(inner)] })
    }
  }
  // Each family's program is built once, as bench/crypto/run.mjs builds it, and
  // every counted kernel of the family runs from that one binary.
  const cryptoExe = new Map()
  for (const b of CRYPTO_COUNTED.filter((x) => wanted(x.name, "crypto"))) {
    if (!cryptoExe.has(b.family)) {
      const exe = path.join(dir, `crypto-${b.family}`)
      builds.push({
        args: [
          rel(path.join(benchDir, b.main ?? path.join("crypto", b.family, "main.ts"))),
          "-o",
          `${rel(path.join(src, `crypto-${b.family}`))}${path.sep}`,
          "--link",
          rel(exe),
          "--profile",
          "speed",
        ],
        what: `crypto-${b.family}/instructions`,
      })
      cryptoExe.set(b.family, exe)
    }
    const { size, iterations } = baseline.programs[b.name]
    jobs.push({
      name: b.name,
      size: `${size}x${iterations}`,
      exe: cryptoExe.get(b.family),
      args: [b.kernel, String(size), String(iterations)],
    })
  }
  for (const b of ENTRY_COUNTED.filter((x) => wanted(x.name, x.group))) {
    const n = baseline.programs[b.name].n
    const exe = path.join(dir, b.name)
    builds.push({
      args: [
        b.entry,
        "-o",
        `${rel(path.join(src, b.name))}${path.sep}`,
        "--link",
        rel(exe),
        "--profile",
        "speed",
        ...(EXTRA_ARGS[b.name] ?? []),
      ],
      what: `${b.name}/instructions`,
    })
    if (b.fixture !== undefined) {
      fs.copyFileSync(path.join(root, b.fixture), path.join(dir, path.basename(b.fixture)))
    }
    jobs.push({ name: b.name, size: `n=${n}`, exe, args: b.args(n) })
  }
  if (wanted(SELF_COMPILE, "self")) {
    // Counted where it runs from, the checkout, so src/compile.ts and its
    // `-o` are the relative paths a build passes and the count holds no
    // part of the checkout's own path.
    if (nishc.prefix.length > 0) {
      fail(
        `${SELF_COMPILE} counts a native compiler, and --compiler names ${nishc.cmd} ${nishc.prefix.join(" ")}`
      )
    }
    const ir = path.join(src, SELF_COMPILE)
    fs.rmSync(ir, { recursive: true, force: true })
    jobs.push({
      name: SELF_COMPILE,
      size: "src/",
      exe: nishc.cmd,
      args: compileArgv(nishc, ["src/compile.ts", "-o", `${rel(ir)}${path.sep}`, "--profile", "speed"]),
      at: { cwd: root, outDir: dir },
    })
  }
  const built = await pool(builds, defaultJobs(), async (b) => {
    const r = await runAsync(nishc.cmd, compileArgv(nishc, b.args), { cwd: root, encoding: "utf8" })
    process.stderr.write(".")
    return r
  })
  // Reported in the order they were listed, as the serial loop reported the first.
  for (const [i, r] of built.entries()) {
    if (r.status !== 0) {
      const b = builds[i]
      console.error(
        `${b.what}: ${nishc.cmd} ${compileArgv(nishc, b.args).join(" ")} failed (exit ${r.status})\n${r.stdout}${r.stderr}`
      )
      process.exit(1)
    }
  }
  process.stderr.write(" ok; counting")

  const rows = await pool(jobs, defaultJobs(), async (job) => {
    const counts = []
    for (let i = 0; i < runs; i++) {
      counts.push(await countInstructions(valgrind, job.exe, job.args, job.name, job.at))
    }
    const count = median(counts)
    const base = baseline.programs[job.name].instructions
    const spread = Math.max(...counts) - Math.min(...counts)
    const heap = opts.metrics === null ? {} : await measureHeap(valgrind, job.exe, job.args, job.name, job.at)
    process.stderr.write(".")
    return { ...job, count, spread, base, change: change(count, base), ...heap }
  })
  process.stderr.write("\n")
  if (opts.metrics !== null) {
    const metrics = {}
    for (const r of rows) {
      metrics[r.name] = { instructions: r.count, text: textBytes(r.exe), peak: r.peak, total: r.total }
    }
    fs.writeFileSync(opts.metrics, `${JSON.stringify({ rows: metrics }, null, 2)}\n`)
  }
  return rows
}

/**
 * Prints the rows against the baseline and, under `--check` or `--update`,
 * judges or writes them. Answers the exit status.
 */
const reportInstructions = (valgrind, baseline, names, rows, runs) => {
  const rel = (p) => path.relative(root, p)
  const tolerance = baseline.tolerance
  const pct = (x) => `${x >= 0 ? "+" : ""}${(x * 100).toFixed(3)}%`
  const num = (x) => x.toLocaleString("en-US")
  // An update reports what it moves; a check reports what it would fail.
  const [above, below, within] = opts.update ? ["raised", "lowered", "kept"] : ["REGRESSED", "below", "ok"]
  // A row with no stored count yet is new: an update records it, and a check
  // has nothing to hold it to.
  const status = (r) => {
    if (r.base === undefined) {
      return "new"
    }
    if (r.change > tolerance) {
      return above
    }
    return r.change < -tolerance ? below : within
  }
  // `npm test` only ever sees this check pass, so the failing side is proved
  // here on every run: a count twice the tolerance above a baseline has to
  // regress, one twice below has to be a gain, and the baseline itself has to
  // pass. An inverted comparison would otherwise stay green for ever.
  if (opts.check) {
    const base = 100_000_000
    const off = Math.ceil(base * tolerance * 2)
    const probes = [
      [base + off, above],
      [base - off, below],
      [base, within],
    ]
    for (const [count, want] of probes) {
      const got = status({ base, change: change(count, base) })
      if (got !== want) {
        fail(`--check's own comparison is broken: ${count} against ${base} reads ${got}, not ${want}`)
      }
    }
  }
  const valgrindVersion = valgrind ? version(valgrind) : "valgrind-none (--counts)"
  console.log(
    `instructions: ${valgrindVersion} cachegrind, whole process, --profile speed; tolerance ${pct(tolerance)}`
  )
  const width = Math.max(12, ...rows.map((r) => r.name.length + 2))
  console.log(
    `${"program".padEnd(width)}${"size".padEnd(12)}${"instructions".padStart(16)}${"baseline".padStart(16)}${"change".padStart(10)}${runs > 1 ? `${"spread".padStart(8)}` : ""}  status`
  )
  for (const r of rows) {
    const spread = runs > 1 ? String(r.spread).padStart(8) : ""
    console.log(
      `${r.name.padEnd(width)}${r.size.padEnd(12)}${num(r.count).padStart(16)}${(r.base === undefined ? "-" : num(r.base)).padStart(16)}${(r.base === undefined ? "-" : pct(r.change)).padStart(10)}${spread}  ${status(r)}`
    )
  }

  if (opts.update) {
    // A count only rises when --raise names its row, and each named row has to
    // rise: the entry it gets records a raise that happened.
    const unnamed = rows.filter((r) => status(r) === above && !opts.raise.has(r.name))
    const idle = [...opts.raise].filter((name) => !rows.some((r) => r.name === name && status(r) === above))
    if (unnamed.length > 0 || idle.length > 0) {
      for (const r of unnamed) {
        console.log(
          `refused: ${r.name} rises ${pct(r.change)} (${r.base} to ${r.count}); name it with --raise ${r.name} --why "..." to record the raise`
        )
      }
      for (const name of idle) {
        console.log(
          `refused: --raise names ${name}, which this update does not raise above ${pct(tolerance)}`
        )
      }
      console.log(`instructions: ${rel(BASELINE_FILE)} is left as it was`)
      return 1
    }
    for (const r of rows.filter((x) => status(x) === above)) {
      baseline.raises.push({ row: r.name, from: r.base, to: r.count, why: opts.why, pr: opts.pr })
    }
    const commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], {
      cwd: root,
      encoding: "utf8",
    }).trim()
    // The file's `commit` and `valgrind` say where every count was measured, so
    // only an update of every program restamps them. An `--only` update stamps
    // the programs it counted instead, and a later full update clears those.
    const partial = rows.length < names.length
    for (const r of rows) {
      const p = baseline.programs[r.name]
      p.instructions = r.count
      if (partial) {
        p.commit = commit
        p.valgrind = valgrindVersion
      }
    }
    if (!partial) {
      baseline.valgrind = valgrindVersion
      baseline.commit = commit
      for (const p of Object.values(baseline.programs)) {
        delete p.commit
        delete p.valgrind
      }
    }
    // One program to a line, so a diff of the file reads as the table above.
    const { programs: baselinePrograms, raises, ...header } = baseline
    const entry = (p) =>
      `{ ${Object.entries(p)
        .map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`)
        .join(", ")} }`
    const body = Object.entries(baselinePrograms).map(
      ([name, p]) => `    ${JSON.stringify(name)}: ${entry(p)}`
    )
    const raised = raises.length === 0 ? "[]" : `[\n${raises.map((e) => `    ${entry(e)}`).join(",\n")}\n  ]`
    fs.writeFileSync(
      BASELINE_FILE,
      JSON.stringify(header, null, 2).replace(
        /\n}$/,
        `,\n  "programs": {\n${body.join(",\n")}\n  },\n  "raises": ${raised}\n}\n`
      )
    )
    console.log(
      `wrote ${rel(BASELINE_FILE)}: ${rows.length} count(s), ${raises.length} raise(s) recorded in all`
    )
    return 0
  }
  for (const r of rows.filter((x) => status(x) === below)) {
    console.log(
      `note: ${r.name} runs ${pct(r.change)} against its baseline; \`--instructions --update\` locks the gain in`
    )
  }
  const regressed = rows.filter((r) => status(r) === above)
  if (!opts.check) {
    return 0
  }
  if (regressed.length > 0) {
    console.log(
      `instructions: ${regressed.length} of ${rows.length} above ${rel(BASELINE_FILE)} by more than ${pct(tolerance)}: ${regressed.map((r) => r.name).join(", ")}`
    )
    return 1
  }
  console.log(`instructions: all ${rows.length} within ${pct(tolerance)} of ${rel(BASELINE_FILE)}`)
  return 0
}

// ---- Main --------------------------------------------------------------------------------

if (opts.entries) {
  console.log(JSON.stringify(countedEntries()))
  process.exit(0)
}
if (opts.instructions) {
  process.exit(await runInstructions())
}

fs.mkdirSync(srcDir, { recursive: true })
const selected = BENCHMARKS.filter((b) => !opts.only || opts.only.has(b.name))
const selectedParallel = PARALLEL.filter((b) => !opts.only || opts.only.has(b.name) || opts.only.has("par"))
const known = (name) =>
  name === "awfy" ||
  name === "crypto" ||
  name === "par" ||
  name === "maps" ||
  BENCHMARKS.some((b) => b.name === name) ||
  PARALLEL.some((b) => b.name === name) ||
  MAPS.some((b) => b.name === name) ||
  MAP_MEASURES.some((b) => b.name === name)
if (opts.only) {
  for (const name of opts.only) {
    if (!known(name)) {
      fail(`unknown benchmark \`${name}\``)
    }
  }
}

// `--only crypto` hands the crypto twins to their own runner, which writes
// docs/BENCHMARKS.md's crypto block; the rest of `--only` runs here after it.
if (opts.only?.has("crypto")) {
  const outGiven = opts.out !== path.join(root, "docs", "BENCHMARKS.md")
  if (outGiven && !opts.validate && opts.only.size > 1) {
    fail("--out with --only crypto writes the crypto section alone, so name crypto by itself")
  }
  let mode = ["--record"]
  // --record rewrites the whole crypto section, so every twin it can build must run.
  if (!opts.validate && !outGiven && !(opts.rust && opts.go)) {
    fail(
      "--only crypto records the whole crypto section, so it takes no --no-rust or --no-go; use --validate, or --out for a partial table"
    )
  }
  if (opts.validate) {
    mode = ["--validate"]
  } else if (outGiven) {
    mode = ["--out", opts.out]
  }
  const compiler = process.argv.indexOf("--compiler")
  const child = spawnSync(
    process.execPath,
    [
      path.join(root, "bench", "crypto", "run.mjs"),
      ...mode,
      ...(compiler >= 0 ? ["--compiler", path.resolve(process.argv[compiler + 1])] : []),
      ...(opts.rust ? [] : ["--no-rust"]),
      ...(opts.go ? [] : ["--no-go"]),
    ],
    { stdio: "inherit" }
  )
  opts.only.delete("crypto")
  if (child.status !== 0 || opts.only.size === 0) {
    process.exit(child.status ?? 1)
  }
}

/** Whether `--only` asks for a map program: `maps` names all seven, and no `--only` runs them with the rest. */
const mapWanted = (name) => !opts.only || opts.only.has("maps") || opts.only.has(name)
const mapsSelected = [...MAPS, ...MAP_MEASURES].some((b) => mapWanted(b.name))

/**
 * The AWFY ports: build the harness checked, the compiler's default, then run
 * each benchmark once with one inner iteration (`--validate`) or time it. A
 * wrong result is the port's own `verifyResult` failing, which panics, so a
 * nonzero exit is the whole check.
 */
const runAwfy = () => {
  process.stderr.write("awfy: building")
  const exe = buildAwfy(outDir)
  process.stderr.write(" ok; running\n")
  const rows = []
  for (const b of AWFY) {
    const [iterations, inner] = opts.validate ? [1, 1] : [AWFY_ITERATIONS, b.inner]
    const r = run(exe, [b.name, String(iterations), String(inner)], `awfy ${b.name}`)
    const times = [...r.stdout.matchAll(/^\S+: iterations=1 runtime: (\d+)us$/gm)].map(
      (m) => Number(m[1]) / 1000
    )
    if (times.length !== iterations) {
      fail(`awfy ${b.name}: ${times.length} of ${iterations} iterations timed\n${r.stdout}`)
    }
    if (opts.validate) {
      continue
    }
    const kept = times.slice(-AWFY_KEPT)
    rows.push({ ...b, median: median(kept), min: Math.min(...kept), max: Math.max(...kept) })
  }
  if (opts.validate) {
    console.log(`awfy: ${AWFY.length} benchmarks verified (${AWFY.map((b) => b.name).join(", ")})`)
    return
  }
  const ms = (x) => x.toFixed(1).padStart(10)
  console.log(
    `\nAre We Fast Yet: median, min and max of the last ${AWFY_KEPT} of ${AWFY_ITERATIONS} iterations (ms)`
  )
  console.log(
    `${"benchmark".padEnd(12)}${"inner".padStart(7)}${"median".padStart(10)}${"min".padStart(10)}${"max".padStart(10)}`
  )
  for (const r of rows) {
    console.log(`${r.name.padEnd(12)}${String(r.inner).padStart(7)}${ms(r.median)}${ms(r.min)}${ms(r.max)}`)
  }
}
if (opts.only?.has("awfy")) {
  runAwfy()
  if (selected.length === 0 && selectedParallel.length === 0 && !mapsSelected) {
    process.exit(0)
  }
}

/** A time in ms as the report prints it. */
const fmt = (ms) => {
  if (ms >= 100) {
    return ms.toFixed(0)
  }
  return ms >= 10 ? ms.toFixed(1) : ms.toFixed(2)
}

/**
 * The map programs at one size (`undefined` keeps each file's own): build each
 * native one with `--profile speed`, and require its checksum lines to be its
 * twin's, and every line to be one bench/map-node.mjs prints, so that each
 * workload is §2's. Unless `--validate`, time every column `--warmup` +
 * `--runs` times, the columns interleaved round by round so that a slow
 * stretch of a shared machine falls on all of them. A column is one process
 * per run: a prototype with `time`, a measurement with `time <variant>`, which
 * print `time <workload> <kind>[ <variant>] <ns>` to stderr per workload.
 * Answers the Markdown for comparisons (a) to (d), each cell `min / median`.
 */
const mapsAtSize = (size) => {
  const rel = (p) => path.relative(root, p)
  const buildMapProgram = (name) => {
    process.stderr.write(`${name}: building`)
    const ts = prepare(`${name}.ts`, size)
    const exe = path.join(outDir, name)
    run(
      nishc.cmd,
      compileArgv(nishc, [rel(ts), ...sourceArgs(name), "--link", rel(exe), "--profile", "speed"]),
      name
    )
    process.stderr.write(" ok\n")
    return exe
  }
  const protos = MAPS.filter((b) => mapWanted(b.name)).map((b) => ({ ...b, exe: buildMapProgram(b.name) }))
  const measures = MAP_MEASURES.filter((b) => mapWanted(b.name)).map((b) => ({
    ...b,
    exe: buildMapProgram(b.name),
    twinFile: prepare(`${b.twin}.mjs`, size),
  }))
  const node = prepare(`${MAPS_NODE}.mjs`, size)
  const reference = run(process.execPath, [node], MAPS_NODE).stdout
  const knownLines = new Set(reference.trim().split("\n"))

  let disagree = 0
  const mismatch = (what, want, wantName, got) => {
    disagree++
    console.error(`CHECKSUM MISMATCH ${what}:\n--- ${wantName}\n${want}--- ${what}\n${got}`)
  }
  for (const p of protos) {
    const out = run(p.exe, [], p.name).stdout
    if (out !== reference) {
      mismatch(p.name, reference, MAPS_NODE, out)
    }
  }
  for (const m of measures) {
    const out = run(m.exe, [], m.name).stdout
    const twin = run(process.execPath, [m.twinFile], m.twin).stdout
    if (out !== twin) {
      mismatch(m.name, twin, `${m.twin}.mjs`, out)
    } else if (
      out === "" ||
      !out
        .trim()
        .split("\n")
        .every((l) => knownLines.has(l))
    ) {
      mismatch(m.name, reference, MAPS_NODE, out)
    }
  }
  if (disagree > 0) {
    console.error(`${disagree} map program(s) disagree with Node's Map`)
    process.exit(1)
  }
  const workloads = reference
    .trim()
    .split("\n")
    .map((l) => l.split(" ").slice(0, 2).join(" "))
  if (opts.validate) {
    console.log(
      `maps: ${protos.length} prototype(s) and ${measures.length} measurement(s) agree with Node's Map over ${workloads.length} workloads`
    )
    for (const line of reference.trim().split("\n")) {
      console.log(`  ${line}`)
    }
    return []
  }

  const columns = [
    ...protos.map((p) => ({ key: p.name, cmd: p.exe, args: ["time"] })),
    { key: MAPS_NODE, cmd: process.execPath, args: [node, "time"] },
  ]
  for (const m of measures) {
    for (const v of m.variants) {
      columns.push({ key: `${m.name}:${v}`, cmd: m.exe, args: ["time", v] })
      if (m.twin !== MAPS_NODE) {
        columns.push({ key: `${m.twin}.mjs:${v}`, cmd: process.execPath, args: [m.twinFile, "time", v] })
      }
    }
  }
  for (const c of columns) {
    c.samples = new Map()
  }
  process.stderr.write(`maps: timing ${columns.length} columns at n = ${size ?? "default"}`)
  for (let i = 0; i < opts.warmup + opts.runs; i++) {
    for (const c of columns) {
      const r = spawnSync(c.cmd, c.args, { encoding: "utf8", stdio: ["ignore", "ignore", "pipe"] })
      if (r.status !== 0) {
        fail(`${c.key} ${c.args.join(" ")} exited with ${r.status}\n${r.stderr}`)
      }
      if (i < opts.warmup) {
        continue
      }
      for (const [, workload, ns] of r.stderr.matchAll(/^time (\S+ \S+)(?: \S+)? (\d+)$/gm)) {
        if (!c.samples.has(workload)) {
          c.samples.set(workload, [])
        }
        c.samples.get(workload).push(Number(ns) / 1e6)
      }
    }
    process.stderr.write(".")
  }
  process.stderr.write("\n")
  const presize = measures.find((m) => m.name === "map-presize")
  const rss = new Map(presize ? presize.variants.map((v) => [v, peakRssKb(presize.exe, [v])]) : [])

  /** `{ min, median }` of column `key` on `workload`, or null when it did not run there. */
  const cell = (key, workload) => {
    const xs = columns.find((c) => c.key === key)?.samples.get(workload)
    return xs && xs.length > 0 ? { min: Math.min(...xs), median: median(xs) } : null
  }
  const noisy = new Set() // `column on workload`, once however many tables show the cell
  const lines = []
  const table = (title, rows, cols, ratioColumns) => {
    lines.push(`**${title}**`, "")
    lines.push(`| workload | ${[...cols.map(([, l]) => l), ...ratioColumns.map(([l]) => l)].join(" | ")} |`)
    lines.push(`| --- | ${[...cols, ...ratioColumns].map(() => "---:").join(" | ")} |`)
    for (const w of rows) {
      const cells = cols.map(([key]) => {
        const c = cell(key, w)
        if (c === null) {
          return ""
        }
        if (c.median > c.min * 1.05) {
          noisy.add(`${key} on ${w}`)
        }
        return `${fmt(c.min)} / ${fmt(c.median)}`
      })
      const quotients = ratioColumns.map(([, num, den]) => {
        const a = cell(num, w)
        const b = cell(den, w)
        return a && b ? `${(a.min / b.min).toFixed(2)}x` : ""
      })
      lines.push(`| ${w} | ${[...cells, ...quotients].join(" | ")} |`)
    }
    lines.push("")
  }
  const counts = workloads.filter((w) => w.startsWith("count "))
  const inserts = workloads.filter((w) => w.startsWith("insert "))
  lines.push(`### n = ${Number(size ?? 65536).toLocaleString("en-US")}`, "")
  table(
    "(a) the four layout prototypes",
    workloads,
    [...MAPS.map((b) => [b.name, b.label]), [MAPS_NODE, "Node `Map`"]],
    [
      ["u32 fp / unordered", "map-proto-ordered-fp32", "map-proto-unordered"],
      ["u32 fp / Node", "map-proto-ordered-fp32", MAPS_NODE],
    ]
  )
  table(
    "(b) word count: fused against double lookup",
    counts,
    [
      ["map-wordcount:fused", "`Map` fused"],
      ["map-wordcount:double", "`Map` double"],
      ["map-proto-unordered", "unordered"],
      ["map-wordcount.mjs:fused", "Node fused"],
      ["map-wordcount.mjs:double", "Node double"],
    ],
    [
      ["double / fused", "map-wordcount:double", "map-wordcount:fused"],
      ["fused / unordered", "map-wordcount:fused", "map-proto-unordered"],
      ["fused / Node fused", "map-wordcount:fused", "map-wordcount.mjs:fused"],
    ]
  )
  table(
    "(c) insert: presized with `reserve` against growing",
    inserts,
    [
      ["map-presize:grow", "`Map` growing"],
      ["map-presize:reserve", "`Map` `reserve`"],
      ["map-proto-unordered", "unordered"],
      ["map-presize.mjs:grow", "Node growing"],
      ["map-presize.mjs:reserve", "Node `reserve`"],
    ],
    [
      ["growing / reserve", "map-presize:grow", "map-presize:reserve"],
      ["reserve / unordered", "map-presize:reserve", "map-proto-unordered"],
      ["reserve / Node", "map-presize:reserve", "map-presize.mjs:grow"],
    ]
  )
  if (rss.size > 0) {
    const kb = (v) => (rss.get(v) != null ? `${rss.get(v).toLocaleString("en-US")} KB` : "not measured")
    lines.push(
      `Peak RSS of \`map-presize\` running one variant alone (whole process, both key sets included): growing ${kb("grow")}, \`reserve\` ${kb("reserve")}.`,
      ""
    )
  }
  table(
    "(d) the global `Map` against `StringMap`",
    workloads,
    [
      ["map-vs-stringmap:map", "`Map`"],
      ["map-vs-stringmap:stringmap", "`StringMap`"],
      ["map-proto-unordered", "unordered"],
      [MAPS_NODE, "Node `Map`"],
    ],
    [
      ["`Map` / `StringMap`", "map-vs-stringmap:map", "map-vs-stringmap:stringmap"],
      ["`Map` / unordered", "map-vs-stringmap:map", "map-proto-unordered"],
      ["`Map` / Node", "map-vs-stringmap:map", MAPS_NODE],
    ]
  )
  lines.push(
    noisy.size === 0
      ? "Every cell's median is within 5% of its minimum."
      : `Of ${columns.length} columns by their workloads, ${noisy.size} cell(s) have a median more than 5% above their minimum: ${[...noisy].join(", ")}.`,
    ""
  )
  return lines
}

/** The map programs at every size asked for: the tables' Markdown, or nothing under `--validate`. */
const runMaps = () => {
  const given = opts.sizes.get("maps")
  if (given !== undefined && (Number(given) < 16 || (Number(given) & (Number(given) - 1)) !== 0)) {
    fail(
      `--n maps=${given}: the map programs draw keys by masking, so the size is a power of two, 16 or more`
    )
  }
  let sizes = opts.validate ? [undefined] : MAP_SIZES
  if (given !== undefined) {
    sizes = [given]
  }
  const lines = sizes.flatMap(mapsAtSize)
  if (lines.length > 0) {
    console.log(`\n${lines.join("\n")}`)
  }
  return lines
}
const mapLines = mapsSelected ? runMaps() : []
if (opts.only && mapsSelected && selected.length === 0 && selectedParallel.length === 0) {
  process.exit(0)
}

/**
 * The data-parallel kernels: build each once, run it as the loop and as the
 * map, and require the same checksum from both. The speedup is the loop's
 * minimum over the map's. Nothing is compared across languages, so the C
 * reference the table above uses has no part here.
 */
const runParallel = () => {
  const rows = []
  let disagree = 0
  for (const bench of selectedParallel) {
    process.stderr.write(`${bench.name}: building`)
    const ts = prepare(`${bench.name}.ts`, opts.sizes.get(bench.name))
    const exe = path.join(outDir, bench.name)
    const args = [path.relative(root, ts), "--link", path.relative(root, exe), "--profile", "speed"]
    const compile = compileArgv(nishc, args)
    run(nishc.cmd, compile, bench.name)
    process.stderr.write(" ok; running")
    const modes = { seq: timeRuns(exe, ["seq"]), par: timeRuns(exe, ["par"]) }
    if (!sameOutput(modes.seq.stdout, modes.par.stdout)) {
      disagree++
      console.error(
        `\nCHECKSUM MISMATCH ${bench.name}:\n--- seq\n${modes.seq.stdout}--- par\n${modes.par.stdout}`
      )
    }
    rows.push({ bench, exe, cmd: `nish ${compile.slice(nishc.prefix.length).join(" ")}`, ...modes })
    process.stderr.write("\n")
  }
  if (disagree > 0) {
    console.error(`${disagree} data-parallel kernel(s) print different checksums as the loop and as the map`)
    process.exit(1)
  }
  return rows
}
const parallelRows = runParallel()

// ---- Nish against Rust and Go on the data-parallel kernels ------------------------------

/**
 * The interleaved rounds the cross-language table times when `--runs` is not
 * given. Eleven is the floor docs/BENCHMARKS.md promises for it, so that the
 * median is the sixth run and not the average of two.
 */
const TWIN_ROUNDS = 11

/**
 * Build the Rayon twins as one cargo package in build/bench/rayon, with the
 * profile the rustc twins get on the command line. Answers { exes, version,
 * cmd }, or null after saying why, so that a machine with no cargo, or no way
 * to reach crates.io, still times the other columns.
 */
const buildRayon = (kernels) => {
  if (!CARGO) {
    if (opts.rust && opts.rayon) {
      console.error("note: cargo not found; the Rayon column is skipped (set CARGO=<path> or install rustup)")
    }
    return null
  }
  const dir = path.join(outDir, "rayon")
  fs.mkdirSync(path.join(dir, "src"), { recursive: true })
  const bins = kernels.map((k) => {
    prepare(`${k.name}-rayon.rs`, opts.sizes.get(k.name), path.join(dir, "src"))
    return `[[bin]]\nname = "${k.name}-rayon"\npath = "src/${k.name}-rayon.rs"\n`
  })
  const manifest = path.join(dir, "Cargo.toml")
  fs.writeFileSync(
    manifest,
    [
      '[package]\nname = "nish-par-rayon"\nversion = "0.0.0"\nedition = "2021"\npublish = false\n',
      // An empty workspace keeps cargo from looking above build/ for one.
      "[workspace]\n",
      // Pinned, so a rerun next year builds the Rayon the table was measured with.
      '[dependencies]\nrayon = "=1.12.0"\n',
      '[profile.release]\nopt-level = 3\npanic = "abort"\ncodegen-units = 1\nstrip = "symbols"\n',
      ...bins,
    ].join("\n")
  )
  const args = ["build", "--release", "--quiet", "--manifest-path", path.relative(root, manifest)]
  const r = spawnSync(CARGO, args, { cwd: root, encoding: "utf8" })
  if (r.status !== 0) {
    const why =
      r.stderr
        .trim()
        .split("\n")
        .find((l) => l.includes("error")) ?? `exit ${r.status}`
    console.error(`note: the Rayon twins did not build (${why}); the Rayon column is skipped`)
    return null
  }
  // The native column: the same package with `-C target-cpu=native`, in its
  // own target directory so the two builds never share an artefact.
  const nativeArgs = [...args, "--target-dir", path.relative(root, path.join(dir, "target-native"))]
  const native = spawnSync(CARGO, nativeArgs, {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, RUSTFLAGS: "-C target-cpu=native" },
  })
  if (native.status !== 0) {
    console.error(
      `note: the native Rayon twins did not build (exit ${native.status}); the Rayon native column is skipped`
    )
  }
  const lock = fs.readFileSync(path.join(dir, "Cargo.lock"), "utf8")
  const rayonVersion = lock.match(/name = "rayon"\nversion = "([^"]+)"/)?.[1] ?? "unknown"
  return {
    exes: new Map(kernels.map((k) => [k.name, path.join(dir, "target", "release", `${k.name}-rayon`)])),
    nativeExes:
      native.status === 0
        ? new Map(kernels.map((k) => [k.name, path.join(dir, "target-native", "release", `${k.name}-rayon`)]))
        : null,
    version: rayonVersion,
    cmd: `cargo ${args.join(" ")}`,
    nativeCmd: `RUSTFLAGS="-C target-cpu=native" cargo ${nativeArgs.join(" ")}`,
  }
}

/** `n` as a percentage with one decimal. */
const pct1 = (n) => `${(n * 100).toFixed(1)}%`

/**
 * The threads Nish's runtime divides over on this machine: the CPUs this
 * process may run on, lowered by the cgroup v2 quota of its cgroup or any
 * above it (`nish_cpu_online` and `nish_cgroup_cpus` in runtime/runtime-os.c), and at most 64,
 * its 63 workers and the caller. Every twin is handed the same count, so no
 * column wins by using more threads than Nish does.
 */
const THREADS = cgroupCpus(Math.min(os.availableParallelism(), 64))

/**
 * Time every kernel with twins against its Rust and Go ports, `--twin-runs`
 * times over. Each binary is copied byte for byte, and in each round every
 * binary and every copy runs once, in an order rotated by one per round, so
 * that a slow stretch of the machine lands on all of them alike. A run times
 * every kernel before the next run starts, so the runs are minutes apart and
 * their spread is the machine's run-to-run variation. Every binary is handed
 * THREADS, and every twin must print the checksum the Nish `par` run prints.
 * Answers null when there is nothing to compare with.
 */
const runParallelTwins = () => {
  const kernels = parallelRows.filter((r) => r.bench.twins)
  if (kernels.length === 0) {
    return null
  }
  if (!RUSTC && !GO) {
    console.error(
      "note: no rustc and no go (looked on PATH, in ~/.cargo/bin and in /usr/local/go/bin, unless --no-rust and --no-go were given); the table of Nish against Rust and Go is not measured, and a report that has one keeps it"
    )
    return null
  }
  const rayon = RUSTC ? buildRayon(kernels.map((r) => r.bench)) : null
  const rounds = opts.runsGiven ? opts.runs : TWIN_ROUNDS
  const passes = opts.validate ? 1 : opts.twinRuns
  const count = String(THREADS)
  const env = {
    ...process.env,
    NISH_NUM_THREADS: count,
    RAYON_NUM_THREADS: count,
    GOMAXPROCS: count,
    PAR_THREADS: count,
  }
  const rel = (p) => path.relative(root, p)
  const built = kernels.map((kernel) => {
    const name = kernel.bench.name
    const size = opts.sizes.get(name)
    process.stderr.write(`${name}: building the Rust and Go twins`)
    const variants = [{ id: "nish", exe: kernel.exe, args: ["par"], cmd: kernel.cmd }]
    if (baseCompiler !== null) {
      // Built as runParallel builds the Nish kernel, under the --base compiler.
      const exe = path.join(outDir, `${name}-nish-base`)
      const args = [rel(prepare(`${name}.ts`, size)), "--link", rel(exe), "--profile", "speed"]
      run(baseCompiler.cmd, compileArgv(baseCompiler, args), `${name}/nish-base`)
      variants.push({ id: "base", exe, args: ["par"], cmd: "the --base compiler" })
    }
    if (RUSTC) {
      const exe = path.join(outDir, `${name}-rust`)
      const args = [...SPEED, "--edition", "2021", rel(prepare(`${name}.rs`, size)), "-o", rel(exe)]
      run(RUSTC, args, `${name}/rust`)
      variants.push({ id: "rust", exe, args: [], cmd: `rustc ${args.join(" ")}` })
      const nativeExe = path.join(outDir, `${name}-rust-native`)
      const nativeArgs = [
        ...SPEED,
        "-C",
        "target-cpu=native",
        ...args.slice(SPEED.length, -1),
        rel(nativeExe),
      ]
      run(RUSTC, nativeArgs, `${name}/rust-native`)
      variants.push({ id: "rust-native", exe: nativeExe, args: [], cmd: `rustc ${nativeArgs.join(" ")}` })
    }
    if (rayon) {
      variants.push({ id: "rayon", exe: rayon.exes.get(name), args: [], cmd: rayon.cmd })
      if (rayon.nativeExes !== null) {
        variants.push({ id: "rayon-native", exe: rayon.nativeExes.get(name), args: [], cmd: rayon.nativeCmd })
      }
    }
    if (GO) {
      const exe = path.join(outDir, `${name}-go`)
      const args = ["build", "-trimpath", "-ldflags=-s -w", "-o", rel(exe), rel(prepare(`${name}.go`, size))]
      run(GO, args, `${name}/go`)
      variants.push({ id: "go", exe, args: [], cmd: `go ${args.join(" ")}` })
    }
    const binaries = variants.flatMap((v) => {
      const copy = `${v.exe}-copy`
      fs.copyFileSync(v.exe, copy)
      return [
        { key: v.id, exe: v.exe, args: v.args },
        { key: `${v.id}-copy`, exe: copy, args: v.args },
      ]
    })
    process.stderr.write(" ok\n")
    return {
      bench: kernel.bench,
      // The base is timed beside the others but is no column of the twins' table.
      ids: variants.filter((v) => v.id !== "base").map((v) => v.id),
      cmds: variants.filter((v) => v.id !== "base").map((v) => v.cmd),
      checksum: "",
      binaries,
      all: new Map(binaries.map((b) => [b.key, []])),
      passes: [],
    }
  })
  let disagree = 0
  for (let pass = 0; pass < passes; pass++) {
    for (const k of built) {
      process.stderr.write(`${k.bench.name}: run ${pass + 1} of ${passes}`)
      const times = new Map(k.binaries.map((b) => [b.key, []]))
      const outputs = new Map()
      const warmup = opts.validate ? 0 : opts.warmup
      const total = opts.validate ? 1 : warmup + rounds
      for (let round = 0; round < total; round++) {
        for (let i = 0; i < k.binaries.length; i++) {
          const b = k.binaries[(i + round) % k.binaries.length]
          const t = timeOnce(b.exe, b.args, env)
          outputs.set(b.key, t.stdout)
          if (round >= warmup) {
            times.get(b.key).push(t.ms)
            k.all.get(b.key).push(t.ms)
          }
        }
        process.stderr.write(".")
      }
      process.stderr.write("\n")
      const want = outputs.get("nish")
      k.checksum = want
      for (const [key, got] of outputs) {
        if (!sameOutput(got, want)) {
          disagree++
          console.error(`CHECKSUM MISMATCH ${k.bench.name}/${key}:\n--- Nish\n${want}--- ${key}\n${got}`)
        }
      }
      const stats = new Map(
        [...times].map(([key, ms]) => [key, { min: Math.min(...ms), median: median(ms) }])
      )
      k.passes.push({ min: judge(stats, k.ids, "min"), median: judge(stats, k.ids, "median") })
    }
  }
  if (disagree > 0) {
    console.error(`${disagree} twin binaries print a different checksum from the Nish kernel they port`)
    process.exit(1)
  }
  const rows = built.map((k) => ({
    bench: k.bench,
    ids: k.ids,
    cmds: k.cmds,
    checksum: k.checksum,
    pooled: new Map(
      k.ids.map((id) => [id, { min: Math.min(...k.all.get(id)), median: median(k.all.get(id)) }])
    ),
    passes: k.passes,
    samples: k.all,
  }))
  return { rows, rounds, passes, rayon }
}
const twins = runParallelTwins()

/**
 * The interleaved table (`--interleaved`, `--gate`): every binary of a row and
 * a byte-identical copy of each run in one rotated order per round, so drift
 * lands on every side alike, and the widest gap between a binary and its copy
 * is the row's A-vs-A band. Each column gets a verdict against Nish; `--gate`
 * exits 1 on a row `gateRow` fails. It writes only `--out`, never
 * docs/BENCHMARKS.md.
 */
const runInterleaved = () => {
  const rows = []
  for (const bench of selected) {
    process.stderr.write(`${bench.name}: building`)
    const variants = build(bench, baseCompiler).filter((v) => v.timed || v.id === "base")
    const binaries = variants.flatMap((v) => {
      const copy = `${v.exe}-copy`
      fs.copyFileSync(v.exe, copy)
      return [
        { key: v.id, exe: v.exe },
        { key: `${v.id}-copy`, exe: copy },
      ]
    })
    process.stderr.write(" ok; running")
    const samples = new Map(binaries.map((b) => [b.key, []]))
    const reference = variants.find((v) => v.id === "c") ?? variants[0]
    let want = null
    for (let round = 0; round < opts.warmup + opts.rounds; round++) {
      for (let i = 0; i < binaries.length; i++) {
        const b = binaries[(i + round) % binaries.length]
        const t = timeOnce(b.exe)
        if (b.key === reference.id) {
          want ??= t.stdout
        }
        if (round >= opts.warmup) {
          samples.get(b.key).push(t.ms)
        }
        b.stdout = t.stdout
      }
      process.stderr.write(".")
    }
    process.stderr.write("\n")
    for (const b of binaries) {
      if (!sameOutput(b.stdout, want)) {
        fail(
          `CHECKSUM MISMATCH ${bench.name}/${b.key}:\n--- ${reference.id}\n${want}--- ${b.key}\n${b.stdout}`
        )
      }
    }
    rows.push(
      headlineRow(
        bench,
        variants.map((v) => v.id),
        samples
      )
    )
  }
  for (const k of twins?.rows ?? []) {
    rows.push(twinsRow(k.bench.name, [...k.ids, ...(k.samples.has("base") ? ["base"] : [])], k.samples))
  }
  const preamble = [
    `Interleaved: ${opts.rounds} rounds after ${opts.warmup} warm-up, each binary and a byte-identical copy in one rotated order per round; the A-vs-A band is the widest gap between a binary's median and its copy's. A ratio is Nish's median over the column's: under 1 is Nish faster.`,
    "",
    ...(twins === null
      ? []
      : [
          `The data-parallel rows pool ${twins.passes} run(s) of ${twins.rounds} rounds each (${twins.passes * twins.rounds} samples per side), as the twins' table times them.`,
          "",
        ]),
    `CPU: ${cpuModel()}, ${os.cpus().length} logical cores${pinnedTo()}; commit ${headCommit(root)}.`,
    "",
  ]
  const missing =
    twins === null && parallelRows.some((r) => r.bench.twins)
      ? ["the data-parallel rows have no twins (no rustc and no go), so they were not judged"]
      : []
  const gapsPath = path.join(root, "docs", "perf-gaps.md")
  gateReport(rows, preamble, missing, fs.existsSync(gapsPath) ? fs.readFileSync(gapsPath, "utf8") : "")
}
if (opts.interleaved) {
  runInterleaved()
}

const results = [] // { bench, variants: [{ ...variant, min, median, bytes, rss, stdout }], reference }
let mismatches = 0
for (const bench of selected) {
  process.stderr.write(`${bench.name}: building`)
  const built = build(bench)
  process.stderr.write(" ok; running")
  for (const kernel of bench.kernels ?? [null]) {
    const row = kernel === null ? bench : { ...bench, name: `${bench.name}/${kernel}` }
    const args = kernel === null ? [] : [kernel]
    const variants = built.map((v) => ({ ...v }))
    const reference = timeOnce(variants.find((v) => v.id === "c").exe, args).stdout
    for (const v of variants) {
      const timed = timeRuns(v.exe, args)
      const agrees = sameOutput(timed.stdout, reference)
      if (!agrees) {
        mismatches++
        console.error(
          `\nCHECKSUM MISMATCH ${row.name}/${v.id}:\n--- C\n${reference}--- ${v.id}\n${timed.stdout}`
        )
      }
      Object.assign(v, { ...timed, bytes: fs.statSync(v.exe).size, agrees })
      process.stderr.write(".")
    }
    results.push({ bench: row, variants, reference })
  }
  process.stderr.write("\n")
}

if (opts.validate) {
  const n = results.reduce((s, r) => s + r.variants.length, 0)
  if (mismatches) {
    console.error(`${mismatches} of ${n} binaries disagree with the C checksum`)
    process.exit(1)
  }
  console.log(
    `checksums agree: ${n} binaries over ${results.length} benchmark(s)${RUSTC ? "" : " (Rust skipped)"}${GO ? "" : " (Go skipped)"}`
  )
  for (const r of results) {
    console.log(
      `  ${r.bench.name}: ${r.reference.trim().split("\n").join(" ")}  [${r.variants.map((v) => v.id).join(", ")}]`
    )
  }
  for (const r of parallelRows) {
    console.log(`  ${r.bench.name}: ${r.seq.stdout.trim().split("\n").join(" ")}  [seq, par]`)
  }
  if (twins !== null) {
    const binaries = twins.rows.reduce((sum, r) => sum + r.ids.length, 0)
    console.log(`twins: ${binaries} binaries over ${twins.rows.length} kernel(s) print the Nish checksum`)
    for (const r of twins.rows) {
      console.log(`  ${r.bench.name}: [${r.ids.join(", ")}]`)
    }
  }
  process.exit(0)
}

// ---- Report ---------------------------------------------------------------------------------

const columns = [
  ["nish", "Nish"],
  ["c", "C `-O3`"],
  ["c-naive", "C `-O3` naive"],
  ["go", "Go"],
  ["rust", "Rust `-O3`"],
  ["rust-native", "Rust native"],
].filter(([id]) => results.some((r) => r.variants.some((v) => v.id === id)))

/** One `Nish / <language>` column per reference language that ran. */
const ratios = [
  ["go", "Nish / Go"],
  ["rust", "Nish / Rust"],
].filter(([id]) => results.some((r) => r.variants.some((v) => v.id === id)))

/** Nish's minimum over `id`'s, as `N.NNx`, or "" when either is missing. */
const ratio = (result, id) => {
  const nish = result.variants.find((v) => v.id === "nish")
  const other = result.variants.find((v) => v.id === id)
  return nish && other ? `${(nish.min / other.min).toFixed(2)}x` : ""
}

const lines = []
const cpu = cpuModel()
const commit = headCommit(root)

/**
 * Where on `main` a measurement was taken. A commit on a branch is orphaned
 * when the branch is squash-merged, so a run off `main` names the `main`
 * commit its branch grew from, and the branch commit beside it.
 */
const mainStamp = (() => {
  const git = (...args) => spawnSync("git", args, { cwd: root, encoding: "utf8" })
  if (git("merge-base", "--is-ancestor", "HEAD", "origin/main").status === 0) {
    return `commit ${commit} on \`main\``
  }
  const base = git("merge-base", "HEAD", "origin/main")
  if (base.status !== 0) {
    return `commit ${commit}`
  }
  const short = git("rev-parse", "--short", base.stdout.trim()).stdout.trim()
  return `\`main\` at ${short}, the base of the branch it was measured on (branch commit ${commit}, which a squash merge does not keep)`
})()

lines.push("# Benchmarks", "")
lines.push(
  "Generated by `node bench/run.mjs`, except the JSON section at the end, which `node bench/json-compare/run.mjs --record` writes; do not edit by hand. The programs, the rules and the analysis of every gap are in [bench/README.md](https://github.com/amritk/nish/blob/main/bench/README.md) and [docs/wp9-optimisation.md](https://github.com/amritk/nish/blob/main/docs/wp9-optimisation.md).",
  ""
)
lines.push("| | |", "| --- | --- |")
lines.push(`| Date | ${new Date().toISOString().slice(0, 10)} |`)
lines.push(`| nish | ${version(nishc.cmd, [...nishc.prefix, "--version"])} (commit ${commit}) |`)
lines.push(`| CPU | ${cpu}, ${os.cpus().length} logical cores |`)
lines.push(`| OS | ${os.platform()} ${os.release()} (${os.arch()}) |`)
lines.push(`| C | ${version(CC)} |`)
lines.push(`| Rust | ${RUSTC ? version(RUSTC) : "not installed (columns skipped)"} |`)
lines.push(`| Go | ${GO ? version(GO, ["version"]) : "not installed (columns skipped)"} |`)
lines.push(`| Node | ${process.version} |`)
lines.push(
  `| Runs | ${opts.runs} timed after ${opts.warmup} warm-up, wall time via \`process.hrtime.bigint\` around \`spawnSync\`; min and median in ms |`
)
lines.push("")

lines.push("## Wall time (ms, min / median)", "")
lines.push(
  `| Benchmark | ${columns.map(([, l]) => l).join(" | ")} | ${ratios.map(([, l]) => l).join(" | ")} |`
)
lines.push(`| --- | ${columns.map(() => "---:").join(" | ")} | ${ratios.map(() => "---:").join(" | ")} |`)
for (const r of results) {
  const cell = (id) => {
    const v = r.variants.find((x) => x.id === id)
    return v ? `${fmt(v.min)} / ${fmt(v.median)}` : ""
  }
  lines.push(
    `| ${r.bench.name} | ${columns.map(([id]) => cell(id)).join(" | ")} | ${ratios.map(([id]) => ratio(r, id)).join(" | ")} |`
  )
}
lines.push(
  "",
  "The ratio columns divide the Nish minimum by that language's minimum (Rust `-O3`, Go): 1.00x is parity, above 1.10x misses the WP9 target. Rust native is `-C target-cpu=native`; C is plain `-O3` without `-march`; Go has one optimisation level and always bounds-checks.",
  ""
)

lines.push("## Binary size (bytes, stripped)", "")
lines.push(
  "| Benchmark | Nish speed | Nish size | C `-O3` | Go | Rust `-O3` |",
  "| --- | ---: | ---: | ---: | ---: | ---: |"
)
for (const r of results) {
  const b = (id) => r.variants.find((v) => v.id === id)?.bytes.toLocaleString("en-US") ?? ""
  lines.push(`| ${r.bench.name} | ${b("nish")} | ${b("nish-size")} | ${b("c")} | ${b("go")} | ${b("rust")} |`)
}
lines.push(
  "",
  "Nish binaries link `runtime/runtime.c` statically and glibc dynamically; the Rust binaries carry `std` statically (`panic=abort`, `strip=symbols`) and the Go binaries their runtime, scheduler and garbage collector (`-ldflags=-s -w`).",
  ""
)

if (results.some((r) => r.variants.some((v) => v.rss !== null))) {
  lines.push("## Peak resident memory (KB)", "")
  lines.push(`| Benchmark | ${columns.map(([, l]) => l).join(" | ")} |`)
  lines.push(`| --- | ${columns.map(() => "---:").join(" | ")} |`)
  for (const r of results) {
    const cell = (id) => {
      const v = r.variants.find((x) => x.id === id)
      return v?.rss != null ? v.rss.toLocaleString("en-US") : ""
    }
    lines.push(`| ${r.bench.name} | ${columns.map(([id]) => cell(id)).join(" | ")} |`)
  }
  lines.push(
    "",
    "Peak RSS of one run (`ru_maxrss` from `wait4`, see `bench/rss.c`). String building used to hold every intermediate string until exit, because each `join` returns its result and the automatic arena scopes (WP6) cannot reclaim an escaping value; the call-site reclaim in `docs/wp9-optimisation.md` now frees a returned string's intermediates at the call.",
    ""
  )
}

// A run of the data-parallel kernels alone rewrites only their table, so the
// table says where it was measured; every other section keeps the machine and
// the commit in the header (`spliceSections`).
const partialNote =
  opts.only && results.length === 0
    ? ` This table alone was measured on ${new Date().toISOString().slice(0, 10)}, on ${cpu}, at ${mainStamp}, by \`node bench/run.mjs --only par\`; the rest of the file was measured on the machine in the header.`
    : ""
if (parallelRows.length > 0) {
  lines.push("## Data parallelism (ms, min / median)", "")
  lines.push(
    `Each kernel is one Nish binary, run as the loop a program writes without \`nish/threads\` (\`seq\`) and as \`parallelMapInto\` (\`par\`) on all ${os.cpus().length} logical cores, par-histogram as a scope of four tasks sharing a \`Mutex\` and par-histogram-atomic as the same scope sharing an \`AtomicI32\` per bin; the speedup is the loop's minimum over the map's. Both runs print the same checksum. The kernels are in \`bench/par-*.ts\`, and wp29 §8a reads the numbers. par-regions is what one divided region costs, and [wp20 §8e](https://github.com/amritk/nish/blob/main/docs/wp20-threads.md#8e-what-a-region-costs-and-why-it-is-not-a-goroutine) has it before and after the worker pool.${partialNote}`,
    ""
  )
  lines.push(
    "| Kernel | What | Loop | `parallelMapInto` | Speedup | Peak RSS loop / map (KB) |",
    "| --- | --- | ---: | ---: | ---: | ---: |"
  )
  for (const r of parallelRows) {
    const rss =
      r.seq.rss !== null && r.par.rss !== null
        ? `${r.seq.rss.toLocaleString("en-US")} / ${r.par.rss.toLocaleString("en-US")}`
        : ""
    lines.push(
      `| ${r.bench.name} | ${r.bench.what} | ${fmt(r.seq.min)} / ${fmt(r.seq.median)} | ${fmt(r.par.min)} / ${fmt(r.par.median)} | ${(r.seq.min / r.par.min).toFixed(2)}x | ${rss} |`
    )
  }
  lines.push("")
}

/** A column's label in the twins' tables. */
const twinLabel = (id) => TWIN_COLUMNS.find(([c]) => c === id)[1]

const TWINS_HEADING = "## Data parallelism against Rust and Go (ms, min / median)"
if (twins !== null) {
  const present = TWIN_COLUMNS.filter(([id]) => twins.rows.some((r) => r.ids.includes(id)))
  const tool = (cmd, args) => (cmd ? version(cmd, args) : "not installed (column skipped)")
  const rayonNote = twins.rayon
    ? `Rayon ${twins.rayon.version}, built by cargo with the same profile`
    : "Rayon not built (no cargo, or crates.io out of reach: column skipped)"
  const n = twins.passes
  lines.push(TWINS_HEADING, "")
  lines.push(
    `Five of the kernels above, each ported to Rust and to Go with the same work, the same sizes and the same checksum: every binary below printed the Nish \`par\` run's output (numeric tokens to 1e-9 relative; the n-body energies agree to the last bit). The Rust twins run on \`std::thread::scope\` (\`bench/par-<kernel>.rs\`) and on Rayon's pool (\`bench/par-<kernel>-rayon.rs\`), the Go twins on goroutines and a \`sync.WaitGroup\` (\`bench/par-<kernel>.go\`). The map twins cut the array into one contiguous chunk per thread, the first on the calling thread, as Nish's partitioner did until it began cutting up to eight pieces per thread that the threads claim as they finish ([Scheduling a divided region](#scheduling-a-divided-region)); Rayon splits adaptively. par-histogram takes the lock once per value in every language, Nish's \`Mutex\`, Rust's \`std::sync::Mutex\` and Go's \`sync.Mutex\`, kept deliberately as a comparison of a contended lock. par-histogram-atomic bins the same values into an \`AtomicI32\` per bin, one sequentially consistent add per value in every language, Nish's \`add\`, Rust's \`AtomicI32::fetch_add\` with \`SeqCst\` and Go's \`atomic.Int32.Add\`: the same contention on sixteen bins without the lock. The version that avoids the contention, a local tally and one \`add\` per bin, is \`examples/histogram-atomic.ts\` ([the threads guide's atomics section](guide/using-nish/threads.md#counting-without-a-lock-atomici32-and-atomici64)).`,
    "",
    `**The same work, not the same checks or the same build.** Nish builds with its default checks: every integer operation that can overflow and every index it cannot prove in range is checked (\`nish_panic_overflow\` and \`nish_panic_index\` are reached from par-histogram's \`binStream\`, for one). The Rust twins build as \`--release\` does, with bounds checks and without overflow checks; Go checks bounds and not overflow. And Nish's \`--profile speed\` links with LTO, where neither Rust build does, which gives Nish a small edge. In par-nbody each Nish probe reaches the bodies through class references, where the twins index a contiguous array of structs, which slightly favours Rust and Go.`,
    "",
    `**How it is timed.** Every binary divides over ${THREADS} threads, the count Nish's runtime chooses on this machine: \`NISH_NUM_THREADS\`, \`RAYON_NUM_THREADS\`, \`GOMAXPROCS\` and \`PAR_THREADS\` (read by the scope twins) are all set to it. The comparison is run ${n} time(s), minutes apart, each run ${twins.rounds} interleaved rounds after ${opts.warmup} warm-up: in each round every binary and a byte-identical copy of it run once, in an order rotated by one per round. The times below are process wall time, min / median in ms over every round of every run. In each run, and separately for the minimum and the median, Nish is divided by the fastest other column on that statistic, and the band is the larger of the gaps between Nish and its copy and between that column and its copy. A ratio reads as faster or slower only outside the band, and within ${(BAND_EDGE * 100).toFixed(1)}% of its edge as at the edge. The reading takes every run together: runs that fall on both sides of the band make no claim. The Nish column is the \`par\` run of the table above, timed again here beside seven other binaries rather than in that table's alternation with its loop, so the two tables' Nish figures differ by about as much as this machine moves between runs: compare within a table, not across.`,
    "",
    `Measured on ${new Date().toISOString().slice(0, 10)}, on ${cpu}, ${os.cpus().length} logical cores, ${THREADS} threads, ${os.platform()} ${os.release()}, by \`node bench/run.mjs --only par\` at ${mainStamp}. ${version(nishc.cmd, [...nishc.prefix, "--version"])}; ${tool(RUSTC)}; ${rayonNote}; ${tool(GO, ["version"])}.`,
    ""
  )
  lines.push(
    `| Kernel | ${present.map(([, l]) => l).join(" | ")} | Nish / fastest, min, over ${n} run(s) | Nish / fastest, median | Reading, min | Reading, median |`,
    `| --- | ${present.map(() => "---:").join(" | ")} | ---: | ---: | --- | --- |`
  )
  for (const r of twins.rows) {
    const cell = (id) => {
      const v = r.pooled.get(id)
      return v ? `${fmt(v.min)} / ${fmt(v.median)}` : ""
    }
    const onMin = r.passes.map((p) => p.min)
    const onMedian = r.passes.map((p) => p.median)
    lines.push(
      `| ${r.bench.name} | ${present.map(([id]) => cell(id)).join(" | ")} | ${spreadOf(onMin)} | ${spreadOf(onMedian)} | ${readAcross(onMin)} | ${readAcross(onMedian)} |`
    )
  }
  lines.push(
    "",
    "Each run on its own: the fastest other column on each statistic, Nish over it, and that row's band.",
    "",
    "| Kernel | Run | Fastest, min | Nish / it | Band | Fastest, median | Nish / it | Band |",
    "| --- | ---: | --- | ---: | ---: | --- | ---: | ---: |"
  )
  for (const r of twins.rows) {
    r.passes.forEach((p, i) => {
      lines.push(
        `| ${r.bench.name} | ${i + 1} | ${twinLabel(p.min.fastest)} | ${times3(p.min.ratio)} | ${pct1(p.min.band)} | ${twinLabel(p.median.fastest)} | ${times3(p.median.ratio)} | ${pct1(p.median.band)} |`
      )
    })
  }
  lines.push(
    "",
    `Rust flags: \`${SPEED.join(" ")} --edition 2021\`, without LTO; the native columns add \`-C target-cpu=native\` (Rayon through \`RUSTFLAGS\`), which Nish's \`--profile speed\` has no counterpart of (no \`-march\`). Go: \`go build -trimpath -ldflags=-s -w\`. bench/README.md says what each kernel measures and, where Nish loses, what has been measured of why.`,
    "",
    "The Checksums and Commands sections below are written by a full run, which `--only par` leaves as they were, so a kernel added since the last full run is missing there. Every binary of this table printed its kernel's checksum, and was built so:",
    ""
  )
  for (const r of twins.rows) {
    lines.push(`- **${r.bench.name}**: \`${r.checksum.trim().split("\n").join(" ")}\``, "", "  ```")
    for (const cmd of r.cmds) {
      lines.push(`  ${cmd}`)
    }
    lines.push("  ```", "")
  }
}

if (mapLines.length > 0) {
  lines.push("## Map and Set (WP32)", "")
  lines.push(
    `Each workload is timed by the program around the workload alone, not as process wall time, and every column is its own process, the columns taking turns round by round: ${opts.runs} timed runs after ${opts.warmup} warm-up, min / median in ms. The workloads are [docs/wp32-map.md](https://github.com/amritk/nish/blob/main/docs/wp32-map.md) §2's, over the same keys, and every program prints checksum lines \`bench/map-node.mjs\` prints from Node's \`Map\`. \`unordered\` is the S1 prototype with keys and values in the buckets, the layout the language does not ship; the ratios divide minimums. The programs are built with \`nish bench/<name>.ts --link <exe> --profile speed\`, and bench/README.md describes them; §10 of the note reads the numbers.`,
    ""
  )
  lines.push(...mapLines)
}

lines.push("## Checksums", "")
lines.push(
  "Every binary of a benchmark printed the same output (numeric tokens compared to 1e-9 relative):",
  ""
)
for (const r of results) {
  lines.push(`- **${r.bench.name}** (${r.bench.what}): \`${r.reference.trim().split("\n").join(" ")}\``)
}
for (const r of parallelRows) {
  lines.push(`- **${r.bench.name}** (loop and map): \`${r.seq.stdout.trim().split("\n").join(" ")}\``)
}
lines.push("")

lines.push("## Commands", "")
lines.push(
  "Sources are copied to `build/bench/src/` (with the size substituted when `--n` is given) and built from the repository root:",
  ""
)
for (const r of results) {
  lines.push(`### ${r.bench.name}`, "", "```")
  for (const v of r.variants) {
    lines.push(v.cmd)
  }
  lines.push("```", "")
}
for (const r of parallelRows) {
  lines.push(`### ${r.bench.name}`, "", "```", r.cmd, "```", "")
}
lines.push(
  "Rust flags: `-C opt-level=3 -C panic=abort -C codegen-units=1 -C strip=symbols`, plus `-C target-cpu=native` for the native column. Go has no optimisation level to choose: `-trimpath` and `-ldflags=-s -w` only strip the binary. `nish --link` runs `scripts/build.sh --profile speed` (`clang -O3 -flto` with section GC and stripping; see the README) over the module and `runtime/runtime.c`.",
  ""
)

// A section another script writes, between `<!-- name:begin -->` and
// `<!-- name:end -->` (bench/json-compare/run.mjs --record's), is carried over
// from the file this one replaces, so that rewriting the rest does not drop it.
const kept = fs.existsSync(opts.out)
  ? [...fs.readFileSync(opts.out, "utf8").matchAll(/<!-- ([a-z-]+):begin -->[\s\S]*?<!-- \1:end -->/g)].map(
      (m) => m[0]
    )
  : []
for (const section of kept) {
  lines.push(section, "")
}

/**
 * The `## ` sections of a report, in order, each as the heading line and the
 * lines up to the next heading; the lines before the first heading are keyed "".
 */
const sectionsOf = (text) => {
  const sections = []
  for (const line of text.split("\n")) {
    if (line.startsWith("## ") || sections.length === 0) {
      sections.push({ heading: line.startsWith("## ") ? line : "", lines: [] })
    }
    sections[sections.length - 1].lines.push(line)
  }
  return sections
}

/**
 * A run of the data-parallel kernels alone (`--only par`) writes their table
 * into the existing report and leaves every other section as it was, byte for
 * byte, because a table measured on another day, or another machine, is not
 * this run's to replace. A subset of the kernels, or a report with no such
 * table, writes nothing. Any run that measured the benchmark tables rewrites
 * the report whole, carrying the marked sections over (`kept`, above).
 */
const spliceSections = (oldText, newText, headings) => {
  const fresh = new Map(sectionsOf(newText).map((s) => [s.heading, s.lines]))
  const old = sectionsOf(oldText)
  const had = new Set(old.map((s) => s.heading))
  return old
    .flatMap((s) => {
      const own = headings.includes(s.heading) && fresh.has(s.heading) ? fresh.get(s.heading) : s.lines
      // A heading the report does not have yet goes in after the one listed
      // before it, so the first `--only par` run that measures the twins puts
      // their table under the data-parallel one.
      const added = headings
        .filter((h, i) => i > 0 && headings[i - 1] === s.heading && !had.has(h) && fresh.has(h))
        .flatMap((h) => fresh.get(h))
      return [...own, ...added]
    })
    .join("\n")
}

fs.mkdirSync(path.dirname(opts.out), { recursive: true })
const PARALLEL_HEADING = "## Data parallelism (ms, min / median)"
// Whether the report on disk was rewritten, for the summary's last line: a
// partial run that measured no whole table leaves it as it was.
let wrote = true
if (opts.only && results.length === 0) {
  const old = fs.existsSync(opts.out) ? fs.readFileSync(opts.out, "utf8") : ""
  wrote =
    parallelRows.length === PARALLEL.length &&
    sectionsOf(old).some((section) => section.heading === PARALLEL_HEADING)
  if (wrote) {
    // The twins' table is replaced only when this run measured it, so a
    // machine without rustc or go keeps the one the report has.
    const headings = twins !== null ? [PARALLEL_HEADING, TWINS_HEADING] : [PARALLEL_HEADING]
    fs.writeFileSync(opts.out, spliceSections(old, lines.join("\n"), headings))
  }
} else {
  fs.writeFileSync(opts.out, lines.join("\n"))
}

// Console summary.
console.log(
  `\n${"benchmark".padEnd(10)} ${columns.map(([, l]) => l.replace(/`/g, "").padStart(18)).join("")}${ratios.map(([, l]) => l.replace("Nish", "nish").padStart(20)).join("")}`
)
for (const r of results) {
  const cell = (id) => {
    const v = r.variants.find((x) => x.id === id)
    return (v ? `${fmt(v.min)}/${fmt(v.median)}` : "-").padStart(18)
  }
  console.log(
    `${r.bench.name.padEnd(10)} ${columns.map(([id]) => cell(id)).join("")}${ratios.map(([id]) => (ratio(r, id) || "-").padStart(20)).join("")}`
  )
}
for (const r of parallelRows) {
  console.log(
    `${r.bench.name.padEnd(14)} loop ${fmt(r.seq.min)}/${fmt(r.seq.median)}  map ${fmt(r.par.min)}/${fmt(r.par.median)}  ${(r.seq.min / r.par.min).toFixed(2)}x`
  )
}
for (const r of twins?.rows ?? []) {
  const onMin = r.passes.map((p) => p.min)
  const onMedian = r.passes.map((p) => p.median)
  console.log(
    `${r.bench.name.padEnd(14)} min ${spreadOf(onMin)}: ${readAcross(onMin).replace(/\*/g, "")}; median ${spreadOf(onMedian)}: ${readAcross(onMedian).replace(/\*/g, "")}`
  )
}
console.log(
  wrote
    ? `\nwrote ${path.relative(root, opts.out)}`
    : `\nleft ${path.relative(root, opts.out)} unchanged: only a run of every data-parallel kernel alone rewrites its table, into a report that has one`
)
if (mismatches) {
  console.error(`${mismatches} checksum mismatch(es); the table is not trustworthy`)
  process.exit(1)
}
