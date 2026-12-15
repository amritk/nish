#!/usr/bin/env node
// SQLite's WAL write path, measured and not patched: the frame checksum
// (walChecksumBytes) against a vectorised prototype, a commit of 50
// single-row inserts against a scratch build with that prototype spliced in,
// and how much checkpoint sorting (walMerge) a commit pays for.
// bench/sqlite-wal/README.md holds the figures and what they mean.
//
//   node bench/sqlite-wal/run.mjs [--validate] [--pairs N] [--commits N]
//     --validate    build, check the prototype equal to upstream on random
//                   inputs in both byte orders, and check the WAL and database
//                   files every build writes byte-identical; no timing
//     --pairs N     timed rounds of every column (default 7)
//     --commits N   commits a timed commit run makes, and the counting run
//                   (default 3000)
//     --dir PATH    where the commit runs write their databases (default
//                   build/bench/sqlite-wal/db; a tmpfs such as /dev/shm takes
//                   the disk's scatter out of the commit figures)
//
// Every build is clang with scripts/build.sh's SQLite -D options (read from
// that file, with SQLITE_THREADSAFE=0, its single-thread value) and its speed
// profile's flags less -flto, as build.sh compiles runtime/sqlite/, plus
// -march=x86-64-v3. runtime/sqlite/ is only read: the spliced copies of
// sqlite3.c are written under build/bench/sqlite-wal/.
//
//   cksum            cksum.c: upstream walChecksumBytes and the prototype
//   commit-upstream  commit.c against the vendored sqlite3.c
//   commit-copy      the same bytes again, the A-vs-A column
//   commit-proto     commit.c against a copy whose walChecksumBytes is the
//                    prototype (upstream's renamed and left unused)
//   commit-count     commit.c -DWAL_COUNT against a copy that counts frames,
//                    checkpoints, walIteratorInit, walMergesort and walMerge
//
// A timed run prints its total ns; each round runs every column once, in
// bench/json-compare/rounds.mjs's balanced order. A column's figure is the
// median over the rounds with its spread (max less min over the median). Its
// change is the median of the per-round ratios to `upstream` in the same
// round; the band is the range of `copy`'s ratios, and a change inside it
// reads as no change.
import { spawn, spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { roundOrder, roundsFor } from "../json-compare/rounds.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, "..", "..")
const sqliteDir = path.join(root, "runtime", "sqlite")
const outDir = path.join(root, "build", "bench", "sqlite-wal")
const MARCH = "x86-64-v3"
/** The nanoseconds a calibrated checksum run aims at. */
const TARGET_NS = 200e6
/** A timed run's limit: a hung run fails the bench rather than stalling it. */
const RUN_TIMEOUT_MS = 600_000

const fail = (msg) => {
  console.error(`bench/sqlite-wal/run.mjs: ${msg}`)
  process.exit(2)
}

const argValue = (name, fallback) => {
  const i = process.argv.indexOf(name)
  if (i < 0) {
    return fallback
  }
  const n = Number(process.argv[i + 1])
  if (!Number.isInteger(n) || n < 1) {
    fail(`${name} takes a positive integer`)
  }
  return n
}
const validateOnly = process.argv.includes("--validate")
const pairs = argValue("--pairs", 7)
const commits = argValue("--commits", 3000)
const dirAt = process.argv.indexOf("--dir")
const dbRoot =
  dirAt < 0 ? path.join(outDir, "db") : path.resolve(process.argv[dirAt + 1] ?? fail("--dir takes a path"))

/** The words of the shell block in build.sh that starts with `start` and ends with `end`. */
const buildShWords = (start, end) => {
  const text = fs.readFileSync(path.join(root, "scripts", "build.sh"), "utf8")
  const at = text.indexOf(start)
  const stop = text.indexOf(end, at)
  if (at < 0 || stop < 0) {
    fail(`scripts/build.sh no longer holds ${JSON.stringify(start)}: update this script`)
  }
  return text
    .slice(at + start.length, stop)
    .replace(/\\\n/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.replace(/^"|"$/g, ""))
}

const sqliteDefs = buildShWords("for d in ", "; do").map((d) =>
  d === "-DSQLITE_THREADSAFE=$sqlite_threadsafe" ? "-DSQLITE_THREADSAFE=0" : d
)
if (!sqliteDefs.includes("-DSQLITE_THREADSAFE=0") || sqliteDefs.some((d) => d.includes("$"))) {
  fail(`unexpected SQLite options in scripts/build.sh: ${sqliteDefs.join(" ")}`)
}
const speedFlags = buildShWords("  speed)\n    optimise=(", ") ;;").filter(
  (f) => f !== "-flto" && !f.includes("$")
)
const cflags = [...speedFlags, `-march=${MARCH}`, ...sqliteDefs]

/**
 * `src` with `text` inserted after the opening brace of the one function
 * whose definition starts with `signature`.
 */
const atBodyStart = (src, signature, text) => {
  const at = src.indexOf(signature)
  if (at < 0 || src.indexOf(signature, at + 1) >= 0) {
    fail(`sqlite3.c has no single ${JSON.stringify(signature)}: update the splice`)
  }
  const brace = src.indexOf("{\n", at) + 2
  return src.slice(0, brace) + text + src.slice(brace)
}

const UPSTREAM_SIG = "static void walChecksumBytes(\n"

/** The prototype in place of upstream's walChecksumBytes, which stays, renamed and unused. */
const protoCopy = (src) => {
  if (src.indexOf(UPSTREAM_SIG) < 0 || src.indexOf(UPSTREAM_SIG) !== src.lastIndexOf(UPSTREAM_SIG)) {
    fail("sqlite3.c has no single walChecksumBytes definition: update the splice")
  }
  return src.replace(
    UPSTREAM_SIG,
    `#define WAL_CKSUM_PROTO walChecksumBytes\n#include "proto.h"\n` +
      "__attribute__((unused)) static void walChecksumBytesUpstream(\n"
  )
}

/** Upstream with a counter at the top of each function whose calls the count run reports. */
const countCopy = (src) => {
  let out = src.replace(
    UPSTREAM_SIG,
    "struct WalCount {\n  unsigned long long frames, checkpoints, iteratorInits, mergesorts,\n" +
      "    mergesortElems, merges, mergeElems;\n} walCount;\n" +
      UPSTREAM_SIG
  )
  out = atBodyStart(out, "static void walEncodeFrame(\n", "  walCount.frames++;\n")
  out = atBodyStart(out, "static int walCheckpoint(\n", "  walCount.checkpoints++;\n")
  out = atBodyStart(out, "static int walIteratorInit(", "  walCount.iteratorInits++;\n")
  out = atBodyStart(
    out,
    "static void walMergesort(\n",
    "  walCount.mergesorts++; walCount.mergesortElems += *pnList;\n"
  )
  return atBodyStart(
    out,
    "static void walMerge(\n",
    "  walCount.merges++; walCount.mergeElems += nLeft + *pnRight;\n"
  )
}

/** Compiles `source` with `includes` ahead of the defaults into outDir/`name`. */
const compile = (name, source, includes, extra = []) =>
  new Promise((resolve) => {
    const args = [
      ...cflags,
      ...extra,
      ...includes.flatMap((d) => ["-I", d]),
      "-I",
      sqliteDir,
      "-I",
      here,
      path.join(here, source),
      "-o",
      path.join(outDir, name),
      "-lm",
    ]
    const cc = spawn("clang", args, { stdio: ["ignore", "inherit", "inherit"] })
    cc.on("close", (code) => (code === 0 ? resolve() : fail(`${name} did not compile`)))
    cc.on("error", (e) => fail(`clang: ${e.message}`))
  })

const build = async () => {
  fs.mkdirSync(outDir, { recursive: true })
  const upstream = fs.readFileSync(path.join(sqliteDir, "sqlite3.c"), "utf8")
  for (const [dir, make] of [
    ["proto", protoCopy],
    ["count", countCopy],
  ]) {
    fs.mkdirSync(path.join(outDir, dir), { recursive: true })
    fs.writeFileSync(path.join(outDir, dir, "sqlite3.c"), make(upstream))
  }
  console.log(`clang ${cflags.join(" ")}`)
  await Promise.all([
    compile("cksum", "cksum.c", []),
    compile("commit-upstream", "commit.c", []),
    compile("commit-proto", "commit.c", [path.join(outDir, "proto")]),
    compile("commit-count", "commit.c", [path.join(outDir, "count")], ["-DWAL_COUNT"]),
  ])
  fs.copyFileSync(path.join(outDir, "commit-upstream"), path.join(outDir, "commit-copy"))
}

/** Runs outDir/`bin` with `args`; its stdout, or a failure naming the run. */
const run = (bin, args) => {
  const r = spawnSync(path.join(outDir, bin), args, { encoding: "utf8", timeout: RUN_TIMEOUT_MS })
  if (r.status !== 0) {
    fail(`${bin} ${args.join(" ")}: ${r.error?.message ?? `exit ${r.status}`}\n${r.stderr}`)
  }
  return r.stdout
}

const field = (out, key) => {
  const m = out.match(new RegExp(`^${key} (\\S+)`, "m"))
  if (!m) {
    fail(`no ${key} line in:\n${out}`)
  }
  return m[1]
}

const dbDir = (name) => {
  const d = path.join(dbRoot, "sqlite-wal", name)
  fs.mkdirSync(d, { recursive: true })
  return d
}

const validate = () => {
  const ok = run("cksum", ["validate", "1"]).trim()
  console.log(`checksum: prototype equals upstream, ${ok}`)
  const files = ["commit-upstream", "commit-proto", "commit-count"].map((bin) => {
    const out = run(bin, ["wal", dbDir(bin), String(commits)])
    return { bin, out: out.trim().replace(/\n/g, ", ") }
  })
  for (const f of files) {
    console.log(`${f.bin}: ${f.out}`)
    if (f.out !== files[0].out) {
      fail(`${f.bin} wrote other WAL or database bytes than commit-upstream`)
    }
  }
  console.log(`WAL and database files byte-identical after ${commits} commits`)
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b)
  const m = s.length >> 1
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}
const pct = (r) => `${r >= 1 ? "+" : ""}${((r - 1) * 100).toFixed(1)}%`

