// What `nish/sqlite` adds to a call of SQLite, on the twelve-dollar server
// challenge's schema and queries: the same loop through the module (main.ts),
// through SQLite's own C API (twin.c) and through rusqlite (twin.rs), on the
// same database, and how much of a difference this machine can see at all.
// feed-cursor-walk's and walk-seek-random's twin is twin-cursor.c, which
// calls SQLite's B-tree functions directly, as the module's adapter does,
// without the adapter.
//
//   npm run build && node bench/sqlite/run.mjs [--validate | --instructions] [--rounds N] [--no-rust] [--variant V | --base REV] [--only W,...] [--cpu V] [--compiler <nish>]
//     --validate  one run of each side at small counts: rows, checksums and
//                 failures must agree, nothing is timed
//     --instructions
//                 feed's instructions per call under valgrind's cachegrind
//                 on the build, twin.c and their THREADSAFE=2 pair (and a
//                 variant), feed-cursor-walk's on the build, the C cursor
//                 twin and their THREADSAFE=2 pair, and open-close's and open-close-read's
//                 on the build and a variant: each run at 100 and at 1,100
//                 calls, and the difference over the 1,000 calls between, so
//                 start-up and the open cancel; nothing is timed
//     --rounds N  timed rounds, rounded up to a multiple of the number of
//                 binaries and of 2 (default 12), after one uncounted
//                 warm-up round
//     --no-rust   leave out the THREADSAFE=2 group: twin.rs, its C twin and
//                 the --threads build
//     --only W,.. run only the workloads named (below), in their usual order;
//                 a feed-cursor workload needs feed with it
//     --variant V one more binary, timed in the same rounds against what it
//                 varies and that binary's byte-identical copy, whose
//                 difference is the comparison's noise band; the THREADSAFE=2
//                 group is left out. V is one of
//                   pgo            main.ts linked with --pgo-use, on a profile
//                                  trained in a temp dir (below)
//                   x86-64-v3      main.ts linked with --cpu x86-64-v3
//                   pgo-x86-64-v3  both
//                   c-native       the C twin compiled and linked with
//                                  -march=native, against the C twin (nish
//                                  refuses --cpu native, so this is C only)
//                   unix-excl      a byte-identical copy of the build that
//                                  opens the database with openDatabase's
//                                  vfs argument "unix-excl": SQLite's
//                                  unix-excl VFS, the wal-index in heap and
//                                  no -shm, against the default unix VFS,
//                                  still WAL and synchronous=NORMAL
//                                  (docs/sqlite-vfs.md)
//                 With --validate, the variant must read what every side reads.
//     --cpu V     every Nish build (the build, its copy, a variant, --base's
//                 and --threads') linked with --cpu V, and every C twin
//                 compiled with -march=V: a variant or --base timed at one CPU
//                 level against the build at the same level. Not with a
//                 variant that sets its own (x86-64-v3, pgo-x86-64-v3,
//                 c-native)
//     --base REV  the variant is main.ts built by the same compiler against
//                 commit REV's std/ and runtime/ (and its scripts/build.sh),
//                 checked out in a git worktree under build/bench/sqlite/ and
//                 removed after the build: what a change to the module or
//                 the adapter moves, timed in the same rounds as the build
//                 and its copy. It runs every Nish workload, so main.ts's
//                 calls must be ones REV's module has. Not with --variant.
//
// PGO's training: an instrumented build (`--link --pgo-generate`, with the
// variant's --cpu) runs lookup, feed, insert and insert-txn on a database
// `twin seed` makes in a temp dir from another seed and at other sizes than
// the timed one, so the profile is not fitted to the rows the timed runs read;
// `llvm-profdata merge` writes the profile to build/bench/sqlite/, and the
// variant is `--link --pgo-use` on it. No profile is kept in the repository.
//
// Two SQLite builds are timed. THREADSAFE=0 is what a `--link` build gets:
// the build, its copy and the C twin. THREADSAFE=2 is what `--threads` gets,
// and the least rusqlite opens a connection on: the `--threads` build, twin.c
// on that SQLite and twin.rs on it, which cargo builds against the same
// sqlite3.c object (libsqlite3-sys pointed at it, never its bundled copy or
// the system's; run.mjs holds twin.rs's `PRAGMA compile_options` to the C
// twin's). Rust − C is rusqlite's cost; the C twins' difference is the
// threading mode's. With no cargo the group is left out, with a note.
//
// main.ts is built with `--link` (the speed profile) and copied byte for byte;
// twin.c is compiled against the same runtime/sqlite/sqlite3.c with the flags
// scripts/build.sh compiles SQLite with for that link (the speed profile's
// optimisation flags, its hardening as bench/compiler.mjs reads it, and the
// SQLite options, THREADSAFE=0 among them), sqlite3.c as a native object of
// its own as the link has it, and linked with the link's flags on Linux; the
// twin must then pass scripts/check-hardening.mjs, as a Nish binary does.
// NISH_SQLITE_CFLAGS, which changes how the build compiles SQLite, reaches the
// twins too, read as scripts/build.sh reads it: its first line, split on
// whitespace, appended to the options, a -D or -U in it for one of their
// names replacing it, and each sqlite3.c and twin.c then compiled from inside
// runtime/sqlite/ so a relative -I names the same directory. Unset, every side
// is compiled as a plain `--link` compiles it, and the twins from the repo
// root as before. Run once with it and once
// without to time an option such as -DSQLITE_OMIT_UTF16 against the default
// (docs/guide/using-nish/cli.md). Both open the database with the same flags
// and PRAGMAs and prepare each statement once.
//
// The database is the challenge's schema.sql filled by `twin seed`: 50,000
// users, 500,000 posts and 2,000,000 likes from one fixed generator, in WAL
// mode, made once in build/bench/sqlite/ and made again only when schema.sql,
// twin.c, sqlite3.c or the flags change. Each NISH_SQLITE_CFLAGS value has
// databases of its own (this one and the notes ones below), so runs that
// alternate two values reuse both sets. Nothing is downloaded.
//
// Each round runs every workload on every binary, in an order that rotates by
// round, so over a multiple of their number each goes first equally often;
// the feed-cursor workloads, which twin.c and twin.rs have no path for, run
// on the build and its copy alone, which alternate, and feed-cursor-walk on
// those, the C cursor twin and, in the THREADSAFE=2 group, the --threads
// build and its cursor twin: the timed count is rounded up to a multiple of
// every such number, and their lines are set against feed's. A run times its
// own loop and prints a checksum of every value it read; every run of a
// workload must print the same rows and checksum. The report is ns per call,
// min, median and interquartile range over the rounds; the cost of the module
// (and of the adapter's checks) is the build less the twin, and the noise band
// is the build against its byte-identical copy: a difference inside it is one
// this machine cannot see.
import { createHash } from "node:crypto"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

