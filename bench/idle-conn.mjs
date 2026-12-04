#!/usr/bin/env node
// What one idle keep-alive connection costs a Nish HTTP server: the bytes the
// server process holds for it, and the kernel memory charged to the server
// for its socket, descriptor and readiness registration.
//
//   node bench/idle-conn.mjs                                  # every server, 1k to 16k, 3 rounds
//   node bench/idle-conn.mjs --servers async --counts 2000,8000 --rounds 1
//
// Each server is a shipped bench entry, built first with
//
//   build/nish --allow-panics bench/techempower/main.ts --link build/idle/entry --profile speed
//   build/nish --allow-panics bench/techempower/async-main.ts --link build/idle/async --profile speed
//   build/nish --allow-panics bench/http-server-ring/server.ts --link build/idle/facade --profile speed
//
// `entry` is the explicit `pollWait` loop (`TfbServer`, one process), `async`
// is `serveOn` of `nish/net/serve`, a task per connection, and `facade` and
// `facade-ring` are `nish/net/http-server` on descriptors and on io_uring slots.
//
// A round starts the server, serves and closes one warm-up connection, and
// reads the baseline. It then opens connections up to each count in turn,
// sends one request on each and reads its whole answer, so every connection
// has been served once and sits in keep-alive, waits `--settle` ms and reads
// again. Last it closes them all and reads once more, to see whether the
// memory follows the connections back down. A connection's cost is the growth
// over the baseline divided by the connections open.
//
// The client spreads its connections over `--sources` loopback addresses
// (127.0.0.2 up), so a count past the 28,232 ports of one source address does
// not run out of ephemeral ports. It opens at most `--batch` at once, so the
// listen backlog (4,096 in every entry) is never what refuses one.
//
// The kernel side is read from a memory cgroup the script makes for the
// server alone, so it counts the server's sockets and not the client's. On
// cgroup v1 it reads `memory.kmem.usage_in_bytes` (slab: socket, file,
// epoll and io_uring objects) and `memory.kmem.tcp.usage_in_bytes` (socket
// buffers, counted once a tcp limit is set, which the script does); on v2,
// `memory.stat`'s `kernel` and `sock`. Without a cgroup it can write, those
// columns read n/a. The server's own memory is `/proc/<pid>/status`'s
// `RssAnon`: its heap, not the pages of its binary.
//
// Rounds rotate the servers' order; each figure is the median of the rounds
// beside their spread (min to max), the noise band. Linux only, run as a user
// that may raise its own descriptor limit to the hard one, from the
// repository root.
import { execFileSync, spawn } from "node:child_process"
import { existsSync, mkdirSync, readdirSync, readFileSync, rmdirSync, writeFileSync } from "node:fs"
import { connect } from "node:net"
import { join } from "node:path"

const SERVERS = {
  entry: {
    bin: "entry",
    args: (listenPort, slotCount) => [String(listenPort), "1", "127.0.0.1", String(slotCount), "1"],
    path: "/plaintext",
  },
  async: {
    bin: "async",
    args: (listenPort, slotCount) => [String(listenPort), "1", "127.0.0.1", String(slotCount)],
    path: "/plaintext",
  },
  facade: {
    bin: "facade",
    args: (listenPort, slotCount) => [String(listenPort), String(slotCount), "0"],
    path: "/baseline11?a=1&b=2",
  },
  "facade-ring": {
    bin: "facade",
    args: (listenPort, slotCount) => [String(listenPort), String(slotCount), "1"],
    path: "/baseline11?a=1&b=2",
  },
}

