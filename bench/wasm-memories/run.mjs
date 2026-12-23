// WP59 S3's budget: what the two-memory default costs against the one-memory
// build it replaces as the wasm-host default, interleaved on one machine.
//
//   npm run build && node bench/wasm-memories/run.mjs [--rounds N] [--steps N] [--ms N] [--compiler <nish>] [--base <nish>]
//     --rounds N    timed rounds, each running every side once in an order
//                   that turns (default 5)
//     --steps N     the graph drive's steps (default 20,000, as the persist
//                   section drives it)
//     --ms N        the least each sweep timing runs for, in ms (default 200)
//     --base <nish> also build the graph drive with this compiler (`main`'s,
//                   say) and time it as a side of its own: it compiles under
//                   NISH_WASM_MEMORIES=1, which a release without
//                   `--memories` ignores, and links over one memory with
//                   this checkout's build.sh and runtime
//
// Three tables:
//
// - The graph drive: `node tests/persist/drive.mjs graph` over
//   tests/module-storage/persist/graph.ts, the time of its steps as it prints
//   it. Sides: `one` (`--memories 1`), `two` (the default) and `two'`, a
//   byte-identical copy of `two` whose ratio to `two` is the A-vs-A band.
// - Module size: the graph module and the sweep's at each count, one memory and
//   two, in bytes of `.wasm`.
// - The sweep: µs per call of an export over 4 KiB, 64 KiB, 1 MiB and 4 MiB of
//   exported storage (`touch`), and of one that calls a host import 1,000
//   times (`chatter`), over one memory and two. bench/wasm-memories/call.mjs
//   times each in a fresh `node`.
//
// Each figure is the median over the rounds, with the spread (min to max).
// `one` and `two` are built by the same compiler from the same source, so a
// ratio between them outside the A-vs-A band is what the second memory costs.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

import { compileArgv, compilerFrom } from "../compiler.mjs"
import { resolveSeed } from "../../tests/self/seed.js"

const root = path.resolve(import.meta.dirname, "..", "..")
const here = import.meta.dirname
const outDir = path.join(root, "build", "bench", "wasm-memories")
const nishc = compilerFrom(process.argv)

const fail = (msg) => {
  console.error(`bench/wasm-memories/run.mjs: ${msg}`)
  process.exit(2)
}

let rounds = 5
let steps = 20000
let ms = 200
let baseSpec = null
const argv = nishc.rest
for (let i = 2; i < argv.length; i++) {
  if (argv[i] === "--rounds") {
    rounds = Number(argv[++i])
  } else if (argv[i] === "--steps") {
    steps = Number(argv[++i])
  } else if (argv[i] === "--ms") {
    ms = Number(argv[++i])
  } else if (argv[i] === "--base" && argv[i + 1] !== undefined) {
    baseSpec = path.resolve(argv[++i])
  } else {
    fail(`unknown option ${argv[i]}`)
  }
}
if (!(rounds >= 1 && steps >= 1 && ms >= 1)) {
  fail("--rounds, --steps and --ms each need at least 1")
}
let base = null
if (baseSpec !== null) {
  base = resolveSeed(baseSpec)
  if (base.error !== undefined) {
    fail(base.error.replace(/^seed/, "--base compiler"))
  }
}

fs.rmSync(outDir, { recursive: true, force: true })
fs.mkdirSync(outDir, { recursive: true })

/** `cmd` over `args` in this checkout, failing the bench on a non-zero exit. */
const run = (cmd, args, what, env = process.env) => {
  const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8", timeout: 600000, env })
  if (r.status !== 0) {
    fail(`${what} exited ${r.status}\n${r.stdout}${r.stderr}`)
  }
  return r
}

/**
 * Compile `source` (with `host` as its `--host` when given) for wasm32
 * into `dir`, and link it under `--profile wasm-host` with this
 * checkout's build.sh and runtime, over `memories` (1 or 2): `{ loader, wasm }`.
 * `named` false names the memories to the compiler by NISH_WASM_MEMORIES
 * instead of `--memories`, for a compiler that may not know the flag.
 */
