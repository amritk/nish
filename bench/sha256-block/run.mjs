#!/usr/bin/env node
// SHA-256's block function in ns and TSC cycles a block: the Nish body
// (`NISH_SHA256=soft`), the SHA-NI kernel the compiler puts in front of it (the
// default), and OpenSSL's sha256_block_data_order under OPENSSL_ia32cap masks
// that pick its scalar, AVX2 and SHA-NI bodies; then HMAC-SHA256, HS256 and
// PBKDF2 under both NISH_SHA256 settings, which is the dispatch's timing proof.
// bench/sha256-block/main.ts and openssl.c say what each case times.
//
//   node bench/sha256-block/run.mjs [options] [--compiler <nish>]
//     --rounds N         timed rounds a case runs at least (default 11)
//     --cpu <name>       builds main.ts and every variant with `--cpu <name>`,
//                        as `x86-64-v3`
//     --avx2             adds the `nish (avx2)` column, under NISH_SHA256=avx2:
//                        the runtime's AVX2 and BMI2 body, which a CPU with
//                        those and no SHA-NI runs by default (README.md)
//     --multibuffer      adds the `openssl 8 lanes` column to the block cases,
//                        OpenSSL's 8-lane AVX2 body on eight messages at once
//                        (multibuffer.c), and prints after each how many of the
//                        lanes must be full before it beats each other column;
//                        needs AVX2 and a static libcrypto (libssl-dev's)
//     --validate         builds, runs every column once on every case and
//                        holds it to the case's checksum, and times nothing
//     --instructions     prints instructions an iteration and a block, from
//                        cachegrind with --cache-sim=no, NISH_SIMD=base and
//                        glibc's string functions pinned, and times nothing.
//                        One run a count, so --rounds does nothing. Columns
//                        whose body Valgrind's CPU cannot run (cpuid.c), the
//                        SHA-NI ones today, are named and not counted
//     --binary [name=]<path>
//                        another build of main.ts as a column (repeatable),
//                        run under NISH_SHA256=soft: the old Nish body, such
//                        as main.ts built from `main`'s std/ (README.md)
//     --variant <spec>   main.ts against a rewrite of sha256Compress as a
//                        column (repeatable), under NISH_SHA256=soft: parts
//                        from variants.mjs joined by `+`, as oldmaj+oldsigma
//
// The compiler reads `std/` from beside its own binary, so the columns time
// that compiler's library: the seed's bundled std/ under
// `--compiler build/seed/bin/nish`, the tree's under build/nish. A variant is
// built by a copy of the compiler in build/bench/sha256-block/variant-<spec>/,
// whose package root links to the compiler's for every file but
// std/crypto/sha256.ts, which is variants.mjs's rewrite of the compiler's own.
//
// Before timing, it prints sha256Compress's code in each Nish build (the
// module's .ll through `clang -O3 -c`, then `objdump -d`; README.md says what
// is counted) and `openssl speed -evp sha256` at 64 B and 8 KiB under each
// OPENSSL_ia32cap mask, as ns a block, beside which the bench's own OpenSSL
// columns are a cross-check.
//
// It builds main.ts with `--profile speed` and openssl.c and tsc.c with
// `clang -O2` into build/bench/sha256-block/, copies the Nish build byte for
// byte as the noise band's column, and measures the TSC's rate with tsc.c.
// Each case calibrates one iteration count on its slowest Nish column so a run
// takes about 200 ms; every column runs that count, and each round runs every
// column once in bench/json-compare/rounds.mjs's balanced order. Before
// timing, every column runs each case once and must print its `known`
// checksum, and every timed run must print the same checksum again.
//
// A block case's per-block figure is a run's ns over iterations × blocks,
// blocks being size / 64 + 1 (the padding block of a whole-block message).
// TSC cycles are that over the TSC's rate: a fixed clock, not the core's own
// under turbo. Spread is (max - min) / median of the rounds.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { compileArgv, compilerFrom } from "../compiler.mjs"
import { roundOrder, roundsFor } from "../json-compare/rounds.mjs"
import { variantOf } from "./variants.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, "..", "..")
const outDir = path.join(root, "build", "bench", "sha256-block")
const nishc = compilerFrom(process.argv)

