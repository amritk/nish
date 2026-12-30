// What one `PgBatcher` take costs per key from 1 request to the most,
// 65536: batch-scale.ts's cells against a throwaway PostgreSQL 18 cluster of
// its own.
//
//   npm run build && node bench/postgres/batch-scale.mjs [--validate] [--runs N] [--cpu N] [--compiler <nish>] [--base <nish>]
//     --validate  every cell once, one timed round: every request must be
//                 answered as the statement says; nothing is reported
//     --runs N    timed runs of every cell (default 7)
//     --cpu N     pin every client to CPU N and the server to the others, with
//                 taskset (Linux, two CPUs or more)
//     --base <nish>  a second compiler, with its own std/, to compare against.
//                 Every run of a cell then times three binaries one after the
//                 other: the build, the base, and a byte-identical copy of
//                 the base. Which goes first turns each run
//
// The cluster is made under $TMPDIR (/tmp without it) in $PG_BIN
// (/usr/lib/postgresql/18/bin), on a free port on 127.0.0.1 with `trust`
// over TCP, and removed on exit; run as root, the server runs as the
// postgres account. A timed run refuses a server whose major version is not
// 18; --validate prints the version and runs on any.
//
// The cells are every mode (spread keys, the same keys in two dense id
// ranges, and keys that all collide in the batcher's table) at 1, 1024, 1025,
// 4096 and 65536 requests per take. A run of a cell takes enough rounds to
// answer at least 262,144 requests, and fails unless the program counted an
// answer for each.
// Its figures:
//
// - wall: the timed rounds' wall time per request, from queueing it to its
//   answer routed (client, server and the loopback socket together).
// - cpu: the client's user + system CPU time per request (getrusage).
// - built: the peak resident set `new PgBatcher` added, in KiB.
// - peak: the process's peak resident set at the end, in KiB, less the same
//   cell's at 1 request, per request above the first: the memory a request
//   of the take costs, the batcher, its run, the connection's buffers and
//   the bench's own arrays together.
//
// Each figure is the median over the runs, with its min and max. Under the
// table, per mode, the flatness of the wall and of the CPU time: the median at
// 65536 requests over the median at 1024, the noise band beside it, the widest
// (max - min) / median of those two cells, and whether the ratio is inside
// it: no more than 1 plus the band. The CPU time is the batcher's own figure;
// the wall time also moves with the server and the socket, in every mode.
//
// With --base, a table of the build against the base follows, for the wall
// and the CPU time of every cell: each side's median (min–max), the change of
// the median, and the cell's own noise band, the median over the runs of how
// far the base's copy was from the base in the same run. A cell is "slower"
// or "faster" only outside that band. The band is a median, so of many cells a
// few land just past it by chance: run a lone one again before believing it.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import { createServer } from "node:net"
import os from "node:os"
import path from "node:path"

import { resolveSeed } from "../../tests/self/seed.js"
import { compileArgv, compilerFrom } from "../compiler.mjs"

const root = path.resolve(import.meta.dirname, "..", "..")
const here = path.join(root, "bench", "postgres")
const outDir = path.join(root, "build", "bench", "postgres")
const pgBin = process.env.PG_BIN || "/usr/lib/postgresql/18/bin"
const nishc = compilerFrom(process.argv)

const MODES = ["spread", "ranges", "collide"]
const SIZES = [1, 1024, 1025, 4096, 65536]
/** The requests a timed run of a cell answers, at least. */
const REQUESTS = 262_144

const fail = (msg) => {
  console.error(`bench/postgres/batch-scale.mjs: ${msg}`)
  process.exit(2)
}

let runs = 7
let validate = false
let clientCpu = null
let baseSpec = null
const argv = nishc.rest
for (let i = 2; i < argv.length; i++) {
  if (argv[i] === "--validate") {
    validate = true
  } else if (argv[i] === "--runs") {
    runs = Number(argv[++i])
    if (!Number.isInteger(runs) || runs < 1) {
      fail("--runs needs a positive integer")
    }
  } else if (argv[i] === "--cpu") {
    clientCpu = Number(argv[++i])
    if (
      !Number.isInteger(clientCpu) ||
      clientCpu < 0 ||
      clientCpu >= os.cpus().length ||
      os.cpus().length < 2
    ) {
      fail("--cpu needs the number of one of two or more CPUs")
    }
  } else if (argv[i] === "--base" && argv[i + 1] !== undefined) {
    baseSpec = path.resolve(argv[++i])
  } else {
    fail(`unknown argument ${argv[i]}`)
  }
}

const asPostgres = (cmd, args) =>
  process.getuid() === 0 ? ["runuser", ["-u", "postgres", "--", cmd, ...args]] : [cmd, args]

