#!/usr/bin/env node
// Counts what `before` and `after` cost on a route bound to no step, on
// `HttpServer` (bench/http-steps/server.ts) and `HttpHandler` (handler.ts),
// in retired instructions (docs/BENCHMARKS.md, "Steps on a route bound to
// none (WP43 S5)").
//
// Each program is built once with `--profile speed`, beside a byte-identical
// copy, and each binary is counted as two sides: "none", started with steps 0,
// whose loop calls neither, and "steps", started with steps 1, whose loop
// calls `before` and `after` on every request. One binary serves both, so
// start-up and every other path are the same code. With `--before <nish>`,
// each program is also built by that compiler, against its own `std/` (one
// built from `main`, say), and counted as two more sides, "main none" and
// "main steps".
//
// Every run starts the binary under `valgrind --tool=cachegrind
// --cache-sim=no`, with bench/run.mjs's pinned environment (libc's string
// functions, `NISH_SIMD=base`, the hash key fixed by bench/fixed-key.c), as
// `<binary> <port> <requests> <steps>`, sends <requests> requests one after
// another over one keep-alive connection, each once the last answer has
// arrived, and reads cachegrind's `summary:` once the server returns. The
// requests are `GET /plaintext` and `GET /id/42?name=x`, each with only a
// `Host` field, at each of `--requests` (2,000 and 4,000 by default), so the
// difference between two counts is the requests' own cost and start-up
// cancels. Every binary must give every request the same answer. The rounds
// are interleaved: each round counts every binary and side once.
//
// It prints each cell's counts, round by round, and, read by each side's
// least count, what steps cost over none at each request count and per
// request between the two.
//
//   node bench/http-steps/run.mjs [--compiler build/nish] [--before <nish>] [--rounds 3] [--requests 2000,4000]
import { execFileSync, spawn } from "node:child_process"
import fs from "node:fs"
import net from "node:net"
import path from "node:path"

import { compileArgv, compilerFrom } from "../compiler.mjs"

const root = path.resolve(import.meta.dirname, "..", "..")
const head = compilerFrom(process.argv.slice(2))
const rest = head.rest
const flag = (name, fallback) => {
  const at = rest.indexOf(name)
  return at >= 0 && at + 1 < rest.length ? rest[at + 1] : fallback
}
const before = flag("--before", null)
const rounds = Number(flag("--rounds", "3"))
const counts = flag("--requests", "2000,4000").split(",").map(Number)
if (!(rounds >= 1) || counts.some((n) => !(n >= 1))) {
  console.error("--rounds and --requests take positive numbers")
  process.exit(2)
}

const outDir = path.join(root, "build", "bench-http-steps")
fs.rmSync(outDir, { recursive: true, force: true })
fs.mkdirSync(outDir, { recursive: true })

// bench/run.mjs's pinned environment for a counted run, which says why each is pinned.
const PINNED_LIBC = [
  "glibc.cpu.hwcaps=-AVX_Fast_Unaligned_Load,-AVX2,-AVX512F,-AVX512VL,-ERMS,-FSRM,-SSSE3",
  "glibc.cpu.x86_non_temporal_threshold=0x0fffffffffffffff",
  "glibc.cpu.x86_rep_movsb_threshold=0x0fffffffffffffff",
  "glibc.cpu.x86_rep_stosb_threshold=0x0fffffffffffffff",
].join(":")
const FIXED_KEY = "fixed-key.so"
const CC = process.env.CC || "cc"
const VALGRIND = "valgrind"
execFileSync(CC, [
  "-O2",
  "-shared",
  "-fPIC",
  "-o",
  path.join(outDir, FIXED_KEY),
  path.join(root, "bench", "fixed-key.c"),
])

/** `program` built by `compiler` into `<outDir>/<name>/`, as `label` and a byte-identical copy beside it. */
const build = (compiler, program, name, label) => {
  const dir = path.join(outDir, name)
  const app = path.join(dir, "app")
  execFileSync(
    compiler.cmd,
    compileArgv(compiler, [program, "-o", `${dir}/`, "--link", app, "--profile", "speed"]),
    {
      cwd: root,
      stdio: ["ignore", "ignore", "inherit"],
    }
  )
  fs.copyFileSync(path.join(outDir, FIXED_KEY), path.join(dir, FIXED_KEY))
  const copy = path.join(dir, "app-copy")
  fs.copyFileSync(app, copy)
  fs.chmodSync(copy, 0o755)
  return [
    { label, exe: app },
    { label: `${label} copy`, exe: copy },
  ]
}

