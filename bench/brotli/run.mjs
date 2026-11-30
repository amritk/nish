#!/usr/bin/env node
// WP73 S1: gzip's levels against Brotli's qualities on json-comp's bodies,
// scored by json-comp's own formula (docs/wp73-brotli.md §1).
//
//   node bench/brotli/run.mjs [--rounds N] [--calls N] [--requests N] [--compiler path]
//
// Writes json-comp's three bodies (bodies.mjs) to build/bench/brotli/ and
// builds three programs: main.ts (the gzip side, the shipped
// `HttpCompressor.compressAnyway`), brotli.c (the Brotli side, the system
// libbrotlienc) and bench/http-compress/server.ts (a Nish `Http1Server`). Each
// of `--rounds` (default 5) rounds runs the three in turn, the order reversed
// every other round:
//
//   - each compressor, pinned to one core, `--calls` (default 2000) calls a
//     body and row, after 200 untimed ones; it writes every stream, and the
//     round fails, exit 1, unless zlib.gunzipSync or zlib.brotliDecompressSync
//     gives back the body byte for byte;
//   - for each body, the server under `none` (no compression) answering it to
//     bench/http-compress/client.py over one loopback keep-alive connection:
//     a tenth of `--requests` (default 30000) to warm, then `--requests`. The
//     server's CPU time per response (its schedstat run time, in ns) is the
//     uncompressed per-request cost, and the client's TCP_INFO bytes received
//     less the body is the response head.
//
// json-comp rotates its three requests evenly, so a row's figures are the
// mean over the bodies of one response each:
//
//   bytes   the response on the wire: the measured head, plus for a coded row
//           `content-encoding: gzip|br` and `vary: accept-encoding` (the
//           fields HttpCompressor.addFields adds) and the change in the
//           content-length's digits, plus the coded body;
//   rate    1 / (uncompressed per-request cost + the row's compression time);
//   score   rate * (smallest bytes in the table / bytes)^2.
//
// A round scores every row from its own timings; the table gives each row's
// median and the spread (max - min) of its rounds' scores, the noise band. The
// verdict is go when a Brotli row's median beats the best gzip row's by more
// than the larger of the two bands. Linux only: it reads /proc and TCP_INFO,
// and pins with taskset.
import { spawn, spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import zlib from "node:zlib"
import { fileURLToPath } from "node:url"
import { withAllowPanics } from "../../tests/allow-panics.js"
import { HTTPARENA_COMMIT, PAIRS, writeBodies } from "./bodies.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, "..", "..")
const out = path.join(root, "build", "bench", "brotli")
const flag = (name, fallback) => {
  const i = process.argv.indexOf(name)
  return i >= 0 && i + 1 < process.argv.length ? process.argv[i + 1] : fallback
}
const rounds = Number(flag("--rounds", "5"))
if (!Number.isInteger(rounds) || rounds < 1) {
  process.stderr.write("bench/brotli: --rounds takes a whole number of at least 1\n")
  process.exit(2)
}
const calls = flag("--calls", "2000")
const requests = Number(flag("--requests", "30000"))
const fallbackCompiler = fs.existsSync(path.join(root, "build", "nish"))
  ? path.join(root, "build", "nish")
  : path.join(root, "build", "seed", "bin", "nish")
const compiler = path.resolve(flag("--compiler", fallbackCompiler))

/** The server the bench is measuring, if one is running; killed on any exit. */
let live = null
process.on("exit", () => live?.kill())

/** Runs a command, failing the bench with its output when it fails. */
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8" })
  if (r.status !== 0) {
    process.stderr.write(`${cmd} ${args.join(" ")}\n${r.stdout}${r.stderr}`)
    process.exit(1)
  }
  return r.stdout
}

/** The core the compressors are pinned to: the last one the process may use. */
const core = os.availableParallelism() - 1
const pinned = (exe, args) => run("taskset", ["-c", String(core), exe, ...args])

/** A single-threaded process's CPU run time so far, in ns (schedstat's first field). */
const cpuNanos = (pid) => Number(fs.readFileSync(`/proc/${pid}/schedstat`, "utf8").split(" ")[0])

const startServer = (port, file) =>
  new Promise((resolve, reject) => {
    const child = spawn(
      "taskset",
      ["-c", String(core), path.join(out, "server"), String(port), "none", file],
      {
        stdio: ["ignore", "pipe", "inherit"],
      }
    )
    child.stdout.on("data", (chunk) => {
      if (String(chunk).includes("listening")) {
        resolve(child)
      }
    })
    child.on("exit", (code) => reject(new Error(`server exited with ${code}`)))
  })