import { compileArgv, compilerFrom, hardeningFlags, unhardened } from "../compiler.mjs"

const root = path.resolve(import.meta.dirname, "..", "..")
const here = path.join(root, "bench", "sqlite")
const sqliteDir = path.join(root, "runtime", "sqlite")
const outDir = path.join(root, "build", "bench", "sqlite")
const nishc = compilerFrom(process.argv)

/** `name` on PATH or in one of `extra`, or null. */
const which = (name, extra = []) => {
  for (const dir of [...(process.env.PATH ?? "").split(path.delimiter), ...extra]) {
    const p = path.join(dir, name)
    if (dir !== "" && fs.existsSync(p)) {
      return p
    }
  }
  return null
}

const fail = (msg) => {
  console.error(`bench/sqlite/run.mjs: ${msg}`)
  process.exit(2)
}

let rounds = 12
let validate = false
let instructions = false
let rust = true
let variant = null
let baseRev = null
let only = null
let cpuLevel = null
const argv = nishc.rest
for (let i = 2; i < argv.length; i++) {
  if (argv[i] === "--rounds") {
    rounds = Number(argv[++i])
  } else if (argv[i] === "--validate") {
    validate = true
  } else if (argv[i] === "--instructions") {
    instructions = true
  } else if (argv[i] === "--no-rust") {
    rust = false
  } else if (argv[i] === "--base") {
    baseRev = argv[++i]
    if (baseRev === undefined) {
      fail("--base needs a commit")
    }
  } else if (argv[i] === "--cpu") {
    cpuLevel = argv[++i]
    if (cpuLevel === undefined || !/^[a-z0-9-]+$/.test(cpuLevel)) {
      fail("--cpu needs a CPU level, such as x86-64-v3")
    }
  } else if (argv[i] === "--only") {
    only = (argv[++i] ?? "").split(",").filter((w) => w !== "")
    if (only.length === 0) {
      fail("--only needs a workload")
    }
  } else if (argv[i] === "--variant") {
    variant = argv[++i]
    if (variant === undefined) {
      fail("--variant needs a value")
    }
  } else {
    fail(`unknown option ${argv[i]}`)
  }
}
if (!(rounds >= 2)) {
  fail("--rounds needs at least 2")
}
if (validate && instructions) {
  fail("--validate and --instructions are separate runs: pass one")
}
// What each --variant builds: a profile to link with, the --cpu level, or the
// C twin's -march=native.
const VARIANTS = {
  pgo: { pgo: true, cpu: [] },
  "x86-64-v3": { pgo: false, cpu: ["--cpu", "x86-64-v3"] },
  "pgo-x86-64-v3": { pgo: true, cpu: ["--cpu", "x86-64-v3"] },
  "c-native": { native: true },
  "unix-excl": { vfs: "unix-excl" },
}
if (variant !== null && !Object.hasOwn(VARIANTS, variant)) {
  fail(`--variant takes ${Object.keys(VARIANTS).join(", ")}, not ${variant}`)
}
if (
  cpuLevel !== null &&
  variant !== null &&
  (VARIANTS[variant].cpu?.length > 0 || VARIANTS[variant].native)
) {
  fail(`--cpu and --variant ${variant} each set the CPU level; pass one of them`)
}
/** What --cpu adds to every Nish build's options. */
const cpuArgs = cpuLevel === null ? [] : ["--cpu", cpuLevel]
if (baseRev !== null) {
  if (variant !== null) {
    fail("--base and --variant each add the one variant; pass one of them")
  }
  // The rest of the script reads a base build as one more Nish variant.
  variant = "base"
  VARIANTS.base = { base: baseRev, pgo: false, cpu: [] }
}

// Calls a run: each timed run is a fraction of a second on a 2020s core.
// feed-cursor-walk, feed-cursor-count and feed-cursor read feed's rows
// through cursors instead of SQL: they run at feed's count and must print
// feed's line (`same`). Neither twin.c nor twin.rs has a cursor path, so
// feed-cursor-walk's twin is twin-cursor.c, in both threading modes
// (`cursorTwin`), and the rest run on the build and its copy only
// (`noTwin`). feed-cursor-walk opens its transaction and cursors once,
// outside the timed loop; feed-cursor opens and closes them on every call;
// feed-cursor-count is feed-cursor-walk with the 20 posts' likes counted in
// one `Cursor.countRange` over their id span.
// feed-cursor-row is feed-cursor-walk with each post's and author's columns
// read by one Cursor.readRow call, each cursor's columns chosen by
// Cursor.selectRow once, outside the timed loop, timed in the same rounds.
// feed-cursor-record reads the feed as a server that keeps its cursors does:
// posts newest first by previousRowid, each row copied by Cursor.record, one
// countRange, and each author by seekRowid and record on a users cursor of
// its own feed position (main.ts's header).
// open-close-read is a request's read through two cursors: beginRead, a
// table and an index cursor opened, one seek each, both closed, endRead.
// open-close is the two opens and closes alone, inside one read transaction
// opened before the timed loop, and reports ns per open + close pair
// (`perRow`, `unit`). twin-cursor.c has no path for either (`noTwin`).
// The walk-* workloads read N consecutive posts by rowid six ways (main.ts's
// header): N = 20, and 5,000 for each -wide. Each width's six print one line
// (`same`), and each reports ns per row (`perRow`). They time Cursor calls
// alone, so they also run on the --threads build (`mt`), where every call
// takes the connection's mutex.
// lookup-cached is lookup with a 64 MiB cache and ids over the first 200,000
// posts, timed after an untimed pass of the same ids has filled the cache
// (main.ts's header): a working set far past a 4 KiB-page TLB's reach, the
// page cache's huge pages' workload. twin.c has no such mode (`noTwin`).
// walk-seek-random is 20 `Cursor.seekRowid` calls a call on users, each id
// from a fixed-seed generator over twice the table's ids (half found, spread
// over the whole table): it reports ns per seek (`perRow`, `unit`) and runs on
// twin-cursor.c too (`cursorTwin`), with no `same`.
// seek-near is walk-seek-random's 20 seeks with each id within 8 of the one
// before, and count-near and count-random 20 one-id `Cursor.countRange` calls
// a call on likes_post_id_idx, from post ids next to each other near the
// index's end or spread over it (main.ts's header). Each reports ns per seek
// or count (`perRow`, `unit`); twin-cursor.c has no path for them (`noTwin`).
/** A walk's name at its width. */
const walkName = (name, wide) => (wide ? `${name}-wide` : name)
/** A walk's calls: 200 of 5,000 rows or 20,000 of 20, 5 to validate. */
const walkCount = (wide) => {
  if (validate) {
    return 5
  }
  return wide ? 200 : 20000
}
const walks = (wide) =>
  [
    "walk-next",
    "walk-next-rowid",
    "walk-previous",
    "walk-previous-rowid",
    "walk-seek-up",
    "walk-seek-down",
  ].map((name, k) => ({
    name: walkName(name, wide),
    count: walkCount(wide),
    same: k === 0 ? undefined : walkName("walk-next", wide),
    perRow: wide ? 5000 : 20,
    noTwin: true,
    mt: true,
  }))
