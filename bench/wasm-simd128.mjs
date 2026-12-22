#!/usr/bin/env node
// WP38 S15: what `scripts/build.sh --cpu simd128` buys a WASI module, on the
// kernels S2, S3 and S13 brought to native targets (docs/wp38-simd.md §7).
// wasm has no run-time feature detection, so the level is a build-time choice
// a host without simd128 refuses whole; this asks whether it is worth one.
//
//   npm run build && WASI_SYSROOT=/usr node bench/wasm-simd128.mjs [options]
//     --runs N         timed rounds per row after one warm-up (default 9, at least 1),
//                      rounded up to a multiple of three so each side leads equally
//     --only a,b       only the rows whose name starts with one of these
//     --opt speed      link with build.sh's `--opt speed` in place of its default
//                      `-Oz`, the one `nish --profile wasi` links with
//     --no-liftoff     run V8 without its baseline tier, so every row times optimized
//                      code, and its compile: a diagnosis of a row, never the verdict
//     --no-wasm-tier-up  the other half of that diagnosis: hold V8 to its baseline tier
//     --sizes          print the module sizes and time nothing
//     --compiler <nish> the compiler (default build/nish)
//
// Every program is compiled once and its IR linked twice with `scripts/build.sh
// --profile wasi`, without and with `--cpu simd128`, so the sides differ in the
// level and nothing else. The third side is a byte-identical copy of the first:
// how far it strays from the original is the noise band.
//
// Each run is its own Node process (`--child`), which compiles the module and
// then times `wasi.start` alone, so neither Node's start nor the module's
// compile is counted. V8 tiers the module up while it runs, as it would for
// anyone, but only from one call to the next: a loop in a function called once,
// as `mat-vec-checked`'s is, ends in the baseline (Liftoff) code it began in.
// `index-of-any` and the regex cases time their own kernel, and that figure is
// used in place of the process's.
//
// The rows:
//
//   index-of-any     bench/index-of-any.ts: `indexOfAny` over 1 MiB, its own `kernel` ms
//   index-of-byte    bench/std-bytes-index-of-byte.ts: `indexOfByte`, `nish:simd` lanes in std/
//   skip-*           `nish/bytes`' four runs, over runs of 1024 bytes and of 12; the
//                    loop round them is this bench's own (RUNS_SOURCE), the
//                    functions are the shipped ones. `skip-json-utf8` is
//                    `skipJsonText` with a two-byte character in every eight bytes
//   regex-*          bench/regex/main.ts, its own ns per pass over 64 KB
//   mat-vec, depth-* bench/simd-s3a's kernels, scalar (`checked`) and `nish:simd`
//                    (`simd`); the depth rows are whole programs, so they count
//                    building a 1 MiB document too
//
// The verdict is S3's bar: at least 1.5x at the minimum on some row, and no row
// slower at the minimum by more than its own band, which is how far the copy
// strayed at the minimum or at the median, whichever is more. The sizes are of
// every module timed, and of the programs the `wasm-size` test budgets, linked
// under `--profile wasm-host` as that test links them, against its ceilings.
import { execFileSync, spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { setFlagsFromString } from "node:v8"
import { brotliCompressSync, gzipSync } from "node:zlib"

import { WASM_HOST_SIZE_BUDGETS } from "../tests/runtime-budgets.js"
import { compileArgv, compilerFrom } from "./compiler.mjs"
import { medianOf } from "./par-reading.mjs"

const BAR = 1.5
const TIMEOUT_MS = 600000

/** Runs one module and prints its own output, then `wasi.start`'s milliseconds on the last line. */
const child = async (file, args) => {
  // As examples/wasi-host.mjs sets it, and before node:wasi is loaded.
  setFlagsFromString("--no-turbo-fast-api-calls")
  const { WASI } = await import("node:wasi")
  const wasi = new WASI({ version: "preview1", args: [file, ...args], env: {}, returnOnExit: true })
  const compiled = await WebAssembly.compile(fs.readFileSync(file))
  const instance = await WebAssembly.instantiate(compiled, wasi.getImportObject())
  const start = process.hrtime.bigint()
  const status = wasi.start(instance)
  const ms = Number(process.hrtime.bigint() - start) / 1e6
  fs.writeSync(1, `${ms}\n`)
  process.exit(status)
}
if (process.argv[2] === "--child") {
  await child(process.argv[3], process.argv.slice(4))
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const outDir = path.join(root, "build", "bench", "wasm-simd128")
const nishc = compilerFrom(process.argv)

const fail = (msg) => {
  console.error(`bench/wasm-simd128.mjs: ${msg}`)
  process.exit(2)
}

/** The program behind the `skip-*` rows: `app <kind> <run length>` walks 64 KiB of such runs 400 times. */
const RUNS_SOURCE = `import { skipBlank, skipDigits, skipJsonPlain, skipJsonText } from "nish/bytes"

const BYTES: i32 = 65536
const ROUNDS: i32 = 400

/** Runs of \`width\` bytes of \`kind\`, each ended by a quote, which ends all four. */
const text = (kind: string, width: i32): u8[] => {
  const out: u8[] = new Array<u8>(BYTES)
  for (let i: i32 = 0; i < out.length; i++) {
    const at: i32 = i % (width + 1)
    if (at === width) {
      out[i] = 34
    } else if (kind === "blank") {
      out[i] = 32
    } else if (kind === "digits") {
      out[i] = toU8(48 + (at % 10))
    } else if (kind === "json-utf8" && at + 1 < width && at % 8 === 0) {
      out[i] = 0xc3
    } else if (kind === "json-utf8" && at % 8 === 1) {
      out[i] = 0xa9
    } else {
      out[i] = toU8(97 + (at % 26))
    }
  }
  return out
}

export const main = (): i32 => {
  const kind: string = process.argv.length > 1 ? process.argv[1] : ""
  const width: i32 = process.argv.length > 2 ? toI32(parseInt(process.argv[2])) : 12
  const b: u8[] = text(kind, width)
  const end: i32 = b.length
  let sum: i64 = 0
  for (let round: i32 = 0; round < ROUNDS; round++) {
    let at: i32 = 0
    if (kind === "blank") {
      while (at < end) {
        at = skipBlank(b, at, end) + 1
        sum += toI64(at)
      }
    } else if (kind === "digits") {
      while (at < end) {
        at = skipDigits(b, at, end) + 1
        sum += toI64(at)
      }
    } else if (kind === "json-plain") {
      while (at < end) {
        at = skipJsonPlain(b, at, end) + 1
        sum += toI64(at)
      }
    } else {
      while (at < end) {
        at = skipJsonText(b, at, end) + 1
        sum += toI64(at)
      }
    }
  }
  console.log(\`sum \${sum}\`)
  return 0
}
`

const RUN_KINDS = ["blank", "digits", "json-text", "json-utf8", "json-plain"]
const REGEX_CASES = ["literal", "class", "alternation", "group", "exec", "icase-ascii", "property"]
/** `own` reads the program's own time out of what it prints; the rest of that is its answer. */
const REGEX_OWN = { time: /^([\d.]+) ns\/pass$/m, scale: 1e-6 }
const ROWS = [
  {
    name: "index-of-any",
    src: "bench/index-of-any.ts",
    args: [],
    own: { time: /^kernel: ([\d.]+) ms/m, scale: 1 },
  },
  { name: "index-of-byte", src: "bench/std-bytes-index-of-byte.ts", args: [] },
  ...RUN_KINDS.flatMap((kind) =>
    [1024, 12].map((width) => ({ name: `skip-${kind}-${width}`, src: "runs", args: [kind, String(width)] }))
  ),
  ...REGEX_CASES.map((name) => ({
    name: `regex-${name}`,
    src: "bench/regex/main.ts",
    args: [name, "100"],
    own: REGEX_OWN,
  })),
  ...["checked", "simd"].map((form) => ({
    name: `mat-vec-${form}`,
    src: `bench/simd-s3a/mat-vec-${form}.ts`,
    args: [],
  })),
  ...["checked", "simd"].flatMap((form) =>
    ["s0", "log"].map((doc) => ({
      name: `depth-${doc}-${form}`,
      src: `bench/simd-s3a/depth-${form}.ts`,
      args: [doc],
    }))
  ),
]

let runs = 9
let only = null
let sizesOnly = false
const optFlags = []
const nodeFlags = []
const argv = nishc.rest
for (let i = 2; i < argv.length; i++) {
  if (argv[i] === "--runs") {
    runs = Number(argv[++i])
  } else if (argv[i] === "--only") {
    only = (argv[++i] ?? "").split(",").filter(Boolean)
  } else if (argv[i] === "--opt" && argv[i + 1] === "speed") {
    optFlags.push("--opt", argv[++i])
  } else if (argv[i] === "--no-liftoff" || argv[i] === "--no-wasm-tier-up") {
    nodeFlags.push(argv[i])
  } else if (argv[i] === "--sizes") {
    sizesOnly = true
  } else {
    fail(`unknown option ${argv[i]}`)
  }
}
if (!(runs >= 1)) {
  fail("--runs needs a positive count")
}
const rows = ROWS.filter((row) => only === null || only.some((prefix) => row.name.startsWith(prefix)))
if (rows.length === 0) {
  fail(`--only matches no row (rows: ${ROWS.map((row) => row.name).join(", ")})`)
}

/** Read before anything is timed, so a commit made during a long run is not the one reported. */
const commit = (() => {
  try {
    return execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: root, encoding: "utf8" }).trim()
  } catch {
    return "unknown"
  }
})()