/** The CPUs the server may run on under --cpu: every one but the client's. */
const serverCpus = os
  .cpus()
  .map((_, k) => k)
  .filter((k) => k !== clientCpu)
  .join(",")
/** The command line of `cmd`, held to `cpus` by taskset when --cpu is given. */
const pinned = (cpus, cmd, args) =>
  clientCpu === null ? [cmd, args] : ["taskset", ["-c", String(cpus), cmd, ...args]]

const run = (cmd, args, step, postgres = false) => {
  const [c, a] = postgres ? asPostgres(cmd, args) : [cmd, args]
  const r = spawnSync(c, a, { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 })
  if (r.status !== 0) {
    fail(`${step} failed:\n${r.stdout}${r.stderr}`)
  }
  return r.stdout
}

const freePort = () =>
  new Promise((resolve) => {
    const s = createServer()
    s.listen(0, "127.0.0.1", () => {
      const { port } = s.address()
      s.close(() => resolve(port))
    })
  })

if (!fs.existsSync(path.join(pgBin, "initdb"))) {
  fail(`no initdb in ${pgBin}: install PostgreSQL 18 or set $PG_BIN to its bin directory`)
}
fs.mkdirSync(outDir, { recursive: true })
/** Builds batch-scale.ts with `compiler` into `<outDir>/<name>`; answers the binary's path. */
const build = (compiler, name, step) => {
  const bin = path.join(outDir, name)
  fs.rmSync(bin, { force: true })
  const ir = `${path.join(outDir, `${name}.ir`)}${path.sep}`
  run(compiler.cmd, compileArgv(compiler, [path.join(here, "batch-scale.ts"), "-o", ir, "--link", bin]), step)
  return bin
}
const bins = [build(nishc, "batch-scale", "the Nish build")]
if (baseSpec !== null) {
  const baseCompiler = resolveSeed(baseSpec)
  if (baseCompiler.error !== undefined) {
    fail(`--base: ${baseCompiler.error}`)
  }
  const base = build(baseCompiler, "batch-scale-base", "the base build")
  const copy = path.join(outDir, "batch-scale-base-copy")
  fs.copyFileSync(base, copy)
  bins.push(base, copy)
}

const dir = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "nish-bench-batch-scale-"))
const data = path.join(dir, "data")
if (process.getuid() === 0) {
  const id = (flag) => Number(run("id", [flag, "postgres"], "id").trim())
  fs.chownSync(dir, id("-u"), id("-g"))
}
const port = await freePort()
let started = false
const stop = () => {
  if (started) {
    spawnSync(...asPostgres(path.join(pgBin, "pg_ctl"), ["-D", data, "-m", "immediate", "stop"]))
  }
  fs.rmSync(dir, { recursive: true, force: true })
}
process.on("exit", stop)
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => process.exit(130))
}
run(
  path.join(pgBin, "initdb"),
  ["-D", data, "-U", "postgres", "--auth=trust", "-E", "UTF8", "--no-locale"],
  "initdb",
  true
)
const opts = `-c listen_addresses=127.0.0.1 -c port=${port} -c unix_socket_directories=${dir} -c fsync=off`
run(
  ...pinned(serverCpus, path.join(pgBin, "pg_ctl"), [
    "-D",
    data,
    "-o",
    opts,
    "-l",
    path.join(dir, "log"),
    "-w",
    "start",
  ]),
  "pg_ctl start",
  true
)
started = true
const psql = (sql) =>
  run(
    path.join(pgBin, "psql"),
    ["-h", dir, "-p", String(port), "-U", "postgres", "-qAt", "-c", sql],
    `psql: ${sql}`,
    true
  ).trim()
const version = psql("show server_version")
const major = Number(psql("show server_version_num")) / 10000
if (!validate && Math.floor(major) !== 18) {
  fail(`the server is PostgreSQL ${version}; every figure must come from PostgreSQL 18 (set $PG_BIN)`)
}

/** One run of a cell by the binary `exe`: its parsed line. */
const cell = (exe, mode, n, rounds) => {
  const args = [mode, String(port), "postgres", "unused", "postgres", String(n), String(rounds)]
  const r = spawnSync(...pinned(clientCpu, exe, args), { encoding: "utf8" })
  if (r.error !== undefined) {
    fail(`batch-scale did not start: ${r.error.message}`)
  }
  const line = r.stdout.trim().split("\n").pop() ?? ""
  if (r.status !== 0 || !line.startsWith("keys ")) {
    fail(`batch-scale ${args.join(" ")} exited ${r.status}:\n${r.stdout}${r.stderr}`)
  }
  const words = line.split(" ")
  const out = {}
  for (let k = 0; k + 1 < words.length; k += 2) {
    out[words[k]] = Number(words[k + 1])
  }
  if (out.wrong !== 0 || out.keys !== n * rounds) {
    fail(`batch-scale ${args.join(" ")}: ${out.wrong} wrong of ${out.keys}:\n${r.stdout}`)
  }
  return out
}