const args = process.argv.slice(2)
let servers = Object.keys(SERVERS)
let counts = [1000, 4000, 8000, 16000]
let rounds = 3
let binDir = "build/idle"
let sources = 4
let batch = 256
let settle = 1000
let port = 18080
let json = ""
let slots = 0
for (let k = 0; k < args.length; k++) {
  const a = args[k]
  if (a === "--servers") {
    servers = args[++k].split(",")
  } else if (a === "--counts") {
    counts = args[++k].split(",").map(Number)
  } else if (a === "--rounds") {
    rounds = Number(args[++k])
  } else if (a === "--bin-dir") {
    binDir = args[++k]
  } else if (a === "--sources") {
    sources = Number(args[++k])
  } else if (a === "--batch") {
    batch = Number(args[++k])
  } else if (a === "--settle") {
    settle = Number(args[++k])
  } else if (a === "--port") {
    port = Number(args[++k])
  } else if (a === "--slots") {
    slots = Number(args[++k])
  } else if (a === "--json") {
    json = args[++k]
  } else {
    console.error(
      "usage: node bench/idle-conn.mjs [--servers a,b] [--counts n,m] [--rounds n] [--bin-dir dir]\n" +
        "         [--sources n] [--batch n] [--settle ms] [--port p] [--slots n] [--json file]"
    )
    process.exit(2)
  }
}
for (const s of servers) {
  if (!SERVERS[s]) {
    console.error(`idle-conn: no server named ${s}; the names are ${Object.keys(SERVERS).join(", ")}`)
    process.exit(2)
  }
  const bin = join(binDir, SERVERS[s].bin)
  if (!existsSync(bin)) {
    console.error(`idle-conn: ${bin} is missing; build it as this script's header says`)
    process.exit(2)
  }
}
counts.sort((x, y) => x - y)
const most = counts[counts.length - 1]
// Every entry sizes some of its tables from its slot count, so it is one
// figure for the whole run: the largest count unless `--slots` names another.
slots = slots || most

// Both ends of every connection hold a descriptor, and the client and server
// each need room for all of theirs, so both run at the hard limit. The
// server inherits the client's limit, and a count it cannot hold shows up as
// failed connections rather than a clamp.
const hardLimit = (() => {
  const line = readFileSync("/proc/self/limits", "utf8")
    .split("\n")
    .find((l) => l.startsWith("Max open files"))
  const hard = line.trim().split(/\s+/)[4]
  return hard === "unlimited" ? 1048576 : Number(hard)
})()
execFileSync("prlimit", ["--pid", String(process.pid), `--nofile=${hardLimit}:${hardLimit}`])
if (most + 64 > hardLimit) {
  console.error(`idle-conn: ${most} connections need more than the descriptor limit (${hardLimit})`)
  process.exit(2)
}

/** The memory cgroup this script runs in, and a child of it for one server, or null where none can be made. */
const cgroup = (() => {
  const lines = readFileSync("/proc/self/cgroup", "utf8").trim().split("\n")
  const v1 = lines.find((l) => l.split(":")[1].split(",").includes("memory"))
  const base = v1
    ? join("/sys/fs/cgroup/memory", v1.split(":")[2])
    : join("/sys/fs/cgroup", lines.find((l) => l.startsWith("0::"))?.slice(3) ?? "/")
  const dir = join(base, `nish-idle-${process.pid}`)
  try {
    mkdirSync(dir)
  } catch {
    return null
  }
  const version = v1 ? 1 : 2
  if (version === 1) {
    // v1 counts socket buffers per cgroup only once a tcp limit is set; this
    // one is far above anything the run reaches.
    try {
      writeFileSync(join(dir, "memory.kmem.tcp.limit_in_bytes"), String(2 ** 40))
    } catch {
      // A kernel that refuses the limit leaves the tcp column at zero.
    }
  }
  return { dir, version }
})()

/** Removes the cgroup once its last server has exited. */
const dropCgroup = () => {
  if (cgroup) {
    try {
      rmdirSync(cgroup.dir)
    } catch {
      // A server still exiting keeps it busy; the kernel frees an empty one.
    }
  }
}

/** Kernel bytes charged to the server's cgroup: slab and socket buffers. */
const kernelBytes = () => {
  if (!cgroup) {
    return { kmem: Number.NaN, tcp: Number.NaN }
  }
  if (cgroup.version === 1) {
    const read = (f) => Number(readFileSync(join(cgroup.dir, f), "utf8"))
    return { kmem: read("memory.kmem.usage_in_bytes"), tcp: read("memory.kmem.tcp.usage_in_bytes") }
  }
  const stat = Object.fromEntries(
    readFileSync(join(cgroup.dir, "memory.stat"), "utf8")
      .trim()
      .split("\n")
      .map((l) => l.split(" "))
      .map(([k, v]) => [k, Number(v)])
  )
  return { kmem: stat.kernel, tcp: stat.sock }
}