// notes-small, notes-kb and notes-overflow are the record walk (main.ts's and
// twin.c's `notes` mode, `mode`) on a database of their own (`db`, a shape
// `twin notes-seed` makes): a call seeks a random id and reads 20 consecutive
// rows, Nish with one Cursor.record call a row and its own header walk, C
// with `id >= ? ORDER BY id LIMIT 20`. twin.rs has no such mode (`noRust`).
// notes-*-view is the same walk with one Cursor.withRecord call a row, which
// reads the record in place (`notesview`); its answer must be the record
// walk's (`same`), and twin.c, with one read path, runs it as `notes`.
const ALL_WORKLOADS = [
  { name: "lookup", count: validate ? 2000 : 200000 },
  { name: "lookup-cached", count: validate ? 2000 : 200000, noTwin: true },
  { name: "feed", count: validate ? 50 : 10000 },
  { name: "feed-cursor-walk", count: validate ? 50 : 10000, same: "feed", cursorTwin: true },
  { name: "walk-seek-random", count: validate ? 50 : 20000, cursorTwin: true, perRow: 20, unit: "seek" },
  { name: "seek-near", count: validate ? 50 : 20000, noTwin: true, perRow: 20, unit: "seek" },
  { name: "count-near", count: validate ? 50 : 10000, noTwin: true, perRow: 20, unit: "count" },
  { name: "count-random", count: validate ? 50 : 10000, noTwin: true, perRow: 20, unit: "count" },
  { name: "feed-cursor-count", count: validate ? 50 : 10000, same: "feed", noTwin: true },
  { name: "feed-cursor-record", count: validate ? 50 : 10000, same: "feed", noTwin: true },
  { name: "feed-cursor-row", count: validate ? 50 : 10000, same: "feed", noTwin: true },
  { name: "feed-cursor", count: validate ? 50 : 10000, same: "feed", noTwin: true },
  { name: "open-close-read", count: validate ? 50 : 20000, noTwin: true },
  { name: "open-close", count: validate ? 50 : 20000, noTwin: true, perRow: 2, unit: "open+close" },
  ...walks(false),
  ...walks(true),
  { name: "notes-small", mode: "notes", db: "small", count: validate ? 50 : 20000, noRust: true },
  { name: "notes-kb", mode: "notes", db: "kb", count: validate ? 50 : 5000, noRust: true },
  { name: "notes-overflow", mode: "notes", db: "overflow", count: validate ? 50 : 2000, noRust: true },
  {
    name: "notes-small-view",
    mode: "notesview",
    db: "small",
    count: validate ? 50 : 20000,
    same: "notes-small",
    noRust: true,
  },
  {
    name: "notes-kb-view",
    mode: "notesview",
    db: "kb",
    count: validate ? 50 : 5000,
    same: "notes-kb",
    noRust: true,
  },
  {
    name: "notes-overflow-view",
    mode: "notesview",
    db: "overflow",
    count: validate ? 50 : 2000,
    same: "notes-overflow",
    noRust: true,
  },
  { name: "insert", count: validate ? 500 : 20000 },
  { name: "insert-txn", count: validate ? 2000 : 100000 },
]
for (const name of only ?? []) {
  if (!ALL_WORKLOADS.some((w) => w.name === name)) {
    fail(`--only takes ${ALL_WORKLOADS.map((w) => w.name).join(", ")}, not ${name}`)
  }
}
const WORKLOADS = only === null ? ALL_WORKLOADS : ALL_WORKLOADS.filter((w) => only.includes(w.name))
for (const w of WORKLOADS) {
  if (w.same !== undefined && !WORKLOADS.some((o) => o.name === w.same)) {
    fail(`--only: ${w.name} is checked against ${w.same}; name ${w.same} too`)
  }
}

// scripts/build.sh: the speed profile's `optimise` less -flto (sqlite3.c is
// native there, and twin.c calls nothing it could inline), `elf`, and the
// SQLite options for a program built without --threads.
const CFLAGS = [
  "-O3",
  "-DNDEBUG",
  "-ffunction-sections",
  "-fdata-sections",
  "-fomit-frame-pointer",
  "-fno-asynchronous-unwind-tables",
  "-fno-unwind-tables",
  "-fno-plt",
  ...(cpuLevel === null ? [] : [`-march=${cpuLevel}`]),
]
const SQLITE_DEFS = [
  "-DSQLITE_DQS=0",
  "-DSQLITE_DEFAULT_MEMSTATUS=0",
  "-DSQLITE_DEFAULT_WAL_SYNCHRONOUS=1",
  "-DSQLITE_LIKE_DOESNT_MATCH_BLOBS",
  "-DSQLITE_MAX_EXPR_DEPTH=100",
  "-DSQLITE_OMIT_DEPRECATED",
  "-DSQLITE_OMIT_PROGRESS_CALLBACK",
  "-DSQLITE_OMIT_SHARED_CACHE",
  "-DSQLITE_USE_ALLOCA",
  "-DSQLITE_OMIT_LOAD_EXTENSION",
]
// The two threading modes: a build without --threads, and one with it.
const THREADSAFE = { st: "-DSQLITE_THREADSAFE=0", mt: "-DSQLITE_THREADSAFE=2" }
const cc = process.env.CC || "clang"
// scripts/build.sh's hardening, as bench/compiler.mjs reads it, all of it:
// sqlite3.c is C in the link too, so the stack protector and _FORTIFY_SOURCE
// reach it there as they do here. The compiles leave out the linker's flags,
// as build.sh's own compiles do.
const HARDEN = (() => {
  try {
    return hardeningFlags(cc)
  } catch (e) {
    return fail(e.message)
  }
})()
const HARDEN_CC = HARDEN.filter((f) => !f.startsWith("-Wl,") && !f.startsWith("-fuse-ld="))
// NISH_SQLITE_CFLAGS as scripts/build.sh reads it: the first line's words,
// each replacing the default it names with -D or -U.
const SQLITE_EXTRA = (process.env.NISH_SQLITE_CFLAGS ?? "")
  .split("\n")[0]
  .split(/\s+/)
  .filter((w) => w !== "")