/** The variable OpenSSL reads its capability mask from. */
const IA32CAP = "OPENSSL_ia32cap"
/** OPENSSL_ia32cap masks (OpenSSL 3's `~` clears bits of the CPUID words). */
const MASK = {
  // Word 1 clears AVX (ECX 28) and SSSE3 (ECX 9); word 2 clears AVX2 (EBX 5),
  // BMI2 (EBX 8) and SHA (EBX 29): sha256_block_data_order's integer body.
  scalar: "~0x1000020000000000:~0x20000120",
  // Word 1 kept whole, word 2 loses only SHA: the AVX2 + BMI body.
  avx2: "~0x0:~0x20000000",
}

/**
 * Each case as `main <kernel> <size> <iterations>` takes it, `known` the
 * checksum of one iteration, `blocks` the compressions an iteration runs
 * (null: report ns an operation), and `openssl` whether openssl.c has it.
 */
const CASES = [
  { label: "block 16 KiB", kernel: "block", size: 16384, known: "34b8b4e9", blocks: 257, openssl: true },
  { label: "block 64 B", kernel: "block", size: 64, known: "3c7cc516", blocks: 2, openssl: true },
  { label: "hmac-sha256 64 B", kernel: "hmac", size: 64, known: "2c68bc93", blocks: null, openssl: true },
  { label: "hs256 sign+verify", kernel: "hs256", size: 0, known: "e1ecf09b", blocks: null, openssl: false },
  { label: "pbkdf2 1000", kernel: "pbkdf2", size: 1000, known: "8695dfb7", blocks: null, openssl: false },
]
/** N by case label: --instructions counts a run of N iterations and one of 2N. */
const COUNT_N = {
  "block 16 KiB": 20,
  "block 64 B": 500,
  "hmac-sha256 64 B": 500,
  "hs256 sign+verify": 200,
  "pbkdf2 1000": 5,
}
/** How many messages the --multibuffer column hashes in one call. */
const LANES = 8
/** The nanoseconds a calibrated run of the slowest Nish column aims at. */
const TARGET_NS = 200e6

const fail = (msg) => {
  console.error(`bench/sha256-block/run.mjs: ${msg}`)
  process.exit(2)
}

/** The setting that times the Nish body rather than the SHA-NI kernel. */
const soft = { NISH_SHA256: "soft" }
let rounds = 11
let validate = false
let avx2 = false
let multibuffer = false
let instructions = false
const cpuFlags = []
const binaries = []
const variants = []
const argv = nishc.rest
for (let i = 2; i < argv.length; i++) {
  if (argv[i] === "--rounds") {
    rounds = Number(argv[++i])
  } else if (argv[i] === "--binary") {
    const spec = argv[++i] ?? ""
    const eq = spec.indexOf("=")
    const file = path.resolve(eq > 0 ? spec.slice(eq + 1) : spec)
    binaries.push({
      id: eq > 0 ? spec.slice(0, eq) : path.relative(root, file),
      bin: file,
      env: soft,
      nish: true,
    })
  } else if (argv[i] === "--cpu") {
    const name = argv[++i] ?? ""
    if (name === "" || name.startsWith("--")) {
      fail("--cpu needs a CPU name, as x86-64-v3")
    }
    cpuFlags.push("--cpu", name)
  } else if (argv[i] === "--avx2") {
    avx2 = true
  } else if (argv[i] === "--multibuffer") {
    multibuffer = true
  } else if (argv[i] === "--instructions") {
    instructions = true
  } else if (argv[i] === "--validate") {
    validate = true
  } else if (argv[i] === "--variant") {
    variants.push(argv[++i] ?? "")
  } else {
    fail(`unknown option ${argv[i]}`)
  }
}
if (!(Number.isInteger(rounds) && rounds >= 1)) {
  fail("--rounds needs a positive count")
}
for (const b of binaries) {
  if (!fs.existsSync(b.bin)) {
    fail(`--binary ${b.bin}: no such file`)
  }
}