/** Each binary of `program` twice, as its "none" and "steps" sides. */
const sides = (program, name) => {
  const builds = [
    ...build(head, program, `${name}-head`, ""),
    ...(before === null ? [] : build(compilerFrom(["--compiler", before]), program, `${name}-main`, "main")),
  ]
  return builds.flatMap((b) =>
    ["0", "1"].map((steps) => ({
      label: `${b.label.startsWith("main") ? "main " : ""}${steps === "1" ? "steps" : "none"}${b.label.endsWith("copy") ? " copy" : ""}`,
      exe: b.exe,
      steps,
    }))
  )
}

const programs = [
  { name: "HttpServer", sides: sides("bench/http-steps/server.ts", "server") },
  { name: "HttpHandler", sides: sides("bench/http-steps/handler.ts", "handler") },
]
const routes = ["/plaintext", "/id/42?name=x"]

/** The `summary:` count cachegrind wrote to `file`. */
const summary = (file) => {
  const m = fs.readFileSync(file, "utf8").match(/^summary: (\d+)$/m)
  if (!m) {
    throw new Error(`no summary line in ${file}`)
  }
  return Number(m[1])
}

/** A free port on 127.0.0.1, as the kernel picks one. */
const freePort = () =>
  new Promise((resolve) => {
    const s = net.createServer().listen(0, "127.0.0.1", () => {
      const { port } = s.address()
      s.close(() => resolve(port))
    })
  })

/** How long one counted run may take, cachegrind's start included, before it is killed. */
const RUN_TIMEOUT_MS = 300_000

/** How many ports a run tries when its binary exits before it listens. */
const PORT_TRIES = 3

/** A binary that exited before it listened, which a port taken since `freePort` closed it causes. */
class NotListening extends Error {}

/**
 * `side`'s binary counted once: started under cachegrind, sent `requests`
 * requests for `route` one at a time over one connection, and waited for
 * until it returns. The answer is every distinct status line and body.
 * `freePort` closes its socket before the binary binds the port, so another
 * process can take it between: a binary that exits before it listens is run
 * again on a new port, up to `PORT_TRIES` times.
 */
const countOnce = async (side, route, requests) => {
  for (let tries = 1; ; tries++) {
    try {
      return await countOn(side, route, requests, await freePort())
    } catch (e) {
      if (!(e instanceof NotListening) || tries >= PORT_TRIES) {
        throw e
      }
    }
  }
}

/**
 * One counted run on `port`. The child is killed if the run fails or takes
 * past `RUN_TIMEOUT_MS`, so a stalled server or client never hangs the bench
 * or outlives it.
 */
const countOn = async (side, route, requests, port) => {
  const dir = path.dirname(side.exe)
  const file = `${side.exe}.${side.steps}.cachegrind`
  const child = spawn(
    VALGRIND,
    [
      "--tool=cachegrind",
      "--cache-sim=no",
      `--cachegrind-out-file=${file}`,
      `./${path.basename(side.exe)}`,
      String(port),
      String(requests),
      side.steps,
    ],
    {
      cwd: dir,
      env: { GLIBC_TUNABLES: PINNED_LIBC, NISH_SIMD: "base", LD_PRELOAD: `./${FIXED_KEY}` },
      stdio: ["ignore", "pipe", "pipe"],
    }
  )
  let stderr = ""
  child.stderr.on("data", (d) => (stderr += d))
  const exited = new Promise((resolve) => child.on("exit", (status) => resolve(status)))
  let timer
  const timedOut = new Promise((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`${side.exe} ${side.steps}: no exit in ${RUN_TIMEOUT_MS} ms\n${stderr}`)),
      RUN_TIMEOUT_MS
    )
  })
  const talking = talk(side, route, requests, port, child, exited, () => stderr)
  talking.catch(() => {
    // A run the timer ends may still reject once its child is killed; the timer's error is the one thrown.
  })
  try {
    return await Promise.race([talking, timedOut])
  } finally {
    clearTimeout(timer)
    if (child.exitCode === null && child.signalCode === null) {
      child.kill("SIGKILL")
    }
  }
}

