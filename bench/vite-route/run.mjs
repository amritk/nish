// What a Vite app pays to answer a route in Nish: the same route behind the
// same `node:http` server, once in a Nish addon called with the request as
// HTTP/1.1 bytes and once in JavaScript over the Web `Request` itself.
//
//   npm run build && node bench/vite-route/run.mjs [--rounds N] [--ms N] [--connections N] [--compiler <nish>]
//   node bench/vite-route/run.mjs --validate [--page] [--compiler <nish>]
//     --rounds N       timed rounds, at least 5, rounded up to a multiple of
//                      the three servers so each goes first equally often
//                      (default 6), after one uncounted warm-up round
//     --ms N           how long each case runs in a round (default 1000)
//     --connections N  keep-alive connections, one request in flight on each
//                      (default 16)
//     --validate       times nothing: builds both sides and fails unless they
//                      answer every case with the same status, type and bytes
//     --page           with --validate: also loads the page in Chromium and
//                      fails unless the React component follows the wasm counter
//                      (needs `playwright` resolvable, or NODE_PATH naming it)
//
// The first run installs the pinned Vite and React of package-lock.json into
// this directory's node_modules/ with `npm ci --ignore-scripts`; the repository
// itself gains no dependency. Three servers run for the whole bench: the Nish
// route, the same Nish route again, and the JavaScript route. The two Nish
// servers run the same files, so the difference between their medians is what
// this machine cannot tell apart, the A-vs-A band. CPU time is the server
// process's own, user and system. After the servers, the adapter's stages are
// timed alone in this process, to say where the Nish side's time goes.
import { fork, spawnSync } from "node:child_process"
import fs from "node:fs"
import { createRequire } from "node:module"
import os from "node:os"
import path from "node:path"
import { pathToFileURL } from "node:url"

import { compileArgv, compilerFrom } from "../compiler.mjs"
import { CASES, FIELDS } from "./load.mjs"

const here = import.meta.dirname
const root = path.resolve(here, "..", "..")
const outDir = path.join(root, "build", "bench", "vite-route")
const dist = path.join(outDir, "dist")
const nishc = compilerFrom(process.argv)

const fail = (msg) => {
  console.error(`bench/vite-route/run.mjs: ${msg}`)
  process.exit(2)
}

let rounds = 6
let ms = 1000
let connections = 16
let validate = false
let page = false
const argv = nishc.rest
for (let i = 2; i < argv.length; i++) {
  if (argv[i] === "--rounds") {
    rounds = Number(argv[++i])
  } else if (argv[i] === "--ms") {
    ms = Number(argv[++i])
  } else if (argv[i] === "--connections") {
    connections = Number(argv[++i])
  } else if (argv[i] === "--validate") {
    validate = true
  } else if (argv[i] === "--page") {
    page = true
  } else {
    fail(`unknown option ${argv[i]}`)
  }
}
if (!(rounds >= 5 && ms >= 1 && connections >= 1)) {
  fail("--rounds needs at least 5, and --ms and --connections at least 1")
}
if (page && !validate) {
  fail("--page goes with --validate")
}

const run = (label, cmd, args, options = {}) => {
  const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8", timeout: 600000, ...options })
  if (r.status !== 0) {
    fail(`${label} failed (exit ${r.status})\n${r.stdout ?? ""}${r.stderr ?? r.error}`)
  }
}

/** The addon, then the page and the server bundle, each as an app would build them. */
const build = () => {
  fs.rmSync(outDir, { recursive: true, force: true })
  const ll = path.join(outDir, "ll")
  fs.mkdirSync(ll, { recursive: true })
  const lock = path.join(here, "package-lock.json")
  const installed = path.join(here, "node_modules", ".nish-bench-lock")
  if (!fs.existsSync(installed) || !fs.readFileSync(installed).equals(fs.readFileSync(lock))) {
    run("npm ci", "npm", ["ci", "--ignore-scripts", "--no-audit", "--no-fund"], { cwd: here })
    fs.copyFileSync(lock, installed)
  }
  const shim = path.join(outDir, "route-napi.c")
  const addon = path.join(outDir, "route.node")
  run(
    "nish",
    nishc.cmd,
    compileArgv(nishc, [path.join(here, "nish", "route.ts"), "-o", `${ll}${path.sep}`, "--emit-napi", shim])
  )
  const modules = fs.readdirSync(ll).map((name) => path.join(ll, name))
  run("scripts/build.sh", "bash", [
    "scripts/build.sh",
    ...modules,
    path.join("runtime", "runtime.c"),
    shim,
    "-o",
    addon,
    "--profile",
    "napi",
  ])
  // The plugin runs one executable, and a compiler can be a Node entry point.
  if (nishc.prefix.length > 0) {
    fail("the Vite plugin takes a native compiler: pass --compiler <a nish binary>")
  }
  const env = { ...process.env, NISH_ROUTE_ADDON: addon, NISH_SPIKE_COMPILER: path.resolve(root, nishc.cmd) }
  const vite = path.join(here, "node_modules", "vite", "bin", "vite.js")
  const into = (name) => ["--outDir", path.join(dist, name), "--emptyOutDir"]
  run("vite build", process.execPath, [vite, "build", ...into("client")], { cwd: here, env })
  const ssr = ["build", "--ssr", "src/entry-server.jsx"]
  run("vite build --ssr", process.execPath, [vite, ...ssr, ...into("server")], { cwd: here, env })
}