const VALGRIND = "valgrind"
// --validate counts nothing, whichever other mode it is given with.
const counting = instructions && !validate
if (counting && spawnSync(VALGRIND, ["--version"]).status !== 0) {
  fail("--instructions needs valgrind on PATH")
}

const rel = (p) => path.relative(root, p)
const run = (cmd, args, what) => {
  const r = spawnSync(cmd, args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] })
  if (r.status !== 0) {
    console.error(`${what} failed (exit ${r.status})\n${r.stdout}${r.stderr}`)
    process.exit(1)
  }
  return r.stdout
}
fs.mkdirSync(outDir, { recursive: true })
/** Builds main.ts with `cmd`, its IR in `irDir`, into `out`. */
const buildMain = (cmd, prefix, irDir, out, flags, what) =>
  run(
    cmd,
    compileArgv({ cmd, prefix }, [
      "bench/sha256-block/main.ts",
      "-o",
      `${rel(irDir)}/`,
      "--link",
      rel(out),
      "--profile",
      "speed",
      ...flags,
    ]),
    what
  )
const exe = path.join(outDir, "sha256-block")
buildMain(nishc.cmd, nishc.prefix, outDir, exe, cpuFlags, "building bench/sha256-block/main.ts")

/**
 * Makes `dst` a copy of the tree at `src` in which every entry is a link to
 * `src`'s, but for the paths `own` names (relative, `/`-separated), which are
 * written from `own`'s value: a `{ copy }` file or a `{ text }`.
 */
const mirror = (src, dst, own) => {
  fs.mkdirSync(dst, { recursive: true })
  for (const name of fs.readdirSync(src)) {
    const to = path.join(dst, name)
    const mine = [...own.keys()].filter((k) => k === name || k.startsWith(`${name}/`))
    fs.rmSync(to, { recursive: true, force: true })
    if (mine.length === 0) {
      fs.symlinkSync(path.join(src, name), to)
    } else if (mine.length === 1 && mine[0] === name) {
      const o = own.get(name)
      if (o.copy !== undefined) {
        fs.copyFileSync(o.copy, to)
        fs.chmodSync(to, 0o755)
      } else {
        fs.writeFileSync(to, o.text)
      }
    } else {
      mirror(path.join(src, name), to, new Map(mine.map((k) => [k.slice(name.length + 1), own.get(k)])))
    }
  }
}

/**
 * The compiler binary behind `file`: an install's `bin/nish` is a shell shim
 * that execs `libexec/nish` by absolute path (install.sh writes it), and that
 * binary finds std/ beside itself, so it is the one a mirror must copy.
 */
const realCompiler = (file) => {
  const head = fs.readFileSync(file).subarray(0, 512).toString("latin1")
  const shim = head.startsWith("#!") ? /^exec '([^']+)' "\$@"$/m.exec(head) : null
  return shim === null ? file : fs.realpathSync(shim[1])
}

const cpuinfo = fs.readFileSync("/proc/cpuinfo", "utf8")
const cpuHas = new Set((/^flags\s*:\s*(.*)$/m.exec(cpuinfo)?.[1] ?? "").split(/\s+/))

// Without AVX2 sha256_multi_block runs four lanes at a time, under the same checksums.
if (multibuffer && !cpuHas.has("avx2")) {
  fail("--multibuffer: this CPU lacks avx2, so sha256_multi_block would run its 4-lane body")
}

