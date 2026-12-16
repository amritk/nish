// What the wasm link modes cost a typed-JSON decode: `main.ts` (an orders
// document of 4,000 objects through `nish/json-typed`) built as a wasm-host
// module once per mode of `scripts/build.sh` and timed under this Node.
//
//   npm run build && node bench/wasm-host-json/run.mjs [--rounds N] [--decodes N] [--orders N] [--compiler <nish>] [--base <build.sh>]
//     --rounds N     timed rounds (default 7), after one uncounted warm-up
//                    round; each round turns the order the modules run in, so
//                    a slow stretch of a shared machine falls on each
//     --decodes N    decodes timed per module per round (default 40); the
//                    round's figure is their median
//     --orders N     objects in the document (default 4,000, about 410 KB)
//     --base <build.sh>  link the banded copy of the default module with this
//                    script (another checkout's, say `main`'s) instead of this
//                    one; the bench prints whether the two are byte-identical
//
// The modes are the default link (-Oz), `--opt speed`, `--cpu simd128` and
// both, and the default linked a second time: two byte-identical modules
// differ only by what the machine did to them, so a mode is a gain or a loss
// only outside the band those two give. Each module is loaded fresh each
// round (a decode's arena is not reset between calls), warmed with three
// decodes, then timed; every decode's checksum must be the same in every
// module. The report is ms per decode, min, median and spread (max - min)
// over the rounds, and each module's size raw and gzipped (zlib level 9).
// NISH_WASM_OPT=0 links without wasm-opt, as CI's runners (no binaryen) do.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { pathToFileURL } from "node:url"
import zlib from "node:zlib"

import { compileArgv, compilerFrom } from "../compiler.mjs"

const root = path.resolve(import.meta.dirname, "..", "..")
const outDir = path.join(root, "build", "bench", "wasm-host-json")
const nishc = compilerFrom(process.argv)

const fail = (msg) => {
  console.error(`bench/wasm-host-json/run.mjs: ${msg}`)
  process.exit(2)
}

let rounds = 7
let decodes = 40
let orders = 4000
let baseScript = path.join(root, "scripts", "build.sh")
const argv = nishc.rest
for (let i = 2; i < argv.length; i++) {
  if (argv[i] === "--rounds" && argv[i + 1] !== undefined) {
    rounds = Number(argv[++i])
  } else if (argv[i] === "--decodes" && argv[i + 1] !== undefined) {
    decodes = Number(argv[++i])
  } else if (argv[i] === "--orders" && argv[i + 1] !== undefined) {
    orders = Number(argv[++i])
  } else if (argv[i] === "--base" && argv[i + 1] !== undefined) {
    baseScript = path.resolve(argv[++i])
  } else {
    fail(`unknown option ${argv[i]}`)
  }
}
if (!(rounds >= 2 && decodes >= 1 && orders >= 1)) {
  fail("--rounds needs at least 2, --decodes and --orders at least 1")
}

fs.rmSync(outDir, { recursive: true, force: true })
fs.mkdirSync(outDir, { recursive: true })

// One compile: the IR and the loader every module shares.
const compiled = spawnSync(
  nishc.cmd,
  compileArgv(nishc, [
    path.join(root, "bench", "wasm-host-json", "main.ts"),
    "--target",
    "wasm32",
    "-o",
    `${path.join(outDir, "ir")}${path.sep}`,
    "--emit-dts",
    path.join(outDir, "main.d.ts"),
  ]),
  { cwd: root, encoding: "utf8", timeout: 600000 }
)
if (compiled.status !== 0) {
  fail(`the compile failed (exit ${compiled.status})\n${compiled.stderr}`)
}
const irDir = path.join(outDir, "ir")
const ir = fs
  .readdirSync(irDir)
  .filter((f) => f.endsWith(".ll"))
  .sort()
  .map((f) => path.join(irDir, f))

const SIDES = [
  { label: "default", script: path.join(root, "scripts", "build.sh"), flags: [] },
  { label: "default (band)", script: baseScript, flags: [] },
  { label: "--opt speed", script: path.join(root, "scripts", "build.sh"), flags: ["--opt", "speed"] },
  { label: "--cpu simd128", script: path.join(root, "scripts", "build.sh"), flags: ["--cpu", "simd128"] },
  {
    label: "both",
    script: path.join(root, "scripts", "build.sh"),
    flags: ["--opt", "speed", "--cpu", "simd128"],
  },
]

