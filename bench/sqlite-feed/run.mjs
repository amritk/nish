// The twelve-dollar server challenge's `GET /feed`, read the way the contest
// submission `nish-std-amritk` reads it (main.ts): its own `Cursor.record`
// copies into `Rec` (`before`) against the same answer written from records
// read in place by `Cursor.withRecord` (`after`), on the challenge's seeded
// database and on a copy whose 40 newest bodies spill to overflow pages.
//
//   npm run build && node bench/sqlite-feed/run.mjs [--validate] [--rounds N] [--compiler <nish>]
//     --validate  nothing is timed: each database's two answers must be the
//                 same bytes (main.ts `check`), the answer must be the one the
//                 challenge's reference query gives (SPEC.md, run by
//                 node:sqlite and compared as parsed JSON), and both forms must
//                 print the same rows, checksum and length at small counts
//     --rounds N  timed rounds, rounded up to an even number (default 12),
//                 after one uncounted warm-up round
//
// main.ts is built with `--link` (the speed profile) and copied byte for
// byte; each round runs every workload on the build and on its copy, in an
// order that rotates by round. The copy's difference from the build is the
// noise band: a difference between the forms inside it is one this machine
// cannot see. The report is ns per feed, min, median and interquartile range
// over the rounds.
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
import path from "node:path"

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
const argv = nishc.rest
for (let i = 2; i < argv.length; i++) {
  if (argv[i] === "--rounds") {
    rounds = Number(argv[++i])
  } else if (argv[i] === "--validate") {
    validate = true
  } else {
    fail(`unknown argument ${argv[i]}`)
  }
}
if (!Number.isInteger(rounds) || rounds < 1) {
  fail("--rounds takes a positive integer")
}
rounds += rounds % 2

const run = (cmd, args, what) => {
  const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 })
  if (r.status !== 0) {
    fail(`${what} failed (exit ${r.status})\n${r.stdout}${r.stderr}`)
  }
  return r.stdout
}

fs.mkdirSync(outDir, { recursive: true })
const exe = path.join(outDir, "nish")
const copy = path.join(outDir, "nish-copy")
const seeder = path.join(outDir, "seeder")
for (const f of [exe, copy]) {
  fs.rmSync(f, { force: true })
}
const ir = `${exe}.ir`
fs.rmSync(ir, { recursive: true, force: true })
run(
  nishc.cmd,
  compileArgv(nishc, [path.join(here, "main.ts"), "-o", `${ir}${path.sep}`, "--link", exe]),
  "the Nish build"
)
fs.copyFileSync(exe, copy)
if (!fs.readFileSync(exe).equals(fs.readFileSync(copy))) {
  fail("nish-copy is not byte-identical to nish")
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

if (validate) {
  for (const file of [db, overflowDb]) {
    const name = path.basename(file)
    console.log(`${name}: ${run(exe, ["check", file, "1"], `check ${name}`).trim()}`)
    const r = spawnSync(exe, ["print", file, "1"], { cwd: root, maxBuffer: 1 << 26 })
    if (r.status !== 0) {
      fail(`print ${name} failed (exit ${r.status})`)
    }
    const got = JSON.stringify(JSON.parse(r.stdout.toString("utf8")))
    const ref = JSON.stringify(reference(file))
    if (got !== ref) {
      fail(`${name}: the answer is not the reference query's`)
    }
    console.log(`${name}: ${r.stdout.length} bytes, the reference query's feed`)
  }
  const seen = new Map()
  for (const w of WORKLOADS) {
    const answers = [exe, copy].map((bin) => runOnce(bin, w).answer)
    if (answers[0] !== answers[1]) {
      fail(`${w.name}: the build and its copy disagree: ${answers.join(" / ")}`)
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

const bins = [exe, copy]
const labels = ["nish", "nish copy"]
const times = WORKLOADS.map(() => bins.map(() => []))
const answers = new Map()
for (let round = 0; round <= rounds; round++) {
  // Workloads in order, the two binaries alternating which goes first.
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
console.log(`bench/sqlite-feed: ${rounds} rounds after a warm-up, ns per feed (20 posts)`)
console.log("workload          side       count      min   median      IQR")
for (const [wi, w] of WORKLOADS.entries()) {
  for (const [k, label] of labels.entries()) {
    const xs = times[wi][k]
    console.log(
      `${w.name.padEnd(17)} ${label.padEnd(10)} ${String(w.count).padStart(5)} ${fmt(Math.min(...xs)).padStart(8)} ${fmt(median(xs)).padStart(8)} ${fmt(iqr(xs)).padStart(8)}`
    )
  }
}
console.log("")
console.log("form              after/before   noise band (copy/build, before; after)")
for (const shape of ["feed", "overflow"]) {
  const b = WORKLOADS.findIndex((w) => w.name === `${shape}-before`)
  const a = WORKLOADS.findIndex((w) => w.name === `${shape}-after`)
  const ratio = median(times[a][0]) / median(times[b][0])
  const noise = (wi) => (median(times[wi][1]) / median(times[wi][0]) - 1) * 100
  console.log(
    `${shape.padEnd(17)} ${ratio.toFixed(3).padStart(12)}   ${noise(b) >= 0 ? "+" : ""}${noise(b).toFixed(1)}%; ${noise(a) >= 0 ? "+" : ""}${noise(a).toFixed(1)}%`
  )
}
for (const [key, a] of answers) {
  console.log(`${key}: ${a}`)
}