/** A child started with an IPC channel, and `ask`, which sends it one message and waits for one back. */
const child = (file, args) => {
  const proc = fork(path.join(here, file), args, { env: { ...process.env, NODE_ENV: "production" } })
  const next = () =>
    new Promise((resolve) => {
      const gone = (code) => fail(`${file} ${args.join(" ")} exited ${code}`)
      proc.once("exit", gone)
      proc.once("message", (m) => {
        proc.off("exit", gone)
        if (m.error !== undefined) {
          fail(m.error)
        }
        resolve(m)
      })
    })
  return {
    next,
    ask: (m) => {
      const answer = next()
      proc.send(m)
      return answer
    },
    stop: () => proc.disconnect(),
  }
}

const serverOf = async (side) => {
  const server = child("server.mjs", [dist, side])
  const { port } = await server.next()
  return { ...server, port }
}

const quantile = (xs, q) => {
  const s = [...xs].sort((x, y) => x - y)
  const at = (s.length - 1) * q
  const lo = Math.floor(at)
  return s[lo] + (s[Math.min(lo + 1, s.length - 1)] - s[lo]) * (at - lo)
}
const median = (xs) => quantile(xs, 0.5)
/** Median, then the least and the greatest: the whole spread, for so few rounds. */
const spread = (xs, digits) =>
  `${median(xs).toFixed(digits)} (${Math.min(...xs).toFixed(digits)} to ${Math.max(...xs).toFixed(digits)})`
const apart = (a, b) => `${((Math.abs(median(a) - median(b)) / median(a)) * 100).toFixed(1)}%`

/** The two sides, over HTTP, on what each case and a few refusals answer. */
const compare = async () => {
  const servers = { nish: await serverOf("nish"), ts: await serverOf("ts") }
  const asked = [
    ...Object.entries(CASES).map(([name, c]) => ({ name, ...c, status: 200 })),
    { name: "a wrong method", method: "POST", path: "/api/hello", body: Buffer.from("x"), status: 405 },
    { name: "no route", method: "GET", path: "/api/none?q=1", body: null, status: 404 },
  ]
  for (const c of asked) {
    const got = {}
    for (const [side, { port }] of Object.entries(servers)) {
      const init = { method: c.method, headers: FIELDS, body: c.body ?? undefined }
      const res = await fetch(`http://127.0.0.1:${port}${c.path}`, init)
      got[side] = {
        status: res.status,
        type: res.headers.get("content-type"),
        body: Buffer.from(await res.arrayBuffer()),
      }
    }
    const { nish, ts } = got
    const same = nish.status === ts.status && nish.type === ts.type && nish.body.equals(ts.body)
    if (!same || nish.status !== c.status || (c.answer !== undefined && !nish.body.equals(c.answer))) {
      fail(
        `${c.name}: nish answered ${nish.status} ${nish.type}, ${nish.body.length} bytes; ` +
          `ts ${ts.status} ${ts.type}, ${ts.body.length} bytes; ${c.status} was wanted`
      )
    }
  }
  if (page) {
    await follow(servers.nish.port)
  }
  for (const s of Object.values(servers)) {
    s.stop()
  }
  console.log(
    `vite-route: ${asked.length} requests answered alike by both sides${page ? "; the page follows the counter" : ""}`
  )
}

/** The React component in a browser: hydrated from the server's markup, then moved by three clicks. */
const follow = async (port) => {
  const { chromium } = createRequire(import.meta.url)("playwright")
  const browser = await chromium.launch()
  const tab = await browser.newPage()
  const errors = []
  tab.on("pageerror", (e) => errors.push(String(e)))
  tab.on("console", (m) => m.type() === "error" && errors.push(m.text()))
  await tab.route("**/favicon.ico", (r) => r.fulfill({ status: 204 }))
  const html = await (await fetch(`http://127.0.0.1:${port}/`)).text()
  if (!/count is (<!-- -->)?0/.test(html)) {
    fail(`the server rendered no counter: ${html}`)
  }
  await tab.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle" })
  const button = tab.getByRole("button")
  for (let i = 0; i < 3; i++) {
    await button.click()
  }
  const text = await button.textContent()
  await browser.close()
  if (text !== "count is 3" || errors.length > 0) {
    fail(
      `after three clicks the button reads ${JSON.stringify(text)}; errors: ${errors.join("; ") || "none"}`
    )
  }
}