// A runtime from before the AVX2 body reads only NISH_SHA256=soft, and any
// runtime gives the Nish body on a CPU without AVX2 and BMI: either way the
// column would time another body under the avx2 label, with the same
// checksums. The build is stripped, so the body is found in the runtime the
// compiler links.
if (avx2) {
  if (nishc.prefix.length > 0) {
    fail("--avx2 needs a native compiler, which links the runtime beside its binary")
  }
  const pkg = path.resolve(path.dirname(realCompiler(fs.realpathSync(nishc.cmd))), "..")
  const source = path.join(pkg, "runtime", "runtime-sha256.c")
  if (!(fs.existsSync(source) && fs.readFileSync(source, "utf8").includes("nish_sha256_block_avx2"))) {
    fail(`--avx2: ${source} has no AVX2 body; this compiler's runtime is older than it`)
  }
  const missing = ["avx2", "bmi1", "bmi2"].filter((f) => !cpuHas.has(f))
  if (missing.length > 0) {
    fail(`--avx2: this CPU lacks ${missing.join(", ")}, so NISH_SHA256=avx2 would run the Nish body`)
  }
}

/** Each variant as `{ name, exe, irDir }`, built against its own sha256.ts. */
const built = variants.map((spec) => {
  if (nishc.prefix.length > 0) {
    fail("--variant needs a native compiler, which finds std/ beside its binary")
  }
  const compiler = realCompiler(fs.realpathSync(nishc.cmd))
  const pkg = path.resolve(path.dirname(compiler), "..")
  let v
  try {
    v = variantOf(spec, fs.readFileSync(path.join(pkg, "std", "crypto", "sha256.ts"), "utf8"))
  } catch (e) {
    fail(e.message)
  }
  const dir = path.join(outDir, `variant-${spec}`)
  const bin = path.relative(pkg, compiler)
  mirror(
    pkg,
    path.join(dir, "pkg"),
    new Map([
      [bin.split(path.sep).join("/"), { copy: compiler }],
      ["std/crypto/sha256.ts", { text: v.source }],
    ])
  )
  const irDir = path.join(dir, "ir")
  const out = path.join(dir, "sha256-block")
  buildMain(
    path.join(dir, "pkg", bin),
    [],
    irDir,
    out,
    [...v.flags, ...cpuFlags],
    `building main.ts against variant ${spec}`
  )
  return { name: spec, exe: out, irDir, flags: [...v.flags, ...cpuFlags] }
})

/**
 * sha256Compress's code in a build's IR: the module compiled alone with
 * `clang -O3 -c` (no LTO, so the function stays whole), disassembled by
 * `objdump -d`. Stack stores and loads are instructions with an
 * `rsp`-relative operand as destination and as source; moves are
 * register-to-register `mov`s.
 */