/** The defaults in `defs` that no word of NISH_SQLITE_CFLAGS names, then its words. */
const withExtra = (defs) => [
  ...defs.filter((d) => {
    const name = d.slice(2).split("=")[0]
    return !SQLITE_EXTRA.some((e) => e === `-D${name}` || e.startsWith(`-D${name}=`) || e === `-U${name}`)
  }),
  ...SQLITE_EXTRA,
]
// scripts/build.sh's ELF link: gc, lld when there is one, stripped.
const LDFLAGS =
  process.platform === "linux"
    ? [
        "-Wl,--gc-sections",
        "-Wl,--as-needed",
        "-Wl,-O2",
        "-Wl,--build-id=sha1",
        "-s",
        ...(spawnSync("ld.lld", ["--version"]).status === 0 ? ["-fuse-ld=lld"] : []),
      ]
    : []

const run = (cmd, args, what, env = process.env, cwd = root) => {
  const r = spawnSync(cmd, args, { cwd, encoding: "utf8", maxBuffer: 1 << 26, env })
  if (r.status !== 0) {
    fail(`${what} failed (exit ${r.status})\n${r.stdout}${r.stderr}`)
  }
  return r.stdout
}

fs.mkdirSync(outDir, { recursive: true })
const exe = path.join(outDir, "nish")
const copy = path.join(outDir, "nish-copy")
const twin = path.join(outDir, "twin")
const exeMt = path.join(outDir, "nish-threads")
const twinMt = path.join(outDir, "twin-mt")
const rustDir = path.join(outDir, "rust")
const twinRs = path.join(rustDir, "target", "release", "twin-rs")
const exeVariant = path.join(outDir, "nish-variant")
const twinCopy = path.join(outDir, "twin-copy")
const twinNative = path.join(outDir, "twin-native")
const twinCursor = path.join(outDir, "twin-cursor")
const twinCursorMt = path.join(outDir, "twin-cursor-mt")
for (const f of [
  exe,
  copy,
  twin,
  exeMt,
  twinMt,
  twinRs,
  exeVariant,
  twinCopy,
  twinNative,
  twinCursor,
  twinCursorMt,
]) {
  fs.rmSync(f, { force: true })
}
const nishBuild = (out, extra, what, compiler = nishc) => {
  const ir = `${out}.ir`
  fs.rmSync(ir, { recursive: true, force: true })
  run(
    compiler.cmd,
    compileArgv(compiler, [
      path.join(here, "main.ts"),
      "-o",
      `${ir}${path.sep}`,
      "--link",
      out,
      ...cpuArgs,
      ...extra,
    ]),
    what
  )
}
nishBuild(exe, [], "the Nish build")
/** `bin` copied to `to`, which must then be byte-identical to it. */
const copyOf = (bin, to) => {
  fs.copyFileSync(bin, to)
  if (!fs.readFileSync(bin).equals(fs.readFileSync(to))) {
    fail(`${path.basename(to)} is not byte-identical to ${path.basename(bin)}`)
  }
}
copyOf(exe, copy)
/**
 * twin.c built on SQLite in threading mode `mode` (`st` or `mt`), with `extra`
 * on every compile and the link; answers the SQLite object too.
 */
const cTwin = (mode, out, extra = []) => {
  const objects = []
  const tag = extra.length > 0 ? `-${path.basename(out)}` : ""
  for (const unit of ["sqlite3.c", "twin.c"]) {
    const src = unit === "twin.c" ? path.join(here, unit) : path.join(sqliteDir, unit)
    const obj = path.join(outDir, unit.replace(/\.c$/, `-${mode}${tag}.o`))
    const defs = withExtra([...SQLITE_DEFS, THREADSAFE[mode]])
    run(
      cc,
      [...CFLAGS, ...extra, ...HARDEN_CC, ...defs, "-I", sqliteDir, "-c", src, "-o", obj],
      `${cc} ${unit} (${mode}${tag})`,
      process.env,
      SQLITE_EXTRA.length === 0 ? root : sqliteDir
    )
    objects.push(obj)
  }
  run(
    cc,
    [...CFLAGS, ...extra, ...HARDEN, ...LDFLAGS, ...objects, "-lm", "-o", out],
    `${cc} ${path.basename(out)}`
  )
  const lacks = unhardened(out)
  if (lacks !== null) {
    fail(`the C twin ${path.basename(out)} is not built as hardened as a Nish binary\n${lacks}`)
  }
  return objects[0]
}
cTwin("st", twin)
/**
 * twin-cursor.c on SQLite in threading mode `mode`: one unit, since it
 * includes sqlite3.c to reach the B-tree's static functions, compiled with
 * the flags and options cTwin compiles sqlite3.c with, NISH_SQLITE_CFLAGS
 * among them, and linked as hardened.
 */
const cursorTwin = (mode, out) => {
  const obj = path.join(outDir, `twin-cursor-${mode}.o`)
  run(
    cc,
    [
      ...CFLAGS,
      ...HARDEN_CC,
      ...withExtra([...SQLITE_DEFS, THREADSAFE[mode]]),
      "-I",
      sqliteDir,
      "-c",
      path.join(here, "twin-cursor.c"),
      "-o",
      obj,
    ],
    `${cc} twin-cursor.c (${mode})`,
    process.env,
    SQLITE_EXTRA.length === 0 ? root : sqliteDir
  )
  run(cc, [...CFLAGS, ...HARDEN, ...LDFLAGS, obj, "-lm", "-o", out], `${cc} ${path.basename(out)}`)
  const lacks = unhardened(out)
  if (lacks !== null) {
    fail(`the C cursor twin ${path.basename(out)} is not built as hardened as a Nish binary\n${lacks}`)
  }
}
cursorTwin("st", twinCursor)
const schema = path.join(here, "schema.sql")

/** One run of `bin`'s workload `name` on `database`, as `run` runs it: its stdout. */
const runWorkload = (bin, name, database, count, env = process.env, vfs = []) =>
  run(bin, [name, database, String(count), ...vfs], `${path.basename(bin)} ${name}`, env)
const LINE = /^rows (\d+) checksum (\d+) failed (-?\d+) count (\d+) ns (\d+)$/
/** What a workload's run printed, refused unless it read rows and nothing failed. */
const parsed = (bin, name, out) => {
  const m = LINE.exec(out.trim())
  if (m === null || m[3] !== "0" || Number(m[1]) === 0) {
    fail(`${bin} ${name} printed ${JSON.stringify(out)}`)
  }
  return m
}