/** Every case on every server, in an order that turns each round. */
const overHttp = async () => {
  const labels = ["nish", "nish again", "ts"]
  const servers = [await serverOf("nish"), await serverOf("nish"), await serverOf("ts")]
  const load = child("load.mjs", [])
  const names = Object.keys(CASES)
  const seen = names.map(() => labels.map(() => ({ rate: [], cpu: [] })))
  const timed = Math.ceil(rounds / servers.length) * servers.length
  for (let round = 0; round <= timed; round++) {
    for (const [c, name] of names.entries()) {
      for (const k of servers.map((_, j) => (j + round) % servers.length)) {
        const { cpu: before } = await servers[k].ask({})
        const { requests, ns } = await load.ask({ port: servers[k].port, name, connections, ms })
        const { cpu: after } = await servers[k].ask({})
        if (round > 0) {
          seen[c][k].rate.push(requests / (ns / 1e9))
          seen[c][k].cpu.push((after.user + after.system - before.user - before.system) / requests)
        }
      }
    }
  }
  for (const s of [...servers, load]) {
    s.stop()
  }
  console.log(`${timed} rounds a side, ${ms} ms a case, ${connections} connections; median (min to max)\n`)
  console.log("| case | side | requests/s | server CPU µs/request |")
  console.log("| --- | --- | ---: | ---: |")
  for (const [c, name] of names.entries()) {
    for (const [k, label] of labels.entries()) {
      console.log(`| ${name} | ${label} | ${spread(seen[c][k].rate, 0)} | ${spread(seen[c][k].cpu, 1)} |`)
    }
  }
  console.log("")
  for (const [c, name] of names.entries()) {
    const [a, b, ts] = seen[c]
    console.log(
      `${name}: A-vs-A band ${apart(a.rate, b.rate)} requests/s, ${apart(a.cpu, b.cpu)} CPU; ` +
        `nish/ts ${(median(a.rate) / median(ts.rate)).toFixed(2)}x requests/s, ${(median(a.cpu) / median(ts.cpu)).toFixed(2)}x CPU`
    )
  }
}

/** Microseconds a call of each stage, over the same rounds, in this process. */
const stages = async () => {
  const built = await import(pathToFileURL(path.join(dist, "server", "entry-server.js")).href)
  console.log(`\n${rounds} rounds a stage in one process, µs a call; median (min to max)\n`)
  console.log("| stage | empty | upload | echo |")
  console.log("| --- | ---: | ---: | ---: |")
  const columns = []
  for (const c of Object.values(CASES)) {
    const headers = c.body === null ? FIELDS : { ...FIELDS, "Content-Type": "application/octet-stream" }
    const fresh = () =>
      new Request(`http://localhost${c.path}`, { method: c.method, headers, body: c.body ?? undefined })
    const kept = fresh()
    const body = await built.bodyOf(fresh())
    const input = built.requestBytes(kept, body)
    const output = built.addon.dispatch(input)
    const steps = [
      ["read the body (`arrayBuffer`)", fresh, (r) => built.bodyOf(r)],
      ["write the request bytes", null, () => built.requestBytes(kept, body)],
      ["`dispatch`, the addon call", null, () => built.addon.dispatch(input)],
      ["of which building the route table", null, () => built.addon.buildRoutes(1)],
      ["read the `Response` back", null, () => built.responseFrom(output, c.method)],
      ["the whole Nish route", fresh, (r) => built.nish(r)],
      ["the whole JavaScript route", fresh, (r) => built.ts(r)],
    ]
    const calls = c.body === null ? 5000 : 60
    const times = steps.map(() => [])
    for (let round = 0; round <= rounds; round++) {
      for (const k of steps.map((_, j) => (j + round) % steps.length)) {
        const [, make, step] = steps[k]
        // The requests are made outside the clock, a few at a time so that a
        // case with a body holds few megabytes.
        let ns = 0n
        for (let done = 0; done < calls; done += 20) {
          const made = Array.from({ length: 20 }, () => (make === null ? null : make()))
          const start = process.hrtime.bigint()
          for (const r of made) {
            const out = step(r)
            if (out instanceof Promise) {
              await out
            }
          }
          ns += process.hrtime.bigint() - start
        }
        if (round > 0) {
          times[k].push(Number(ns) / 1000 / calls)
        }
      }
    }
    columns.push({ steps, times })
  }
  for (const [k, [label]] of columns[0].steps.entries()) {
    console.log(`| ${label} | ${columns.map((c) => spread(c.times[k], 1)).join(" | ")} |`)
  }
}

build()
if (validate) {
  await compare()
} else {
  const { version } = createRequire(import.meta.url)("vite/package.json")
  console.log(
    `vite-route: ${os.cpus()[0].model}, ${os.cpus().length} CPUs, Node ${process.versions.node}, Vite ${version}`
  )
  await overHttp()
  await stages()
}