/** The server's anonymous resident bytes, its peak resident bytes, and its descriptor count. */
const processState = (pid) => {
  const status = readFileSync(`/proc/${pid}/status`, "utf8")
  const kb = (name) => Number(status.match(new RegExp(`^${name}:\\s+(\\d+) kB`, "m"))[1]) * 1024
  return { anon: kb("RssAnon"), hwm: kb("VmHWM"), fds: readdirSync(`/proc/${pid}/fd`).length }
}

/** Everything one reading takes. */
const sample = (pid) => ({ ...processState(pid), ...kernelBytes() })

const delay = (ms) => new Promise((done) => setTimeout(done, ms))

/**
 * Starts a server inside the cgroup and resolves once it prints its
 * `listening` line. A shell joins the cgroup and then execs the server, so the
 * server's first allocation is already charged there.
 */
const startServer = (name, at) =>
  new Promise((resolve, reject) => {
    const spec = SERVERS[name]
    const bin = join(binDir, spec.bin)
    const argv = spec.args(at, slots)
    const child = cgroup
      ? spawn("sh", ["-c", 'echo $$ > "$0/cgroup.procs" && exec "$@"', cgroup.dir, bin, ...argv], {
          stdio: ["ignore", "pipe", "inherit"],
        })
      : spawn(bin, argv, { stdio: ["ignore", "pipe", "inherit"] })
    let out = ""
    const timer = setTimeout(() => reject(new Error(`${name} did not listen within 10 s: ${out}`)), 10000)
    child.stdout.on("data", (d) => {
      out += d
      if (out.includes("listening")) {
        clearTimeout(timer)
        resolve(child)
      }
    })
    child.on("exit", (code, signal) => {
      clearTimeout(timer)
      reject(new Error(`${name} exited (${code ?? signal}) before it listened: ${out}`))
    })
  })

/**
 * Opens one connection, sends one request and resolves with the socket once
 * the whole answer is read, so the connection is served and idle. A failure
 * resolves null and is counted, since a server that cannot hold a count is a
 * finding, not a crash of the script.
 */
const openIdle = (at, source, path) =>
  new Promise((resolve) => {
    const socket = connect({ host: "127.0.0.1", port: at, localAddress: source })
    let got = Buffer.alloc(0)
    const timer = setTimeout(() => finish(false), 15000)
    const finish = (ok) => {
      clearTimeout(timer)
      socket.removeAllListeners("data")
      if (!ok) {
        socket.destroy()
      }
      resolve(ok ? socket : null)
    }
    socket.on("error", () => finish(false))
    socket.on("close", () => finish(false))
    socket.on("connect", () => {
      socket.write(`GET ${path} HTTP/1.1\r\nHost: 127.0.0.1\r\n\r\n`)
    })
    socket.on("data", (d) => {
      got = Buffer.concat([got, d])
      const end = got.indexOf("\r\n\r\n")
      if (end < 0) {
        return
      }
      const length = got
        .subarray(0, end)
        .toString("latin1")
        .match(/content-length:\s*(\d+)/i)
      if (!length || got.length >= end + 4 + Number(length[1])) {
        finish(true)
      }
    })
  })

/** Opens connections until `open` holds `target`, at most `batch` in flight; answers how many failed. */
const fillTo = async (open, target, at, path) => {
  let failed = 0
  let next = open.length
  const worker = async () => {
    while (next < target + failed && open.length < target) {
      const n = next++
      const s = await openIdle(at, `127.0.0.${2 + (n % sources)}`, path)
      if (s) {
        open.push(s)
      } else {
        failed++
        if (failed > target) {
          return
        }
      }
    }
  }
  await Promise.all(Array.from({ length: batch }, worker))
  return failed
}