// PGO's training database: another seed, and other sizes, than the timed one.
// It has more posts than lookup's ids reach, so every lookup finds its post;
// the insert workloads, which run last, delete the posts past id 500,000.
const TRAIN_SEED = ["7", "45000", "510000", "1800000"]
const TRAIN = [
  ["lookup", 50000],
  ["feed", 2000],
  ["insert", 5000],
  ["insert-txn", 20000],
]
/** An instrumented build of main.ts with `cpu`, trained, and its runs merged: the profile's path. */
const trainedProfile = (cpu) => {
  const profdata = process.env.LLVM_PROFDATA || which("llvm-profdata")
  if (profdata === null) {
    fail(
      "--variant pgo needs llvm-profdata on PATH, as nish --pgo-use does (Ubuntu's llvm-18 installs llvm-profdata-18)"
    )
  }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "nish-sqlite-pgo-"))
  try {
    const instrumented = path.join(tmp, "nish-instrumented")
    nishBuild(instrumented, ["--pgo-generate", ...cpu], "the instrumented (--pgo-generate) build")
    const trainDb = path.join(tmp, "train.db")
    run(twin, ["seed", trainDb, schema, ...TRAIN_SEED], "the training seed")
    const env = { ...process.env, LLVM_PROFILE_FILE: path.join(tmp, "train-%p.profraw") }
    for (const [name, count] of TRAIN) {
      parsed(instrumented, name, runWorkload(instrumented, name, trainDb, count, env))
    }
    const raws = fs
      .readdirSync(tmp)
      .filter((f) => f.endsWith(".profraw"))
      .map((f) => path.join(tmp, f))
    if (raws.length !== TRAIN.length) {
      fail(`the training wrote ${raws.length} .profraw files, not one a run (${TRAIN.length})`)
    }
    const out = path.join(outDir, `${variant}.profdata`)
    run(profdata, ["merge", "-o", out, ...raws], "llvm-profdata merge")
    return out
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
}
/**
 * main.ts built against commit `rev`'s std/ and runtime/: the compiler reads
 * its package root from its own path (`<root>/build/nish`), so a copy of it
 * inside a worktree of `rev` compiles and links with that commit's library,
 * adapter and scripts/build.sh. The worktree goes once the build is done.
 */
const baseBuild = (rev, out) => {
  if (nishc.prefix.length > 0) {
    fail("--base needs a native compiler, not a Node entry point, to copy into the base's tree")
  }
  const tree = path.join(outDir, "base-tree")
  const git = (args, what) => run("git", args, what)
  fs.rmSync(tree, { recursive: true, force: true })
  git(["worktree", "prune"], "git worktree prune")
  git(["worktree", "add", "--detach", "--force", tree, rev], `git worktree add ${rev}`)
  try {
    const at = git(["-C", tree, "rev-parse", "--short=12", "HEAD"], "git rev-parse").trim()
    const compiler = path.join(tree, "build", "nish")
    fs.mkdirSync(path.dirname(compiler), { recursive: true })
    fs.copyFileSync(nishc.cmd, compiler)
    fs.chmodSync(compiler, 0o755)
    nishBuild(out, [], `the base build (${rev})`, { cmd: compiler, prefix: [] })
    return at
  } finally {
    git(["worktree", "remove", "--force", tree], "git worktree remove")
  }
}
const spec = variant === null ? null : VARIANTS[variant]
let baseAt = null
if (spec?.base !== undefined) {
  baseAt = baseBuild(spec.base, exeVariant)
} else if (spec?.native === true) {
  copyOf(twin, twinCopy)
  cTwin("st", twinNative, ["-march=native"])
} else if (spec?.vfs !== undefined) {
  copyOf(exe, exeVariant)
} else if (spec !== null) {
  const pgo = spec.pgo ? ["--pgo-use", trainedProfile(spec.cpu)] : []
  nishBuild(exeVariant, [...pgo, ...spec.cpu], `the ${variant} build`)
}

// The THREADSAFE=2 group, when there is a cargo to build twin.rs with, and no
// variant to time instead.
if (rust && variant !== null) {
  console.error(
    `note: ${baseRev !== null ? "--base" : `--variant ${variant}`} leaves out the THREADSAFE=2 group (rusqlite)`
  )
}
const cargo =
  rust && variant === null
    ? process.env.CARGO || which("cargo", [path.join(os.homedir(), ".cargo", "bin")])
    : null
if (rust && variant === null && cargo === null) {
  console.error("note: cargo not found; the THREADSAFE=2 group (rusqlite) is left out (set CARGO=<path>)")
}
let rustVersions = null
if (cargo !== null) {
  nishBuild(exeMt, ["--threads"], "the Nish --threads build")
  const sqliteMt = cTwin("mt", twinMt)
  cursorTwin("mt", twinCursorMt)
  // libsqlite3-sys links `-lsqlite3` from SQLITE3_LIB_DIR: an archive of the
  // C twin's own object, so the Rust side runs the very SQLite the C side does.
  const libDir = path.join(rustDir, "lib")
  fs.mkdirSync(libDir, { recursive: true })
  fs.mkdirSync(path.join(rustDir, "src"), { recursive: true })
  const archive = path.join(libDir, "libsqlite3.a")
  fs.rmSync(archive, { force: true })
  const ar = process.env.AR || which("llvm-ar") || which("ar")
  if (ar === null) {
    fail("no ar to archive sqlite3.c's object with (set AR)")
  }
  run(ar, ["rcs", archive, sqliteMt], "ar libsqlite3.a")
  fs.copyFileSync(path.join(here, "twin.rs"), path.join(rustDir, "src", "main.rs"))
  fs.writeFileSync(
    path.join(rustDir, "Cargo.toml"),
    [
      '[package]\nname = "twin-rs"\nversion = "0.0.0"\nedition = "2024"\npublish = false\n',
      // An empty workspace keeps cargo from looking above build/ for one.
      "[workspace]\n",
      // Pinned, so a rerun builds the rusqlite the figures were measured with.
      // No features: not `bundled`, which would compile its own SQLite.
      '[dependencies]\nrusqlite = { version = "=0.43.0", default-features = false }\n',
      // The speed profile's shape: -O3, one unit, LTO across the Rust crates.
      '[profile.release]\nopt-level = 3\ncodegen-units = 1\nlto = "fat"\npanic = "abort"\nstrip = "symbols"\n',
    ].join("\n")
  )
  const env = {
    ...process.env,
    SQLITE3_LIB_DIR: libDir,
    SQLITE3_INCLUDE_DIR: sqliteDir,
    SQLITE3_STATIC: "1",
    // A system sqlite3.pc would otherwise win over SQLITE3_LIB_DIR.
    SQLITE3_NO_PKG_CONFIG: "1",
  }
  run(
    cargo,
    ["build", "--release", "--quiet", "--manifest-path", path.join(rustDir, "Cargo.toml")],
    "cargo twin-rs",
    env
  )
  const lock = fs.readFileSync(path.join(rustDir, "Cargo.lock"), "utf8")
  const crate = (name) => lock.match(new RegExp(`name = "${name}"\nversion = "([^"]+)"`))?.[1] ?? "unknown"
  const rustc = run(
    process.env.RUSTC || which("rustc", [path.join(os.homedir(), ".cargo", "bin")]) || "rustc",
    ["--version"],
    "rustc --version"
  ).trim()
  rustVersions = `rusqlite ${crate("rusqlite")}, libsqlite3-sys ${crate("libsqlite3-sys")}, ${rustc}`
}