/** Waits for `child` to listen on `port`, sends it the requests and reads its count. */
const talk = async (side, route, requests, port, child, exited, stderr) => {
  const file = `${side.exe}.${side.steps}.cachegrind`
  await new Promise((resolve, reject) => {
    let out = ""
    child.stdout.on("data", (d) => {
      out += d
      if (out.includes("listening")) {
        resolve()
      }
    })
    exited.then((status) =>
      reject(new NotListening(`${side.exe} exited ${status} before listening\n${stderr()}`))
    )
  })
  const request = Buffer.from(`GET ${route} HTTP/1.1\r\nHost: 127.0.0.1\r\n\r\n`)
  const answers = new Set()
  await new Promise((resolve, reject) => {
    const socket = net.connect(port, "127.0.0.1")
    let pending = Buffer.alloc(0)
    let sent = 0
    const send = () => {
      sent++
      socket.write(request)
    }
    socket.on("connect", send)
    socket.on("error", reject)
    socket.on("data", (d) => {
      pending = Buffer.concat([pending, d])
      const end = pending.indexOf("\r\n\r\n")
      if (end < 0) {
        return
      }
      const fields = pending.subarray(0, end).toString("latin1")
      const length = Number(/content-length: *(\d+)/i.exec(fields)?.[1] ?? 0)
      if (pending.length < end + 4 + length) {
        return
      }
      answers.add(
        `${fields.split("\r\n")[0]}, ${pending.subarray(end + 4, end + 4 + length).toString("latin1")}`
      )
      pending = pending.subarray(end + 4 + length)
      if (sent < requests) {
        send()
      } else {
        socket.end()
        resolve()
      }
    })
  })
  const code = await exited
  if (code !== 0) {
    throw new Error(`${side.exe} ${side.steps}: exit ${code}\n${stderr()}`)
  }
  return { count: summary(file), answer: [...answers].join("; ") }
}

const fmt = (n) => n.toLocaleString("en-US")
const cell = (xs) => (xs.every((x) => x === xs[0]) ? `${fmt(xs[0])} ×${xs.length}` : xs.map(fmt).join(" "))

// program → route → requests → side label → counts, round by round.
const table = new Map()
for (let round = 0; round < rounds; round++) {
  for (const p of programs) {
    for (const route of routes) {
      for (const requests of counts) {
        for (const side of p.sides) {
          const key = `${p.name}|${route}|${requests}`
          const row = table.get(key) ?? new Map()
          table.set(key, row)
          const got = await countOnce(side, route, requests)
          const seen = row.get("answer")
          if (seen !== undefined && seen !== got.answer) {
            throw new Error(`${p.name} ${side.label} answered ${route} with ${got.answer}, not ${seen}`)
          }
          row.set("answer", got.answer)
          row.set(side.label, [...(row.get(side.label) ?? []), got.count])
        }
      }
    }
  }
  console.error(`round ${round + 1} of ${rounds} done`)
}

for (const p of programs) {
  const labels = p.sides.map((s) => s.label)
  console.log(`\n${p.name}\n`)
  console.log(`| route | requests | ${labels.join(" | ")} |`)
  console.log(`| --- | ---: |${labels.map(() => " --- |").join("")}`)
  for (const route of routes) {
    for (const requests of counts) {
      const row = table.get(`${p.name}|${route}|${requests}`)
      console.log(`| \`${route}\` | ${fmt(requests)} | ${labels.map((l) => cell(row.get(l))).join(" | ")} |`)
    }
  }
  console.log("")
  const least = (route, requests, label) =>
    Math.min(...table.get(`${p.name}|${route}|${requests}`).get(label))
  const pairs = labels.filter((l) => l.includes("steps")).map((l) => [l, l.replace("steps", "none")])
  for (const route of routes) {
    console.log(`answer to \`${route}\`: ${table.get(`${p.name}|${route}|${counts[0]}`).get("answer")}`)
    for (const [steps, none] of pairs) {
      const gaps = counts.map((n) => least(route, n, steps) - least(route, n, none))
      const line = counts.map((n, k) => `${fmt(gaps[k])} at ${fmt(n)}`).join(", ")
      const first = counts[0]
      const last = counts[counts.length - 1]
      const per = last > first ? ((gaps[gaps.length - 1] - gaps[0]) / (last - first)).toFixed(2) : "n/a"
      console.log(`  ${steps} over ${none}: ${line}; ${per} a request between them`)
    }
  }
}