const codeOf = (irDir, flags) => {
  const obj = path.join(irDir, "sha256.o")
  // The IR names no CPU, so a `--cpu` build's level is passed to clang again.
  const cpu = flags.includes("--cpu") ? [`-march=${flags[flags.indexOf("--cpu") + 1]}`] : []
  run(
    "clang",
    ["-O3", ...cpu, "-c", path.join(irDir, "sha256.ll"), "-o", obj],
    `clang -O3 ${cpu.join(" ")} -c ${rel(irDir)}/sha256.ll`
  )
  const dis = run(
    "objdump",
    ["-d", "--no-show-raw-insn", "--disassemble=nish.sha256Compress", obj],
    `objdump ${rel(obj)}`
  )
  const insns = dis
    .split("\n")
    .map((l) => /^\s+[0-9a-f]+:\s+(\S+)\s*(.*)$/.exec(l))
    .filter((m) => m !== null)
    .map((m) => ({ op: m[1], args: m[2] }))
  if (insns.length === 0) {
    fail(`objdump printed no nish.sha256Compress in ${rel(obj)}; it needs GNU binutils 2.32 or later`)
  }
  // AT&T operands, split on the commas outside parentheses, so that
  // `(%rsp,%rax,4)` stays one operand; a stack operand is memory based on %rsp.
  const operands = (args) => args.split(/,(?![^(]*\))/)
  const onStack = (operand) => /\(%rsp[,)]/.test(operand)
  return {
    insns: insns.length,
    stores: insns.filter((i) => onStack(operands(i.args).at(-1))).length,
    loads: insns.filter((i) => operands(i.args).slice(0, -1).some(onStack)).length,
    moves: insns.filter((i) => /^mov[lq]?$/.test(i.op) && /^%\w+,%\w+$/.test(i.args)).length,
  }
}
console.log("sha256Compress, clang -O3 -c of each build's sha256.ll:")
console.log(
  `${"build".padEnd(28)} ${"insns".padStart(6)} ${"st rsp".padStart(6)} ${"ld rsp".padStart(6)} ${"reg mov".padStart(7)}`
)
for (const b of [{ name: "base", irDir: outDir, flags: cpuFlags }, ...built]) {
  const c = codeOf(b.irDir, b.flags)
  console.log(
    `${b.name.padEnd(28)} ${String(c.insns).padStart(6)} ${String(c.stores).padStart(6)} ${String(c.loads).padStart(6)} ${String(c.moves).padStart(7)}`
  )
}
// A copy rather than the same path twice, as bench/crypto/run.mjs makes one:
// each column is its own file, mapped on its own.
fs.copyFileSync(exe, `${exe}-copy`)
const ossl = path.join(outDir, "openssl")
run(
  "clang",
  ["-O2", "-I", "bench/crypto/lib", "bench/sha256-block/openssl.c", "-lcrypto", "-o", rel(ossl)],
  "building openssl.c"
)
const lanes = path.join(outDir, "multibuffer")
if (multibuffer) {
  run(
    "clang",
    ["-O2", "-I", "bench/crypto/lib", "bench/sha256-block/multibuffer.c", "-l:libcrypto.a", "-o", rel(lanes)],
    "building multibuffer.c, which needs a static libcrypto"
  )
}
const tsc = path.join(outDir, "tsc")
run("clang", ["-O2", "bench/sha256-block/tsc.c", "-o", rel(tsc)], "building tsc.c")
const tscHz = Number(/^tsc_hz (\d+)$/m.exec(run(tsc, [], "tsc"))?.[1])
if (!(tscHz > 0)) {
  fail("tsc printed no rate")
}

/**
 * The columns, each `{ id, bin, env, nish }`: the Nish body and its copy
 * first, then the AVX2 body when asked for, the SHA-NI default, the old builds, and OpenSSL's three bodies.
 * `needs` is the body, in cpuid.c's words, a CPU must offer for the column to
 * run what its name says.
 */
const columns = [
  { id: "nish-soft", bin: exe, env: soft, nish: true },
  { id: "nish-soft-copy", bin: `${exe}-copy`, env: soft, nish: true },
  ...(avx2 ? [{ id: "nish (avx2)", bin: exe, env: { NISH_SHA256: "avx2" }, nish: true, needs: "avx2" }] : []),
  { id: "nish (sha-ni)", bin: exe, env: {}, nish: true, needs: "sha-ni" },
  ...binaries,
  ...built.map((b) => ({ id: `variant ${b.name}`, bin: b.exe, env: soft, nish: true })),
  { id: "openssl scalar", bin: ossl, env: { [IA32CAP]: MASK.scalar }, nish: false },
  { id: "openssl avx2", bin: ossl, env: { [IA32CAP]: MASK.avx2 }, nish: false, needs: "avx2" },
  { id: "openssl (sha-ni)", bin: ossl, env: {}, nish: false, needs: "sha-ni" },
  // `lanes`: its ns a block are ns for a block of all eight lanes.
  ...(multibuffer
    ? [
        {
          id: "openssl 8 lanes",
          bin: lanes,
          env: { [IA32CAP]: MASK.avx2 },
          nish: false,
          needs: "avx2",
          lanes: true,
        },
      ]
    : []),
]

