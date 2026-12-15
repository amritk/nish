// The twelve-dollar server challenge's `GET /feed`, read the way the contest
// submission `nish-std-amritk` reads it (main.ts): its own `Cursor.record`
// copies into `Rec` (`before`) against the same answer written from records
// read in place by `Cursor.withRecord` (`after`), on the challenge's seeded
// database and on a copy whose 40 newest bodies spill to overflow pages.
//
//   npm run build && node bench/sqlite-feed/run.mjs [--validate] [--rounds N] [--cpu <cpu>] [--compiler <nish>] [--base <nish>]
//     --validate  nothing is timed: each database's two answers must be the
//                 same bytes (main.ts `check`), the answer must be the one the
//                 challenge's reference query gives (SPEC.md, run by
//                 node:sqlite and compared as parsed JSON), and both forms must
//                 print the same rows, checksum and length at small counts
//     --rounds N  timed rounds, rounded up to a multiple of the binaries so
//                 each goes first equally often (default 12), after one
//                 uncounted warm-up round
//     --cpu <cpu> passed to every build (`--cpu x86-64-v3` is how the records
//                 in docs/BENCHMARKS.md were taken)
//     --base <nish>  also build the bench with this compiler, another
//                 checkout's (say `main`'s), and time it in the same rounds.
//                 The base side is that checkout's own bench/sqlite-feed
//                 sources, built by its compiler, which links the runtime of
//                 its own checkout: a change to the bench's .ts, to std/ or
//                 src/, or to runtime/ is each timed against main with
//                 --base alone. The checkout is the nearest directory above
//                 the compiler that holds bench/sqlite-feed/main.ts. Before
//                 anything is timed, the base's answer must be the build's
//                 byte for byte on each database (main.ts `print`, the
//                 `after` form) and each side's two forms each other's (main.ts
//                 `check`), so both forms of both sides write the same bytes
//
// main.ts is built with `--link` (the speed profile) and copied byte for
// byte; each round runs every workload on the build and on its copy, in an
// order that rotates by round. The copy's difference from the build is the
// noise band: a difference between the forms inside it is one this machine
// cannot see. With --base, the copy is the base's and the band is the base
// against its own byte-identical copy. The report is ns per feed, min, median
// and interquartile range over the rounds, under a header naming the CPU and
// each checkout's commit.
//
// The database is the challenge's schema.sql (bench/sqlite/schema.sql) filled
// by bench/sqlite/twin.c's `seed`, the challenge's generator ported, with its
// fixed seed 42 and sizes (50,000 users, 500,000 posts, 2,000,000 likes), in
// WAL mode: the database bench/sqlite times. It is made once in
// build/bench/sqlite-feed/ and made again when schema.sql, twin.c or
// sqlite3.c changes. `overflow.db` is a copy that main.ts `widen` has given
// 40 bodies of 6,000 to 24,000 bytes, the 20 the feed reads among them.
//
// `reference`'s query is SPEC.md's post object with the feed's order and limit,
// from the twelve-dollar server challenge
// (https://github.com/arjaythedev/twelve-dollar-server-challenge).
// Copyright (c) 2026 arjaythedev and the challenge contributors. MIT License;
// see bench/sqlite/LICENSE.md.
import { createHash } from "node:crypto"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

import { resolveSeed } from "../../tests/self/seed.js"
import { compileArgv, compilerFrom } from "../compiler.mjs"

const root = path.resolve(import.meta.dirname, "..", "..")
const here = path.join(root, "bench", "sqlite-feed")
const sqliteBench = path.join(root, "bench", "sqlite")
const sqliteDir = path.join(root, "runtime", "sqlite")
const outDir = path.join(root, "build", "bench", "sqlite-feed")
const nishc = compilerFrom(process.argv)

const fail = (msg) => {
  console.error(`bench/sqlite-feed/run.mjs: ${msg}`)
  process.exit(2)
}

let rounds = 12
let validate = false
let cpu = null
let baseSpec = null
const argv = nishc.rest
for (let i = 2; i < argv.length; i++) {
  if (argv[i] === "--rounds") {
    rounds = Number(argv[++i])
  } else if (argv[i] === "--cpu" && argv[i + 1] !== undefined) {
    cpu = argv[++i]
  } else if (argv[i] === "--base" && argv[i + 1] !== undefined) {
    baseSpec = path.resolve(argv[++i])
  } else if (argv[i] === "--validate") {
    validate = true
  } else {
    fail(`unknown argument ${argv[i]}`)
  }
}
if (!Number.isInteger(rounds) || rounds < 1) {
  fail("--rounds takes a positive integer")
}

const run = (cmd, args, what) => {
  const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 })
  if (r.status !== 0) {
    fail(`${what} failed (exit ${r.status})\n${r.stdout}${r.stderr}`)
  }
  return r.stdout
}