// The seed, made again when what makes it changes.
const extraTag =
  SQLITE_EXTRA.length === 0
    ? ""
    : `-${createHash("sha256").update(SQLITE_EXTRA.join(" ")).digest("hex").slice(0, 12)}`
const db = path.join(outDir, `feed${extraTag}.db`)
const stamp = path.join(outDir, `feed${extraTag}.db.stamp`)
const hash = createHash("sha256")
for (const f of [schema, path.join(here, "twin.c"), path.join(sqliteDir, "sqlite3.c")]) {
  hash.update(fs.readFileSync(f))
}
hash.update([cc, ...CFLAGS, ...HARDEN, ...withExtra([...SQLITE_DEFS, THREADSAFE.st])].join(" "))
const want = hash.digest("hex")
if (!fs.existsSync(db) || !fs.existsSync(stamp) || fs.readFileSync(stamp, "utf8") !== want) {
  for (const f of [db, `${db}-wal`, `${db}-shm`, stamp]) {
    fs.rmSync(f, { force: true })
  }
  process.stdout.write(run(twin, ["seed", db, schema], "the seed"))
  fs.writeFileSync(stamp, want)
}
// The record walk's databases, one a shape, made again with the seed's stamp.
const notesDb = (shape) => path.join(outDir, `notes-${shape}${extraTag}.db`)
for (const shape of new Set(WORKLOADS.flatMap((w) => (w.db === undefined ? [] : [w.db])))) {
  const file = notesDb(shape)
  const notesStamp = `${file}.stamp`
  if (!fs.existsSync(file) || !fs.existsSync(notesStamp) || fs.readFileSync(notesStamp, "utf8") !== want) {
    fs.rmSync(notesStamp, { force: true })
    process.stdout.write(run(twin, ["notes-seed", file, shape], `the ${shape} notes`))
    fs.writeFileSync(notesStamp, want)
  }
}

// The VFS the variant binary names as main.ts's fourth argument, which it
// hands to openDatabase; every other binary opens the path on the default.
const vfsVariant = spec?.vfs === undefined ? [] : [spec.vfs]
/** One run of `bin` on workload `w`: what it read, and its ns per call. */
const runOnce = (bin, w) => {
  const file = w.db === undefined ? db : notesDb(w.db)
  const mode = w.mode ?? w.name
  const m = parsed(
    bin,
    w.name,
    runWorkload(bin, mode, file, w.count, process.env, bin === exeVariant ? vfsVariant : [])
  )
  return { answer: `rows ${m[1]} checksum ${m[2]} count ${m[4]}`, ns: Number(m[5]) / w.count }
}

// The Rust side must run the SQLite the C side runs: the same options, and
// no libsqlite3 of the system's loaded beside it.
if (cargo !== null) {
  const cOptions = run(twinMt, ["options", db], "twin-mt options")
  const rsOptions = run(twinRs, ["options", db], "twin-rs options")
  if (rsOptions !== cOptions || !/THREADSAFE=2/.test(rsOptions)) {
    fail(
      `twin-rs does not run the C twin's SQLite\n  C:    ${cOptions.trim().split("\n").join(" ")}\n  Rust: ${rsOptions.trim().split("\n").join(" ")}`
    )
  }
  const readelf = which("llvm-readelf") || which("readelf")
  if (readelf !== null && /NEEDED.*libsqlite3/.test(run(readelf, ["-d", twinRs], "readelf twin-rs"))) {
    fail("twin-rs links a shared libsqlite3, not the C twin's object")
  }
}

const bins = [exe, copy, twin, ...(cargo !== null ? [exeMt, twinMt, twinRs] : [])]
const labels = ["nish", "nish copy", "C", ...(cargo !== null ? ["nish mt", "C mt", "Rust mt"] : [])]
// The binaries that run a noTwin workload: the build, its copy, and a Nish variant.
const nishSide = [0, 1]
// A variant's comparison, as indices into `bins`: the variant, what it
// varies, and that binary's copy.
let against = null
if (spec?.native === true) {
  bins.push(twinCopy, twinNative)
  labels.push("C copy", "C native")
  against = { variant: 4, base: 2, copy: 3 }
} else if (spec !== null) {
  bins.push(exeVariant)
  labels.push(`nish ${variant}`)
  nishSide.push(3)
  against = { variant: 3, base: 0, copy: 1 }
}
// The C cursor twins run feed-cursor-walk and walk-seek-random alone, beside the Nish builds of
// their threading mode: the build, its copy and a variant, and the --threads
// build.
const cursorSt = bins.push(twinCursor) - 1
labels.push("C cursor")
const cursorSide = [...nishSide, cursorSt]
if (cargo !== null) {
  cursorSide.push(3, bins.push(twinCursorMt) - 1)
  labels.push("C cursor mt")
}
const cursorBins = new Set([cursorSt, cursorSide.at(-1)])
// The --threads build, for a noTwin workload that runs on it too (`mt`); a
// variant leaves the THREADSAFE=2 group out (cargo is null), and is index 3.
const mtSide = cargo !== null ? [3] : []
/** The rotation workload `w` runs in: index into `bins`. */
const slots = (w) => {
  if (w.cursorTwin) {
    return cursorSide
  }
  if (!w.noTwin) {
    return bins.map((_, k) => k).filter((k) => !cursorBins.has(k))
  }
  return w.mt === true ? [...nishSide, ...mtSide] : nishSide
}
/**
 * The binaries that run workload `w`: its slots less twin-rs for a noRust
 * one, which keeps that slot empty so the rotation's period does not change.
 */
const ranBy = (w) => slots(w).filter((k) => !(w.noRust && bins[k] === twinRs))
const byName = new Map(WORKLOADS.map((w, i) => [w.name, i]))