const run = (cmd, args, what) => {
  // NISH_WASM_OPT=0: a wasm-opt that happens to be on PATH is not what is measured.
  const env = { ...process.env, NISH_WASM_OPT: "0" }
  const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8", env, timeout: TIMEOUT_MS })
  if (r.status !== 0) {
    fail(`${what}: ${cmd} ${args.join(" ")} failed (exit ${r.status})\n${r.stdout}${r.stderr}`)
  }
  return r.stdout
}

const slug = (src) => src.replace(/\.ts$/, "").replaceAll("/", "-")

/** Compiles `src` into a directory of its own and answers the `.ll` files. */
const compile = (src, flags) => {
  const dir = path.join(outDir, slug(src))
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  let entry = src
  if (src === "runs") {
    entry = path.join(dir, "runs.ts")
    fs.writeFileSync(entry, RUNS_SOURCE)
  }
  const ir = path.join(dir, "ir")
  run(nishc.cmd, compileArgv(nishc, [entry, ...flags, "-o", ir + path.sep]), src)
  const lls = fs.readdirSync(ir).filter((f) => f.endsWith(".ll"))
  return { dir, lls: lls.sort().map((f) => path.join(ir, f)) }
}

const link = (inputs, out, flags) => {
  run("bash", [path.join("scripts", "build.sh"), ...inputs, "-o", out, ...flags], out)
  return out
}