/** The checkout `compiler` (a path) sits in: the nearest directory above it with this bench. */
const checkoutOf = (compiler) => {
  for (let dir = path.dirname(compiler); ; dir = path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, "bench", "sqlite-feed", "main.ts"))) {
      return dir
    }
    if (path.dirname(dir) === dir) {
      return null
    }
  }
}

fs.mkdirSync(outDir, { recursive: true })
const exe = path.join(outDir, "nish")
const base = path.join(outDir, "nish-base")
// The binary the band copies: the base with --base, else the build.
const banded = baseSpec === null ? exe : base
const copy = path.join(outDir, baseSpec === null ? "nish-copy" : "nish-base-copy")
const seeder = path.join(outDir, "seeder")
for (const f of [exe, base, path.join(outDir, "nish-copy"), path.join(outDir, "nish-base-copy")]) {
  fs.rmSync(f, { force: true })
  fs.rmSync(`${f}.ir`, { recursive: true, force: true })
}
/** Build `checkout`'s bench/sqlite-feed/main.ts with `compiler` into `bin`. */
const build = (compiler, checkout, bin, what) =>
  run(
    compiler.cmd,
    compileArgv(compiler, [
      path.join(checkout, "bench", "sqlite-feed", "main.ts"),
      "-o",
      `${bin}.ir${path.sep}`,
      "--link",
      bin,
      ...(cpu === null ? [] : ["--cpu", cpu]),
    ]),
    what
  )
build(nishc, root, exe, "the Nish build")
let baseRoot = null
if (baseSpec !== null) {
  const baseCompiler = resolveSeed(baseSpec)
  if (baseCompiler.error !== undefined) {
    fail(`--base: ${baseCompiler.error}`)
  }
  baseRoot = checkoutOf(baseSpec)
  if (baseRoot === null) {
    fail(`--base: no directory above ${baseSpec} holds bench/sqlite-feed/main.ts`)
  }
  build(baseCompiler, baseRoot, base, "the base build")
}
fs.copyFileSync(banded, copy)
if (!fs.readFileSync(banded).equals(fs.readFileSync(copy))) {
  fail(`${path.basename(copy)} is not byte-identical to ${path.basename(banded)}`)
}

// The seeder: bench/sqlite's twin.c on SQLite as a build without --threads
// has it. Only its `seed` runs, and it is not timed.
const cc = process.env.CC || "clang"
const SEED_FLAGS = [
  "-O2",
  "-DNDEBUG",
  "-DSQLITE_THREADSAFE=0",
  "-DSQLITE_OMIT_LOAD_EXTENSION",
  "-I",
  sqliteDir,
]
const schema = path.join(sqliteBench, "schema.sql")
const hash = createHash("sha256")
// main.ts holds WIDEN_SQL, which makes overflow.db from feed.db.
for (const f of [
  schema,
  path.join(sqliteBench, "twin.c"),
  path.join(sqliteDir, "sqlite3.c"),
  path.join(here, "main.ts"),
]) {
  hash.update(fs.readFileSync(f))
}
hash.update([cc, ...SEED_FLAGS].join(" "))
const want = hash.digest("hex")
const db = path.join(outDir, "feed.db")
const overflowDb = path.join(outDir, "overflow.db")
const stamp = path.join(outDir, "feed.db.stamp")
if (
  !fs.existsSync(db) ||
  !fs.existsSync(overflowDb) ||
  !fs.existsSync(stamp) ||
  fs.readFileSync(stamp, "utf8") !== want
) {
  for (const f of [db, overflowDb, stamp]) {
    for (const g of [f, `${f}-wal`, `${f}-shm`]) {
      fs.rmSync(g, { force: true })
    }
  }
  const objects = []
  for (const src of [path.join(sqliteDir, "sqlite3.c"), path.join(sqliteBench, "twin.c")]) {
    const obj = path.join(outDir, `seeder-${path.basename(src, ".c")}.o`)
    run(cc, [...SEED_FLAGS, "-c", src, "-o", obj], `${cc} ${path.basename(src)}`)
    objects.push(obj)
  }
  run(cc, [...objects, "-lm", "-o", seeder], `${cc} seeder`)
  process.stdout.write(run(seeder, ["seed", db, schema], "the seed"))
  // The seed checkpoints and closes, so the main file is the whole database.
  fs.copyFileSync(db, overflowDb)
  process.stdout.write(run(exe, ["widen", overflowDb, "0"], "widen"))
  fs.writeFileSync(stamp, want)
}