/**
 * Times `columns` (name → a function returning one run's ns) over `pairs`
 * rounds and prints each column's ns per `unit` and its change.
 */
const timeCase = (label, unit, perRun, columns) => {
  const names = Object.keys(columns)
  const rounds = roundsFor(names.length, pairs)
  const ns = Object.fromEntries(names.map((n) => [n, []]))
  for (let round = 0; round < rounds; round++) {
    for (const n of roundOrder(names, round)) {
      ns[n].push(columns[n]() / perRun)
    }
  }
  const ratios = (n) => ns[n].map((v, i) => v / ns.upstream[i])
  const band = ratios("copy")
  const lo = Math.min(...band)
  const hi = Math.max(...band)
  console.log(`\n${label}: ${rounds} rounds, ns per ${unit}`)
  for (const n of names) {
    const med = median(ns[n])
    const spread = (Math.max(...ns[n]) - Math.min(...ns[n])) / med
    let change = ""
    if (n !== "upstream") {
      const r = median(ratios(n))
      const inBand = r >= lo && r <= hi
      change = `  ${pct(r)} vs upstream${n === "copy" || !inBand ? "" : " (inside the band: no change)"}`
    }
    console.log(
      `  ${n.padEnd(9)} median ${med.toFixed(2).padStart(10)}  min ${Math.min(...ns[n]).toFixed(2)}  ` +
        `max ${Math.max(...ns[n]).toFixed(2)}  spread ${(spread * 100).toFixed(1)}%${change}`
    )
  }
  console.log(`  A-vs-A band: ${pct(lo)} .. ${pct(hi)}`)
}