const client = (port, n, seed, file) =>
  JSON.parse(
    run("python3", [
      path.join(root, "bench", "http-compress", "client.py"),
      String(port),
      String(n),
      String(seed),
      file,
    ])
  )

const files = await writeBodies(out)
const bodies = files.map((f) => fs.readFileSync(f))
run(
  compiler,
  withAllowPanics(compiler, [
    path.join(here, "main.ts"),
    "-o",
    `${out}/`,
    "--link",
    path.join(out, "gzip-nish"),
  ])
)
run(
  compiler,
  withAllowPanics(compiler, [
    path.join(root, "bench", "http-compress", "server.ts"),
    "-o",
    `${out}/`,
    "--link",
    path.join(out, "server"),
  ])
)
run("clang", ["-O3", path.join(here, "brotli.c"), "-o", path.join(out, "brotli-c"), "-lbrotlienc"])
// The libbrotlienc brotli-c loads, read before measuring so a layout the
// version cannot be read from fails before the run, not after it.
const linked = run("ldd", [path.join(out, "brotli-c")]).match(/libbrotlienc\.so\S*\s+=>\s+(\S+)/)
const brotliVersion = linked === null ? null : fs.realpathSync(linked[1]).match(/\.so\.(\d+\.\d+\.\d+)$/)
if (brotliVersion === null) {
  process.stderr.write("bench/brotli: cannot read libbrotlienc's version from the library brotli-c links\n")
  process.exit(1)
}

/** Decodes `stream` as `coding` and fails the run unless it is `body`. */
const verify = (coding, stream, body, what) => {
  const back = coding === "gzip" ? zlib.gunzipSync(stream) : zlib.brotliDecompressSync(stream)
  if (!back.equals(body)) {
    process.stderr.write(`bench/brotli: ${what} does not decode to its body\n`)
    process.exit(1)
  }
}

// row label -> { coding, size: [per body], ns: [round][per body] }
const rows = new Map()
const compressors = (r) => {
  for (const exe of ["gzip-nish", "brotli-c"]) {
    for (const line of pinned(path.join(out, exe), [calls, out, ...files])
      .trim()
      .split("\n")) {
      const [coding, label, index, input, size, ns, n] = line.split(" ")
      const k = Number(index)
      if (Number(input) !== bodies[k].length) {
        process.stderr.write(`bench/brotli: ${exe} read ${input} bytes of body ${k}\n`)
        process.exit(1)
      }
      const ext = coding === "gzip" ? "gz" : "br"
      const stream = fs.readFileSync(path.join(out, `${coding}-${label}-${k}.${ext}`))
      if (stream.length !== Number(size)) {
        process.stderr.write(
          `bench/brotli: ${coding} ${label} wrote ${stream.length} bytes, printed ${size}\n`
        )
        process.exit(1)
      }
      verify(coding, stream, bodies[k], `${coding} ${label} on body ${k}`)
      const key = `${coding} ${label}`
      const row = rows.get(key) ?? { coding, label, size: [], ns: [] }
      row.size[k] = stream.length
      row.ns[r] = row.ns[r] ?? []
      row.ns[r][k] = Number(ns) / Number(n)
      rows.set(key, row)
    }
  }
}

// per round, per body: { ns, head }
const plain = []
let nextPort = 19500 + Math.floor(Math.random() * 1000)
const servers = async (r) => {
  plain[r] = []
  for (let k = 0; k < files.length; k++) {
    nextPort += 1
    const server = await startServer(nextPort, files[k])
    live = server
    client(nextPort, Math.ceil(requests / 10), 2, files[k])
    const before = cpuNanos(server.pid)
    const counts = client(nextPort, requests, 1, files[k])
    const ns = (cpuNanos(server.pid) - before) / counts.requests
    server.removeAllListeners("exit")
    server.kill()
    live = null
    if (counts.gzipped !== 0 || counts.requests !== requests) {
      process.stderr.write(`bench/brotli: the uncompressed server answered ${JSON.stringify(counts)}\n`)
      process.exit(1)
    }
    plain[r][k] = {
      ns,
      head: counts.bytes_received / counts.requests - bodies[k].length,
    }
  }
}