const sizes = (file) => {
  const bytes = fs.readFileSync(file)
  return [bytes.length, gzipSync(bytes, { level: 9 }).length, brotliCompressSync(bytes).length]
}

/** Links `inputs` without and with the level, into `dir`. */
const linkBoth = (inputs, dir, flags) => ({
  base: link(inputs, path.join(dir, "base.wasm"), flags),
  simd: link(inputs, path.join(dir, "simd128.wasm"), [...flags, "--cpu", "simd128"]),
})

const tableRow = (cells) => console.log(`| ${cells.join(" | ")} |`)

const programs = new Map()
for (const { src } of rows) {
  if (programs.has(src)) {
    continue
  }
  const { dir, lls } = compile(src, ["--target", "wasm32-wasi"])
  const inputs = [...lls, path.join("runtime", "runtime.c")]
  const { base, simd } = linkBoth(inputs, dir, ["--profile", "wasi", ...optFlags])
  const copy = path.join(dir, "copy.wasm")
  fs.copyFileSync(base, copy)
  programs.set(src, { base, simd, copy })
}

const cpu = os.cpus()
console.log(
  `commit ${commit}, ${cpu[0]?.model ?? "unknown CPU"}, ${cpu.length} CPUs, Node ${[process.version, ...nodeFlags].join(" ")}, ` +
    `build.sh --profile wasi${optFlags.length > 0 ? ` ${optFlags.join(" ")}` : ""}`
)

const SIDES = ["base", "copy", "simd"]
const rounds = Math.ceil(runs / SIDES.length) * SIDES.length
/** One run of `file`: the milliseconds the row counts, and everything it printed that is not a time. */
const once = (row, file) => {
  const printed = run(
    process.execPath,
    [...nodeFlags, fileURLToPath(import.meta.url), "--child", file, ...row.args],
    row.name
  )
  const lines = printed.trimEnd().split("\n")
  const whole = Number(lines.pop())
  // Of a program that times itself only the first line, its checksum, is the same every run.
  const answer = row.own === undefined ? lines.join("\n") : lines[0]
  const own = row.own?.time.exec(printed)
  if (row.own !== undefined && own === null) {
    fail(`${row.name} printed no time of its own:\n${printed}`)
  }
  return { ms: own ? Number(own[1]) * row.own.scale : whole, answer }
}