/** One run under bench/crypto/README.md's contract: `{ checksum, ns }`. */
const runOnce = (column, c, iterations) => {
  // Neither variable leaks in from the caller: a column sets what it times.
  const env = { ...process.env }
  delete env.NISH_SHA256
  delete env[IA32CAP]
  Object.assign(env, column.env)
  const r = spawnSync(column.bin, [c.kernel, String(c.size), String(iterations)], {
    encoding: "utf8",
    env,
    stdio: ["ignore", "pipe", "pipe"],
  })
  const ns = /^ns (\d+)$/m.exec(r.stderr ?? "")
  const sum = /^checksum ([0-9a-f]{8})\n$/.exec(r.stdout ?? "")
  if (r.error !== undefined || r.status !== 0 || ns === null || sum === null) {
    fail(
      `${column.id} ${c.kernel} ${c.size} ${iterations}: ${r.error?.message ?? `exit ${r.status}`}\n${r.stdout}${r.stderr}`
    )
  }
  return { checksum: sum[1], ns: Number(ns[1]) }
}

/** An iteration count that makes the Nish body take about TARGET_NS on `c`. */
const calibrate = (c) => {
  let iterations = 1
  for (;;) {
    const r = runOnce(columns[0], c, iterations)
    if (r.ns >= TARGET_NS / 10 || iterations >= 1 << 30) {
      return Math.max(1, Math.round((iterations * TARGET_NS) / Math.max(r.ns, 1)))
    }
    iterations *= Math.min(100, Math.max(2, Math.ceil(TARGET_NS / 10 / Math.max(r.ns, 1))))
  }
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b)
  const mid = s.length >> 1
  return s.length % 2 === 1 ? s[mid] : (s[mid - 1] + s[mid]) / 2
}

/** `to` against `from` as a percentage of `from`: + is slower. */
const pct = (from, to) => `${to >= from ? "+" : ""}${((100 * (to - from)) / from).toFixed(1)}%`

const cpu = /^model name\s*:\s*(.*)$/m.exec(cpuinfo)?.[1] ?? os.cpus()[0]?.model
const stamp = ["avx2", "bmi2", "sha_ni", "avx512f"]
  .map((f) => `${f} ${cpuHas.has(f) ? "yes" : "no"}`)
  .join(", ")
console.log(
  `CPU: ${cpu} (${stamp}); build ${cpuFlags.length > 0 ? cpuFlags.join(" ") : "--cpu default"}; TSC ${(tscHz / 1e9).toFixed(3)} GHz; ${os.cpus().length} cores; ${run("openssl", ["version"], "openssl version").trim()}`
)

/**
 * `openssl speed -evp sha256 -bytes <size> -seconds 1 -mr` under each mask, as
 * ns a block: the run's seconds over its count, over size / 64 + 1 blocks.
 * Each operation is a whole EVP digest, so short messages carry its setup.
 */
if (!validate && !counting) {
  console.log("\nopenssl speed -evp sha256, ns a block (one 1 s run each):")
  console.log(`${"mask".padEnd(18)} ${"64 B".padStart(10)} ${"8 KiB".padStart(10)}`)
  for (const [id, mask] of [
    ["openssl scalar", MASK.scalar],
    ["openssl avx2", MASK.avx2],
    ["openssl (sha-ni)", null],
  ]) {
    const cells = [64, 8192].map((size) => {
      const env = { ...process.env }
      delete env[IA32CAP]
      if (mask !== null) {
        env[IA32CAP] = mask
      }
      const r = spawnSync(
        "openssl",
        ["speed", "-evp", "sha256", "-bytes", String(size), "-seconds", "1", "-mr"],
        {
          encoding: "utf8",
          env,
          stdio: ["ignore", "pipe", "pipe"],
        }
      )
      const m = /^\+R:(\d+):sha256:([\d.]+)$/m.exec(`${r.stdout}${r.stderr}`)
      if (r.status !== 0 || m === null) {
        fail(`openssl speed under ${id}: exit ${r.status}\n${r.stdout}${r.stderr}`)
      }
      return ((Number(m[2]) * 1e9) / Number(m[1]) / (size / 64 + 1)).toFixed(1)
    })
    console.log(`${id.padEnd(18)} ${cells[0].padStart(10)} ${cells[1].padStart(10)}`)
  }
  console.log("")
}