// --instructions: feed and feed-cursor-walk under cachegrind on each binary
// that runs them, less the copy (and twin.rs), at two counts. A run's count covers the whole process
// (start-up, the open, the read transaction and the cursors), so the
// difference between the two runs over the difference in calls is what one
// call executes, the rest cancelling; nothing is timed.
const INSTRUCTION_COUNTS = [100, 1100]
if (instructions) {
  const valgrind = which("valgrind")
  if (valgrind === null) {
    fail("--instructions needs valgrind on PATH")
  }
  const dir = path.join(outDir, "instructions")
  fs.mkdirSync(dir, { recursive: true })
  /** What `bin` executes running `wl` `count` times, and what it read. */
  const counted = (bin, wl, count) => {
    const out = path.join(dir, `${path.basename(bin)}-${wl.name}-${count}.cachegrind`)
    const r = spawnSync(
      valgrind,
      [
        "--tool=cachegrind",
        "--cache-sim=no",
        `--cachegrind-out-file=${out}`,
        bin,
        wl.name,
        db,
        String(count),
        ...(bin === exeVariant ? vfsVariant : []),
      ],
      { cwd: root, encoding: "utf8", env: {} }
    )
    if (r.status !== 0) {
      fail(`cachegrind ${path.basename(bin)} ${wl.name} failed (exit ${r.status})\n${r.stdout}${r.stderr}`)
    }
    const m = parsed(bin, wl.name, r.stdout)
    const sum = fs.readFileSync(out, "utf8").match(/^summary: (\d+)$/m)
    if (sum === null) {
      fail(`no summary line in ${path.relative(root, out)}`)
    }
    return { instructions: Number(sum[1]), answer: `rows ${m[1]} checksum ${m[2]} count ${m[4]}` }
  }
  const [lo, hi] = INSTRUCTION_COUNTS
  const walk = byName.get("feed-cursor-walk")
  // What each side must read: `feed`'s line at the same count, from the
  // build, not counted.
  const w = WORKLOADS[walk ?? 0]
  const feed = WORKLOADS[byName.get(w.same) ?? 0]
  const expected = (count) => runOnce(exe, { ...feed, count }).answer
  // feed on every side that runs it but the copy and twin.rs: the build, a
  // variant, twin.c and the THREADSAFE=2 pair, each checked against the
  // build's line at the same count, uncounted.
  const feedIndex = byName.get("feed")
  if (feedIndex !== undefined) {
    const fw = WORKLOADS[feedIndex]
    console.log(`${fw.name}: instructions per call under cachegrind, from ${lo} and ${hi} calls`)
    const feedAt = [expected(lo), expected(hi)]
    const read = Number(/^rows (\d+)/.exec(feedAt[0])[1]) / lo
    for (const k of ranBy(fw).filter((side) => side !== 1 && bins[side] !== twinRs)) {
      const [a, b] = [counted(bins[k], fw, lo), counted(bins[k], fw, hi)]
      if (a.answer !== feedAt[0] || b.answer !== feedAt[1]) {
        fail(
          `${labels[k]} printed ${a.answer} and ${b.answer}, not the build's ${feedAt[0]} and ${feedAt[1]}`
        )
      }
      const per = (b.instructions - a.instructions) / (hi - lo)
      console.log(
        `  ${labels[k].padEnd(12)} ${per.toFixed(0)} instructions/call, ${(per / read).toFixed(1)}/row`
      )
    }
  }
  if (walk !== undefined) {
    console.log(`${w.name}: instructions per call under cachegrind, from ${lo} and ${hi} calls`)
    const feedAt = [expected(lo), expected(hi)]
    const walked = Number(/^rows (\d+)/.exec(feedAt[0])[1]) / lo
    for (const k of cursorSide.filter((side) => side !== 1)) {
      const [a, b] = [counted(bins[k], w, lo), counted(bins[k], w, hi)]
      if (a.answer !== feedAt[0] || b.answer !== feedAt[1]) {
        fail(
          `${labels[k]} printed ${a.answer} and ${b.answer}, not ${w.same}'s ${feedAt[0]} and ${feedAt[1]}`
        )
      }
      const per = (b.instructions - a.instructions) / (hi - lo)
      console.log(
        `  ${labels[k].padEnd(12)} ${per.toFixed(0)} instructions/call, ${(per / walked).toFixed(1)}/walked row`
      )
    }
  }
  // open-close and open-close-read on the Nish sides (the build and a
  // variant, not the copy), which must print the same line at each count.
  for (const name of ["open-close", "open-close-read"]) {
    const ow = WORKLOADS[byName.get(name) ?? -1]
    if (ow === undefined) {
      continue
    }
    const pairs = ow.perRow ?? 1
    console.log(`${ow.name}: instructions per call under cachegrind, from ${lo} and ${hi} calls`)
    let seen = null
    for (const k of nishSide.filter((side) => side !== 1)) {
      const [a, b] = [counted(bins[k], ow, lo), counted(bins[k], ow, hi)]
      const line = `${a.answer} / ${b.answer}`
      if (seen !== null && line !== seen) {
        fail(`${labels[k]} printed ${line}, not ${seen}`)
      }
      seen = line
      const per = (b.instructions - a.instructions) / (hi - lo)
      console.log(
        `  ${labels[k].padEnd(12)} ${per.toFixed(0)} instructions/call${pairs > 1 ? `, ${(per / pairs).toFixed(0)}/${ow.unit}` : ""}`
      )
    }
  }
  process.exit(0)
}

if (validate) {
  const seen = new Map()
  for (const w of WORKLOADS) {
    const answers = ranBy(w).map((k) => runOnce(bins[k], w).answer)
    if (answers.some((a) => a !== answers[0])) {
      fail(
        `${w.name}: the sides disagree\n${answers.map((a, k) => `  ${labels[ranBy(w)[k]]}: ${a}`).join("\n")}`
      )
    }
    if (w.same !== undefined && answers[0] !== seen.get(w.same)) {
      fail(`${w.name} printed ${answers[0]}, not ${w.same}'s ${seen.get(w.same)}`)
    }
    seen.set(w.name, answers[0])
    console.log(
      w.same !== undefined
        ? `${w.name}: ${answers[0]}, the same on every ${w.noTwin ? "Nish " : ""}side, and the same as ${w.same}`
        : `${w.name}: ${answers[0]}, the same on every side`
    )
  }
  console.log("bench/sqlite: valid")
  process.exit(0)
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b)
  const mid = s.length >> 1
  return s.length % 2 === 1 ? s[mid] : (s[mid - 1] + s[mid]) / 2
}
const min = (xs) => Math.min(...xs)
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