/** One round of one server: its baseline, a reading at each count, and one after every connection closes. */
const measure = async (name, at) => {
  const child = await startServer(name, at)
  const pid = child.pid
  try {
    const warm = await openIdle(at, "127.0.0.2", SERVERS[name].path)
    if (!warm) {
      throw new Error(`${name} did not answer its warm-up request`)
    }
    warm.destroy()
    await delay(settle)
    const base = sample(pid)
    const open = []
    const readings = []
    for (const count of counts) {
      const failed = await fillTo(open, count, at, SERVERS[name].path)
      await delay(settle)
      readings.push({ count, open: open.length, failed, ...sample(pid) })
    }
    for (const s of open) {
      s.destroy()
    }
    await delay(settle * 2)
    return { base, at: readings, closed: sample(pid) }
  } finally {
    child.kill("SIGKILL")
    await new Promise((done) => (child.exitCode !== null ? done() : child.on("exit", done)))
  }
}

const median = (xs) => {
  const s = [...xs].sort((x, y) => x - y)
  const m = s.length >> 1
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}
const fmt = (xs, digits = 0) => {
  if (xs.some(Number.isNaN)) {
    return "n/a"
  }
  const f = (x) => x.toLocaleString("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits })
  return xs.length < 2 ? f(xs[0]) : `${f(median(xs))} (${f(Math.min(...xs))}–${f(Math.max(...xs))})`
}

const results = Object.fromEntries(servers.map((s) => [s, []]))
for (let r = 0; r < rounds; r++) {
  const order = servers.map((_, k) => servers[(k + r) % servers.length])
  for (const [k, name] of order.entries()) {
    // A fresh port each run, so a TIME_WAIT socket from the last never meets the next.
    const at = port + r * servers.length + k
    process.stderr.write(`round ${r + 1}/${rounds}: ${name} on ${at}\n`)
    results[name].push(await measure(name, at))
  }
}
dropCgroup()

if (json) {
  writeFileSync(
    json,
    `${JSON.stringify({ counts, rounds, sources, batch, settle, cgroup: cgroup?.version ?? null, results }, null, 2)}\n`
  )
}

const mb = (b) => b / 1048576
console.log(
  `Kernel memory read from: ${cgroup ? `a cgroup v${cgroup.version} memory cgroup of the server alone` : "nowhere (no writable memory cgroup)"}`
)
console.log(
  `Rounds: ${rounds}; median (min–max). Bytes are a connection's share of the growth over the baseline.\n`
)
for (const name of servers) {
  const runs = results[name]
  console.log(`### ${name}\n`)
  console.log(
    `Baseline: ${fmt(
      runs.map((x) => mb(x.base.anon)),
      1
    )} MB anonymous resident, ${fmt(
      runs.map((x) => mb(x.base.kmem)),
      1
    )} MB kernel, ${fmt(runs.map((x) => x.base.fds))} descriptors.\n`
  )
  console.log(
    "| connections | failed | process B/conn | process B/conn, marginal | kernel B/conn | socket buffers B/conn | descriptors/conn |"
  )
  console.log("| ---: | ---: | ---: | ---: | ---: | ---: | ---: |")
  for (const [k, count] of counts.entries()) {
    const row = runs.map((x) => ({ ...x.at[k], base: x.base, before: k > 0 ? x.at[k - 1] : null }))
    const per = (f) => row.map((x) => (x.open > 0 ? f(x) / x.open : Number.NaN))
    // The growth from the count before to this one, over the connections it
    // added: what one more connection costs once the fixed steps are taken.
    const marginal = row.map((x) =>
      x.before && x.open > x.before.open ? (x.anon - x.before.anon) / (x.open - x.before.open) : Number.NaN
    )
    const cells = [
      count.toLocaleString("en-US"),
      fmt(row.map((x) => x.failed)),
      fmt(per((x) => x.anon - x.base.anon)),
      k > 0 ? fmt(marginal) : "",
      fmt(per((x) => x.kmem - x.base.kmem)),
      fmt(per((x) => x.tcp - x.base.tcp)),
      fmt(
        per((x) => x.fds - x.base.fds),
        2
      ),
    ]
    console.log(`| ${cells.join(" | ")} |`)
  }
  console.log(
    `\nAfter closing all: ${fmt(
      runs.map((x) => mb(x.closed.anon)),
      1
    )} MB anonymous resident (peak ${fmt(
      runs.map((x) => mb(x.closed.hwm)),
      1
    )} MB), ${fmt(
      runs.map((x) => mb(x.closed.kmem)),
      1
    )} MB kernel, ${fmt(runs.map((x) => x.closed.fds))} descriptors.\n`
  )
}