const columnsOf = (c) => columns.filter((col) => (col.lanes ? c.kernel === "block" : col.nish || c.openssl))
for (const c of CASES) {
  for (const col of columnsOf(c)) {
    const r = runOnce(col, c, 1)
    if (r.checksum !== c.known) {
      fail(`${col.id} ${c.label} printed checksum ${r.checksum} for one iteration, not the known ${c.known}`)
    }
  }
}
if (validate) {
  console.log(`validated: ${CASES.length} cases, every column printed its known checksum`)
  process.exit(0)
}

/** A table's line printer: the first two columns pad right, the rest left. */
const lineOf = (widths) => (cells) =>
  cells.map((c, i) => (i < 2 ? c.padEnd(widths[i]) : c.padStart(widths[i]))).join(" ")

/**
 * bench/http1-request/run.mjs's PINNED_LIBC and NISH_SIMD: glibc's baseline
 * string functions and Nish's base vector bodies, so a count does not move
 * with the host. Neither one picks a SHA-256 body.
 */
const PINNED_ENV = {
  GLIBC_TUNABLES: [
    "glibc.cpu.hwcaps=-AVX_Fast_Unaligned_Load,-AVX2,-AVX512F,-AVX512VL,-ERMS,-FSRM,-SSSE3",
    "glibc.cpu.x86_non_temporal_threshold=0x0fffffffffffffff",
    "glibc.cpu.x86_rep_movsb_threshold=0x0fffffffffffffff",
    "glibc.cpu.x86_rep_stosb_threshold=0x0fffffffffffffff",
  ].join(":"),
  NISH_SIMD: "base",
}

/** One run of `bin` under cachegrind: `{ stdout, count }`. */
const countRun = (bin, args, env, what) => {
  const file = path.join(outDir, `cachegrind.${process.pid}`)
  const r = spawnSync(
    VALGRIND,
    ["--tool=cachegrind", "--cache-sim=no", `--cachegrind-out-file=${file}`, bin, ...args],
    { cwd: root, env: { ...PINNED_ENV, ...env }, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }
  )
  if (r.error !== undefined || r.status !== 0) {
    fail(`cachegrind of ${what}: ${r.error?.message ?? `exit ${r.status}`}\n${r.stdout}${r.stderr}`)
  }
  const m = /^summary: (\d+)$/m.exec(fs.readFileSync(file, "utf8"))
  fs.rmSync(file)
  if (m === null) {
    fail(`cachegrind of ${what} wrote no summary line`)
  }
  return { stdout: r.stdout, count: Number(m[1]) }
}

if (counting) {
  const probe = path.join(outDir, "cpuid")
  run("clang", ["-O2", "bench/sha256-block/cpuid.c", "-o", rel(probe)], "building cpuid.c")
  const offers = countRun(probe, [], {}, "cpuid").stdout.split("\n")
  const runs = (col) => col.needs === undefined || offers.includes(col.needs)
  // The copy is the timing's noise band; a count of the same bytes has none.
  const counted = columns.filter((col) => col.id !== "nish-soft-copy" && runs(col))
  console.log(
    `\ninstructions: cachegrind --cache-sim=no, NISH_SIMD=${PINNED_ENV.NISH_SIMD}, glibc pinned; ` +
      "one iteration is a run of 2N iterations less a run of N, over N, the bench's own loop included"
  )
  console.log(`counted: ${counted.map((col) => col.id).join(", ")}`)
  for (const col of columns.filter((x) => !runs(x))) {
    console.log(`not counted: ${col.id}; valgrind's CPU has no ${col.needs}, so another body would run`)
  }
  if (counted.some((col) => col.lanes)) {
    console.log(`openssl 8 lanes: an iteration is ${LANES} messages and a block is one in each lane`)
  }
  const W = [18, 36, 14, 12, 9]
  const row = lineOf(W)
  console.log(row(["case", "column", "an iteration", "a block", "vs soft"]))
  for (const c of CASES) {
    const n = COUNT_N[c.label]
    let base = 0
    let checksum = null
    for (const col of columnsOf(c).filter((x) => counted.includes(x))) {
      const what = `${col.id} ${c.label}`
      const [short, long] = [n, 2 * n].map((k) =>
        countRun(col.bin, [c.kernel, String(c.size), String(k)], col.env, what)
      )
      const sum = short.stdout + long.stdout
      if (checksum !== null && sum !== checksum) {
        fail(`${what} printed ${sum}, not ${checksum}`)
      }
      checksum = sum
      const each = (long.count - short.count) / n
      if (col.id === "nish-soft") {
        base = each
      }
      console.log(
        row([
          c.label,
          col.id,
          each.toFixed(1),
          c.blocks === null ? "" : (each / c.blocks).toFixed(1),
          col.id === "nish-soft" || col.lanes ? "" : pct(base, each),
        ])
      )
    }
    console.log(`${"".padEnd(W[0])} N ${n}${c.blocks === null ? "" : `, ${c.blocks} blocks an iteration`}`)
  }
  process.exit(0)
}