const times = WORKLOADS.map(() => bins.map(() => []))
const answers = WORKLOADS.map(() => null)
// Round 0 warms the binaries and the page cache and is not counted.
// Every rotation must come round equally often: all the binaries, or the
// build and its copy alone for a noTwin workload, so the lcm of the two.
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b))
const period = WORKLOADS.map((w) => slots(w).length).reduce((a, n) => (a * n) / gcd(a, n), 1)
const timed = Math.ceil(rounds / period) * period
for (let round = 0; round <= timed; round++) {
  for (let w = 0; w < WORKLOADS.length; w++) {
    const ks = slots(WORKLOADS[w])
    for (let j = 0; j < ks.length; j++) {
      const k = ks[(j + round) % ks.length]
      if (!ranBy(WORKLOADS[w]).includes(k)) {
        continue
      }
      const r = runOnce(bins[k], WORKLOADS[w])
      const same = WORKLOADS[w].same
      const expected = answers[w] ?? (same === undefined ? null : answers[byName.get(same)])
      if (expected !== null && r.answer !== expected) {
        fail(`round ${round}: ${labels[k]} ${WORKLOADS[w].name} printed ${r.answer}, not ${expected}`)
      }
      answers[w] = r.answer
      if (round > 0) {
        times[w][k].push(r.ns)
      }
    }
  }
}

const ns = (v) => `${v.toFixed(0)} ns`
const signed = (v) => `${v >= 0 ? "+" : ""}${v.toFixed(0)} ns`
const version = /#define SQLITE_VERSION\s+"([^"]+)"/.exec(
  fs.readFileSync(path.join(sqliteDir, "sqlite3.h"), "utf8")
)
console.log(
  `sqlite: ${timed} rounds; SQLite ${version?.[1] ?? "of unknown version"}` +
    (SQLITE_EXTRA.length > 0 ? `; NISH_SQLITE_CFLAGS ${SQLITE_EXTRA.join(" ")}` : "")
)
if (variant !== null) {
  const what = baseAt === null ? variant : `base, main.ts on ${baseRev}'s std/ and runtime/ (${baseAt})`
  console.log(`  variant: ${what}, against ${labels[against.base]} and its copy`)
}
if (rustVersions !== null) {
  console.log(`  mt: SQLITE_THREADSAFE=2; ${rustVersions}`)
}
/** The noise band line: `a`, a binary's times, against `b`, its copy's. */
const band = (what, a, b) =>
  console.log(
    `  noise band (${what}): min ${ns(Math.abs(min(a) - min(b)))}` +
      ` (${((Math.abs(min(a) - min(b)) / min(a)) * 100).toFixed(1)}%),` +
      ` median ${ns(Math.abs(median(a) - median(b)))} (${((Math.abs(median(a) - median(b)) / median(a)) * 100).toFixed(1)}%)`
  )
const pct = (a, b) => `${(((median(a) - median(b)) / median(b)) * 100).toFixed(1)}%`
for (let w = 0; w < WORKLOADS.length; w++) {
  const [n, c, t, nm, tm, rs] = times[w]
  console.log(`${WORKLOADS[w].name}: ${answers[w]}`)
  for (const k of ranBy(WORKLOADS[w])) {
    console.log(
      `  ${labels[k].padEnd(10)} min ${ns(min(times[w][k]))}/call, median ${ns(median(times[w][k]))}/call,` +
        ` IQR ${ns(iqr(times[w][k]))}`
    )
  }
  const perRow = WORKLOADS[w].perRow
  if (perRow !== undefined) {
    const unit = WORKLOADS[w].unit ?? "row"
    for (const k of ranBy(WORKLOADS[w])) {
      console.log(
        `  ${labels[k].padEnd(10)} median ${(median(times[w][k]) / perRow).toFixed(1)} ns/${unit},` +
          ` IQR ${(iqr(times[w][k]) / perRow).toFixed(1)} ns/${unit}`
      )
    }
  }
  const same = WORKLOADS[w].same
  if (same !== undefined) {
    // Against the other workload's build, timed in the same rounds.
    const s = times[byName.get(same)][0]
    console.log(
      `  - ${same.padEnd(8)} min ${signed(min(n) - min(s))}, median ${signed(median(n) - median(s))}` +
        ` (${(((median(n) - median(s)) / median(s)) * 100).toFixed(1)}% of ${same}'s median)`
    )
  }
  if (WORKLOADS[w].cursorTwin) {
    // Per walked row as well as per request: each call walks the same rows.
    // A seek workload's `rows` counts hits, not seeks, so it reports per
    // seek through `perRow` above instead.
    const walked = Number(/^rows (\d+)/.exec(answers[w])[1]) / WORKLOADS[w].count
    for (const k of perRow === undefined ? ranBy(WORKLOADS[w]) : []) {
      const xs = times[w][k].map((call) => call / walked)
      console.log(
        `  ${labels[k].padEnd(10)} min ${ns(min(xs))}/walked row, median ${ns(median(xs))}/walked row`
      )
    }
    const gaps = [["nish - C cursor", n, times[w][cursorSt]]]
    if (cargo !== null) {
      gaps.push(["nish mt - C cursor mt", nm, times[w][cursorSide.at(-1)]])
    }
    for (const [label, a, b] of gaps) {
      console.log(
        `  ${label.padEnd(21)} min ${signed(min(a) - min(b))}, median ${signed(median(a) - median(b))}` +
          ` (${pct(a, b)} of the second's median)`
      )
    }
  } else if (!WORKLOADS[w].noTwin) {
    console.log(
      `  nish - C   min ${signed(min(n) - min(t))}, median ${signed(median(n) - median(t))}` +
        ` (${(((median(n) - median(t)) / median(t)) * 100).toFixed(1)}% of C's median)`
    )
  }
  band("build against its copy", n, c)
  if (against !== null && ranBy(WORKLOADS[w]).includes(against.variant)) {
    const [v, b, bc] = [times[w][against.variant], times[w][against.base], times[w][against.copy]]
    const base = labels[against.base]
    console.log(
      `  ${`${labels[against.variant]} - ${base}`.padEnd(18)} min ${signed(min(v) - min(b))}, median ${signed(median(v) - median(b))} (${pct(v, b)} of ${base}'s median)`
    )
    if (against.base !== 0) {
      band(`${base} against its copy`, b, bc)
    }
  }
  if (rs !== undefined && ranBy(WORKLOADS[w]).includes(5)) {
    for (const [label, a, b] of [
      ["nish mt - C mt", nm, tm],
      ["Rust mt - C mt", rs, tm],
      ["nish mt - Rust mt", nm, rs],
      ["C mt - C", tm, t],
    ].filter(([, x, y]) => !WORKLOADS[w].noRust || (x !== rs && y !== rs))) {
      console.log(
        `  ${label.padEnd(18)} min ${signed(min(a) - min(b))}, median ${signed(median(a) - median(b))} (${pct(a, b)} of the second's median)`
      )
    }
  }
}