const WORKLOADS = [
  { name: "feed-before", mode: "before", db, count: validate ? 50 : 20000 },
  { name: "feed-after", mode: "after", db, count: validate ? 50 : 20000, same: "feed-before" },
  { name: "overflow-before", mode: "before", db: overflowDb, count: validate ? 20 : 1000 },
  {
    name: "overflow-after",
    mode: "after",
    db: overflowDb,
    count: validate ? 20 : 1000,
    same: "overflow-before",
  },
]
const LINE = /^rows (\d+) checksum (\d+) failed (\d+) count (\d+) ns (\d+) bytes (\d+)\n$/
/** One run of `bin` on workload `w`: what it wrote, and its ns per feed. */
const runOnce = (bin, w) => {
  const out = run(bin, [w.mode, w.db, String(w.count)], `${path.basename(bin)} ${w.name}`)
  const m = LINE.exec(out)
  if (m === null) {
    fail(`${w.name}: cannot read ${JSON.stringify(out)}`)
  }
  if (m[3] !== "0") {
    fail(`${w.name}: ${m[3]} of ${m[4]} feeds failed`)
  }
  return { answer: `rows ${m[1]} checksum ${m[2]} bytes ${m[6]}`, ns: Number(m[5]) / w.count }
}

/**
 * The feed SPEC.md's reference query answers on `file`, as node:sqlite reads
 * it: the post object's query with the feed's order and limit.
 */
const reference = (file) => {
  const { DatabaseSync } = process.getBuiltinModule("node:sqlite")
  const d = new DatabaseSync(file, { readOnly: true })
  try {
    const posts = d
      .prepare(
        "SELECT p.id, p.body, p.created_at, u.username AS author, " +
          "(SELECT count(*) FROM likes l WHERE l.post_id = p.id) AS like_count " +
          "FROM posts p JOIN users u ON u.id = p.user_id ORDER BY p.created_at DESC, p.id DESC LIMIT 20"
      )
      .all()
    return { posts: posts.map((p) => ({ ...p })) }
  } finally {
    d.close()
  }
}

/** What `bin print file 1` writes: one feed's bytes in the `after` form. */
const printed = (bin, file) => {
  const r = spawnSync(bin, ["print", file, "1"], { cwd: root, maxBuffer: 1 << 26, timeout: 600000 })
  if (r.status !== 0) {
    fail(`${path.basename(bin)} print ${path.basename(file)} failed (exit ${r.status})`)
  }
  return r.stdout
}

// Index 0 is the build; then the banded binary (the base, with --base) and its copy.
const bins = baseSpec === null ? [exe, copy] : [exe, base, copy]
const labels = baseSpec === null ? ["build", "build copy"] : ["build", "base", "base copy"]

if (baseSpec !== null) {
  // The base's `after` bytes are the build's, and its `before` bytes its
  // `after` bytes (`check`), on each database: every form writes the same feed.
  for (const file of [db, overflowDb]) {
    const name = path.basename(file)
    const ours = printed(exe, file)
    const theirs = printed(base, file)
    if (!theirs.equals(ours)) {
      let k = 0
      while (k < theirs.length && k < ours.length && theirs[k] === ours[k]) {
        k++
      }
      fail(
        `${name}, after: the base wrote ${theirs.length} bytes and the build ${ours.length}, differing at byte ${k}`
      )
    }
    for (const [bin, side] of [
      [exe, "build"],
      [base, "base"],
    ]) {
      const c = spawnSync(bin, ["check", file, "1"], { cwd: root, encoding: "utf8", timeout: 600000 })
      if (c.status !== 0) {
        fail(`${name}, before: the ${side}'s before and after differ: ${c.stdout.trim()}${c.stderr}`)
      }
    }
    console.log(`${name}: the base writes the build's ${ours.length} bytes in both forms`)
  }
}

if (validate) {
  for (const file of [db, overflowDb]) {
    const name = path.basename(file)
    console.log(`${name}: ${run(exe, ["check", file, "1"], `check ${name}`).trim()}`)
    const bytes = printed(exe, file)
    const got = JSON.stringify(JSON.parse(bytes.toString("utf8")))
    const ref = JSON.stringify(reference(file))
    if (got !== ref) {
      fail(`${name}: the answer is not the reference query's`)
    }
    console.log(`${name}: ${bytes.length} bytes, the reference query's feed`)
  }
  const seen = new Map()
  for (const w of WORKLOADS) {
    const answers = bins.map((bin) => runOnce(bin, w).answer)
    if (answers.some((a) => a !== answers[0])) {
      fail(`${w.name}: ${labels.join(", ")} disagree: ${answers.join(" / ")}`)
    }
    if (w.same !== undefined && answers[0] !== seen.get(w.same)) {
      fail(`${w.name} printed ${answers[0]}, not ${w.same}'s ${seen.get(w.same)}`)
    }
    seen.set(w.name, answers[0])
    console.log(`${w.name}: ${answers[0]}`)
  }
  console.log("bench/sqlite-feed: valid")
  process.exit(0)
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b)
  const mid = s.length >> 1
  return s.length % 2 === 1 ? s[mid] : (s[mid - 1] + s[mid]) / 2
}
/** The interquartile range, quartiles by linear interpolation. */
const iqr = (xs) => {
  const s = [...xs].sort((a, b) => a - b)
  const at = (q) => {
    const i = q * (s.length - 1)
    const lo = Math.floor(i)
    return s[lo] + (s[Math.min(lo + 1, s.length - 1)] - s[lo]) * (i - lo)
  }
  return at(0.75) - at(0.25)
}

