#!/usr/bin/env node
// What one small HTTP/3 answer costs a program on HttpServer, in server CPU.
// Builds HttpArena's entry (bench/httparena/main.ts) from this checkout and
// from another commit, and runs both, and the base a second time, under h2load
// in interleaved rounds. The base's second run is the noise band: it is the
// same binary, so whatever separates the two is the machine. See
// bench/README.md ("HTTP/3 CPU a request").
//
//   bash bench/h3-latency/build-tools.sh && node bench/h3-entry.mjs --base REV [options]
//     --base REV       the commit to compare with, built in a worktree under build/
//     --rounds N       rounds; each runs every target once (default 9)
//     --requests N     requests a run, all of which must be answered (default 3000000)
//     --connections N  h2load's connections (default 64)
//     --streams N      requests in flight on each connection (default 64)
//     --workers N      the server's workers (default 4)
//     --tools DIR      where build-tools.sh installed (default ~/.cache/nish-h3-bench)
//
// Linux only: the CPU is utime + stime of the server and its workers, from
// /proc. Nothing is pinned, so the server and h2load share the machine.
import { spawn, spawnSync } from "node:child_process"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { homedir, tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { parseArgs } from "node:util"
import { withAllowPanics } from "../tests/allow-panics.js"

const root = resolve(import.meta.dirname, "..")
const PORTS = { http: "18080", tls: "18081", secure: "18443" }

const { values } = parseArgs({
  options: {
    base: { type: "string" },
    rounds: { type: "string", default: "9" },
    requests: { type: "string", default: "3000000" },
    connections: { type: "string", default: "64" },
    streams: { type: "string", default: "64" },
    workers: { type: "string", default: "4" },
    tools: { type: "string", default: join(homedir(), ".cache", "nish-h3-bench") },
  },
})
if (values.base === undefined) {
  throw new Error("--base REV is required: the commit to compare this checkout with")
}

/** The option `name` as a whole number above zero. */
const positive = (name) => {
  const n = Number(values[name])
  if (!(Number.isInteger(n) && n > 0)) {
    throw new Error(`--${name} takes a whole number above zero`)
  }
  return n
}
const rounds = positive("rounds")
const requests = positive("requests")
const connections = positive("connections")
const streams = positive("streams")
const workers = positive("workers")

const run = (cmd, args, cwd = root) => {
  const r = spawnSync(cmd, args, { cwd, encoding: "utf8" })
  if (r.status !== 0) {
    throw new Error(`${cmd} ${args.join(" ")} exited ${r.status}\n${r.stdout}${r.stderr}`)
  }
  return r.stdout
}

/**
 * Builds the entry of the checkout at `dir` with a compiler built from that
 * checkout: the compiler reads `nish:` and `std/` modules from the tree it
 * stands in, so another checkout's compiler would build another `std/`.
 */
const buildEntry = (dir) => {
  const seed = process.env.NISH_BOOTSTRAP || join(root, "build", "seed", "bin", "nish")
  if (!existsSync(seed)) {
    throw new Error("no seed: run bash scripts/fetch-seed.sh --force, or set NISH_BOOTSTRAP")
  }
  const out = join(dir, "build", "h3-entry")
  mkdirSync(out, { recursive: true })
  const nish = join(dir, "build", "nish-h3-entry")
  console.error(`building the compiler and the entry of ${dir}`)
  run(seed, withAllowPanics(seed, ["src/compile.ts", "--link", nish]), dir)
  const entry = join(out, "entry")
  const args = ["bench/httparena/main.ts", "-o", `${out}/`, "--link", entry, "--profile", "speed"]
  run(nish, withAllowPanics(nish, args), dir)
  return entry
}

/** utime + stime of `pid` and its children, in clock ticks. */
const cpuTicks = (pid) => {
  const children = spawnSync("pgrep", ["-P", String(pid)], { encoding: "utf8" }).stdout
  let ticks = 0
  for (const p of [pid, ...children.split("\n").filter(Boolean)]) {
    const stat = readFileSync(`/proc/${p}/stat`, "utf8")
    // The command name is in parentheses and may hold spaces: count from after it.
    const fields = stat.slice(stat.lastIndexOf(")") + 2).split(" ")
    ticks += Number(fields[11]) + Number(fields[12])
  }
  return ticks
}

const h2load = join(values.tools, "bin", "h2load")
if (!existsSync(h2load)) {
  throw new Error(`no ${h2load}: run bash bench/h3-latency/build-tools.sh`)
}
const sha = run("git", ["rev-parse", `${values.base}^{commit}`]).trim()
const baseDir = join(root, "build", `h3-baseline-${sha.slice(0, 12)}`)
if (!existsSync(baseDir)) {
  run("git", ["worktree", "add", "--detach", baseDir, sha])
}
const base = buildEntry(baseDir)
const here = buildEntry(root)
const ticksPerSecond = Number(run("getconf", ["CLK_TCK"]).trim())

const tmp = mkdtempSync(join(tmpdir(), "nish-h3-entry-"))
const key = join(tmp, "key.pem")
const cert = join(tmp, "cert.pem")
const data = join(tmp, "data.json")
writeFileSync(data, "[]\n")
const leaf = ["-newkey", "rsa:2048", "-nodes", "-days", "2", "-subj", "/CN=localhost"]
run("openssl", ["req", "-x509", ...leaf, "-keyout", key, "-out", cert])
const url = `https://localhost:${PORTS.secure}/baseline2?a=1&b=1`

const load = (n, c, m) => {
  const threads = String(Math.min(2, c))
  const shape = ["-n", String(n), "-c", String(c), "-m", String(m), "-t", threads]
  const out = spawnSync(h2load, ["--alpn-list=h3", ...shape, url], { encoding: "utf8" }).stdout
  return Number(/(\d+) succeeded/.exec(out)?.[1] ?? 0)
}

/** One run of `entry`: microseconds of server CPU a request. */
const measure = async (entry) => {
  const ports = [PORTS.http, "-1", "127.0.0.1", "128", String(workers), data, PORTS.tls]
  const server = spawn(entry, [...ports, cert, key, PORTS.secure], { stdio: "ignore" })
  const exited = new Promise((done) => server.on("exit", done))
  try {
    let up = false
    for (let i = 0; i < 20 && !up && server.exitCode === null; i++) {
      await new Promise((r) => setTimeout(r, 100))
      up = load(1, 1, 1) === 1
    }
    if (!up) {
      throw new Error(`${entry} did not answer on ${PORTS.secure}`)
    }
    const before = cpuTicks(server.pid)
    const answered = load(requests, connections, streams)
    const ticks = cpuTicks(server.pid) - before
    if (answered !== requests) {
      throw new Error(`${entry} answered ${answered} of ${requests} requests`)
    }
    return (ticks / ticksPerSecond / requests) * 1e6
  } finally {
    server.kill("SIGTERM")
    await exited
  }
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b)
  return (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2
}
const percent = (x) => `${x < 0 ? "" : "+"}${x.toFixed(1)}%`

const targets = [
  { name: "base", entry: base, us: [] },
  { name: "base again", entry: base, us: [] },
  { name: "this checkout", entry: here, us: [] },
]
try {
  for (let round = 0; round < rounds; round++) {
    for (const t of round % 2 === 0 ? targets : targets.toReversed()) {
      const us = await measure(t.entry)
      t.us.push(us)
      console.error(`round ${round + 1}: ${t.name} ${us.toFixed(3)} us/request`)
    }
  }
} finally {
  rmSync(tmp, { recursive: true, force: true })
}

console.log(`base ${sha}, ${rounds} rounds of ${requests} requests, every one answered`)
console.log("| build | CPU a request, us: median [range] | against base, pair by pair | lower in |")
console.log("| --- | ---: | ---: | ---: |")
for (const t of targets) {
  const range = `[${Math.min(...t.us).toFixed(2)}, ${Math.max(...t.us).toFixed(2)}]`
  const pairs = t.us.map((us, i) => 100 * (us / targets[0].us[i] - 1))
  const ratio = `${percent(median(pairs))} [${percent(Math.min(...pairs))}, ${percent(Math.max(...pairs))}]`
  const lower = `${pairs.filter((p) => p < 0).length} of ${rounds}`
  const against = t === targets[0] ? "| |" : `${ratio} | ${lower} |`
  console.log(`| ${t.name} | ${median(t.us).toFixed(2)} ${range} | ${against}`)
}