const WIDTHS = [18, 36, 10, 10, 8, 10, 10, 10]
const line = lineOf(WIDTHS)
console.log(line(["case", "column", "min ns", "median ns", "spread", "min cyc", "median cyc", "vs soft"]))

for (const c of CASES) {
  const cols = columnsOf(c)
  const n = roundsFor(cols.length, rounds)
  const iterations = calibrate(c)
  const per = iterations * (c.blocks ?? 1)
  const times = new Map(cols.map((col) => [col.id, []]))
  let checksum = null
  for (let round = 0; round < n; round++) {
    for (const col of roundOrder(cols, round)) {
      const r = runOnce(col, c, iterations)
      if (checksum !== null && r.checksum !== checksum) {
        fail(`${col.id} ${c.label} printed checksum ${r.checksum}, not ${checksum}`)
      }
      checksum = r.checksum
      times.get(col.id).push(r.ns / per)
    }
  }
  const base = median(times.get("nish-soft"))
  const cyc = (ns) => ((ns * tscHz) / 1e9).toFixed(0)
  for (const col of cols) {
    const ts = times.get(col.id)
    const m = median(ts)
    const lo = Math.min(...ts)
    const spread = `${((100 * (Math.max(...ts) - lo)) / m).toFixed(1)}%`
    console.log(
      line([
        c.label,
        col.id,
        lo.toFixed(1),
        m.toFixed(1),
        spread,
        cyc(lo),
        cyc(m),
        col.id === "nish-soft" || col.lanes ? "" : pct(base, m),
      ])
    )
  }
  console.log(
    `${"".padEnd(WIDTHS[0])} ${c.blocks === null ? "ns an operation" : `ns a block (${c.blocks} a message)`}; ` +
      `${iterations} iterations a run, ${n} rounds; checksum ${checksum}; band ±${(
        Math.abs(median(times.get("nish-soft-copy")) / base - 1) * 100
      ).toFixed(1)}%`
  )
  if (multibuffer && c.kernel === "block") {
    // Eight lanes cost one call however many are full: k ready messages win
    // once k of the other body's blocks take longer than that call's.
    const call = times.get(cols.find((col) => col.lanes).id)
    const need = (ratio) => Math.floor(ratio) + 1
    console.log(`${"".padEnd(WIDTHS[0])} messages ready before 8 lanes win (medians; range over the rounds):`)
    for (const col of cols.filter((x) => !x.lanes)) {
      const ts = times.get(col.id)
      const ratios = ts.map((t, i) => call[i] / t)
      const each = ratios.map(need)
      const k = need(median(call) / median(ts))
      console.log(
        `${"".padEnd(WIDTHS[0])} ${col.id.padEnd(WIDTHS[1])} ${k}${k > LANES ? `, more than the ${LANES} lanes` : ""} (${Math.min(...each)} to ${Math.max(...each)}); ` +
          `a call is ${median(ratios).toFixed(2)} of its blocks`
      )
    }
  }
}
console.log(
  `\nspread is (max - min) / median over the rounds; the band is nish-soft-copy's median against nish-soft's,` +
    " the same bytes, and a difference inside it is noise. cyc are TSC cycles."
)