for (const [i, side] of SIDES.entries()) {
  side.wasm = path.join(outDir, `side${i}.wasm`)
  const linked = spawnSync(
    "bash",
    [
      side.script,
      ...ir,
      path.join(root, "runtime", "runtime-wasm.c"),
      "-o",
      side.wasm,
      "--profile",
      "wasm-host",
      ...side.flags,
    ],
    { cwd: root, encoding: "utf8", timeout: 600000 }
  )
  if (linked.status !== 0) {
    fail(`the ${side.label} link failed (exit ${linked.status})\n${linked.stderr}`)
  }
  side.bytes = fs.readFileSync(side.wasm)
  side.module = new WebAssembly.Module(side.bytes)
  side.times = []
}

const { loadSync } = await import(pathToFileURL(path.join(outDir, "main.mjs")).href)

/** The orders document: the same draws every run. */
const documentText = () => {
  let s = 42
  const pick = (n) => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return (s >>> 8) % n
  }
  const names = [
    "Ada Lovelace",
    "Grace Hopper",
    "Alan Turing",
    "Edsger Dijkstra",
    "Barbara Liskov",
    "Ken Thompson",
  ]
  const statuses = ["pending", "shipped", "delivered", "cancelled"]
  const list = []
  for (let i = 0; i < orders; i++) {
    list.push({
      id: 1000000 + i,
      customer: names[pick(names.length)],
      status: statuses[pick(statuses.length)],
      total: pick(100000) / 100,
      quantity: 1 + pick(20),
      paid: pick(2) === 1,
    })
  }
  return JSON.stringify({ orders: list })
}
const doc = new TextEncoder().encode(documentText())

/** One decode through `api`, its checksum checked against the first one seen. */
let expected = null
const decodeOnce = (api, label) => {
  const sum = api.decode(doc.length)
  if (!(sum > 0)) {
    fail(`${label}: decode returned ${sum}`)
  }
  if (expected === null) {
    expected = sum
  } else if (sum !== expected) {
    fail(`${label}: checksum ${sum}, another module gave ${expected}`)
  }
}

const runSide = (side) => {
  const api = loadSync(side.module)
  const inbox = api.views().storage.INBOX
  if (inbox.length < doc.length) {
    fail(`the document (${doc.length} bytes) does not fit INBOX (${inbox.length})`)
  }
  inbox.set(doc)
  for (let w = 0; w < 3; w++) {
    decodeOnce(api, side.label)
  }
  const each = []
  for (let k = 0; k < decodes; k++) {
    const t0 = process.hrtime.bigint()
    decodeOnce(api, side.label)
    each.push(Number(process.hrtime.bigint() - t0) / 1e6)
  }
  return median(each)
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b)
  return s.length % 2 === 1 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2
}

for (let r = 0; r <= rounds; r++) {
  for (let j = 0; j < SIDES.length; j++) {
    const side = SIDES[(r + j) % SIDES.length]
    const ms = runSide(side)
    if (r > 0) {
      side.times.push(ms)
    }
  }
}

const cpuModel = (() => {
  try {
    return /model name\s*:\s*(.*)/.exec(fs.readFileSync("/proc/cpuinfo", "utf8"))?.[1] ?? os.cpus()[0]?.model
  } catch {
    return os.cpus()[0]?.model
  }
})()
const same = Buffer.compare(SIDES[0].bytes, SIDES[1].bytes) === 0
console.log(
  `cpu: ${cpuModel}; node ${process.version}; wasm-opt ${process.env.NISH_WASM_OPT === "0" ? "off" : "if on PATH"}`
)
console.log(
  `document: ${orders} orders, ${doc.length} bytes; ${rounds} rounds of ${decodes} decodes; checksum ${expected}`
)
console.log(
  `default vs band: ${same ? "byte-identical" : "DIFFERENT"} (band linked by ${path.relative(root, baseScript)})`
)
console.log("")
console.log("| link | bytes | gzip | min ms | median ms | spread ms | rounds (ms) |")
console.log("| --- | ---: | ---: | ---: | ---: | ---: | --- |")
for (const side of SIDES) {
  const gz = zlib.gzipSync(side.bytes, { level: 9 }).length
  const lo = Math.min(...side.times)
  const hi = Math.max(...side.times)
  const rows = side.times.map((t) => t.toFixed(3)).join(" ")
  console.log(
    `| ${side.label} | ${side.bytes.length} | ${gz} | ${lo.toFixed(3)} | ${median(side.times).toFixed(3)} | ${(hi - lo).toFixed(3)} | ${rows} |`
  )
}