console.log(
  `PostgreSQL ${version}, ${os.cpus()[0]?.model ?? "unknown CPU"}, ${os.cpus().length} CPUs, ${os.platform()} ${os.release()}${clientCpu === null ? "" : `, client on CPU ${clientCpu}, server on ${serverCpus}`}`
)

if (validate) {
  for (const mode of MODES) {
    for (const n of SIZES) {
      for (const bin of bins) {
        cell(bin, mode, n, 1)
      }
    }
  }
  console.log(`validate: ${MODES.length * SIZES.length} cells, every request answered as the statement says`)
  process.exit(0)
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b)
  const m = s.length >> 1
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}
/** `results[k]`: binary `bins[k]`'s runs, by cell. */
const results = bins.map(() => new Map())
for (let r = 0; r < runs; r++) {
  for (const mode of MODES) {
    for (const n of SIZES) {
      const rounds = Math.max(4, Math.ceil(REQUESTS / n))
      for (const k of bins.map((_, j) => (j + r) % bins.length)) {
        const list = results[k].get(`${mode} ${n}`) ?? []
        list.push(cell(bins[k], mode, n, rounds))
        results[k].set(`${mode} ${n}`, list)
      }
    }
  }
  console.error(`run ${r + 1}/${runs} done`)
}

/** A run's wall and client CPU time, in ns per request answered. */
const wallOf = (o) => o.ns / o.keys
const cpuOf = (o) => (o.cpu * 1000) / o.keys
const show = (xs, digits) =>
  `${median(xs).toFixed(digits)} (${Math.min(...xs).toFixed(digits)}–${Math.max(...xs).toFixed(digits)})`
console.log(`\n${runs} runs per cell; median (min–max)\n`)
console.log(
  "| keys | requests per take | wall ns/request | client CPU ns/request | built KiB | peak bytes/request above 1 |"
)
console.log("| --- | ---: | ---: | ---: | ---: | ---: |")
for (const mode of MODES) {
  const base = median(results[0].get(`${mode} 1`).map((o) => o.peak))
  for (const n of SIZES) {
    const list = results[0].get(`${mode} ${n}`)
    const wall = list.map(wallOf)
    const cpu = list.map(cpuOf)
    const built = list.map((o) => o.built)
    const perKey =
      n === 1
        ? "—"
        : show(
            list.map((o) => ((o.peak - base) * 1024) / (n - 1)),
            0
          )
    console.log(
      `| ${mode} | ${n.toLocaleString("en")} | ${show(wall, 0)} | ${show(cpu, 0)} | ${show(built, 0)} | ${perKey} |`
    )
  }
}

const FIGURES = [
  ["wall", wallOf],
  ["client CPU", cpuOf],
]
const spread = (xs) => (Math.max(...xs) - Math.min(...xs)) / median(xs)
console.log("\nns/request, 65536 over 1024 requests per take:\n")
for (const mode of MODES) {
  for (const [name, of] of FIGURES) {
    const [small, large] = [1024, 65536].map((n) => results[0].get(`${mode} ${n}`).map(of))
    const ratio = median(large) / median(small)
    const noise = Math.max(spread(small), spread(large))
    const verdict = ratio <= 1 + noise ? "inside the band" : "OUTSIDE the band"
    console.log(
      `- ${mode}, ${name}: ${ratio.toFixed(2)}x, noise band ${(noise * 100).toFixed(0)}% (max - min over median): ${verdict}`
    )
  }
}

if (baseSpec !== null) {
  console.log(`\nthe build against the base, ns/request, ${runs} interleaved runs; median (min–max)\n`)
  console.log("| keys | requests per take | time | base | build | change | noise band | verdict |")
  console.log("| --- | ---: | --- | ---: | ---: | ---: | ---: | --- |")
  for (const mode of MODES) {
    for (const n of SIZES) {
      for (const [name, of] of FIGURES) {
        const [now, base, copy] = results.map((m) => m.get(`${mode} ${n}`).map(of))
        const change = median(now) / median(base) - 1
        const noise = median(copy.map((x, r) => Math.abs(x / base[r] - 1)))
        const beyond = change > 0 ? "SLOWER" : "faster"
        const verdict = Math.abs(change) <= noise ? "within" : beyond
        const percent = `${change > 0 ? "+" : ""}${(change * 100).toFixed(1)}%`
        console.log(
          `| ${mode} | ${n.toLocaleString("en")} | ${name} | ${show(base, 0)} | ${show(now, 0)} | ${percent} | ±${(noise * 100).toFixed(1)}% | ${verdict} |`
        )
      }
    }
  }
}