/** Times a row's sides in rotating rounds, the first uncounted. */
const timeRow = (row) => {
  const files = programs.get(row.src)
  const n = SIDES.length
  const times = Object.fromEntries(SIDES.map((side) => [side, []]))
  let answer = null
  for (let i = 0; i <= rounds; i++) {
    for (let j = 0; j < n; j++) {
      const side = SIDES[(i + j) % n]
      const got = once(row, files[side])
      answer ??= got.answer
      if (got.answer !== answer) {
        fail(`${row.name}: ${side} answered\n${got.answer}\nand another side\n${answer}`)
      }
      if (i > 0) {
        times[side].push(got.ms)
      }
    }
  }
  const stats = {}
  for (const side of SIDES) {
    const sorted = times[side].sort((a, b) => a - b)
    stats[side] = { min: sorted[0], median: medianOf(sorted), max: sorted.at(-1) }
  }
  return stats
}

if (!sizesOnly) {
  console.log(
    `\nms, min / median / max of ${rounds} interleaved rounds after a warm-up; ` +
      "speed-up is base over simd128, above 1 when simd128 is faster\n"
  )
  tableRow(["Row", "base", "copy", "simd128", "speed-up min", "median", "band"])
  tableRow(["---", "---:", "---:", "---:", "---:", "---:", "---:"])
  const cell = (s) => [s.min, s.median, s.max].map((ms) => ms.toFixed(ms < 10 ? 3 : 1)).join(" / ")
  const faster = []
  const slower = []
  for (const row of rows) {
    const { base, copy, simd } = timeRow(row)
    const atMin = base.min / simd.min
    const band = Math.max(Math.abs(copy.min / base.min - 1), Math.abs(copy.median / base.median - 1))
    if (atMin >= BAR) {
      faster.push(row.name)
    }
    const loss = simd.min / base.min - 1
    if (loss > band) {
      slower.push(`${row.name} (${(loss * 100).toFixed(2)}% against ${(band * 100).toFixed(2)}%)`)
    }
    tableRow([
      row.name,
      ...[base, copy, simd].map(cell),
      `${atMin.toFixed(2)}x`,
      `${(base.median / simd.median).toFixed(2)}x`,
      `${(band * 100).toFixed(1)}%`,
    ])
  }
  console.log(`\nat least ${BAR}x at the minimum, in this sample: ${faster.join(", ") || "none"}`)
  console.log(`slower at the minimum beyond the row's band, in this sample: ${slower.join(", ") || "none"}`)
}

const shown = (bytes) => bytes.join(" / ")
console.log("\nbytes, raw / gzip -9 / brotli\n")
tableRow(["Module (--profile wasi)", "base", "simd128", "raw growth"])
tableRow(["---", "---:", "---:", "---:"])
const grown = (base, simd) => `${simd[0] - base[0]} (${((simd[0] / base[0] - 1) * 100).toFixed(1)}%)`
for (const [src, { base, simd }] of programs) {
  const [b, s] = [sizes(base), sizes(simd)]
  tableRow([src, shown(b), shown(s), grown(b, s)])
}

console.log("")
tableRow(["Budgeted module (--profile wasm-host)", "base", "simd128", "ceiling", "simd128 within it"])
tableRow(["---", "---:", "---:", "---:", "---"])
for (const { src, host, memory, runtime, wasm } of WASM_HOST_SIZE_BUDGETS) {
  const flags = ["--target", "wasm32"]
  if (host !== undefined) {
    flags.push("--host", host)
  }
  const { dir, lls } = compile(src, flags)
  const inputs = runtime ? [...lls, path.join("runtime", "runtime-wasm.c")] : lls
  const linked = ["--profile", "wasm-host", ...(memory === undefined ? [] : ["--memory", String(memory)])]
  const files = linkBoth(inputs, dir, linked)
  const [base, simd] = [sizes(files.base), sizes(files.simd)]
  tableRow([src, shown(base), shown(simd), shown(wasm), simd.every((n, i) => n <= wasm[i]) ? "yes" : "no"])
}