const build = (compiler, source, host, memories, dir, stem, named = true) => {
  fs.mkdirSync(dir, { recursive: true })
  const args = [
    source,
    "--target",
    "wasm32",
    ...(named ? ["--memories", memories] : []),
    "--emit-dts",
    path.join(dir, `${stem}.d.ts`),
    "-o",
    `${dir}${path.sep}`,
  ]
  run(
    compiler.cmd,
    compileArgv(compiler, host === null ? args : [...args, "--host", host]),
    `compiling ${source} (--memories ${memories})`,
    { ...process.env, NISH_WASM_MEMORIES: memories }
  )
  const lls = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".ll"))
    .map((f) => path.join(dir, f))
  const wasm = path.join(dir, `${stem}.wasm`)
  run(
    "bash",
    [
      "scripts/build.sh",
      ...lls,
      path.join(root, "runtime", "runtime-wasm.c"),
      "-o",
      wasm,
      "--profile",
      "wasm-host",
      "--memories",
      memories,
    ],
    `linking ${stem} (--memories ${memories})`
  )
  return { loader: path.join(dir, `${stem}.mjs`), wasm }
}

/** A byte-identical copy of a built side, in its own directory. */
const copySide = (side, dir) => {
  fs.cpSync(path.dirname(side.wasm), dir, { recursive: true })
  return {
    loader: path.join(dir, path.basename(side.loader)),
    wasm: path.join(dir, path.basename(side.wasm)),
  }
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b)
  return s.length % 2 === 1 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2
}
const spread = (xs) => `${Math.min(...xs).toFixed(2)}–${Math.max(...xs).toFixed(2)}`

/** Each round runs every side once, the order turned by one a round. */
const interleave = (sides, once) => {
  const times = sides.map(() => [])
  for (let r = 0; r < rounds; r++) {
    for (let k = 0; k < sides.length; k++) {
      const i = (k + r) % sides.length
      times[i].push(once(sides[i]))
    }
  }
  return times
}

// ---- the graph drive ----
const graphSource = path.join(root, "tests", "module-storage", "persist", "graph.ts")
const graphSides = [
  {
    name: "one",
    ...build(nishc, graphSource, null, "1", path.join(outDir, "graph-one"), "graph"),
  },
  {
    name: "two",
    ...build(nishc, graphSource, null, "2", path.join(outDir, "graph-two"), "graph"),
  },
]
graphSides.push({ name: "two'", ...copySide(graphSides[1], path.join(outDir, "graph-two-copy")) })
if (base !== null) {
  // The base links over one memory with this checkout's build.sh and runtime:
  // the side times the base's codegen, not its runtime.
  graphSides.push({
    name: "base",
    ...build(base, graphSource, null, "1", path.join(outDir, "graph-base"), "graph", false),
  })
}
const graphMs = interleave(graphSides, (side) => {
  const r = run(
    process.execPath,
    ["tests/persist/drive.mjs", "graph", side.loader, side.wasm, String(steps)],
    `the graph drive (${side.name})`
  )
  const m = /; ([0-9.]+) ms$/.exec(r.stdout.trim())
  if (m === null || !r.stdout.startsWith(`persist graph: ${steps} steps`)) {
    fail(`the graph drive (${side.name}) printed ${JSON.stringify(r.stdout)}`)
  }
  return Number(m[1])
})