/** `checkout`'s commit, marked when its tracked files differ from it. */
const commitOf = (checkout) => {
  const git = (args) => spawnSync("git", ["-C", checkout, ...args], { encoding: "utf8", timeout: 60000 })
  const head = git(["rev-parse", "--short=8", "HEAD"])
  if (head.status !== 0) {
    return "(not a git checkout)"
  }
  const changed = git(["status", "--porcelain", "--untracked-files=no"]).stdout.trim() !== ""
  return `${head.stdout.trim()}${changed ? " with uncommitted changes" : ""}`
}

const times = WORKLOADS.map(() => bins.map(() => []))
const answers = new Map()
// Round 0 warms every binary and is not counted. The order turns each round,
// and the timed rounds are a multiple of the binaries, so each goes first
// equally often.
const timed = Math.ceil(rounds / bins.length) * bins.length
for (let round = 0; round <= timed; round++) {
  for (const [wi, w] of WORKLOADS.entries()) {
    for (let j = 0; j < bins.length; j++) {
      const k = (j + round) % bins.length
      const r = runOnce(bins[k], w)
      const key = w.same ?? w.name
      if (answers.has(key) && answers.get(key) !== r.answer) {
        fail(`${w.name} on ${labels[k]} printed ${r.answer}, not ${answers.get(key)}`)
      }
      answers.set(key, r.answer)
      if (round > 0) {
        times[wi][k].push(r.ns)
      }
    }
  }
}

const fmt = (ns) => (ns >= 10000 ? ns.toFixed(0) : ns.toFixed(1))
const pct = (x) => `${x >= 0 ? "+" : ""}${(x * 100).toFixed(1)}%`
console.log(
  `bench/sqlite-feed: ${timed} rounds after a warm-up, ns per feed (20 posts)${cpu === null ? "" : `, --cpu ${cpu}`}`
)
console.log(`cpu: ${os.cpus()[0]?.model.trim() ?? "unknown"}`)
console.log(`build: ${commitOf(root)} (${root})`)
if (baseRoot !== null) {
  console.log(`base:  ${commitOf(baseRoot)} (${baseRoot})`)
}
console.log("")
console.log("database     form    side        count      min   median      IQR")
for (const [wi, w] of WORKLOADS.entries()) {
  for (const [k, label] of labels.entries()) {
    const xs = times[wi][k]
    console.log(
      `${path.basename(w.db).padEnd(12)} ${w.mode.padEnd(7)} ${label.padEnd(10)} ${String(w.count).padStart(6)} ${fmt(Math.min(...xs)).padStart(8)} ${fmt(median(xs)).padStart(8)} ${fmt(iqr(xs)).padStart(8)}`
    )
  }
}
console.log("")
// The band: the banded binary's copy against it, by min and by median.
const band = (wi, f) => f(times[wi][bins.length - 1]) / f(times[wi][bins.length - 2]) - 1
const min = (xs) => Math.min(...xs)
if (baseSpec === null) {
  console.log("database     after/before (median)   noise band, copy/build (before; after, median)")
  for (const file of [db, overflowDb]) {
    const b = WORKLOADS.findIndex((w) => w.db === file && w.mode === "before")
    const a = WORKLOADS.findIndex((w) => w.db === file && w.mode === "after")
    const ratio = median(times[a][0]) / median(times[b][0])
    console.log(
      `${path.basename(file).padEnd(12)} ${ratio.toFixed(3).padStart(20)}   ${pct(band(b, median))}; ${pct(band(a, median))}`
    )
  }
} else {
  console.log("database     form    build/base: min   median    band, base copy/base: min   median")
  for (const [wi, w] of WORKLOADS.entries()) {
    const change = (f) => pct(f(times[wi][0]) / f(times[wi][1]) - 1)
    console.log(
      `${path.basename(w.db).padEnd(12)} ${w.mode.padEnd(7)} ${change(min).padStart(15)} ${change(median).padStart(8)} ${pct(band(wi, min)).padStart(29)} ${pct(band(wi, median)).padStart(8)}`
    )
  }
}
for (const [key, a] of answers) {
  console.log(`${key}: ${a}`)
}