const cksumCase = (bytes) => {
  const probe = Number(field(run("cksum", ["time", "upstream", String(bytes), "100000"]), "ns"))
  const iters = Math.max(1, Math.round((100000 * TARGET_NS) / probe))
  const once = (impl) => () => Number(field(run("cksum", ["time", impl, String(bytes), String(iters)]), "ns"))
  timeCase(`walChecksumBytes, ${bytes} B`, "call", iters, {
    upstream: once("upstream"),
    copy: once("upstream"),
    proto: once("proto"),
  })
}

const commitCase = () => {
  const once = (bin) => () => Number(field(run(bin, ["time", dbDir(bin), String(commits)]), "ns"))
  timeCase(`commit of 50 single-row inserts, ${commits} commits a run`, "commit", commits, {
    upstream: once("commit-upstream"),
    copy: once("commit-copy"),
    proto: once("commit-proto"),
  })
}

const cpuModel = () => {
  const m = fs.readFileSync("/proc/cpuinfo", "utf8").match(/^model name\s*:\s*(.*)$/m)
  return m ? m[1] : "unknown"
}

await build()
console.log(`cpu: ${cpuModel()}, -march=${MARCH}`)
validate()
if (!validateOnly) {
  console.log(`\ncheckpoint work, ${commits} commits at the default wal_autocheckpoint:`)
  console.log(
    run("commit-count", ["count", dbDir("commit-count"), String(commits)])
      .trim()
      .replace(/^/gm, "  ")
  )
  cksumCase(4096)
  cksumCase(8)
  commitCase()
}