// ---- the sweep ----
const counts = [
  ["4 KiB", 1024],
  ["64 KiB", 16384],
  ["1 MiB", 262144],
  ["4 MiB", 1048576],
]
const sweepSides = []
for (const [label, n] of counts) {
  for (const memories of ["1", "2"]) {
    const dir = path.join(outDir, `sweep-${n}-${memories}`)
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(
      path.join(dir, "sweep.ts"),
      fs.readFileSync(path.join(here, "sweep.ts.in"), "utf8").replaceAll("__N__", String(n))
    )
    fs.copyFileSync(path.join(here, "host.ts.in"), path.join(dir, "host.ts"))
    const built = build(
      nishc,
      path.join(dir, "sweep.ts"),
      path.join(dir, "host.ts"),
      memories,
      path.join(dir, "out"),
      "sweep"
    )
    sweepSides.push({ label, n, memories, host: path.join(dir, "host.ts"), ...built })
  }
  // The A-vs-A pair: a byte-identical copy of the two-memory side.
  const two = sweepSides[sweepSides.length - 1]
  sweepSides.push({ ...two, memories: "2'", ...copySide(two, path.join(outDir, `sweep-${n}-2copy`)) })
}
const sweepUs = interleave(sweepSides, (side) => {
  const r = run(
    process.execPath,
    [path.join(here, "call.mjs"), side.loader, side.wasm, side.host, String(ms)],
    `the sweep (${side.label}, ${side.memories})`
  )
  const m = /^touch ([0-9.e+-]+) chatter ([0-9.e+-]+)$/.exec(r.stdout.trim())
  if (m === null) {
    fail(`the sweep (${side.label}, ${side.memories}) printed ${JSON.stringify(r.stdout)}`)
  }
  return { touch: Number(m[1]), chatter: Number(m[2]) }
})

// ---- the report ----
const cpu = os.cpus()[0]?.model ?? "unknown"
const commit = spawnSync("git", ["rev-parse", "--short=12", "HEAD"], {
  cwd: root,
  encoding: "utf8",
}).stdout.trim()
// The CPUs this process may run on: the `taskset` list it was started under.
const allowed =
  /^Cpus_allowed_list:\s*(\S+)$/m.exec(fs.readFileSync("/proc/self/status", "utf8"))?.[1] ?? "unknown"
console.log(
  `CPU ${cpu}; taskset CPUs ${allowed}; node ${process.version}; ${rounds} rounds, interleaved; this checkout at ${commit}\n`
)

console.log(`The graph drive, ${steps} steps (ms, median and min–max):\n`)
console.log("| Side | Median | Spread | vs `one` |")
console.log("| --- | ---: | ---: | ---: |")
const oneMed = median(graphMs[0])
graphSides.forEach((side, i) => {
  console.log(
    `| \`${side.name}\` | ${median(graphMs[i]).toFixed(1)} | ${spread(graphMs[i])} | ${(median(graphMs[i]) / oneMed).toFixed(3)}× |`
  )
})
const band = graphMs[1].map((t, r) => graphMs[2][r] / t)
console.log(
  `\nA-vs-A band (\`two'\` / \`two\`, per round): ${Math.min(...band).toFixed(3)}–${Math.max(...band).toFixed(3)}×\n`
)

console.log("Module size (bytes of .wasm):\n")
console.log("| Module | One memory | Two memories | Difference |")
console.log("| --- | ---: | ---: | ---: |")
const size = (f) => fs.statSync(f).size
console.log(
  `| graph.ts | ${size(graphSides[0].wasm)} | ${size(graphSides[1].wasm)} | +${size(graphSides[1].wasm) - size(graphSides[0].wasm)} |`
)
for (let i = 0; i < sweepSides.length; i += 3) {
  const [a, b] = [sweepSides[i], sweepSides[i + 1]]
  console.log(`| sweep, ${a.label} | ${size(a.wasm)} | ${size(b.wasm)} | +${size(b.wasm) - size(a.wasm)} |`)
}

console.log("\nThe sweep (µs per call, median and min–max):\n")
console.log(
  "| Exported storage | Export | One memory | Two memories | Ratio | A-vs-A band (`two'` / `two`, per round) |"
)
console.log("| --- | --- | ---: | ---: | ---: | ---: |")
for (const what of ["touch", "chatter"]) {
  for (let i = 0; i < sweepSides.length; i += 3) {
    const one = sweepUs[i].map((t) => t[what])
    const two = sweepUs[i + 1].map((t) => t[what])
    const copy = sweepUs[i + 2].map((t) => t[what])
    const pair = copy.map((t, r) => t / two[r])
    console.log(
      `| ${sweepSides[i].label} | \`${what}\` | ${median(one).toFixed(2)} (${spread(one)}) | ${median(two).toFixed(2)} (${spread(two)}) | ${(median(two) / median(one)).toFixed(2)}× | ${Math.min(...pair).toFixed(2)}–${Math.max(...pair).toFixed(2)}× |`
    )
  }
}