for (let r = 0; r < rounds; r++) {
  const steps = [() => compressors(r), () => servers(r)]
  for (const step of r % 2 === 0 ? steps : steps.reverse()) {
    await step()
  }
}

const digits = (n) => String(n).length
/** Mean wire bytes of a response under `coding` (null: identity) with coded sizes `size`. */
const wireBytes = (coding, size) => {
  let total = 0
  for (let k = 0; k < bodies.length; k++) {
    const head = plain[0][k].head
    if (coding === null) {
      total += head + bodies[k].length
    } else {
      const fields =
        `content-encoding: ${coding === "brotli" ? "br" : "gzip"}\r\n`.length +
        "vary: accept-encoding\r\n".length
      total += head + fields + digits(size[k]) - digits(bodies[k].length) + size[k]
    }
  }
  return total / bodies.length
}
const heads = plain.flat().map((p) => p.head)
if (heads.some((h) => h !== heads[0])) {
  process.stderr.write(`bench/brotli: the response head varied: ${heads.join(" ")}\n`)
  process.exit(1)
}

const table = [
  {
    coding: null,
    label: "identity",
    size: bodies.map((b) => b.length),
    ns: plain.map(() => [0, 0, 0]),
  },
  ...rows.values(),
]
for (const row of table) {
  row.bytes = wireBytes(row.coding, row.size)
}
const smallest = Math.min(...table.map((row) => row.bytes))
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length
/** The middle value, or the mean of the two middle values for an even count. */
const median = (xs) => {
  const sorted = [...xs].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}
for (const row of table) {
  row.scores = []
  row.compressNs = []
  for (let r = 0; r < rounds; r++) {
    const ns = mean(bodies.map((_, k) => plain[r][k].ns + row.ns[r][k]))
    row.compressNs.push(mean(row.ns[r]))
    row.scores.push((1e9 / ns) * (smallest / row.bytes) ** 2)
  }
  row.score = median(row.scores)
  row.band = Math.max(...row.scores) - Math.min(...row.scores)
}

const commit = run("git", ["rev-parse", "HEAD"]).trim()
const cpu = (fs.readFileSync("/proc/cpuinfo", "utf8").match(/model name\s*:\s*(.*)/) ?? [])[1] ?? "unknown"
console.log(
  `commit ${commit}; ${cpu}, ${os.availableParallelism()} cores, compressors pinned to core ${core}`
)
console.log(
  `libbrotlienc ${brotliVersion[1]}; node ${process.version}; compiler ${path.relative(root, compiler)}`
)
console.log(
  `bodies: HttpArena ${HTTPARENA_COMMIT.slice(0, 12)}'s /json/{count}?m= at ${PAIRS.map(([c, m]) => `${c},${m}`).join(" ")}: ` +
    `${bodies.map((b) => b.length).join(", ")} bytes; response head ${heads[0]} bytes`
)
console.log(
  `uncompressed per-request cost (server CPU ns/response, median of ${rounds} rounds of ${requests}): ` +
    `${bodies.map((_, k) => Math.round(median(plain.map((p) => p[k].ns)))).join(", ")}`
)
console.log(
  `${rounds} rounds of ${calls} calls a row and body; score = rate * (${smallest.toFixed(1)} / bytes)^2\n`
)
console.log("| row | coded bytes (3 bodies) | bytes/response | compress µs/response | score | band |")
console.log("| --- | --- | --- | --- | --- | --- |")
for (const row of table) {
  const name = row.coding === null ? "identity" : `${row.coding} ${row.label}`
  console.log(
    `| ${name} | ${row.size.join(", ")} | ${row.bytes.toFixed(1)} | ${(median(row.compressNs) / 1e3).toFixed(2)} | ` +
      `${Math.round(row.score)} | ${Math.round(row.band)} |`
  )
}
const best = (coding) =>
  table.filter((row) => row.coding === coding).reduce((a, b) => (b.score > a.score ? b : a))
const gzip = best("gzip")
const brotli = best("brotli")
const band = Math.max(gzip.band, brotli.band)
const margin = brotli.score - gzip.score
console.log(
  `\nbest gzip: ${gzip.label} (${Math.round(gzip.score)}); best Brotli: ${brotli.label} (${Math.round(brotli.score)}); ` +
    `margin ${Math.round(margin)}, band ${Math.round(band)}: ${margin > band ? "go" : "no-go"}`
)
