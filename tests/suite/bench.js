/**
 * The benches, and the checks of the harnesses and records behind them.
 */
import { execFileSync, spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { BAND_EDGE, judge as judgeTwinRun, readAcross, sideOf } from "../../bench/par-reading.mjs"
import { coerceDocument } from "../../bench/json-compare/coerce.mjs"
import {
  DEFAULT_ROUNDS,
  canonical as jsonCompareCanonical,
  roundOrder,
  roundsFor,
} from "../../bench/json-compare/rounds.mjs"
import {
  HAS_CLANG,
  HOST_TRIPLE,
  NISH,
  WASI_SYSROOT,
  buildDir,
  caseLl,
  casesDir,
  check,
  dealtHere,
  diagnosticLine,
  diagnosticsOf,
  has,
  linkNative,
  linkTests,
  only,
  root,
  runUnderPrelude,
  selects,
  shown,
  skip,
  snakeKeys,
  spawnNish,
  picks,
} from "./harness.js"

export const memAwfySections = async () => {
  // #207's criteria 1 and 2, measured by hand there and pinned here (#325). The
  // AWFY harness is built as bench/run.mjs builds it, and no port calls `Arena`:
  // what each inner iteration allocates is handed back by the automatic arena
  // scope of the scalar-returning function that called the allocating one (#210,
  // `settleScope` in src/analysis/attributes.ts). #207 measured 1.002x and 1.00x; with
  // that scope switched off, Storage 1 1000 peaks at 390 MB and List 1 100000 at
  // 49 MB, against under 2 MB for each. Like `mem_loop_scope_chunk`, the bound is
  // a ratio between two runs of one binary, so the runtime's footprint can move.
  if (dealtHere("memAwfy")) {
    if (has("clang")) {
      const dir = path.join(buildDir, "mem_awfy")
      const exe = path.join(dir, "harness")
      const rssExe = path.join(dir, "rss")
      fs.rmSync(dir, { recursive: true, force: true })
      const built = spawnNish(
        [
          path.join("bench", "awfy", "main.ts"),
          "-o",
          `${path.relative(root, path.join(dir, "awfy"))}${path.sep}`,
          "--link",
          path.relative(root, exe),
          "--profile",
          "speed",
        ],
        { cwd: root, encoding: "utf8" }
      )
      const rc = spawnSync("clang", ["-O2", path.join(root, "bench", "rss.c"), "-o", rssExe], {
        encoding: "utf8",
      })
      const ready = built.status === 0 && rc.status === 0
      const peak = (args) => {
        const r = spawnSync(rssExe, [exe, ...args], { encoding: "utf8" })
        return r.status === 0 ? Number(r.stdout.trim()) : -1
      }
      for (const [name, small, large] of [
        ["Storage", "1", "1000"],
        ["List", "10", "100000"],
      ]) {
        const few = ready ? peak([name, "1", small]) : -1
        const many = ready ? peak([name, "1", large]) : -1
        check(
          `mem_awfy: AWFY ${name} at ${large} inner iterations peaks within 1.25x of ${name} at ${small}`,
          few > 0 && many > 0 && many <= few * 1.25,
          `peak of \`harness ${name} 1 ${small}\`: ${few} KB, of \`harness ${name} 1 ${large}\`: ${many} KB\n${built.status === 0 ? "" : built.stderr}${rc.stderr}`
        )
      }
    } else {
      skip("mem_awfy: the peak resident set runs need clang")
    }
  }

  // ---- record_json: bench/record-json.ts writes what JSON.stringify writes ----------
  //
  // The counted bench writes its records a byte at a time through a field
  // writer; its instruction count only means something if the bytes are JSON's.
  // Under `check` it prints one round, which must equal `JSON.stringify` of the
  // same records (bench/record-json/records.mjs), escapes and negative ids
  // included.
  if (dealtHere("recordJson")) {
    if (has("clang")) {
      const dir = path.join(buildDir, "record_json")
      const exe = path.join(dir, "record-json")
      fs.rmSync(dir, { recursive: true, force: true })
      const built = spawnNish(
        [
          path.join("bench", "record-json.ts"),
          ...fs
            .readFileSync(path.join(root, "bench", "record-json.args"), "utf8")
            .trim()
            .split(/\s+/),
          "-o",
          `${path.relative(root, dir)}${path.sep}`,
          "--link",
          path.relative(root, exe),
        ],
        { cwd: root, encoding: "utf8", timeout: 300_000 }
      )
      const ran =
        built.status === 0 ? spawnSync(exe, ["check"], { encoding: "utf8", timeout: 60_000 }) : undefined
      const { expectedJson } = await import(
        pathToFileURL(path.join(root, "bench", "record-json", "records.mjs")).href
      )
      const expected = expectedJson()
      check(
        "record_json: bench/record-json.ts check prints JSON.stringify of its records, byte for byte",
        ran !== undefined && ran.status === 0 && ran.stdout === expected,
        built.status !== 0
          ? String(built.stderr)
          : `exit ${ran?.status}\n got: ${ran?.stdout.slice(0, 400)}\nwant: ${expected.slice(0, 400)}`
      )
    } else {
      skip("record_json: linking bench/record-json.ts needs clang")
    }
  }
}

export const benchSections = async () => {
  // ---- WP9: bench --------------------------------------------------------------------
  // The benchmark programs in bench/ must keep printing identical checksums across
  // Nish, C and (when rustc is installed) Rust. `bench/run.mjs --validate` builds
  // every variant (speed, size profile, C, Rust, Rust native) at a small size and
  // compares the outputs; nothing is timed. The Are We Fast Yet ports in bench/awfy/
  // have no twins, so `awfy` builds their harness and runs each one once, which panics
  // when a port's own `verifyResult` fails. `maps` builds the four WP32 map layout
  // prototypes and requires each to print what bench/map-node.mjs prints from
  // Node's `Map`, and the three `Map` measurements of docs/wp32-map.md §10 to print
  // what their Node twins print, lines of that same output. Those three are held
  // to the performance gate's zero warnings, and map-vs-stringmap's copy of
  // `StringMap` to being a verbatim part of src/support/map.ts. Also: `--target host` pins a module to a
  // data layout, so `opt -O2` vectorises it without `-mtriple`, and every user-level signed
  // add/sub/mul is proven `nsw` or checked, and nothing else is.
  if (dealtHere("bench") && (!only || "bench".includes(only) || "wp9".includes(only))) {
    // The Nish side is built by the compiler under test, where the bench's own
    // default is build/nish.
    const v = spawnSync(
      "node",
      [
        path.join(root, "bench", "run.mjs"),
        "--compiler",
        path.relative(root, NISH),
        "--validate",
        "--only",
        "fib,sieve,awfy,maps",
        "--n",
        "fib=25,sieve=100000,maps=1024",
      ],
      { cwd: root, encoding: "utf8" }
    )
    check(
      "bench: fib(25) and sieve(1e5) print the same checksum from Nish, C and Rust (Rust skipped without rustc), the seven AWFY ports verify, and the four map prototypes and three Map measurements agree with Node's Map",
      v.status === 0 &&
        v.stdout.includes("awfy: 7 benchmarks verified") &&
        v.stdout.includes(
          "maps: 4 prototype(s) and 3 measurement(s) agree with Node's Map over 10 workloads"
        ) &&
        v.stdout.includes("checksums agree") &&
        v.stdout.includes("fib: 75025") &&
        v.stdout.includes("sieve: 191840"),
      `${v.stdout}${v.stderr}`
    )
    // The measurements are programs a reader copies from, so they are held where
    // std/ and examples/ are: no performance warning, built as the bench builds
    // them (they spell their integers `i32` and have no `.args`).
    for (const name of ["map-wordcount", "map-presize", "map-vs-stringmap"]) {
      const r = spawnNish(
        [path.join("bench", `${name}.ts`), "--json", "-o", path.join(buildDir, `bench_${name}.ll`)],
        { cwd: root, encoding: "utf8" }
      )
      const warnings = diagnosticsOf(r.stdout).filter((d) => d.severity === "performance")
      check(
        `bench: bench/${name}.ts compiles with no performance warning`,
        r.status === 0 && warnings.length === 0,
        `${warnings.map(diagnosticLine).join("\n")}${r.stdout}${r.stderr}`
      )
    }
    // map-vs-stringmap.ts cannot import the compiler, so it carries a copy of
    // StringMap between two rules; the copy must still be src/support/map.ts's code.
    const vsSource = fs.readFileSync(path.join(root, "bench", "map-vs-stringmap.ts"), "utf8")
    const copied = vsSource.match(
      /\/\/ ---- copy of src\/support\/map\.ts ----\n([\s\S]*?)\/\/ ---- end of the copy of src\/support\/map\.ts ----/
    )
    check(
      "bench: map-vs-stringmap.ts's copy of StringMap is a verbatim part of src/support/map.ts",
      copied !== null &&
        copied[1].includes("export class StringMap") &&
        fs.readFileSync(path.join(root, "src", "support/map.ts"), "utf8").includes(copied[1]),
      copied === null
        ? "the two `copy of src/support/map.ts` rules are missing"
        : "copy the block from src/support/map.ts again"
    )
    // WP31 §10: the acceptance programs. bench/cursor.ts's `@scan` carries no
    // bounds check; the cursor declared `integer<0, …>` warns at each of its
    // three advances; and bench/getbyte.ts has no check in it and its three functions
    // `{ nounwind willreturn readonly }`, as tests/cases/perf_rng_getbyte pins.
    const benchIr = (file, name, extra) => {
      const out = path.join(buildDir, `bench_${name}.ll`)
      const r = spawnNish([file, "--profile", "speed", "-o", out, ...extra], {
        cwd: root,
        encoding: "utf8",
      })
      return { r, ir: r.status === 0 ? fs.readFileSync(out, "utf8") : "", out }
    }
    const defineOf = (ir, fn) => {
      const at = ir.indexOf(`@${fn}(`)
      const start = ir.lastIndexOf("\ndefine ", at) + 1
      return at < 0 ? "" : ir.slice(start, ir.indexOf("\n}\n", at) + 2)
    }
    const cursorFile = path.join("bench", "cursor.ts")
    const cursor = benchIr(cursorFile, "cursor", [])
    const scan = defineOf(cursor.ir, "scan")
    check(
      "bench: bench/cursor.ts's @scan has no bounds check (WP31 §10 step 1)",
      scan !== "" && !scan.includes("nish_panic_index") && !/performance: /.test(cursor.r.stderr),
      cursor.r.stderr
    )
    const rangedCursor = path.join(buildDir, "bench_cursor_ranged.ts")
    fs.writeFileSync(
      rangedCursor,
      fs
        .readFileSync(path.join(root, cursorFile), "utf8")
        .replace("\n  let i = 0\n", "\n  let i: integer<0, 2147483647> = 0\n")
    )
    const ranged = benchIr(rangedCursor, "cursor_ranged", [])
    const advances = ranged.r.stderr
      .split("\n")
      .filter((l) =>
        /:\d+:\d+: performance: this value is not proven to lie in integer<0, 2147483647>/.test(l)
      )
      .map((l) => /:(\d+):(\d+): /.exec(l).slice(1, 3).join(":"))
    check(
      "bench: bench/cursor.ts with its cursor declared integer<0, 2147483647> warns once at each of its three advances (WP31 §10 step 2)",
      ranged.r.status === 0 && advances.join(",") === "41:13,46:13,50:11",
      ranged.r.stderr
    )
    if (cursor.r.status === 0 && has("clang")) {
      // The checksum is recomputed here from the rule `scan` states, over the
      // program's own source, so the timed loop is also the right one.
      const exe = path.join(buildDir, "bench_cursor")
      const cc = linkNative(exe, cursor.out)
      const run = cc.status === 0 ? spawnSync(exe, [cursorFile], { cwd: root, encoding: "utf8" }) : null
      // `charCodeAt` reads bytes, so the source is read as one character a byte.
      const text = fs.readFileSync(path.join(root, cursorFile), "latin1")
      const counts = { word: 0, number: 0, other: 0 }
      for (const m of text.matchAll(/([A-Za-z_][A-Za-z_0-9]*)|([0-9]+)|[\s\S]/g)) {
        if (m[1] !== undefined) {
          counts.word++
        } else if (m[2] !== undefined) {
          counts.number++
        } else {
          counts.other++
        }
      }
      const want = (counts.word * 7 + counts.number * 3 + counts.other) * 400
      check(
        "bench: bench/cursor.ts links, runs, and prints the checksum its rule gives for its own source",
        run !== null &&
          run.status === 0 &&
          run.stdout.trim() === `${text.length} bytes, 400 passes, checksum ${want}`,
        run ? `${run.stdout}${run.stderr}\nexpected checksum ${want}` : String(cc.stderr)
      )
    } else if (cursor.r.status === 0) {
      skip("bench: bench/cursor.ts native run (no clang)")
    }
    const getbyteFile = path.join("bench", "getbyte.ts")
    const getbyte = benchIr(getbyteFile, "getbyte", [])
    const readonlyGroup =
      /^attributes (#\d+) = \{ nounwind willreturn readonly(?: "probe-stack"="inline-asm")? \}$/m.exec(
        getbyte.ir
      )
    check(
      "bench: bench/getbyte.ts has no check in it, and getByte, sumInline and sumCalled are { nounwind willreturn readonly } (WP31 §10 step 3)",
      getbyte.ir !== "" &&
        !/@nish_(panic|exit)/.test(getbyte.ir) &&
        readonlyGroup !== null &&
        ["getByte", "sumInline", "sumCalled"].every((fn) =>
          defineOf(getbyte.ir, fn).split("\n")[0].endsWith(` ${readonlyGroup[1]} {`)
        ),
      getbyte.r.stderr
    )
    // bench/fast-math.mjs writes flags into the IR, so what it flags decides what
    // docs/wp38-simd.md §7 S18 measured: the operations of a program, never those
    // of a `std/` module, copied into a program or not, or the `+ 0.0` that stores a
    // key `-0` as `+0`.
    const { SETS, readRow, verdictsOf, verdictText, withFastMath } = await import("../../bench/fast-math.mjs")
    const floatIr = (flags) => `declare double @llvm.sqrt.f64(double)
declare double @llvm.vector.reduce.fadd.v2f64(double, <2 x double>)
declare <2 x double> @llvm.masked.load.v2f64.p0(ptr, i32, <2 x i1>, <2 x double>)
declare double @f(double)

define double @g(double %a, float %b, <2 x double> %v, ptr %p) {
entry:
  %0 = fadd ${flags}double %a, 1.000000e+00
  %1 = fsub ${flags}<2 x double> %v, %v
  %2 = fmul ${flags}float %b, %b
  %3 = fdiv ${flags}double %0, %a
  %4 = frem ${flags}double %3, %a
  %5 = fneg ${flags}double %4
  %6 = call ${flags}double @llvm.sqrt.f64(double %5)
  %7 = tail call ${flags}double @llvm.vector.reduce.fadd.v2f64(double %6, <2 x double> %1)
  %8 = fadd double %7, 0.000000e+00
  %9 = fadd float %2, 0.000000e+00
  %10 = call double @f(double %8)
  %11 = call <2 x double> @llvm.masked.load.v2f64.p0(ptr %p, i32 8, <2 x i1> zeroinitializer, <2 x double> %1)
  %12 = fcmp olt double %10, %8
  ret double %10
}

define internal noundef double @nish.copied(double noundef %x) {
entry:
  %0 = fadd double %x, 0x4338000000000000
  %1 = fsub double %0, 0x4338000000000000
  %2 = call double @llvm.sqrt.f64(double %1)
  ret double %2
}

define internal noundef nonnull align 8 dereferenceable(24) ptr @nish.copied.map(ptr noundef %p, double noundef %x) {
entry:
  %0 = fmul double %x, %x
  store double %0, ptr %p
  ret ptr %p
}

define internal noundef double @after(double noundef %x) {
entry:
  %0 = fmul ${flags}double %x, %x
  ret double %0
}
`
    const strictIr = floatIr("")
    const stdIr = `source_filename = "std/math.ts"\n${strictIr}`
    for (const [set, flags] of Object.entries(SETS)) {
      const flagged = withFastMath(strictIr, flags)
      check(
        `bench: fast-math set ${set} flags each float operation and intrinsic call, and no \`+ 0.0\`, other call, std/ module or function copied from one`,
        flagged === floatIr(`${flags} `) && withFastMath(stdIr, flags) === stdIr,
        flagged
      )
      if (has("llvm-as")) {
        const as = spawnSync("llvm-as", ["-o", os.devNull], { input: flagged, encoding: "utf8" })
        check(`bench: llvm-as accepts what fast-math set ${set} writes`, as.status === 0, as.stderr)
      } else {
        skip(`bench: llvm-as accepts what fast-math set ${set} writes (no llvm-as)`)
      }
    }
    // The bar: a float row 10% faster, no row past its band, no row that fails its check.
    const timed = (name, copy, set, copySlow = 110) =>
      readRow(
        { name },
        {
          times: { strict: [100, 110], copy: [copy, copySlow], R: set === null ? [] : [set, 110] },
          answers: { strict: "1", copy: "1", R: set === null ? null : "1" },
        },
        ["R"]
      )
    const barCases = [
      ["clears", [timed("nbody", 102, 89), timed("sieve", 102, 102)]],
      // The copy is as fast at the minimum and 2.9% slower at the median: the band is the larger.
      ["clears", [timed("nbody", 102, 89), timed("sieve", 100, 102, 116)]],
      ["misses", [timed("nbody", 102, 91)]],
      ["misses", [timed("sieve", 102, 50)]],
      ["misses", [timed("nbody", 102, 89), timed("sieve", 102, 103)]],
      ["misses", [timed("nbody", 102, 89), timed("sieve", 102, null)]],
    ]
    const verdicts = barCases.map(([, rows]) => verdictsOf(rows, ["R"])[0])
    check(
      "bench: fast-math reads the bar: a float row 10% faster, and no row slower than its band or failing its own check",
      verdicts.every((text, i) => text.startsWith(`R ${barCases[i][0]} the bar.`)),
      verdicts.join("\n")
    )
    const whole = { suite: true, only: null, levels: ["baseline", "x86-64-v3"], sets: ["R"] }
    const printed = [{}, { suite: false }, { only: ["nbody"] }, { levels: ["baseline"] }].map((part) =>
      verdictText(barCases[0][1], { ...whole, ...part })
    )
    check(
      "bench: fast-math says its verdicts are partial unless it timed every row at both levels",
      printed.every((text, i) => text.startsWith("R clears the bar.") && text.includes("partial") === i > 0),
      printed.join("\n")
    )
    const targetLl = caseLl("opt_target_triple")
    if (has("opt") && fs.existsSync(targetLl)) {
      const ir = fs.readFileSync(targetLl, "utf8")
      check(
        "opt_target_triple: module carries target datalayout and triple",
        ir.includes(
          'target datalayout = "e-m:e-p270:32:32-p271:32:32-p272:64:64-i64:64-i128:128-f80:128-n8:16:32:64-S128"'
        ) && ir.includes('target triple = "x86_64-unknown-linux-gnu"'),
        ir.split("\n").slice(0, 5).join("\n")
      )
      const o = spawnSync("opt", ["-O2", "-S", targetLl]) // no -mtriple: the module has one
      check(
        "opt -O2 vectorises opt_target_triple without -mtriple (<4 x i32> or <8 x i32>)",
        o.status === 0 && /<(4|8) x i32>/.test(String(o.stdout)),
        o.status === 0 ? String(o.stdout) : String(o.stderr)
      )
    }
    const hostLl = path.join(buildDir, "opt_target_host.ll")
    const host = spawnNish([path.join(casesDir, "opt_target_triple.ts"), "--target", "host", "-o", hostLl], {
      cwd: root,
      encoding: "utf8",
    })
    const hostTriple = HOST_TRIPLE
    if (hostTriple) {
      check(
        `--target host resolves to ${hostTriple} here`,
        host.status === 0 && fs.readFileSync(hostLl, "utf8").includes(`target triple = "${hostTriple}"`),
        host.stderr
      )
    } else {
      check(
        "--target host is rejected on an unsupported host with the supported list",
        host.status === 2 && host.stderr.includes("supported: host,"),
        host.stderr
      )
    }
    const bad = spawnNish(
      [
        path.join(casesDir, "opt_target_triple.ts"),
        "--target",
        "mips-unknown-elf",
        "-o",
        path.join(buildDir, "opt_target_bad.ll"),
      ],
      { cwd: root, encoding: "utf8" }
    )
    check(
      "--target with an unknown triple is a usage error (exit 2) listing the supported triples",
      bad.status === 2 &&
        bad.stderr.includes("unsupported target `mips-unknown-elf`") &&
        bad.stderr.includes("x86_64-unknown-linux-gnu"),
      bad.stderr
    )
    // Checked signed arithmetic is the default, and `opt_nsw.ll` pins exactly how
    // each operation is written: a signed `i32` add/sub/mul is either `nsw`
    // because `src/analysis/bounds.ts` proved it fits, or a `llvm.s*.with.overflow` call
    // and a branch to the panic — never a plain, unflagged instruction, which
    // would be a silent wrap. Signedness is not in the LLVM type — a `u32` is an
    // `i32` — so the check is per function: `mix` is the case's unsigned one and
    // must be plain and unchecked.
    const nswLl = caseLl("opt_nsw")
    if (fs.existsSync(nswLl)) {
      const ir = fs.readFileSync(nswLl, "utf8")
      /** The body of `@<name>`, so an op can be attributed to the function that wrote it. */
      const bodyOf = (text, name) => {
        const m = new RegExp(`^define [^\n]*@${name}\\(.*?\\n\\}$`, "ms").exec(text)
        return m ? m[0] : ""
      }
      const signed = ["poly", "sum", "test"].map((n) => bodyOf(ir, n)).join("\n")
      const unsigned = bodyOf(ir, "mix")
      const userOps = [...signed.matchAll(/= (add|sub|mul)( nsw)? i32 /g)]
      const checkedOps = [
        ...signed.matchAll(/= call \{ i32, i1 \} @llvm\.s(add|sub|mul)\.with\.overflow\.i32\(/g),
      ]
      const unsignedOps = [...unsigned.matchAll(/= (add|sub|mul)( nsw| nuw)? i32 /g)]
      const internalOps = [...ir.matchAll(/= (add|sub|mul)( nsw)? i64 /g)]
      check(
        `opt_nsw: every user-level signed i32 add/sub/mul is proven nsw (${userOps.length} ops) or checked (${checkedOps.length} ops), no unsigned one is either (${unsignedOps.length} ops), and no internal i64 op is flagged (${internalOps.length} ops)`,
        // Since WP6 stack-allocates the case's arrays there may be no internal i64 arithmetic at all.
        userOps.length > 0 &&
          userOps.every((m) => m[2] === " nsw") &&
          checkedOps.length >= 8 &&
          unsignedOps.length >= 3 &&
          unsignedOps.every((m) => m[2] === undefined) &&
          !unsigned.includes("with.overflow") &&
          internalOps.every((m) => m[2] === undefined),
        ir
      )
    }
  }

  // ---- bench/json-compare -------------------------------------------------------------
  // The JSON comparison against simdjson, yyjson, RapidJSON, serde_json and Go
  // needs a network and four toolchains, so it never runs here. Its Nish program
  // does: built by the compiler under test and run on the committed sample, each
  // workload must print the checksum every comparator printed for the same
  // arguments (bench/json-compare/sample.expected). The serialize bytes are also
  // held to Node's own JSON.stringify of the same values.
  // ---- How the twins' table is read ---------------------------------------------------
  // bench/par-reading.mjs decides what docs/BENCHMARKS.md says of Nish against
  // its Rust and Go twins, so its words are pinned here on fixed per-run results,
  // with nothing built or timed: a ratio past its band, inside it, at its edge,
  // runs on both sides of it, and the 1.10x target counted whatever the band says.
  if (dealtHere("bench") && (!only || "bench: the twins' reading".includes(only))) {
    // Nish at 120 against Rayon at 100, each 1% from its copy, and Go wide of
    // its copy: the band is the larger of Nish's gap and Rayon's, never Go's.
    const stats = new Map([
      ["nish", { min: 120, median: 120 }],
      ["nish-copy", { min: 119, median: 119 }],
      ["rayon", { min: 100, median: 100 }],
      ["rayon-copy", { min: 101, median: 101 }],
      ["go", { min: 130, median: 130 }],
      ["go-copy", { min: 200, median: 200 }],
    ])
    const v = judgeTwinRun(stats, ["nish", "rayon", "go"], "min")
    check(
      "bench: the twins' reading divides by the fastest column and bands a row by Nish's and that column's copies alone",
      v.fastest === "rayon" &&
        v.ratio === 1.2 &&
        Math.abs(v.band - Math.max(1 / 119, 1 / 101)) < 1e-12 &&
        v.side === "slower",
      JSON.stringify(v)
    )
    check(
      "bench: the twins' reading puts a ratio inside, at the edge of and past its band",
      sideOf(1.04, 0.05) === "within" &&
        sideOf(1.05 + BAND_EDGE / 2, 0.05) === "edge" &&
        sideOf(1.06, 0.05) === "slower" &&
        sideOf(0.94, 0.05) === "faster",
      `${sideOf(1.04, 0.05)} ${sideOf(1.05 + BAND_EDGE / 2, 0.05)} ${sideOf(1.06, 0.05)} ${sideOf(0.94, 0.05)}`
    )
    const runs = (...pairs) => pairs.map(([ratio, band]) => ({ ratio, band, side: sideOf(ratio, band) }))
    const readings = [
      [
        "slower outside the band",
        runs([1.2, 0.01], [1.25, 0.02], [1.21, 0.01]),
        "slower outside the band in all 3 runs; **past 1.10x in all 3 runs**",
      ],
      [
        "within the band and past 1.10x",
        runs([1.15, 0.2], [1.12, 0.2], [1.05, 0.2]),
        "within the band in all 3 runs; **past 1.10x in 2 of 3 runs**",
      ],
      [
        "at the edge in one run",
        runs([1.053, 0.05], [1.02, 0.05], [1.01, 0.05]),
        "within the band in 2 of 3 runs, at its edge in 1 of 3 runs; within 1.10x in all 3 runs",
      ],
      [
        "at the edge in every run",
        runs([1.053, 0.05], [1.052, 0.05], [1.054, 0.05]),
        "at the band's edge in all 3 runs; within 1.10x in all 3 runs",
      ],
      [
        "both sides of the band",
        runs([1.3, 0.05], [0.7, 0.05], [1.0, 0.05]),
        "noisy, machine-dependent; no claim (slower outside the band in 1 of 3 runs, faster in 1 of 3 runs); Nish ahead in 1 of 3 runs, behind in 1 of 3 runs; **past 1.10x in 1 of 3 runs**",
      ],
      [
        "all within the band, either side of 1.0",
        runs([1.02, 0.05], [1.01, 0.05], [0.99, 0.05]),
        "within the band in all 3 runs; Nish ahead in 1 of 3 runs, behind in 2 of 3 runs; within 1.10x in all 3 runs",
      ],
      [
        "slower in one run, ahead in another inside the band",
        runs([1.237, 0.111], [0.877, 0.304], [1.093, 0.192]),
        "slower outside the band in 1 of 3 runs, within it or at its edge in the rest; Nish ahead in 1 of 3 runs, behind in 2 of 3 runs; **past 1.10x in 1 of 3 runs**",
      ],
    ]
    for (const [what, verdicts, want] of readings) {
      const got = readAcross(verdicts)
      check(`bench: the twins' reading, ${what}`, got === want, `got:  ${got}\nwant: ${want}`)
    }
  }

  if (dealtHere("bench") && (!only || "bench-verdict".includes(only))) {
    // The interleaved harness's verdicts (bench/run.mjs --interleaved, the par
    // twins and bench/json-compare --gate) on fixed samples: Nish's median over
    // each column's, against the band its copy's gap sets.
    const { copyBand, escalatedRows, gateRow, TWIN_COLUMNS, unknownRows, verdictOf, verdictsOf } =
      await import(pathToFileURL(path.join(root, "bench", "par-reading.mjs")).href)
    const { GATE_COLUMNS } = await import(
      pathToFileURL(path.join(root, "bench", "json-compare", "rounds.mjs")).href
    )
    // Nish 100 against its copy 102: a 2% band (copyBand takes |100/102 - 1|).
    const samples = new Map([
      ["nish", [99, 100, 101]],
      ["nish-copy", [101, 102, 103]],
      ["fast", [120, 121, 122]],
      ["even", [100.5, 101, 101.5]],
      ["slow", [90, 91, 92]],
      ["base", [100, 100, 100]],
      ["base-slow", [80, 80, 80]],
    ])
    const band = copyBand([[samples.get("nish"), samples.get("nish-copy")]])
    check(
      "bench-verdict: the A-vs-A band is the gap between Nish's median and its copy's",
      Math.abs(band - 2 / 102) < 1e-12,
      String(band)
    )
    const columns = ["fast", "even", "slow"].map((id) => ({ id, label: id, gate: true }))
    const verdicts = verdictsOf(samples, columns, band)
    check(
      "bench-verdict: a column reads faster past the band, level inside it and slower past it",
      verdicts.map((v) => v.verdict).join(",") === "faster,level,slower",
      JSON.stringify(verdicts)
    )
    // A band of zero (the copy dropped) turns the level column into a verdict.
    check(
      "bench-verdict: the band is what keeps a 1% gap level",
      verdictsOf(samples, columns, 0)[1].verdict === "faster",
      JSON.stringify(verdictsOf(samples, columns, 0))
    )
    const winning = verdicts.slice(0, 2)
    check(
      "bench-verdict: --gate passes a row slower than no gate column and fails one slower than any",
      gateRow({ verdicts: winning }).pass && !gateRow({ verdicts }).pass,
      JSON.stringify([gateRow({ verdicts: winning }), gateRow({ verdicts })])
    )
    check(
      "bench-verdict: a column outside the gate never fails a row",
      gateRow({ verdicts: verdicts.map((v) => ({ ...v, gate: v.id !== "slow" })) }).pass,
      JSON.stringify(verdicts)
    )
    const gaps = [
      "# Gaps",
      "",
      "escalated: `fib` waits on its stage",
      "A line that mentions escalated: `nbody` mid-sentence is no mark.",
    ].join("\n")
    const escalated = escalatedRows(gaps)
    check(
      "bench-verdict: docs/perf-gaps.md marks a row escalated only by a line that opens with it",
      escalated.has("fib") && !escalated.has("nbody") && escalated.size === 1,
      JSON.stringify([...escalated])
    )
    const [level] = verdictsOf(samples, [{ id: "base", label: "--base", gate: true }], band)
    const [behind] = verdictsOf(samples, [{ id: "base-slow", label: "--base", gate: true }], band)
    const held = (base) => gateRow({ verdicts, base, escalated: escalated.has("fib") })
    check(
      "bench-verdict: an escalated row slower than a column passes when not slower than --base",
      held(level).pass,
      JSON.stringify(held(level))
    )
    check(
      "bench-verdict: an escalated row fails when slower than --base past the band, or with no --base",
      !held(behind).pass && !held(null).pass,
      JSON.stringify([held(behind), held(null)])
    )
    check(
      "bench-verdict: --no-regress holds a row to --base alone",
      gateRow({ verdicts, base: level, noRegress: true }).pass &&
        !gateRow({ verdicts, base: behind, noRegress: true }).pass,
      JSON.stringify(gateRow({ verdicts, base: behind, noRegress: true }))
    )
    const twinIds = TWIN_COLUMNS.map(([id]) => id)
    check(
      "bench-verdict: the par twins keep their -C target-cpu=native Rust columns",
      ["rust", "rust-native", "rayon", "rayon-native", "go"].every((id) => twinIds.includes(id)),
      JSON.stringify(twinIds)
    )
    check(
      "bench-verdict: json-compare gates on the full simdjson scan, serde_json, its native build and Go, never the partial scan",
      ["simdjson-full", "serde", "serde-native", "go"].every((id) => GATE_COLUMNS.includes(id)) &&
        !GATE_COLUMNS.includes("simdjson"),
      JSON.stringify(GATE_COLUMNS)
    )
    // The columns above are labels; the builds behind them are in the sources.
    const runSrc = fs.readFileSync(path.join(root, "bench", "run.mjs"), "utf8")
    const jsonSrc = fs.readFileSync(path.join(root, "bench", "json-compare", "run.mjs"), "utf8")
    // Sliced to the twins' builders: the headline build at the top of run.mjs
    // passes target-cpu=native too, and would answer for a twin that dropped it.
    const twinsSrc = runSrc.slice(
      runSrc.indexOf("const buildRayon = "),
      runSrc.indexOf("const twins = runParallelTwins(")
    )
    check(
      "bench-verdict: run.mjs builds the twins' rust-native and rayon-native binaries with -C target-cpu=native",
      twinsSrc.includes('variants.push({ id: "rust-native"') &&
        /"-C",\s*"target-cpu=native"/.test(twinsSrc.slice(twinsSrc.indexOf("const runParallelTwins = "))) &&
        twinsSrc.includes('id: "rayon-native"') &&
        twinsSrc.includes('RUSTFLAGS: "-C target-cpu=native"'),
      "bench/run.mjs"
    )
    check(
      "bench-verdict: json-compare builds serde-native with -C target-cpu=native in its own target dir",
      jsonSrc.includes('name: "serde-native"') &&
        jsonSrc.includes('serde("target-native", { RUSTFLAGS: "-C target-cpu=native" })'),
      "bench/json-compare/run.mjs"
    )
    check(
      "bench-verdict: the band of several binaries is the widest of their copies' gaps",
      Math.abs(
        copyBand([
          [[100], [101]],
          [[100], [95]],
          [[100], [100]],
        ]) -
          5 / 95
      ) < 1e-12,
      String(
        copyBand([
          [[100], [101]],
          [[100], [95]],
          [[100], [100]],
        ])
      )
    )
    check(
      "bench-verdict: a ratio exactly on the band's edge is level, and just past it is not",
      verdictOf(1.5, 0.5) === "level" &&
        verdictOf(0.5, 0.5) === "level" &&
        verdictOf(1.5000001, 0.5) === "slower" &&
        verdictOf(0.4999999, 0.5) === "faster",
      [verdictOf(1.5, 0.5), verdictOf(0.5, 0.5), verdictOf(1.5000001, 0.5), verdictOf(0.4999999, 0.5)].join(
        ","
      )
    )
    // No toolchain, or --no-rust --no-go, leaves a row nothing to lose to: that
    // is no pass.
    const outside = verdicts.map((v) => ({ ...v, gate: false }))
    check(
      "bench-verdict: --gate fails a row no gate column and no --base was measured against",
      !gateRow({ verdicts: [] }).pass &&
        !gateRow({ verdicts: outside }).pass &&
        gateRow({ verdicts: [], base: level }).pass,
      JSON.stringify([gateRow({ verdicts: [] }), gateRow({ verdicts: outside })])
    )
    const fenced = [
      "Mark a row like this:",
      "",
      "```text",
      "escalated: `<row>` why",
      "```",
      "",
      "~~~",
      "escalated: `tilde` why",
      "~~~",
      "escalated: `sieve` waits on its stage",
    ].join("\n")
    check(
      "bench-verdict: an escalated line inside a fenced example marks no row",
      [...escalatedRows(fenced)].join(",") === "sieve",
      JSON.stringify([...escalatedRows(fenced)])
    )
    check(
      "bench-verdict: an escalated name no row has is named, so a typo cannot hold nothing",
      unknownRows(new Set(["fib", "fbi"]), ["fib", "nbody"]).join(",") === "fbi",
      JSON.stringify(unknownRows(new Set(["fib", "fbi"]), ["fib", "nbody"]))
    )
    // A fence as CommonMark reads it: indented up to three spaces, closed only
    // by a run of its own character at least as long with no info string.
    const fences = [
      "  ```",
      "escalated: `indented` why",
      "  ```",
      "````md",
      "```",
      "escalated: `inner` why",
      "````",
      "```",
      "```js",
      "escalated: `info` why",
      "```",
      "escalated: `nbody` waits on its stage",
    ].join("\n")
    check(
      "bench-verdict: an indented, longer or info-string fence still hides its example",
      [...escalatedRows(fences)].join(",") === "nbody",
      JSON.stringify([...escalatedRows(fences)])
    )
    // The option checks run before anything is built, so each answers at once.
    const refuses = (args, words) => {
      const r = spawnSync(process.execPath, [path.join(root, "bench", "run.mjs"), ...args], {
        cwd: root,
        encoding: "utf8",
        timeout: 60_000,
      })
      return {
        ok: r.status === 2 && `${r.stderr}${r.stdout}`.includes(words),
        status: r.status,
        err: r.stderr,
      }
    }
    for (const [args, words] of [
      [["--rounds", "5"], "belong to --interleaved"],
      [["--interleaved", "--out", "docs/BENCHMARKS.md"], "never docs/BENCHMARKS.md"],
      [["--gate", "--only", "awfy"], "awfy is a report of its own"],
      [["--gate", "--only", "maps"], "maps is a report of its own"],
      [["--interleaved", "--only", "crypto"], "crypto is a report of its own"],
      [["--gate", "--base", "no/such/nish"], "--base:"],
    ]) {
      const r = refuses(args, words)
      check(
        `bench-verdict: bench/run.mjs ${args.join(" ")} is refused before anything runs`,
        r.ok,
        JSON.stringify(r)
      )
    }
  }

  if (dealtHere("bench") && (!only || "bench-verdict".includes(only))) {
    // judgeRow is the whole per-row judgement both harnesses call: the band
    // from the copies, every column's verdict, the --base verdict, the
    // escalation read from docs/perf-gaps.md and the gate. Each check here
    // drives it on fixed samples, so a harness that stops holding an escalated
    // row to --base, a band that stops widening, or a missing column that stops
    // failing the row turns one of them red.
    const { escalatedRows, judgeRow } = await import(
      pathToFileURL(path.join(root, "bench", "par-reading.mjs")).href
    )
    const nish = [99, 100, 101]
    const copy = [101, 102, 103]
    const judgeOf = (over) =>
      judgeRow({
        name: "fib",
        samples: new Map([
          ["nish", nish],
          ["c", [90, 91, 92]],
          ["base", [99.5, 100, 100.5]],
        ]),
        columns: [{ id: "c", label: "C", gate: true }],
        pairs: [[nish, copy]],
        escalated: new Set(),
        ...over,
      })
    const escalated = escalatedRows("# Gaps\n\nescalated: `fib`\n")
    const held = judgeOf({ escalated })
    const open = judgeOf({})
    check(
      "bench-verdict: judgeRow holds a row docs/perf-gaps.md escalates only to --base, and fails the same row when it is not escalated",
      held.held && held.gate.pass && !open.held && !open.gate.pass,
      JSON.stringify([held.gate, open.gate])
    )
    // Nish 100 against its copy 104: a 3.8% band, so a column 3% faster than
    // Nish is level and the row passes; with no band it would be slower.
    const wide = judgeRow({
      name: "fib",
      samples: new Map([
        ["nish", [100, 100, 100]],
        ["c", [97, 97, 97]],
      ]),
      columns: [{ id: "c", label: "C", gate: true }],
      pairs: [
        [
          [100, 100, 100],
          [104, 104, 104],
        ],
      ],
      escalated: new Set(),
    })
    check(
      "bench-verdict: judgeRow takes the band from Nish against its copy, so a 3% gap inside a 3.8% band is level",
      wide.band > 0.03 && wide.verdicts[0].verdict === "level" && wide.gate.pass,
      JSON.stringify(wide)
    )
    // A gate column the run expected (its build ran, or its toolchain should
    // have) that has no samples fails the row by name; a winning row with
    // every expected column measured passes.
    const winning = new Map([
      ["nish", nish],
      ["c", [120, 121, 122]],
    ])
    const judgeExpecting = (expected) =>
      judgeRow({
        name: "fib",
        samples: winning,
        columns: [{ id: "c", label: "C", gate: true }],
        pairs: [[nish, copy]],
        escalated: new Set(),
        expected,
      })
    const missing = judgeExpecting(["c", "rust-native"])
    check(
      "bench-verdict: judgeRow fails a row a gate column was expected for but not measured, and names the column",
      !missing.gate.pass && missing.gate.why.includes("rust-native") && judgeExpecting(["c"]).gate.pass,
      JSON.stringify(missing.gate)
    )
    // A case no gate implementation has a program for (json-compare's
    // typed-reuse) passes as Nish only; any other row with no gate column fails.
    const alone = (nishOnly) =>
      judgeRow({
        name: "json typed-reuse, twitter.json",
        samples: new Map([["nish", nish]]),
        columns: [],
        pairs: [[nish, copy]],
        escalated: new Set(),
        nishOnly,
      }).gate
    check(
      "bench-verdict: judgeRow passes a Nish-only case as not gated and still fails any other row with no gate column",
      alone(true).pass && alone(true).why.includes("Nish only") && !alone(false).pass,
      JSON.stringify([alone(true), alone(false)])
    )
    // Both harnesses' --judge mode runs their own gate path (the expected
    // columns, the escalation read, the exit status) on samples written here,
    // so a harness that drops `expected`, holds no row escalated or stops
    // computing Nish-only cases turns one of these red.
    const judgeDir = fs.mkdtempSync(path.join(os.tmpdir(), "nish-bench-judge-"))
    const five = (ms) => [ms, ms, ms + 1, ms, ms]
    const sides = (names, ms, copies = true) =>
      Object.fromEntries(names.flatMap((n) => [[n, five(ms)], ...(copies ? [[`${n}-copy`, five(ms)]] : [])]))
    const judged = (script, fixture, args = []) => {
      const file = path.join(judgeDir, `${fs.readdirSync(judgeDir).length}.json`)
      fs.writeFileSync(file, JSON.stringify(fixture))
      const r = spawnSync(process.execPath, [path.join(root, "bench", ...script), "--judge", file, ...args], {
        cwd: root,
        encoding: "utf8",
        timeout: 60_000,
      })
      return { status: r.status, out: `${r.stdout}${r.stderr}` }
    }
    const headline = (gaps, names) => ({
      gaps,
      rows: [{ name: "fib", samples: { ...sides(["nish", "base"], 110), ...sides(names, 100) } }],
    })
    const fibColumns = ["c", "rust", "rust-native", "go"]
    const fibOpen = judged(["run.mjs"], headline("", fibColumns))
    const fibHeld = judged(["run.mjs"], headline("escalated: `fib`\n", fibColumns))
    check(
      "bench-verdict: bench/run.mjs --judge fails fib slower than C, and passes it when docs/perf-gaps.md escalates fib and --base is level",
      fibOpen.status === 1 && fibOpen.out.includes("gate: fib: slower than") && fibHeld.status === 0,
      JSON.stringify([fibOpen, fibHeld])
    )
    // Nish faster than every column it has, so only the missing Rust fails it.
    const noRust = {
      gaps: "",
      rows: [{ name: "fib", samples: { ...sides(["nish", "base"], 100), ...sides(["c", "go"], 110) } }],
    }
    const fibNoRust = judged(["run.mjs"], noRust)
    const fibNoRustAsked = judged(["run.mjs"], noRust, ["--no-rust"])
    check(
      "bench-verdict: bench/run.mjs --judge fails fib with no Rust samples, naming them, unless --no-rust leaves Rust out",
      fibNoRust.status === 1 &&
        fibNoRust.out.includes("expected rust, rust-native but not measured") &&
        fibNoRustAsked.status === 0,
      JSON.stringify([fibNoRust, fibNoRustAsked])
    )
    const twins = {
      gaps: "",
      rows: [
        {
          name: "par-compute",
          samples: { ...sides(["nish"], 100), ...sides(["rust", "rust-native", "go"], 110) },
        },
      ],
    }
    const twinsRayon = judged(["run.mjs"], twins)
    const twinsNoRayon = judged(["run.mjs"], twins, ["--no-rayon"])
    check(
      "bench-verdict: bench/run.mjs --judge expects the par twins' Rayon columns unless --no-rayon leaves them out",
      twinsRayon.status === 1 &&
        twinsRayon.out.includes("expected rayon, rayon-native but not measured") &&
        twinsNoRayon.status === 0,
      JSON.stringify([twinsRayon, twinsNoRayon])
    )
    const jsonCase = (workload, samples, gaps = "") => ({
      gaps,
      cases: [{ workload, corpus: "citm_catalog.json", samples }],
    })
    const typedGates = sides(["serde", "serde-native", "go"], 110, false)
    const typedPair = { ...sides(["nish"], 100) }
    const typedNoFull = judged(
      ["json-compare", "run.mjs"],
      jsonCase("typed", { ...typedPair, ...typedGates })
    )
    const typedFull = judged(
      ["json-compare", "run.mjs"],
      jsonCase("typed", { ...typedPair, ...typedGates, "simdjson-full": five(110) })
    )
    check(
      "bench-verdict: json-compare --judge fails the typed case with no simdjson-full samples, naming the column, and passes it with them",
      typedNoFull.status === 1 &&
        typedNoFull.out.includes("expected simdjson-full but not measured") &&
        typedFull.status === 0,
      JSON.stringify([typedNoFull, typedFull])
    )
    const slowTyped = {
      ...sides(["nish", "base"], 110, false),
      "nish-copy": five(110),
      ...sides(["serde", "serde-native", "go", "simdjson-full"], 100, false),
    }
    const typedOpen = judged(["json-compare", "run.mjs"], jsonCase("typed", slowTyped))
    const typedHeld = judged(
      ["json-compare", "run.mjs"],
      jsonCase("typed", slowTyped, "escalated: `json typed, citm_catalog.json`\n")
    )
    check(
      "bench-verdict: json-compare --judge fails a typed case slower than serde_json, and passes it when escalated and level with --base",
      typedOpen.status === 1 &&
        typedOpen.out.includes("gate: json typed, citm_catalog.json: slower than") &&
        typedHeld.status === 0,
      JSON.stringify([typedOpen, typedHeld])
    )
    const reuse = judged(["json-compare", "run.mjs"], jsonCase("typed-reuse", typedPair))
    const tokenizeAlone = judged(["json-compare", "run.mjs"], {
      gaps: "",
      cases: [{ workload: "tokenize", corpus: "twitter.json", samples: typedPair }],
    })
    check(
      "bench-verdict: json-compare --judge passes Nish-only typed-reuse as not gated and fails tokenize with no gate column",
      reuse.status === 0 && reuse.out.includes("Nish only") && tokenizeAlone.status === 1,
      JSON.stringify([reuse, tokenizeAlone])
    )
    // Bun and Node have typed-constrained and coerce, and neither is a gate column.
    const ungatedCase = { ...typedPair, ...sides(["bun", "node"], 200, false) }
    const ungatedAlone = judged(["json-compare", "run.mjs"], jsonCase("typed-constrained", ungatedCase))
    const ungatedBase = judged(
      ["json-compare", "run.mjs"],
      jsonCase("typed-constrained", { ...ungatedCase, base: five(100) })
    )
    const ungatedSlow = judged(
      ["json-compare", "run.mjs"],
      jsonCase("typed-constrained", { ...ungatedCase, base: five(50) })
    )
    check(
      "bench-verdict: json-compare --judge says a typed-constrained case is not gated without --base, and judges it against --base with one",
      ungatedAlone.status === 0 &&
        ungatedAlone.out.includes("not gated: no gate column has this case") &&
        ungatedBase.status === 0 &&
        ungatedBase.out.includes("not slower than --base past the band; no gate column has this case") &&
        !ungatedBase.out.includes("not gated") &&
        ungatedSlow.status === 1,
      JSON.stringify([ungatedAlone, ungatedBase, ungatedSlow])
    )
    // --only nish leaves the typed case no gate column to expect; it has gate
    // implementations, so it is not Nish only and must still fail.
    const typedOnlyNish = judged(["json-compare", "run.mjs"], {
      ...jsonCase("typed", typedPair),
      only: ["nish"],
    })
    check(
      "bench-verdict: json-compare --judge under only nish fails a typed case that gate implementations have, none measured, rather than pass it as Nish only",
      typedOnlyNish.status === 1 &&
        typedOnlyNish.out.includes("no gate column was measured") &&
        !typedOnlyNish.out.includes("Nish only"),
      JSON.stringify(typedOnlyNish)
    )
    for (const args of [
      ["--judge", "x.json", "--rounds", "5"],
      ["--judge", "x.json", "--only", "nish"],
    ]) {
      const r = spawnSync(process.execPath, [path.join(root, "bench", "json-compare", "run.mjs"), ...args], {
        cwd: root,
        encoding: "utf8",
        timeout: 60_000,
      })
      check(
        `bench-verdict: bench/json-compare/run.mjs ${args.join(" ")} is refused before anything runs`,
        r.status === 2 && r.stderr.includes("--judge takes its cases"),
        JSON.stringify({ status: r.status, err: r.stderr })
      )
    }
    fs.rmSync(judgeDir, { recursive: true, force: true })
    // A --gate over a name it would time nothing for, or --no-regress with no
    // gate, is refused before anything is built.
    for (const [args, words] of [
      [["--gate", "--only", "map-wordcount"], "map-wordcount is neither"],
      [["--gate", "--only", "par-alloc"], "par-alloc is neither"],
      [["--interleaved", "--no-regress"], "--no-regress belongs to --gate"],
    ]) {
      const r = spawnSync(process.execPath, [path.join(root, "bench", "run.mjs"), ...args], {
        cwd: root,
        encoding: "utf8",
        timeout: 60_000,
      })
      check(
        `bench-verdict: bench/run.mjs ${args.join(" ")} is refused before anything runs`,
        r.status === 2 && `${r.stderr}${r.stdout}`.includes(words),
        JSON.stringify({ status: r.status, err: r.stderr })
      )
    }
  }

  if (
    dealtHere("bench") &&
    (!only || "json-compare".includes(only) || "bench".includes(only) || "par-json-lines".includes(only))
  ) {
    // The order a round runs its implementations in, over the rounds run.mjs
    // runs by default: each case's count rounded up to a multiple of 2n, over
    // which every implementation takes every position equally often and Nish
    // and its copy take turns going first. Without the rounding, 9 rounds of
    // typed-reuse's two put Nish first in 5; reversing every other round
    // instead of every other block of n undid the rotation outright.
    // The copy sits where run.mjs's withCopy puts it: halfway down the others.
    for (const [n, copyAt] of [
      [2, 1],
      [5, 2],
      [7, 3],
    ]) {
      const rounds = roundsFor(n, DEFAULT_ROUNDS)
      const impls = Array.from({ length: n }, (_, k) => k)
      const counts = impls.map(() => new Array(n).fill(0))
      let nishFirst = 0
      for (let round = 0; round < rounds; round++) {
        const order = roundOrder(impls, round)
        order.forEach((impl, position) => {
          counts[impl][position] += 1
        })
        nishFirst += order.indexOf(0) < order.indexOf(copyAt) ? 1 : 0
      }
      check(
        `json-compare: ${n} implementations run ${rounds} rounds by default, each in every position equally often, Nish and its copy taking turns going first`,
        rounds >= DEFAULT_ROUNDS &&
          counts.every((row) => row.every((c) => c === rounds / n)) &&
          nishFirst === rounds / 2,
        `positions ${JSON.stringify(counts)}, Nish before its copy in ${nishFirst} of ${rounds} rounds`
      )
    }
    // How two checksum lines compare: tokenize's f64 sum as the double it
    // spells, whatever its spelling, and each non-finite value as itself.
    const same = (a, b) => jsonCompareCanonical(a) === jsonCompareCanonical(b)
    check(
      "json-compare: checksum lines compare tokenize's sum as a double, %.17g's integral spelling and inf/nan included",
      same("tokenize 1 2 26602007581164608 3", "tokenize 1 2 26602007581164610 3") &&
        same("tokenize 1 2 26602007581164608 3", "tokenize 1 2 2.660200758116461e16 3") &&
        same("tokenize 1 2 -3796593.3266518079 3", "tokenize 1 2 -3796593.326651808 3") &&
        same("tokenize 1 2 inf 3", "tokenize 1 2 +Inf 3") &&
        same("tokenize 1 2 -inf 3", "tokenize 1 2 -Inf 3") &&
        same("tokenize 1 2 nan 3", "tokenize 1 2 NaN 3") &&
        !same("tokenize 1 2 inf 3", "tokenize 1 2 nan 3") &&
        !same("tokenize 1 2 inf 3", "tokenize 1 2 -inf 3") &&
        !same("tokenize 1 2 1.5 3", "tokenize 1 2 1.5 4") &&
        !same("typed 18446744073709551615 2", "typed 18446744073709551614 2")
    )
    const dir = path.join(root, "bench", "json-compare")
    // js-bench.mjs is Node's side and Bun's, so its checks, its conversions and
    // its 64-bit fold in two halves are held to the same lines, where no
    // compiler is needed. typed-checked is typed with the type check on. These
    // lines cannot see a limit that is missing: sample.json is inside them all,
    // so typed-constrained prints typed's line with or without them. The
    // documents of `overLimits` below are what holds each limit.
    const expected = fs
      .readFileSync(path.join(dir, "sample.expected"), "utf8")
      .split("\n")
      .filter((l) => l.length > 0 && !l.startsWith("#"))
      .map((l) => {
        const [args, want] = l.split(": ")
        const [workload, iterations, at] = args.split(" ")
        return {
          workload,
          iterations,
          at,
          want,
          document: workload === "coerce" ? "coerce.json" : "sample.json",
        }
      })
    const recorded = expected
      .filter((row) => ["typed", "typed-constrained", "coerce", "serialize"].includes(row.workload))
      .flatMap((row) => (row.workload === "typed" ? [row, { ...row, workload: "typed-checked" }] : [row]))
    for (const { workload, iterations, at, want, document } of recorded) {
      const r = spawnSync(
        process.execPath,
        [path.join(dir, "js-bench.mjs"), workload, path.join(dir, document), iterations, at],
        { encoding: "utf8", timeout: 60_000 }
      )
      check(
        `json-compare: js-bench.mjs ${workload} on ${document} prints the checksum in sample.expected`,
        r.status === 0 && r.stdout.split("\n")[0] === want,
        `${r.stdout}${r.stderr}\nexpected ${want}`
      )
    }
    check(
      "json-compare: sample.expected holds js-bench.mjs's typed, typed-constrained, coerce and serialize",
      recorded.length === 5,
      JSON.stringify(recorded)
    )
    // coerce.json is derived, so an edit to it or to the document it comes from
    // cannot leave the two apart.
    check(
      "json-compare: coerce.json is what coerce.mjs derives from bench/json-api/expected.json",
      fs.readFileSync(path.join(dir, "coerce.json"), "utf8") === coerceDocument(),
      "regenerate it with node bench/json-compare/coerce.mjs"
    )
    // Each document is sample.json with one field one step past one limit of
    // typed-constrained, so both sides must refuse it for that limit and still
    // read it as typed. `atLimits` has every length and count at its limit, in
    // characters of four UTF-8 bytes, and a second performance whose venueCode is
    // as short as its minLength allows, and both sides must accept it.
    const sampleText = fs.readFileSync(path.join(dir, "sample.json"), "utf8")
    const times = (n, item) => Array.from({ length: n }, () => item)
    const price = { amount: 1, audienceSubCategoryId: 1, seatCategoryId: 1 }
    const area = { areaId: 1, blockIds: [] }
    const seats = { areas: [], seatCategoryId: 1 }
    const overLimits = [
      ["prices.amount minimum", (p) => (p.prices[0].amount = -1)],
      ["prices.audienceSubCategoryId minimum", (p) => (p.prices[0].audienceSubCategoryId = -1)],
      ["prices.seatCategoryId minimum", (p) => (p.prices[0].seatCategoryId = -1)],
      ["areas.areaId minimum", (p) => (p.seatCategories[0].areas[0].areaId = -1)],
      ["areas.blockIds maxItems", (p) => (p.seatCategories[0].areas[0].blockIds = times(1025, 1))],
      ["seatCategories.areas maxItems", (p) => (p.seatCategories[0].areas = times(65, area))],
      ["seatCategories.seatCategoryId minimum", (p) => (p.seatCategories[0].seatCategoryId = -1)],
      ["eventId minimum", (p) => (p.eventId = -1)],
      ["id minimum", (p) => (p.id = -1)],
      ["logo maxLength", (p) => (p.logo = "a".repeat(257))],
      ["name maxLength", (p) => (p.name = "a".repeat(257))],
      ["prices maxItems", (p) => (p.prices = times(65, price))],
      ["seatCategories maxItems", (p) => (p.seatCategories = times(65, seats))],
      ["seatMapImage maxLength", (p) => (p.seatMapImage = "a".repeat(257))],
      ["start minimum", (p) => (p.start = -1)],
      ["venueCode minLength", (p) => (p.venueCode = "")],
      ["venueCode maxLength", (p) => (p.venueCode = "a".repeat(65))],
    ]
    const limitsDir = path.join(buildDir, "json-compare", "limits")
    fs.mkdirSync(limitsDir, { recursive: true })
    const limitDocument = (name, change) => {
      const doc = JSON.parse(sampleText)
      change(doc.performances[0], doc.performances[1])
      const file = path.join(limitsDir, `${name.replaceAll(" ", "-")}.json`)
      fs.writeFileSync(file, JSON.stringify(doc))
      return file
    }
    const overFiles = overLimits.map(([name, change]) => [name, limitDocument(name, change)])
    const atLimits = limitDocument("at every limit", (p, second) => {
      p.prices = times(64, { amount: 0, audienceSubCategoryId: 0, seatCategoryId: 0 })
      p.seatCategories = times(64, seats)
      p.seatCategories[0] = {
        areas: [{ areaId: 0, blockIds: times(1024, 1) }, ...times(63, area)],
        seatCategoryId: 0,
      }
      p.eventId = p.id = p.start = 0
      p.logo = p.name = p.seatMapImage = "\u{1f3ad}".repeat(256)
      p.venueCode = "\u{1f3ad}".repeat(64)
      second.venueCode = "a"
    })
    // The limits a side does not hold, and what it answered. `run` is one
    // iteration of a workload, with no byte of the document changed.
    const looseLimits = (run, plain, refusal) => {
      const loose = overFiles.flatMap(([name, file]) => {
        const read = run(plain, file)
        const limited = run("typed-constrained", file)
        return read.status === 0 && limited.status !== 0 && limited.stderr.includes(refusal)
          ? []
          : [`${name}: ${plain} ${read.status}, typed-constrained ${limited.status} ${limited.stderr.trim()}`]
      })
      const at = run("typed-constrained", atLimits)
      return at.status === 0 ? loose : [...loose, `at every limit: ${at.status} ${at.stderr.trim()}`]
    }
    const looseInJs = looseLimits(
      (workload, file) =>
        spawnSync(process.execPath, [path.join(dir, "js-bench.mjs"), workload, file, "1", "-1"], {
          encoding: "utf8",
          timeout: 60_000,
        }),
      "typed-checked",
      "the document is not a catalog"
    )
    check(
      "json-compare: js-bench.mjs typed-constrained refuses a document past each of its limits, and accepts one at them all",
      looseInJs.length === 0,
      looseInJs.join("\n")
    )
    // coerce.json spells its booleans "true" and "false" only. This page has
    // the numeric spellings, and must read as the same page spelled in words.
    // Every flag defaults to false, so only a lost "1" or 1 changes the sum.
    const flagsDocument = (name, spell) => {
      const page = JSON.parse(coerceDocument())
      page.users.forEach((user, i) => {
        user.admin = spell(i % 2 === 0, i)
        user.verified = spell(i % 3 === 0, i + 1)
      })
      const file = path.join(buildDir, "json-compare", `${name}.json`)
      fs.writeFileSync(file, JSON.stringify(page))
      return file
    }
    const inWords = flagsDocument("flags-in-words", (flag) => String(flag))
    const inDigits = flagsDocument("flags-in-digits", (flag, i) =>
      i % 4 < 2 ? String(Number(flag)) : Number(flag)
    )
    const coerced = (command, args, file) => {
      const run = spawnSync(command, [...args, "coerce", file, "1", "-1"], {
        encoding: "utf8",
        timeout: 60_000,
      })
      return run.status === 0 ? run.stdout.split("\n")[0] : `exit ${run.status}: ${run.stderr}`
    }
    const jsBench = [path.join(dir, "js-bench.mjs")]
    const flagsWant = coerced(process.execPath, jsBench, inWords)
    const flagsGot = coerced(process.execPath, jsBench, inDigits)
    check(
      "json-compare: js-bench.mjs coerce reads a boolean spelled 1 or 0 as it reads one spelled in words",
      flagsWant.startsWith("coerce ") && flagsGot === flagsWant,
      `${flagsGot}\nexpected ${flagsWant}`
    )
    const exe = path.join(buildDir, "json-compare", "main")
    if (HAS_CLANG) {
      const built = spawnNish(
        [path.join(dir, "main.ts"), "-o", `${path.dirname(exe)}${path.sep}`, "--link", exe],
        { cwd: root, encoding: "utf8" }
      )
      const sample = path.join(dir, "sample.json")
      for (const { workload, iterations, at, want, document } of expected) {
        const run =
          built.status === 0
            ? spawnSync(exe, [workload, path.join(dir, document), iterations, at], { encoding: "utf8" })
            : null
        check(
          `json-compare: bench/json-compare/main.ts ${workload} on ${document} prints the checksum every comparator printed`,
          run !== null && run.status === 0 && run.stdout.split("\n")[0] === want,
          run === null ? `${built.stdout}${built.stderr}` : `${run.stdout}${run.stderr}\nexpected ${want}`
        )
      }
      const flagsInNish = built.status === 0 ? coerced(exe, [], inDigits) : "main.ts did not build"
      check(
        "json-compare: main.ts coerce reads a boolean spelled 1 or 0 as js-bench.mjs does",
        flagsInNish === flagsWant,
        `${flagsInNish}\nexpected ${flagsWant}`
      )
      const looseInNish =
        built.status === 0
          ? looseLimits(
              (workload, file) =>
                spawnSync(exe, [workload, file, "1", "-1"], { encoding: "utf8", timeout: 60_000 }),
              "typed",
              "failed with code -27"
            )
          : ["main.ts did not build"]
      check(
        "json-compare: bench/json-compare/main.ts typed-constrained refuses a document past each of its limits, and accepts one at them all",
        looseInNish.length === 0,
        looseInNish.join("\n")
      )
      // The fold run.mjs's header gives, over what JSON.stringify writes for the
      // performances on each of the serialize workload's 7 iterations, so that
      // the escapes and the non-ASCII in sample.json are held to Node's own.
      const catalog = { performances: JSON.parse(fs.readFileSync(sample, "utf8")).performances }
      const mask = 0xffffffffffffffffn
      let folded = 0n
      let length = 0
      for (let r = 0; r < 7; r++) {
        catalog.performances[r % catalog.performances.length].start += 1
        const text = Buffer.from(JSON.stringify(catalog))
        let bytes = 0n
        for (const b of text) {
          bytes = (bytes * 31n + BigInt(b)) & mask
        }
        folded = (folded * 31n + bytes) & mask
        length = text.length
      }
      const serialize = expected.find((e) => e.workload === "serialize")
      check(
        "json-compare: the serialize checksum in sample.expected is the fold of JSON.stringify's bytes",
        serialize !== undefined && serialize.want === `serialize ${folded} ${length}`,
        `${serialize?.want}\nJSON.stringify: serialize ${folded} ${length}`
      )
    } else {
      skip("json-compare: bench/json-compare/main.ts native run (no clang)")
    }
    // bench/run.mjs rewrites docs/BENCHMARKS.md whole, and must carry over the
    // section bench/json-compare/run.mjs --record writes there. The smallest
    // timed run: fib(20), Nish and C only, one run, into a copy of the file.
    if (HAS_CLANG) {
      const out = path.join(buildDir, "json-compare", "benchmarks.md")
      const section = "<!-- json-compare:begin -->\n## kept\n<!-- json-compare:end -->"
      fs.mkdirSync(path.dirname(out), { recursive: true })
      fs.writeFileSync(out, `# Benchmarks\n\nstale table\n\n${section}\n`)
      const r = spawnSync(
        "node",
        [
          path.join(root, "bench", "run.mjs"),
          "--compiler",
          path.relative(root, NISH),
          "--only",
          "fib",
          "--n",
          "fib=20",
          "--runs",
          "1",
          "--warmup",
          "0",
          "--no-rust",
          "--no-go",
          "--out",
          out,
        ],
        { cwd: root, encoding: "utf8" }
      )
      const text = r.status === 0 ? fs.readFileSync(out, "utf8") : ""
      check(
        "json-compare: bench/run.mjs rewriting docs/BENCHMARKS.md keeps the section json-compare --record wrote, once",
        text.includes(section) &&
          text.split("<!-- json-compare:begin -->").length === 2 &&
          !text.includes("stale table"),
        r.status === 0 ? text.slice(-400) : `${r.stdout}${r.stderr}`
      )

      // `--only par` is the other way to write the report: it replaces the
      // data-parallel table, and the table of Nish against its Rust and Go
      // twins, and keeps every other section byte for byte, the marked one
      // included (bench/README.md). The six kernels run at sizes that take
      // milliseconds, so what is checked is the splice, not a timing. A subset
      // of the kernels writes nothing and says so. Rayon is left out
      // (`--no-rayon`): its twins need crates.io, and a check needs no network.
      const parOut = path.join(buildDir, "json-compare", "benchmarks-par.md")
      const parHeading = "## Data parallelism (ms, min / median)"
      const parBefore = [
        "# Benchmarks\n\nheader kept\n",
        "## Wall time (ms, min / median)\n\nwall table kept\n",
        `${parHeading}\n\nstale par table\n`,
        `## Checksums\n\nchecksums kept\n\n${section}\n`,
      ]
      fs.writeFileSync(parOut, parBefore.join("\n"))
      const parArgs = [
        path.join(root, "bench", "run.mjs"),
        "--compiler",
        path.relative(root, NISH),
        "--n",
        "par-compute=4096,par-alloc=4096,par-nbody=16,par-short=64,par-regions=2,par-histogram=2,par-histogram-atomic=2,par-heavy=4096,par-heavy-fold=4096,par-heavy4=4096,par-scale=4096,par-single=4096,par-json-lines=4096",
        "--no-rayon",
        "--twin-runs",
        "1",
        "--runs",
        "1",
        "--warmup",
        "0",
        "--out",
        parOut,
      ]
      const parRun = spawnSync("node", [...parArgs.slice(0, 3), "--only", "par", ...parArgs.slice(3)], {
        cwd: root,
        encoding: "utf8",
      })
      const parText = parRun.status === 0 ? fs.readFileSync(parOut, "utf8") : ""
      const parSection = parText.slice(parText.indexOf(parHeading), parText.indexOf("## Checksums"))
      check(
        "bench: `--only par` rewrites only the data-parallel table of the report and keeps every other section, json-compare's included",
        parText.startsWith(`${parBefore[0]}\n${parBefore[1]}\n`) &&
          parText.endsWith(`\n${parBefore[3]}`) &&
          parText.split("<!-- json-compare:begin -->").length === 2 &&
          !parText.includes("stale par table") &&
          parSection.includes("| par-regions |") &&
          parSection.includes("`node bench/run.mjs --only par`"),
        parRun.status === 0 ? parText : `${parRun.stdout}${parRun.stderr}`
      )
      // The harness exits 1 when a kernel's loop and map print different
      // checksums, so a row means bench/par-json-lines.ts decoded the same
      // records to the same sum both ways.
      check(
        "bench: `--only par` writes the par-json-lines row, its loop and map printing one checksum",
        parRun.status === 0 && parSection.includes("| par-json-lines |"),
        parRun.status === 0 ? parSection : `${parRun.stdout}${parRun.stderr}`
      )
      // The report the check builds has no twins' table, so the first run that
      // measures one puts it under the data-parallel table, once; and a run
      // that cannot measure it (no rustc, no go) keeps the one there is and says
      // why. Without either toolchain on this machine there is no twin to run.
      const twinsHeading = "## Data parallelism against Rust and Go (ms, min / median)"
      if (parRun.stderr.includes("the table of Nish against Rust and Go is not measured")) {
        skip(
          "bench: `--only par` and the Rust and Go twins (no rustc and no go on PATH, in ~/.cargo/bin or in /usr/local/go/bin)"
        )
      } else {
        const twinsAt = parText.indexOf(twinsHeading)
        const twinsTable = parText.slice(twinsAt, parText.indexOf("## Checksums"))
        check(
          "bench: `--only par` puts the table of Nish against its Rust and Go twins under the data-parallel one, once, every twin printing the Nish checksum",
          parRun.status === 0 &&
            twinsAt > parText.indexOf(parHeading) &&
            parText.split(twinsHeading).length === 2 &&
            ["par-compute", "par-nbody", "par-regions", "par-histogram", "par-histogram-atomic"].every((k) =>
              twinsTable.includes(`| ${k} |`)
            ) &&
            twinsTable.includes("every binary below printed the Nish `par` run's output"),
          parRun.status === 0 ? parText : `${parRun.stdout}${parRun.stderr}`
        )
        const bare = spawnSync(
          "node",
          [...parArgs.slice(0, 3), "--only", "par", "--no-rust", "--no-go", ...parArgs.slice(3)],
          { cwd: root, encoding: "utf8" }
        )
        const bareText = bare.status === 0 ? fs.readFileSync(parOut, "utf8") : ""
        check(
          "bench: `--only par` without rustc or go keeps the twins' table it cannot measure, and says so",
          bare.status === 0 &&
            bare.stderr.includes("the table of Nish against Rust and Go is not measured") &&
            bareText.slice(bareText.indexOf(twinsHeading)) === parText.slice(twinsAt),
          bare.status === 0 ? bareText : `${bare.stdout}${bare.stderr}`
        )
      }
      const parSpliced = fs.readFileSync(parOut, "utf8")
      const subset = spawnSync("node", [...parArgs.slice(0, 3), "--only", "par-short", ...parArgs.slice(3)], {
        cwd: root,
        encoding: "utf8",
      })
      check(
        "bench: `--only par-short`, a subset of the data-parallel kernels, leaves the report as it was and says so",
        subset.status === 0 &&
          fs.readFileSync(parOut, "utf8") === parSpliced &&
          subset.stdout.includes("unchanged"),
        `${subset.stdout}${subset.stderr}`
      )
    }
  }

  if (dealtHere("bench") && (!only || "yaml-compare".includes(only) || "bench".includes(only))) {
    // bench/yaml-compare/run.mjs runs Nish, its copy right after it, and one or
    // two JavaScript runtimes through json-compare's roundOrder: each in every
    // position equally often, Nish and its copy taking turns going first.
    for (const n of [3, 4]) {
      const rounds = roundsFor(n, 15)
      const impls = Array.from({ length: n }, (_, k) => k)
      const counts = impls.map(() => new Array(n).fill(0))
      let nishFirst = 0
      for (let round = 0; round < rounds; round++) {
        const order = roundOrder(impls, round)
        order.forEach((impl, position) => {
          counts[impl][position] += 1
        })
        nishFirst += order.indexOf(0) < order.indexOf(1) ? 1 : 0
      }
      check(
        `yaml-compare: ${n} implementations run ${rounds} rounds by default, each in every position equally often, Nish and its copy taking turns going first`,
        counts.every((row) => row.every((c) => c === rounds / n)) && nishFirst === rounds / 2,
        `positions ${JSON.stringify(counts)}, Nish before its copy in ${nishFirst} of ${rounds} rounds`
      )
    }
    // The Nish program against the checksums @amritk/yaml printed for the
    // committed sample (sample.expected says how they were recorded).
    const dir = path.join(root, "bench", "yaml-compare")
    const exe = path.join(buildDir, "yaml-compare", "main")
    if (HAS_CLANG) {
      const built = spawnNish(
        [
          path.join(dir, "main.ts"),
          "-o",
          `${path.dirname(exe)}${path.sep}`,
          "--link",
          exe,
          "--profile",
          "speed",
        ],
        { cwd: root, encoding: "utf8" }
      )
      const sample = path.join(dir, "sample.yaml")
      const expected = fs
        .readFileSync(path.join(dir, "sample.expected"), "utf8")
        .split("\n")
        .filter((l) => l.length > 0 && !l.startsWith("#"))
        .map((l) => {
          const [args, want] = l.split(": ")
          return { args: args.split(" "), want }
        })
      for (const { args, want } of expected) {
        const run =
          built.status === 0 ? spawnSync(exe, [args[0], sample, args[1]], { encoding: "utf8" }) : null
        check(
          `yaml-compare: bench/yaml-compare/main.ts ${args[0]} on sample.yaml prints the checksum @amritk/yaml printed`,
          run !== null && run.status === 0 && run.stdout.split("\n")[0] === want,
          run === null ? `${built.stdout}${built.stderr}` : `${run.stdout}${run.stderr}\nexpected ${want}`
        )
      }
      check(
        "yaml-compare: sample.expected holds a line for each workload",
        ["parse", "walk"].every((w) => expected.some((e) => e.args[0] === w)),
        expected.map((e) => e.want).join("\n")
      )
    } else {
      skip("yaml-compare: bench/yaml-compare/main.ts native run (no clang)")
    }
  }

  // ---- Instruction counts ------------------------------------------------------------
  // Wall time cannot catch a codegen regression of a few percent: a VM's run-to-run
  // noise is bigger than that. An instruction count is exact, so every program
  // bench/instructions.json lists (bench/*.ts, the four WP32 map layout prototypes,
  // the three `Map` measurements, the seven AWFY ports, the crypto kernels of
  // bench/crypto/ and the std/ module programs) is built as the timing mode builds it and run once under cachegrind, as is
  // build/nish-test compiling src/compile.ts to IR (the `self-compile` row, the compiler's own speed), and a count above
  // bench/instructions.json by more than its tolerance fails. The counts are x86-64
  // Linux's, so anywhere else, or without valgrind, the check is a counted skip.
  // bench/README.md ("Instruction counts") has the determinism measurements and
  // the procedure for raising a baseline.
  if (dealtHere("bench") && (!only || "instructions".includes(only))) {
    const counts = JSON.parse(fs.readFileSync(path.join(root, "bench", "instructions.json"), "utf8"))
    const host = `${process.platform}-${process.arch}`
    if (host !== counts.platform) {
      skip(`instructions: the baseline is counted on ${counts.platform}, not ${host}`)
    } else if (!has("valgrind")) {
      skip("instructions: valgrind is not on PATH, so no benchmark's instruction count is checked")
    } else if (!HAS_CLANG) {
      skip("instructions: clang is not on PATH, so the benchmarks cannot be linked")
    } else {
      const bench = path.join(root, "bench", "run.mjs")
      const counted = spawnSync(
        "node",
        [bench, "--compiler", path.relative(root, NISH), "--instructions", "--check"],
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      check(
        "instructions: no benchmark executes more instructions than bench/instructions.json allows",
        counted.status === 0 &&
          new RegExp(`^instructions: all ${Object.keys(counts.programs).length} within `, "m").test(
            counted.stdout
          ),
        `${counted.stdout}${counted.stderr}`
      )
      // Printed on a pass too. The baselines were counted under more than one
      // glibc and valgrind, and a runner whose own counts sit lower can pass a
      // real rise that this container fails (#1727, bench/README.md "Which
      // environment a count is from"). Each runner's table shows its counts, a
      // new row's (baseline `-`) included: CI's count is the one its baseline takes.
      if (counted.status === 0) {
        for (const line of counted.stdout.split("\n")) {
          if (/^(instructions: valgrind|program |\S+ +\S+ +[\d,]+ +(?:[\d,]+|-) )/.test(line)) {
            console.log(`  ${line}`)
          }
        }
      }
    }
  }

  // ---- The instructions of a block of sound as the page runs it ------------------------
  // The full mix as simd128 WebAssembly, under the Node version and flags the
  // `wasm` field of bench/instructions.json names (bench/README.md, "The count
  // under `wasm`"). V8 generates other code in another version, so this is a
  // counted skip there, as it is where the check above is one.
  if (dealtHere("bench") && (!only || "sound-wasm-count".includes(only))) {
    const counts = JSON.parse(fs.readFileSync(path.join(root, "bench", "instructions.json"), "utf8"))
    const host = `${process.platform}-${process.arch}`
    if (host !== counts.platform) {
      skip(`sound-wasm-count: the baseline is counted on ${counts.platform}, not ${host}`)
    } else if (!has("valgrind")) {
      skip("sound-wasm-count: valgrind is not on PATH, so a block of sound as WebAssembly is not counted")
    } else if (!HAS_CLANG || !has("wasm-ld")) {
      skip("sound-wasm-count: clang or wasm-ld is not on PATH, so the module cannot be linked")
    } else if (!WASI_SYSROOT) {
      skip("sound-wasm-count: no WASI sysroot (set WASI_SYSROOT), so the module cannot be linked")
    } else if (process.version !== counts.wasm.node) {
      skip(`sound-wasm-count: the baseline is counted on Node ${counts.wasm.node}, not ${process.version}`)
    } else {
      const counted = spawnSync(
        process.execPath,
        [
          path.join(root, "bench", "sound-wasm.mjs"),
          "--compiler",
          path.relative(root, NISH),
          "--count",
          "--check",
        ],
        { cwd: root, encoding: "utf8", env: { ...process.env, WASI_SYSROOT } }
      )
      const lines = counted.stdout.split("\n").filter((l) => l.startsWith("wasm/"))
      check(
        "sound-wasm-count: a block of the full mix executes no more instructions as simd128 than bench/instructions.json allows",
        counted.status === 0 &&
          lines.length === Object.keys(counts.wasm.programs).length &&
          lines.every((l) => l.includes("(baseline ")),
        `${counted.stdout}${counted.stderr}`
      )
      // Printed on a pass too, as the table above is, for each runner's own count.
      if (counted.status === 0) {
        console.log(`  ${counted.stdout.trimEnd().replaceAll("\n", "\n  ")}`)
      }
    }
  }

  // ---- Instruction baseline raises -----------------------------------------------------
  // No count in bench/instructions.json rises unrecorded (bench/README.md, "Raising a
  // baseline"). scripts/instruction-raises.mjs compares a base file with a head one
  // and fails a row that rose past the tolerance with no `raises` entry for its exact
  // counts; the fixture pairs reach each of its verdicts. `--instructions --update`
  // refuses an unnamed raise: its `--counts` hook stands in for valgrind and its
  // `--baseline` hook points it at a temporary copy, so the refusal is checked on
  // every host and the real file is never written.
  if (dealtHere("bench") && (!only || "instruction-raises".includes(only))) {
    const fixtures = path.join(root, "tests", "fixtures", "instruction-raises")
    const compareScript = path.join(root, "scripts", "instruction-raises.mjs")
    // CI sets GITHUB_STEP_SUMMARY for the test job, so only the check that reads
    // the summary passes one through.
    const compare = (baseFile, head, env = { ...process.env, GITHUB_STEP_SUMMARY: "" }) =>
      spawnSync("node", [compareScript, baseFile, head], { cwd: root, encoding: "utf8", env })
    const fixture = (name) => path.join(fixtures, `${name}.json`)
    const base = fixture("base")
    const row = (out, name) => out.split("\n").find((l) => l.startsWith(`| ${name} |`)) ?? ""

    const summary = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "nish-raises-")), "summary.md")
    const raised = compare(base, fixture("raised"), { ...process.env, GITHUB_STEP_SUMMARY: summary })
    check(
      "instruction-raises: a row raised past the tolerance with no raises entry fails the comparison and is named",
      raised.status === 1 &&
        row(raised.stdout, "rises").endsWith("| raised |") &&
        raised.stdout
          .split("\n")
          .filter((l) => l.startsWith("instruction-raises:"))
          .join("\n") ===
          "instruction-raises: 1 of 6 rose more than +0.100% with no `raises` entry: rises (200000000 to 202000000)",
      `${raised.stdout}${raised.stderr}`
    )
    check(
      "instruction-raises: the table lists a fall, a change within the tolerance, a new row and a removed row without failing them",
      row(raised.stdout, "falls").includes("| -3.333% | fell |") &&
        row(raised.stdout, "within").includes("| +0.050% | ok |") &&
        row(raised.stdout, "added").endsWith("| - | 600,000,000 | - | new |") &&
        row(raised.stdout, "removed").endsWith("| 500,000,000 | - | - | removed |"),
      raised.stdout
    )
    check(
      "instruction-raises: the table is appended to $GITHUB_STEP_SUMMARY when it is set",
      fs.existsSync(summary) && fs.readFileSync(summary, "utf8").includes(row(raised.stdout, "rises")),
      fs.existsSync(summary) ? fs.readFileSync(summary, "utf8") : "no summary written"
    )
    const recorded = compare(base, fixture("recorded"))
    check(
      "instruction-raises: the same raise with a raises entry for its row, from and to passes",
      recorded.status === 0 && row(recorded.stdout, "rises").endsWith("| recorded |"),
      `${recorded.stdout}${recorded.stderr}`
    )
    const stale = compare(base, fixture("stale"))
    check(
      "instruction-raises: an entry for the row whose from and to are another raise's does not record this one",
      stale.status === 1 && row(stale.stdout, "rises").endsWith("| raised |"),
      `${stale.stdout}${stale.stderr}`
    )
    const reraise = compare(fixture("reraise-base"), fixture("recorded"))
    check(
      "instruction-raises: an entry the base already carries does not record the same raise again",
      reraise.status === 1 && row(reraise.stdout, "rises").endsWith("| raised |"),
      `${reraise.stdout}${reraise.stderr}`
    )
    const reraised = compare(fixture("reraise-base"), fixture("reraised"))
    check(
      "instruction-raises: the same raise again passes with an entry beyond the base's",
      reraised.status === 0 && row(reraised.stdout, "rises").endsWith("| recorded |"),
      `${reraised.stdout}${reraised.stderr}`
    )
    const wider = compare(base, fixture("wider"))
    check(
      "instruction-raises: a head that widens the tolerance is still held to the base's, and the widening is named",
      wider.status === 1 &&
        row(wider.stdout, "rises").endsWith("| raised |") &&
        /^instruction-raises: the head widens the tolerance from \+0\.100% to \+5\.000%; /m.test(
          wider.stdout
        ),
      `${wider.stdout}${wider.stderr}`
    )
    const uncounted = compare(base, fixture("uncounted"))
    check(
      "instruction-raises: a count that is not a positive integer is refused, row by row",
      uncounted.status === 2 &&
        [
          'programs.rises.instructions is "202000000"',
          "programs.falls.instructions is 2.5",
          "programs.within.instructions is null",
        ].every((p) => uncounted.stderr.includes(p)),
      `${uncounted.stdout}${uncounted.stderr}`
    )
    const dropped = compare(base, fixture("dropped"))
    check(
      "instruction-raises: a row the head keeps without its count fails, so the count cannot come back as new",
      dropped.status === 1 &&
        row(dropped.stdout, "rises").endsWith("| 200,000,000 | - | - | dropped |") &&
        /^instruction-raises: 1 of 6 keep their row with no count: rises \(was 200000000\)$/m.test(
          dropped.stdout
        ),
      `${dropped.stdout}${dropped.stderr}`
    )
    const fell = compare(base, fixture("fell"))
    check(
      "instruction-raises: a head whose rows only fall or hold passes",
      fell.status === 0 && row(fell.stdout, "rises").endsWith("| fell |"),
      `${fell.stdout}${fell.stderr}`
    )
    const malformed = compare(base, fixture("malformed"))
    check(
      "instruction-raises: a malformed raises entry is refused with each of its problems",
      malformed.status === 2 &&
        ["which is not a raise", ".why gives no reason", ".pr is neither"].every((p) =>
          malformed.stderr.includes(p)
        ),
      `${malformed.stdout}${malformed.stderr}`
    )
    // The counts under `wasm`, at their own tolerance and as `wasm/<program>`.
    const wasmBase = fixture("wasm-base")
    const wasmRaised = compare(wasmBase, fixture("wasm-raised"))
    check(
      "instruction-raises: a `wasm` count raised past the `wasm` tolerance with no entry fails, and one inside it passes",
      wasmRaised.status === 1 &&
        row(wasmRaised.stdout, "wasm/mix").endsWith("| +2.000% | raised |") &&
        row(wasmRaised.stdout, "wasm/within").endsWith("| +0.500% | ok |") &&
        /^instruction-raises: 1 of 2 rose more than \+1\.000% with no `raises` entry: wasm\/mix \(1000000 to 1020000\)$/m.test(
          wasmRaised.stdout
        ),
      `${wasmRaised.stdout}${wasmRaised.stderr}`
    )
    const wasmRecorded = compare(wasmBase, fixture("wasm-recorded"))
    check(
      "instruction-raises: the same `wasm` raise with an entry for wasm/mix passes",
      wasmRecorded.status === 0 && row(wasmRecorded.stdout, "wasm/mix").endsWith("| recorded |"),
      `${wasmRecorded.stdout}${wasmRecorded.stderr}`
    )
    const wasmWider = compare(wasmBase, fixture("wasm-wider"))
    check(
      "instruction-raises: a head that widens the `wasm` tolerance is still held to the base's, and the widening is named",
      wasmWider.status === 1 &&
        row(wasmWider.stdout, "wasm/mix").endsWith("| raised |") &&
        /^instruction-raises: the head widens the tolerance from \+1\.000% to \+5\.000%; /m.test(
          wasmWider.stdout
        ),
      `${wasmWider.stdout}${wasmWider.stderr}`
    )
    const wasmDropped = compare(wasmBase, fixture("wasm-dropped"))
    check(
      "instruction-raises: a `wasm` row the head keeps without its count fails",
      wasmDropped.status === 1 && row(wasmDropped.stdout, "wasm/mix").endsWith("| dropped |"),
      `${wasmDropped.stdout}${wasmDropped.stderr}`
    )
    const wasmNew = compare(base, fixture("wasm-raised"))
    const wasmGone = compare(fixture("wasm-raised"), base)
    check(
      "instruction-raises: a base or a head with no `wasm` field compares, and the other's `wasm` rows are new or removed",
      wasmNew.status === 0 &&
        row(wasmNew.stdout, "wasm/mix").endsWith("| new |") &&
        wasmGone.status === 0 &&
        row(wasmGone.stdout, "wasm/mix").endsWith("| removed |"),
      `${wasmNew.stdout}${wasmNew.stderr}${wasmGone.stdout}${wasmGone.stderr}`
    )
    // Each malformed file is the base with one field broken; the comparison
    // refuses it, as base or head, before it compares a row.
    const shapes = fs.mkdtempSync(path.join(os.tmpdir(), "nish-raise-shapes-"))
    const baseData = JSON.parse(fs.readFileSync(base, "utf8"))
    const { wasm } = JSON.parse(fs.readFileSync(wasmBase, "utf8"))
    const entry = { row: "rises", from: 200000000, to: 202000000, why: "w", pr: null }
    const broken = [
      ["raises is not an array", { raises: {} }, "is not an array"],
      ["an entry that is not an object", { raises: [7] }, "raises[0] is not an object"],
      [
        "an entry with a field the record does not have",
        { raises: [{ ...entry, by: "x" }] },
        "raises[0] has unknown field(s) by",
      ],
      [
        "an entry whose from is not a count",
        { raises: [{ ...entry, from: "200000000" }] },
        "raises[0].from and .to are not both",
      ],
      ["no tolerance", { tolerance: undefined }, "has no `tolerance`"],
      ["a negative tolerance", { tolerance: -1 }, "has no `tolerance`"],
      ["no programs", { programs: undefined }, "`programs` is not an object"],
      ["a row that is not an object", { programs: { kept: 5 } }, "programs.kept is not an object"],
      ["a `wasm` that is not an object", { wasm: [] }, "`wasm` is not an object"],
      ["no `wasm` Node version", { wasm: { ...wasm, node: "26" } }, "wasm.node is not a Node version"],
      ["`wasm` flags that are not flags", { wasm: { ...wasm, flags: ["x"] } }, "wasm.flags is not"],
      ["no `wasm` tolerance", { wasm: { ...wasm, tolerance: undefined } }, "wasm.tolerance is not"],
      ["no `wasm` programs", { wasm: { ...wasm, programs: undefined } }, "`wasm.programs` is not an object"],
      [
        "a `wasm` count that is not a count",
        { wasm: { ...wasm, programs: { mix: { ...wasm.programs.mix, instructions: 1.5 } } } },
        "wasm.programs.mix.instructions is 1.5, not a positive",
      ],
      [
        "`wasm` block counts that do not rise",
        { wasm: { ...wasm, programs: { mix: { blocks: [2, 2] } } } },
        "wasm.programs.mix.blocks is not two rising counts",
      ],
    ]
    for (const [what, edit, says] of broken) {
      const file = path.join(shapes, "broken.json")
      fs.writeFileSync(file, JSON.stringify({ ...baseData, ...edit }))
      const asHead = compare(base, file)
      const asBase = compare(file, base)
      check(
        `instruction-raises: a file with ${what} is refused, as base or head`,
        asHead.status === 2 &&
          asHead.stderr.includes(says) &&
          asBase.status === 2 &&
          asBase.stderr.includes(says),
        `${asHead.stderr}${asBase.stderr}`
      )
    }
    const notJson = path.join(shapes, "not.json")
    fs.writeFileSync(notJson, "{")
    const unreadable = [compare(base, notJson), compare(base, path.join(shapes, "absent.json"))]
    check(
      "instruction-raises: a file that is not JSON, or is not there, is refused",
      unreadable.every((r) => r.status === 2 && r.stderr.includes("cannot read")),
      unreadable.map((r) => r.stderr).join("")
    )
    const usage = spawnSync("node", [compareScript, base], { cwd: root, encoding: "utf8" })
    check(
      "instruction-raises: the comparison takes exactly two files",
      usage.status === 2 && usage.stderr.startsWith("usage: "),
      `${usage.stdout}${usage.stderr}`
    )
    fs.rmSync(shapes, { recursive: true, force: true })
    check(
      "instruction-raises: bench/instructions.json itself is well formed and compares clean against itself",
      compare(path.join(root, "bench", "instructions.json"), path.join(root, "bench", "instructions.json"))
        .status === 0,
      "scripts/instruction-raises.mjs bench/instructions.json bench/instructions.json"
    )

    // --update on a temporary copy of the real file, stamped for this host so the
    // platform guard lets it through.
    const work = fs.mkdtempSync(path.join(os.tmpdir(), "nish-raise-update-"))
    const real = JSON.parse(fs.readFileSync(path.join(root, "bench", "instructions.json"), "utf8"))
    const fib = real.programs.fib.instructions
    const nbody = real.programs.nbody.instructions
    const copy = path.join(work, "instructions.json")
    const writeCopy = (edit = (x) => x) =>
      // raises starts empty, so the checks read only the entries this fixture writes, never the real file's
      fs.writeFileSync(
        copy,
        JSON.stringify(
          edit({ ...structuredClone(real), raises: [], platform: `${process.platform}-${process.arch}` })
        )
      )
    const counts = path.join(work, "counts.json")
    fs.writeFileSync(counts, JSON.stringify({ fib: fib + Math.ceil(fib / 100), nbody: nbody - 1000 }))
    const update = (...extra) =>
      spawnSync(
        "node",
        [
          path.join(root, "bench", "run.mjs"),
          "--compiler",
          path.relative(root, NISH),
          "--instructions",
          "--update",
          "--baseline",
          copy,
          "--counts",
          counts,
          ...extra,
        ],
        { cwd: root, encoding: "utf8" }
      )
    writeCopy()
    const before = fs.readFileSync(copy, "utf8")
    const unnamed = update()
    check(
      "instruction-raises: --instructions --update refuses a raise --raise does not name and leaves the file as it was",
      unnamed.status === 1 &&
        /^refused: fib rises \+1\.000% /m.test(unnamed.stdout) &&
        fs.readFileSync(copy, "utf8") === before,
      `${unnamed.stdout}${unnamed.stderr}`
    )
    const idle = update("--raise", "fib,nbody", "--why", "fixture")
    check(
      "instruction-raises: --update refuses a --raise that names a row the update does not raise",
      idle.status === 1 &&
        /^refused: --raise names nbody, /m.test(idle.stdout) &&
        fs.readFileSync(copy, "utf8") === before,
      `${idle.stdout}${idle.stderr}`
    )
    const noWhy = update("--raise", "fib")
    check(
      "instruction-raises: --raise without --why is refused before anything is counted",
      noWhy.status === 2 && noWhy.stderr.includes("--raise and --why go together"),
      `${noWhy.stdout}${noWhy.stderr}`
    )
    const named = update("--raise", "fib", "--why", "the fixture's raise", "--pr", "7")
    const after = JSON.parse(fs.readFileSync(copy, "utf8"))
    check(
      "instruction-raises: a raise --raise names is written with its {row, from, to, why, pr} entry, and the fall beside it is locked in",
      named.status === 0 &&
        after.programs.fib.instructions === fib + Math.ceil(fib / 100) &&
        after.programs.nbody.instructions === nbody - 1000 &&
        JSON.stringify(after.raises) ===
          JSON.stringify([
            { row: "fib", from: fib, to: fib + Math.ceil(fib / 100), why: "the fixture's raise", pr: 7 },
          ]),
      `${named.stdout}${named.stderr}\n${JSON.stringify(after.raises)}`
    )
    check(
      "instruction-raises: --instructions --update keeps the `wasm` counts as they were",
      real.wasm !== undefined && JSON.stringify(after.wasm) === JSON.stringify(real.wasm),
      JSON.stringify(after.wasm)
    )
    const againstReal = compare(path.join(root, "bench", "instructions.json"), copy)
    check(
      "instruction-raises: the comparison passes the file the named --update wrote",
      againstReal.status === 0 && row(againstReal.stdout, "fib").endsWith("| recorded |"),
      `${againstReal.stdout}${againstReal.stderr}`
    )
    writeCopy((x) => {
      delete x.programs.fib.instructions
      return x
    })
    const fresh = update()
    check(
      "instruction-raises: a row with no stored count is recorded without --raise",
      fresh.status === 0 &&
        /^fib +\S+ +[\d,]+ +- +- +new$/m.test(fresh.stdout) &&
        JSON.parse(fs.readFileSync(copy, "utf8")).raises.length === 0,
      `${fresh.stdout}${fresh.stderr}`
    )
    writeCopy((x) => ({ ...x, raises: [{ row: "fib", from: fib, to: fib, why: "", pr: null }] }))
    const bad = update("--raise", "fib", "--why", "fixture")
    check(
      "instruction-raises: --update refuses a baseline whose raises entry is malformed",
      bad.status === 2 && bad.stderr.includes("raises[0]") && bad.stderr.includes("which is not a raise"),
      `${bad.stdout}${bad.stderr}`
    )
    writeCopy((x) => {
      delete x.raises
      return x
    })
    const missing = update()
    check(
      "instruction-raises: --update refuses a baseline with no raises array",
      missing.status === 2 && missing.stderr.includes("has no `raises` array"),
      `${missing.stdout}${missing.stderr}`
    )
    writeCopy((x) => {
      x.programs.fib.instructions = String(fib)
      return x
    })
    const notCount = update()
    check(
      "instruction-raises: --update refuses a baseline whose stored count is not a positive integer",
      notCount.status === 2 &&
        notCount.stderr.includes(`programs.fib.instructions is "${fib}", not a positive integer count`),
      `${notCount.stdout}${notCount.stderr}`
    )
    // The flags' own refusals, each before anything is counted or written.
    writeCopy()
    const flags = [
      [
        "a --raise row the baseline does not list",
        ["--raise", "nosuch", "--why", "w"],
        "--raise names `nosuch`",
      ],
      [
        "a --pr that is not a pull request number",
        ["--raise", "fib", "--why", "w", "--pr", "0"],
        "--pr expects a pull request number",
      ],
      ["--pr without --raise", ["--pr", "7"], "--pr names the pull request of a --raise"],
      ["--why without --raise", ["--why", "w"], "--raise and --why go together"],
    ]
    for (const [what, extra, says] of flags) {
      const r = update(...extra)
      check(
        `instruction-raises: --update refuses ${what}`,
        r.status === 2 && r.stderr.includes(says) && fs.readFileSync(copy, "utf8") === before,
        `${r.stdout}${r.stderr}`
      )
    }
    const notUpdate = spawnSync(
      "node",
      [
        path.join(root, "bench", "run.mjs"),
        "--compiler",
        path.relative(root, NISH),
        "--instructions",
        "--check",
        "--raise",
        "fib",
        "--why",
        "w",
      ],
      { cwd: root, encoding: "utf8" }
    )
    check(
      "instruction-raises: --raise outside --instructions --update is refused",
      notUpdate.status === 2 &&
        notUpdate.stderr.includes("--raise, --why and --pr belong to --instructions --update"),
      `${notUpdate.stdout}${notUpdate.stderr}`
    )
    fs.writeFileSync(counts, JSON.stringify({ fib: 1.5 }))
    const badCount = update()
    check(
      "instruction-raises: a --counts entry that is not a positive integer is refused",
      badCount.status === 2 && badCount.stderr.includes("--counts: `fib` is not a listed program"),
      `${badCount.stdout}${badCount.stderr}`
    )

    // bench/sound-wasm.mjs --count checks and writes the counts under `wasm`. The
    // same two hooks stand in for the build and valgrind, so these run on any host.
    const mix = real.wasm.programs["sound-full"].instructions
    const count = (to, ...extra) => {
      fs.writeFileSync(counts, JSON.stringify({ "sound-full": to }))
      return spawnSync(
        "node",
        [
          path.join(root, "bench", "sound-wasm.mjs"),
          "--count",
          "--baseline",
          copy,
          "--counts",
          counts,
          ...extra,
        ],
        { cwd: root, encoding: "utf8" }
      )
    }
    writeCopy()
    const edge = mix + Math.floor(mix * real.wasm.tolerance)
    const up = mix + Math.ceil(mix / 100)
    const above = count(edge + 1, "--check")
    const inside = [count(edge, "--check"), count(1, "--check")]
    check(
      "instruction-raises: sound-wasm.mjs --count --check fails a count above its baseline by more than the `wasm` tolerance, and no other",
      above.status === 1 &&
        /^wasm\/sound-full: .*, above the tolerance\)$/m.test(above.stdout) &&
        above.stdout.includes("sound-wasm-count: FAILED. ") &&
        inside.every((r) => r.status === 0),
      [above, ...inside].map((r) => `${r.stdout}${r.stderr}`).join("")
    )
    const kept = fs.readFileSync(copy, "utf8")
    const wasmUnnamed = count(up, "--update")
    check(
      "instruction-raises: sound-wasm.mjs --count --update refuses a raise --raise does not name and leaves the file as it was",
      wasmUnnamed.status === 1 &&
        /^refused: wasm\/sound-full rises \+1\.000% /m.test(wasmUnnamed.stdout) &&
        fs.readFileSync(copy, "utf8") === kept,
      `${wasmUnnamed.stdout}${wasmUnnamed.stderr}`
    )
    const wasmNamed = count(up, "--update", "--raise", "wasm/sound-full", "--why", "the fixture's raise")
    const wasmAfter = JSON.parse(fs.readFileSync(copy, "utf8"))
    const wasmAgainst = compare(path.join(root, "bench", "instructions.json"), copy)
    check(
      "instruction-raises: a named `wasm` raise is written with its entry and nothing else moves, and the comparison passes it",
      wasmNamed.status === 0 &&
        wasmAfter.wasm.programs["sound-full"].instructions === up &&
        JSON.stringify(wasmAfter.raises) ===
          JSON.stringify([
            { row: "wasm/sound-full", from: mix, to: up, why: "the fixture's raise", pr: null },
          ]) &&
        JSON.stringify(wasmAfter.programs) === JSON.stringify(real.programs) &&
        wasmAgainst.status === 0 &&
        row(wasmAgainst.stdout, "wasm/sound-full").endsWith("| recorded |"),
      `${wasmNamed.stdout}${wasmNamed.stderr}${wasmAgainst.stderr}\n${JSON.stringify(wasmAfter.raises)}`
    )
    writeCopy()
    const wasmFell = count(mix - 5000, "--update")
    const fallen = JSON.parse(fs.readFileSync(copy, "utf8"))
    check(
      "instruction-raises: sound-wasm.mjs --count --update locks a fall in without --raise",
      wasmFell.status === 0 &&
        fallen.wasm.programs["sound-full"].instructions === mix - 5000 &&
        fallen.raises.length === 0,
      `${wasmFell.stdout}${wasmFell.stderr}`
    )
    writeCopy()
    const wasmRaise = ["--raise", "wasm/sound-full", "--why", "w"]
    const wasmFlags = [
      [
        "a --raise row that is not under `wasm`",
        mix,
        ["--update", "--raise", "sound-full", "--why", "w"],
        "--raise names `sound-full`",
      ],
      ["--raise without --why", mix, ["--update", ...wasmRaise.slice(0, 2)], "--raise and --why go together"],
      ["--pr without --raise", mix, ["--update", "--pr", "7"], "--pr expects the pull request number"],
      ["--raise without --update", mix, ["--check", ...wasmRaise], "belong to --count --update"],
      ["--check beside --update", mix, ["--check", "--update"], "do not go together"],
      ["a count that is not a positive integer", 1.5, ["--check"], "has no positive integer count"],
      ["an unknown option", mix, ["--chekc"], "unknown option --chekc"],
    ]
    for (const [what, to, extra, says] of wasmFlags) {
      const r = count(to, ...extra)
      check(
        `instruction-raises: sound-wasm.mjs --count refuses ${what}`,
        r.status === 2 && r.stderr.includes(says) && fs.readFileSync(copy, "utf8") === kept,
        `${r.stdout}${r.stderr}`
      )
    }
    writeCopy((x) => {
      x.wasm.tolerance = "wide"
      return x
    })
    const wasmBad = [count(mix, "--check"), update()]
    writeCopy((x) => {
      delete x.wasm
      return x
    })
    const wasmNone = count(mix, "--check")
    check(
      "instruction-raises: both scripts refuse a malformed `wasm` field, and sound-wasm.mjs --count a file with none",
      wasmBad.every((r) => r.status === 2 && r.stderr.includes("wasm.tolerance is not")) &&
        wasmNone.status === 2 &&
        wasmNone.stderr.includes("has no `wasm` field"),
      [...wasmBad, wasmNone].map((r) => `${r.stdout}${r.stderr}`).join("")
    )
    fs.rmSync(work, { recursive: true, force: true })
    fs.rmSync(path.dirname(summary), { recursive: true, force: true })
  }

  // ---- WP95's gates: the old-idiom counter, the same-IR report, no-regress -----------------
  // scripts/old-idioms.mjs (in `npm run lint`) counts each spelling a WP95 stage
  // replaces, per rule and file, against scripts/old-idioms.txt: a count above
  // its line fails (a new old spelling), and so does one below it (a stage that
  // rewrote sites without lowering the baseline). This runs it on the tree, then
  // on a copy with one site of each rule planted in std/compress/deflate.ts, with
  // one baseline line removed and with one raised: each must fail by its exit
  // status and name the rule and file, or the lint is no gate.
  // scripts/same-ir.mjs compiles programs with two trees' compilers and names
  // each function whose IR differs: two copies of a program must report none,
  // and an edit to one function must name it, on both targets, and no other.
  if (dealtHere("bench") && (!only || "wp95-gates".includes(only))) {
    const oldIdioms = path.join(root, "scripts", "old-idioms.mjs")
    const live = spawnSync(process.execPath, [oldIdioms], { cwd: root, encoding: "utf8", timeout: 120_000 })
    check(
      "wp95-gates: scripts/old-idioms.mjs passes the tree against scripts/old-idioms.txt",
      live.status === 0,
      shown(live)
    )
    const selfTest = spawnSync(process.execPath, [oldIdioms, "--self-test"], {
      cwd: root,
      encoding: "utf8",
      timeout: 120_000,
    })
    check(
      "wp95-gates: scripts/old-idioms.mjs --self-test finds each rule's planted sites",
      selfTest.status === 0,
      shown(selfTest)
    )
    // The checks below run the script directly, so this one ties them to `npm run lint`.
    const lintScript = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).scripts.lint
    check(
      "wp95-gates: npm run lint runs scripts/old-idioms.mjs",
      /(^|&&\s*)node scripts\/old-idioms\.mjs(\s*&&|$)/.test(lintScript),
      lintScript
    )

    const dir = path.join(buildDir, "old_idioms")
    fs.rmSync(dir, { recursive: true, force: true })
    for (const d of ["src", "std", "examples", "bench", "scripts/old-idioms.txt", "docs/wp95-adoption.md"]) {
      fs.cpSync(path.join(root, d), path.join(dir, d), { recursive: true })
    }
    const scanCopy = () =>
      spawnSync(process.execPath, [oldIdioms, "--root", dir], {
        cwd: root,
        encoding: "utf8",
        timeout: 120_000,
      })
    const same = scanCopy()
    // One site of each rule; kind-consts counts only a family docs/wp95-adoption.md lists, so its plant lists one.
    const host = "std/compress/deflate.ts"
    const sites = {
      nullish: "const plantedA = x === null ? d : x",
      "index-loop": "for (let i = 0; i < xs.length; i++) { total += xs[i] }",
      "kind-consts": "const PLANTKIND_A = 0\nconst PLANTKIND_B = 1",
      "consecutive-loads": "const plantedLeft = node.left\nconst plantedRight = node.right",
      "stem-prefix": "const deflatePlanted = (x: i32): i32 => x",
      "loop-push": "for (const x of xs) { out.push(x * 2) }",
      "hand-builtin":
        "const plantedPut = (out: u8[], at: i32, n: i32): i32 => { for (;;) { out[at] = toU8(48 + (n % 10)) } }",
    }
    const keep = (fileName, plant) => {
      const at = path.join(dir, fileName)
      const before = fs.readFileSync(at)
      plant(at)
      const run = scanCopy()
      fs.writeFileSync(at, before)
      return run
    }
    const families = path.join(dir, "docs", "wp95-adoption.md")
    const planted = Object.entries(sites).map(([ruleName, site]) => {
      const docs = fs.readFileSync(families)
      if (ruleName === "kind-consts") {
        fs.writeFileSync(
          families,
          docs.toString().replace("<!-- kind-consts:end -->", `${host} PLANTKIND_\n<!-- kind-consts:end -->`)
        )
      }
      const run = keep(host, (at) => fs.appendFileSync(at, `\n${site}\n`))
      fs.writeFileSync(families, docs)
      return { rule: ruleName, run }
    })
    check(
      `wp95-gates: scripts/old-idioms.mjs --root fails on a site of each rule planted in ${host}, naming rule and file, and passes the unplanted copy`,
      same.status === 0 &&
        planted.every(
          ({ rule: ruleName, run }) => run.status === 1 && run.stderr.includes(`  ${ruleName} ${host}: `)
        ),
      [same, ...planted.map(({ run }) => run)].map(shown).join("\n")
    )
    // A removed baseline line is a file above it; a raised one, a stage that forgot to lower it.
    const baseline = "scripts/old-idioms.txt"
    const lines = fs
      .readFileSync(path.join(root, baseline), "utf8")
      .split("\n")
      .filter((l) => l !== "")
    const [rule, file, count] = lines[0].split(" ")
    const removed = keep(baseline, (at) => fs.writeFileSync(at, `${lines.slice(1).join("\n")}\n`))
    const raised = keep(baseline, (at) =>
      fs.writeFileSync(at, `${[`${rule} ${file} ${Number(count) + 1}`, ...lines.slice(1)].join("\n")}\n`)
    )
    check(
      `wp95-gates: scripts/old-idioms.mjs --root fails with ${baseline}'s first line removed, and with it raised by one`,
      removed.status === 1 &&
        removed.stderr.includes(`  ${rule} ${file}: ${count} sites, baseline 0`) &&
        raised.status === 1 &&
        raised.stderr.includes(`  ${rule} ${file}: ${count} sites, baseline ${Number(count) + 1}`),
      [removed, raised].map(shown).join("\n")
    )
    // The kept-sites list is the one way out of a count, so a row that no longer
    // describes the tree has to fail: taken out, without its figure, naming no
    // site, and with a second site in the function it keeps.
    const kept = "docs/wp95-adoption.md"
    const keptRow = "| `index-loop` | `std/net/quic.ts` | `QuicConnection.acksSkipped` | 1 |"
    const editRow = (edit) =>
      keep(kept, (at) => {
        const text = fs.readFileSync(at, "utf8")
        const line = text.split("\n").find((l) => l.startsWith(keptRow)) ?? keptRow
        fs.writeFileSync(
          at,
          text.replace(line, () => edit(line))
        )
      })
    const keptSource = "examples/histogram-atomic.ts"
    const wrongKept = [
      ["taken out", editRow(() => ""), "  index-loop std/net/quic.ts: 1 sites, baseline 0"],
      [
        "without a figure",
        editRow(() => `${keptRow} |`),
        "index-loop std/net/quic.ts QuicConnection.acksSkipped: no figure",
      ],
      [
        "naming no site",
        editRow((line) => line.replace("acksSkipped", "acksPlanted")),
        "index-loop std/net/quic.ts QuicConnection.acksPlanted names no site",
      ],
      [
        "below its function's sites",
        keep(keptSource, (at) => {
          const text = fs.readFileSync(at, "utf8")
          fs.writeFileSync(
            at,
            text.replace(/^const round = .*\n/m, (line) => `${line}  ${sites["index-loop"]}\n`)
          )
        }),
        `index-loop ${keptSource} round: 2 sites`,
      ],
    ]
    check(
      `wp95-gates: scripts/old-idioms.mjs --root fails on a kept-sites row of ${kept} taken out, without a figure, naming no site, and below its function's sites`,
      wrongKept.every(([, run, said]) => run.status === 1 && run.stderr.includes(said)),
      wrongKept.map(([how, run]) => `${how}: ${shown(run)}`).join("\n")
    )
    fs.rmSync(dir, { recursive: true, force: true })

    // Node refuses an `enum` in a file it only strips the types of, so one there
    // takes the module, and all that import it, away from a program under Node.
    const underNode = [
      ...new Set(
        [
          ...fs
            .readFileSync(path.join(root, kept), "utf8")
            .matchAll(/^\| `(std\/.*?\.ts)` .* kept, runs under Node/gm),
        ].map(([, name]) => name)
      ),
    ]
    const loads = spawnSync(
      "node",
      [
        "--experimental-strip-types",
        "--no-warnings",
        "--import",
        path.join(root, "runtime", "nish.mjs"),
        "--input-type=module",
        "-e",
        `for (const file of ${JSON.stringify(underNode)}) {
          await import(${JSON.stringify(`${root}/`)} + file).catch((e) => {
            console.error(file, e.code, e.message)
            process.exitCode = 1
          })
        }`,
      ],
      { cwd: root, encoding: "utf8", timeout: 60000 }
    )
    check(
      `wp95-gates: each std/ module ${kept} keeps because it runs under Node loads there`,
      underNode.length > 0 && loads.status === 0,
      `${underNode.length} modules\n${shown(loads)}`
    )

    const sameIr = path.join(root, "scripts", "same-ir.mjs")
    const trees = path.join(buildDir, "same_ir")
    fs.rmSync(trees, { recursive: true, force: true })
    const program = (fBody) =>
      `const f = (a: i32): i32 => ${fBody}\nconst g = (a: i32): i32 => a * 3\nconsole.log(f(toI32(process.argv.length)) + g(2))\n`
    for (const [side, fBody] of [
      ["a", "a + 1"],
      ["b", "a + 1"],
      ["c", "a + 2"],
    ]) {
      fs.mkdirSync(path.join(trees, side), { recursive: true })
      fs.writeFileSync(path.join(trees, side, "p.ts"), program(fBody))
    }
    const report = (head) =>
      spawnSync(
        process.execPath,
        [
          sameIr,
          "--nish",
          NISH,
          "--base-dir",
          path.join(trees, "a"),
          "--head-dir",
          path.join(trees, head),
          "--files",
          "p.ts",
        ],
        { cwd: root, encoding: "utf8", timeout: 300_000 }
      )
    const noop = report("b")
    const edited = report("c")
    const changedLines = edited.stdout.split("\n").filter((l) => l.startsWith("  changed: "))
    check(
      "wp95-gates: scripts/same-ir.mjs reports no changed function for two copies of a program, and names only f, on native and wasm32, when f's body changes",
      noop.status === 0 &&
        noop.stdout.includes(", changed 0") &&
        edited.status === 0 &&
        edited.stdout.includes(", changed 2") &&
        changedLines.length === 2 &&
        changedLines.some((l) => l.includes("[native]") && l.endsWith(" @f")) &&
        changedLines.some((l) => l.includes("[wasm32]") && l.endsWith(" @f")),
      [noop, edited].map(shown).join("\n")
    )
    fs.rmSync(trees, { recursive: true, force: true })

    // The renumbering same-ir sets aside must not hide a real edit: each planted
    // .ll pair holds one, and a compiler that cannot start must settle its build.
    const sameIrSelf = spawnSync(process.execPath, [sameIr, "--self-test"], {
      cwd: root,
      encoding: "utf8",
      timeout: 60_000,
    })
    check(
      "wp95-gates: scripts/same-ir.mjs --self-test reads renumbered strings, attribute groups and metadata as renamed-only, and an edited attribute group, string, global, declare, callee prefix, metadata node or metadata attachment as changed",
      sameIrSelf.status === 0 &&
        [
          "string renumbered -> renamed",
          "attribute groups swapped -> renamed",
          "metadata renumbered -> renamed",
          "an attribute group's attributes -> changed",
          "a string's contents -> changed",
          "a global's initializer -> changed",
          "a declare -> changed",
          "a callee's module prefix -> changed",
          "a metadata node -> changed",
          "a compiler that cannot start -> spawn-error",
        ].every((line) => sameIrSelf.stdout.includes(`ok: ${line}`)),
      shown(sameIrSelf)
    )

    // scripts/no-regress.mjs's measuring takes most of an hour, so this runs its
    // judgement on planted figures: a rise of one in each metric must fail, as
    // must an A-vs-A difference NONDETERMINISTIC does not name.
    const noRegress = spawnSync(
      process.execPath,
      [path.join(root, "scripts", "no-regress.mjs"), "--self-test"],
      {
        cwd: root,
        encoding: "utf8",
        timeout: 60_000,
      }
    )
    check(
      "wp95-gates: scripts/no-regress.mjs --self-test fails a planted rise of one in instructions, .text bytes, peak heap and bytes allocated",
      noRegress.status === 0 &&
        ["instructions", "text", "peak", "total"].every((m) =>
          noRegress.stdout.includes(`ok: a planted rise in ${m} -> p ${m}: `)
        ),
      shown(noRegress)
    )
  }

  // ---- Instruction coverage -------------------------------------------------------------
  // A std/ module no counted program reaches has no instruction count, so a change
  // that slows it, a panic site's fix included, moves no row of
  // bench/instructions.json. Each program `bench/run.mjs --instructions` counts
  // (its `--entries`) is compiled with its `.args`, and the std/ files its
  // `--emit-panics` report names are what it reaches: the compiler's own list, so
  // a module only an implicit load brings in (nish/collections for a `Map`,
  // nish/array for an array method) counts, and transitive imports with it. Every
  // git-tracked std module is either reached or listed in
  // bench/instructions-exempt.txt with its reason. The list only shrinks: its
  // length is pinned, and a listed module a counted program now reaches fails
  // until its line goes. The fixtures below reach each verdict on a made-up tree.
  if (dealtHere("bench") && (!only || "instruction-coverage".includes(only))) {
    // The modules a counted program must reach itself, never by an exemption.
    const COVERAGE_REQUIRED = ["std/regex.ts", "std/collections.ts"]
    // bench/instructions-exempt.txt's length: lower it with each line taken out.
    // A new module no counted run can reach (std/gpu's, which need a GPU device,
    // and its wasm32 twins and host module, which a native run never loads; std/gfx's,
    // which run on std/gpu or stage what a runner draws; nish/host/socket's,
    // nish/host/datagram's, nish/host/fetch's and nish/host/device's twins, one a
    // page's WebSocket, WebTransport, fetch or navigator drives and one that only
    // answers unsupported; nish/host/save's, whose native half writes under the
    // user's home; the .windows.ts and .darwin.ts twins, built only for
    // targets no counted run has; std/async.ts, which is one enum; and
    // std/json-schema-http.ts, which needs a server listening) raises it with its
    // line.
    const EXEMPT_LINES = 52
    /**
     * The std/ files the compiler loads for `entry` built with `args` (the flags
     * `bench/run.mjs --entries` says its counted run takes), from the `module` of
     * each function its `--emit-panics` report lists, or `{ error }` when the
     * program does not compile.
     */
    const compiledReach = ({ entry, args }) => {
      const out = fs.mkdtempSync(path.join(os.tmpdir(), "nish-coverage-"))
      try {
        const report = path.join(out, "panics.json")
        const r = spawnNish(
          [path.join(root, entry), ...args, "--emit-panics", report, "-o", `${out}${path.sep}`],
          {
            cwd: root,
            encoding: "utf8",
          }
        )
        if (r.status !== 0 || !fs.existsSync(report)) {
          return {
            error: `does not compile: ${r.stderr
              .split("\n")
              .filter((l) => / error: /.test(l))
              .slice(0, 3)
              .join("; ")}`,
          }
        }
        // Each compiled function names its module; only those fields count.
        const { functions } = JSON.parse(fs.readFileSync(report, "utf8"))
        // An entry in std/ spells itself, and what it imports by a relative path, in full.
        for (const f of functions) {
          f.module = path.isAbsolute(f.module) ? path.relative(root, f.module) : f.module
        }
        return new Set(functions.map((f) => f.module).filter((m) => /^std\/.+\.ts$/.test(m)))
      } finally {
        fs.rmSync(out, { recursive: true, force: true })
      }
    }
    /**
     * What fails the coverage rule: each entry `reach` (an entry's std/ files, or
     * `{ error }`) cannot answer, each of `modules` that `entries` do not reach
     * and `exempt` (the exemption file's text) does not list, each malformed,
     * repeated, unknown or stale exemption line, and each `required` module that
     * is not reached. Empty when the rule holds.
     */
    const coverageProblems = ({
      modules: coveredModules,
      entries: entryPrograms,
      exempt: exemptions,
      reach,
      required,
    }) => {
      const reached = new Set()
      const problems = []
      for (const entry of entryPrograms) {
        const got = reach(entry)
        if (got instanceof Set) {
          for (const m of got) {
            reached.add(m)
          }
        } else {
          problems.push(`${entry.entry}: a counted program's entry ${got.error}`)
        }
      }
      const known = new Set(coveredModules)
      const listed = new Map()
      exemptions.split("\n").forEach((line, i) => {
        if (line.trim() === "" || line.startsWith("#")) {
          return
        }
        const at = `bench/instructions-exempt.txt:${i + 1}`
        const m = /^(std\/[\w./-]+\.ts): (\S.*)$/.exec(line)
        if (m === null) {
          problems.push(`${at}: not \`std/<module>.ts: <reason>\`: ${line}`)
        } else if (
          /^(?:todo|tbd|fixme|xxx|n\/a|none|-)\b/i.test(m[2]) ||
          m[2].trim().split(/\s+/).length < 4
        ) {
          problems.push(`${at}: ${m[1]} needs a real reason, not \`${m[2]}\``)
        } else if (listed.has(m[1])) {
          problems.push(`${at}: ${m[1]} is listed twice`)
        } else if (!known.has(m[1])) {
          problems.push(`${at}: ${m[1]} is no tracked std module`)
        } else if (reached.has(m[1])) {
          problems.push(`${at}: ${m[1]} is reached by a counted program; take its line out`)
        } else {
          listed.set(m[1], m[2])
        }
      })
      for (const module of required) {
        if (!reached.has(module)) {
          problems.push(
            `${module}: no counted program reaches it, and an exemption does not stand in for one`
          )
        }
      }
      for (const module of coveredModules) {
        if (!reached.has(module) && !listed.has(module) && !required.includes(module)) {
          problems.push(
            `${module}: no counted program reaches it, and bench/instructions-exempt.txt does not list it`
          )
        }
      }
      return problems
    }

    // The fixtures: bench/p.ts reaches std/a.ts, std/regex.ts and
    // std/collections.ts; std/b.ts and std/c.ts are reached by nothing, and
    // bench/gone.ts does not compile.
    const fixtureReach = {
      "bench/p.ts": new Set(["std/a.ts", "std/regex.ts", "std/collections.ts"]),
      "bench/gone.ts": { error: "does not compile: no such file" },
    }
    const fixture = (exemptRows, entryRows = ["bench/p.ts"]) =>
      coverageProblems({
        modules: ["std/a.ts", "std/b.ts", "std/c.ts", "std/regex.ts", "std/collections.ts"],
        exempt: exemptRows,
        entries: entryRows.map((entry) => ({ entry, args: [] })),
        reach: ({ entry }) => fixtureReach[entry],
        required: COVERAGE_REQUIRED,
      })
    const reason = "reached only by a fixture that is never counted"
    const unreached = fixture("")
    check(
      "instruction-coverage: a std module no counted program reaches and no exemption lists fails, named",
      unreached.length === 2 &&
        unreached.some((p) => p.startsWith("std/b.ts: no counted program")) &&
        unreached.some((p) => p.startsWith("std/c.ts: no counted program")),
      unreached.join("\n")
    )
    const exempted = fixture(`# comment\n\nstd/b.ts: ${reason}\nstd/c.ts: ${reason}\n`)
    check(
      "instruction-coverage: an exempted module passes, and a reached one passes",
      exempted.length === 0,
      exempted.join("\n")
    )
    // Each bad line fails with its own message, so no case passes for another's reason.
    for (const [what, line, says] of [
      ["no colon", `std/b.ts ${reason}`, "bench/instructions-exempt.txt:1: not `std/<module>.ts: <reason>`"],
      [
        "a TODO reason",
        "std/b.ts: TODO until the bench lands",
        "bench/instructions-exempt.txt:1: std/b.ts needs a real reason",
      ],
      [
        "a reason of one word",
        "std/b.ts: slow",
        "bench/instructions-exempt.txt:1: std/b.ts needs a real reason",
      ],
      [
        "a path outside std/",
        `bench/p.ts: ${reason}`,
        "bench/instructions-exempt.txt:1: not `std/<module>.ts: <reason>`",
      ],
      [
        "an untracked module",
        `std/nope.ts: ${reason}`,
        "bench/instructions-exempt.txt:1: std/nope.ts is no tracked std module",
      ],
      [
        "a module listed twice",
        `std/b.ts: ${reason}\nstd/b.ts: ${reason}`,
        "bench/instructions-exempt.txt:2: std/b.ts is listed twice",
      ],
      [
        "a module a counted program reaches",
        `std/a.ts: ${reason}`,
        "bench/instructions-exempt.txt:1: std/a.ts is reached by a counted program",
      ],
    ]) {
      const malformed = fixture(`${line}\nstd/c.ts: ${reason}\n`)
      check(
        `instruction-coverage: an exemption line with ${what} fails`,
        malformed.some((p) => p.startsWith(says)),
        malformed.join("\n")
      )
    }
    const unrequired = fixture(`std/b.ts: ${reason}\nstd/c.ts: ${reason}\nstd/regex.ts: ${reason}\n`, [])
    check(
      "instruction-coverage: nish/regex and nish/collections must be reached, and an exemption does not stand in",
      unrequired.some((p) => p.startsWith("std/regex.ts: no counted program reaches it, and an exemption")) &&
        unrequired.some((p) =>
          p.startsWith("std/collections.ts: no counted program reaches it, and an exemption")
        ),
      unrequired.join("\n")
    )
    const missing = fixture(`std/b.ts: ${reason}\nstd/c.ts: ${reason}\n`, ["bench/p.ts", "bench/gone.ts"])
    check(
      "instruction-coverage: a counted program that does not compile fails, named",
      missing.some((p) => p.startsWith("bench/gone.ts: a counted program's entry does not compile")),
      missing.join("\n")
    )

    // The real tree.
    const listedEntries = spawnSync(
      "node",
      [path.join(root, "bench", "run.mjs"), "--compiler", path.relative(root, NISH), "--entries"],
      { cwd: root, encoding: "utf8" }
    )
    const counts = JSON.parse(fs.readFileSync(path.join(root, "bench", "instructions.json"), "utf8"))
    let entries = []
    try {
      entries = JSON.parse(listedEntries.stdout)
    } catch {
      // Not JSON: the check below fails on what stayed empty.
    }
    check(
      "instruction-coverage: bench/run.mjs --entries names every program bench/instructions.json counts",
      listedEntries.status === 0 &&
        entries.map((e) => e.name).join(",") === Object.keys(counts.programs).join(","),
      `${listedEntries.stdout}${listedEntries.stderr}`
    )
    const exemptFile = path.join(root, "bench", "instructions-exempt.txt")
    const exempt = fs.readFileSync(exemptFile, "utf8")
    const modules = execFileSync("git", ["ls-files", "--", "std/*.ts", "std/**/*.ts"], {
      cwd: root,
      encoding: "utf8",
    })
      .split("\n")
      .filter((f) => f.endsWith(".ts") && !f.endsWith(".d.ts") && fs.existsSync(path.join(root, f)))
    const real = coverageProblems({
      modules,
      entries: [
        ...new Map(
          entries.map((e) => [`${e.entry} ${e.args.join(" ")}`, { entry: e.entry, args: e.args }])
        ).values(),
      ],
      exempt,
      reach: compiledReach,
      required: COVERAGE_REQUIRED,
    })
    check(
      `instruction-coverage: every one of the ${modules.length} std modules is reached by a counted program or exempted with its reason`,
      modules.length > 0 && real.length === 0,
      real.join("\n")
    )
    const exemptLines = exempt.split("\n").filter((l) => l.trim() !== "" && !l.startsWith("#")).length
    check(
      `instruction-coverage: bench/instructions-exempt.txt lists ${EXEMPT_LINES} modules, and only shrinks`,
      exemptLines === EXEMPT_LINES,
      `it lists ${exemptLines}; take a line out by reaching its module and lower EXEMPT_LINES with it, never raise it`
    )
  }
}

export const pgoSections = () => {
  // ---- Profile-guided builds ----------------------------------------------------------
  // `--pgo-generate` and `--pgo-use <file>` (docs/LANGUAGE.md, "Profile-guided
  // builds") are link flags: build.sh puts -fprofile-generate or -fprofile-use
  // on every unit it compiles, the runtime's and SQLite's included, and on the
  // link. A line where either would do nothing is refused with exit 2 before
  // anything compiles; a missing llvm-profdata is exit 3. A profile-guided link
  // compiles every unit itself, so the runtime cache neither serves it nor keeps
  // what it compiled, and a plain link after it is the plain link before it.
  if (dealtHere("pgo")) {
    if (!only || "pgo".includes(only)) {
      const pgoDir = path.join(buildDir, "pgo")
      fs.rmSync(pgoDir, { recursive: true, force: true })
      fs.mkdirSync(pgoDir, { recursive: true })
      // Every spawn here has a timeout, so a hung link or binary fails its check
      // instead of stalling the shard.
      const nish = (args, env = {}, cwd = root) =>
        spawnNish(args, { cwd, encoding: "utf8", env: { ...process.env, ...env }, timeout: 600000 })
      const oneLine = (r) => r.stderr.split("\n").filter((l) => l.length > 0).length === 1
      const hello = path.join(root, "examples", "hello.ts")
      const stray = path.join(pgoDir, "stray.profraw")
      fs.writeFileSync(stray, Buffer.from([0x81, 0x72, 0x66, 0x6f, 0x72, 0x70, 0x6c, 0xff, 0, 0, 0, 0]))
      const junk = path.join(pgoDir, "junk.profdata")
      fs.writeFileSync(junk, "not a profile\n")
      // The indexed magic and nothing after it: past the magic check, short of
      // what llvm-profdata reads.
      const indexedMagic = path.join(pgoDir, "magic.profdata")
      fs.writeFileSync(
        indexedMagic,
        Buffer.from([0xff, 0x6c, 0x70, 0x72, 0x6f, 0x66, 0x69, 0x81, 0, 0, 0, 0])
      )
      // Special files: a FIFO with no writer would block a read, /dev/null is a
      // device. Each is refused by its type before anything opens it.
      const fifo = path.join(pgoDir, "fifo.profdata")
      const madeFifo = spawnSync("sh", ["-c", 'mkfifo "$1"', "sh", fifo], { timeout: 120000 }).status === 0
      // A regular file the compiler cannot open: mode 000. Root reads it anyway,
      // so the row runs only for another user.
      const unreadable = path.join(pgoDir, "unreadable.profdata")
      fs.writeFileSync(unreadable, Buffer.from([0xff, 0x6c, 0x70, 0x72, 0x6f, 0x66, 0x69, 0x81, 0, 0, 0, 0]))
      fs.chmodSync(unreadable, 0o000)
      const asRoot = process.getuid?.() === 0
      const refused = path.join(pgoDir, "refused")
      const refusals = [
        ["--pgo-generate without --link", ["--pgo-generate"], "--pgo-generate needs --link"],
        ["--pgo-use without --link", ["--pgo-use", junk], "--pgo-use needs --link"],
        ["both flags", ["--link", refused, "--pgo-generate", "--pgo-use", junk], "cannot be used together"],
        ["--pgo-use with no file", ["--link", refused, "--pgo-use"], "--pgo-use needs a profile"],
        [
          "--pgo-use with an empty file name",
          ["--link", refused, "--pgo-use", ""],
          "--pgo-use needs a profile",
        ],
        ["--pgo-use with an empty file name and no --link", ["--pgo-use", ""], "--pgo-use needs a profile"],
        ["a character device", ["--link", refused, "--pgo-use", "/dev/null"], "is not a regular file"],
        ...(madeFifo ? [["a FIFO", ["--link", refused, "--pgo-use", fifo], "is not a regular file"]] : []),
        [
          "a missing profile",
          ["--link", refused, "--pgo-use", path.join(pgoDir, "none.profdata")],
          "no profile at",
        ],
        ["a directory", ["--link", refused, "--pgo-use", pgoDir], "is a directory, not a profile"],
        ["a raw .profraw", ["--link", refused, "--pgo-use", stray], "merge it first"],
        ["a file that is not a profile", ["--link", refused, "--pgo-use", junk], "is not a profile"],
        ...(asRoot
          ? []
          : [["an unreadable profile", ["--link", refused, "--pgo-use", unreadable], "cannot be read"]]),
        [
          "--profile debug",
          ["--link", refused, "--pgo-generate", "--profile", "debug"],
          "cannot be used with --profile debug",
        ],
        [
          "--profile wasi",
          ["--link", refused, "--pgo-generate", "--profile", "wasi"],
          "cannot be used with --profile wasi",
        ],
        [
          "a non-host --target",
          ["--link", refused, "--pgo-generate", "--target", "wasm32-unknown-unknown"],
          "the target is wasm32-unknown-unknown",
        ],
      ]
      if (!madeFifo) {
        skip("pgo: mkfifo failed, so the FIFO refusal is not checked")
      }
      if (asRoot) {
        skip(
          "pgo: running as root, which reads a mode-000 file, so the unreadable-profile refusal is not checked"
        )
      }
      for (const [what, flags, says] of refusals) {
        // A timeout, so a refusal that reads a FIFO fails here rather than hanging.
        const r = spawnNish([hello, "-o", path.join(pgoDir, "refused.ll"), ...flags], {
          cwd: root,
          encoding: "utf8",
          timeout: 60000,
        })
        check(
          `pgo: ${what} is refused with exit 2 and one line, before anything is written`,
          r.status === 2 &&
            r.stdout === "" &&
            oneLine(r) &&
            r.stderr.includes(says) &&
            !fs.existsSync(path.join(pgoDir, "refused.ll")) &&
            !fs.existsSync(refused),
          `${r.status}: ${r.stderr}`
        )
      }
      for (const flags of [["--pgo-generate"], ["--pgo-use", junk]]) {
        const r = nish(["run", ...flags, hello])
        check(
          `pgo: nish run ${flags[0]} is refused with exit 2 before anything runs`,
          r.status === 2 && r.stdout === "" && r.stderr.includes(`\`${flags[0]}\` cannot be used with`),
          `${r.status}: ${r.stderr}`
        )
      }

      // llvm-profdata, or Ubuntu's llvm-profdata-18 under the name nish asks for.
      const tools = path.join(pgoDir, "tools")
      fs.mkdirSync(tools, { recursive: true })
      const profdata = ["llvm-profdata", "llvm-profdata-18"].find(has)
      if (profdata !== undefined) {
        const real = spawnSync("which", [profdata], { encoding: "utf8" }).stdout.trim()
        fs.symlinkSync(real, path.join(tools, "llvm-profdata"))
      }
      if (!HAS_CLANG) {
        skip("pgo: clang not on PATH, so nothing can be linked with a profile")
      } else {
        // A PATH holding clang alone: no llvm-profdata on it.
        const bare = path.join(pgoDir, "bare")
        fs.mkdirSync(bare, { recursive: true })
        fs.symlinkSync(
          spawnSync("which", ["clang"], { encoding: "utf8" }).stdout.trim(),
          path.join(bare, "clang")
        )
        const noTool = path.join(pgoDir, "no-tool")
        for (const flags of [["--pgo-generate"], ["--pgo-use", indexedMagic]]) {
          const r = nish([hello, "-o", path.join(pgoDir, "no-tool.ll"), "--link", noTool, ...flags], {
            PATH: bare,
            CC: "clang",
          })
          check(
            `pgo: ${flags[0]} with no llvm-profdata on PATH is a toolchain failure (exit 3) naming it, and links nothing`,
            r.status === 3 && r.stderr.includes("llvm-profdata is not on PATH") && !fs.existsSync(noTool),
            `${r.status}: ${r.stderr}`
          )
        }
      }
      // compiler-rt's profile runtime, which Ubuntu packages apart from clang: a
      // bare name back means clang has none, and an instrumented link fails.
      const profileRuntime =
        HAS_CLANG &&
        spawnSync(
          "clang",
          [`-print-file-name=libclang_rt.profile-${os.arch() === "arm64" ? "aarch64" : "x86_64"}.a`],
          {
            encoding: "utf8",
          }
        ).stdout.includes("/")
      if (!HAS_CLANG || profdata === undefined) {
        skip("pgo: no clang or no llvm-profdata, so no profile can be trained or used")
      } else if (!profileRuntime) {
        skip("pgo: clang has no libclang_rt.profile (libclang-rt-<ver>-dev), so no instrumented binary links")
      } else {
        const ccLog = path.join(pgoDir, "cc.log")
        fs.writeFileSync(
          path.join(tools, "cc-args"),
          `#!/bin/sh\necho "$*" >> '${ccLog}'\nexec clang "$@"\n`,
          {
            mode: 0o755,
          }
        )
        const cache = path.join(pgoDir, "cache")
        const env = { XDG_CACHE_HOME: cache, CC: "cc-args", PATH: `${tools}:${process.env.PATH}` }
        const ccLines = () => {
          const lines = fs.existsSync(ccLog) ? fs.readFileSync(ccLog, "utf8").split("\n") : []
          fs.rmSync(ccLog, { force: true })
          return lines.filter((l) => l.length > 0 && l !== "--version" && l !== "-dumpmachine")
        }
        const entries = () => {
          const dir = path.join(cache, "nish", "runtime")
          return fs.existsSync(dir) ? fs.readdirSync(dir).sort() : []
        }
        // A stripped binary keeps its section names: the counters live in
        // __llvm_prf_cnts, which only an instrumented binary has. The speed recipe
        // strips, so llvm-nm finds no __llvm_profile_ symbol in either kind and
        // its silence would prove nothing; the section is the witness.
        const instrumented = (exe) => fs.existsSync(exe) && fs.readFileSync(exe).includes("__llvm_prf_cnts")
        // Under LTO the runtime's sources go on the link line itself, so a unit is
        // counted wherever it is named.
        const runtimeUnits = (lines) =>
          lines
            .flatMap((l) => l.match(/\/runtime\/runtime(-[a-z0-9]+)?\.c(?= |$)/g) ?? [])
            .sort()
            .join(",")
        // SQLite is compiled as one unit with the adapter: nish-sqlite.c includes
        // sqlite3.c, so no line compiles sqlite3.c on its own.
        const sqliteC = (l) => / -c /.test(l) && /(^| )(\S*\/)?nish-sqlite\.c( |$)/.test(l)
        const amalgamationAlone = (l) => /(^| )(\S*\/)?sqlite3\.c( |$)/.test(l)

        const unread = path.join(pgoDir, "unread")
        const truncated = nish(
          [hello, "-o", path.join(pgoDir, "unread.ll"), "--link", unread, "--pgo-use", indexedMagic],
          env
        )
        ccLines()
        check(
          "pgo: a profile with the indexed magic that llvm-profdata cannot read is refused with exit 2, and links nothing",
          truncated.status === 2 &&
            truncated.stderr.includes("llvm-profdata cannot read") &&
            !fs.existsSync(unread),
          `${truncated.status}: ${truncated.stderr}`
        )
        const program = path.join(root, "tests", "link", "sqlite_link", "main.ts")
        const expected = "3.54.1 3054001 0\n"
        const plainSqlite = path.join(pgoDir, "sqlite-plain")
        const plain = nish([program, "-o", path.join(pgoDir, "plain.ir") + "/", "--link", plainSqlite], env)
        ccLines()
        const instr = path.join(pgoDir, "sqlite-instr")
        const trained = nish(
          [program, "-o", path.join(pgoDir, "instr.ir") + "/", "--link", instr, "--pgo-generate"],
          env
        )
        const trainedLines = ccLines()
        check(
          "pgo: --pgo-generate puts -fprofile-generate on the program, every runtime unit, SQLite and the link",
          trained.status === 0 &&
            runtimeUnits(trainedLines).includes("/runtime/runtime.c") &&
            trainedLines.some(sqliteC) &&
            !trainedLines.some(amalgamationAlone) &&
            trainedLines.some((l) => !/ -c /.test(l)) &&
            trainedLines.every((l) => l.includes("-fprofile-generate")),
          trained.stderr + trainedLines.join("\n")
        )
        const runs = path.join(pgoDir, "runs")
        fs.mkdirSync(runs, { recursive: true })
        const ranPlain = spawnSync(plainSqlite, [], { encoding: "utf8", timeout: 120000 })
        const ranInstr = spawnSync(instr, [], {
          cwd: runs,
          encoding: "utf8",
          timeout: 120000,
          env: { ...process.env, LLVM_PROFILE_FILE: path.join(runs, "app-%p.profraw") },
        })
        const raws = fs.readdirSync(runs).filter((f) => f.endsWith(".profraw"))
        const profile = path.join(pgoDir, "app.profdata")
        const merged = spawnSync(
          path.join(tools, "llvm-profdata"),
          ["merge", "-o", profile, ...raws.map((f) => path.join(runs, f))],
          { encoding: "utf8", timeout: 120000 }
        )
        const profileShown = spawnSync(
          path.join(tools, "llvm-profdata"),
          ["show", "--all-functions", profile],
          {
            encoding: "utf8",
            timeout: 120000,
          }
        )
        check(
          "pgo: the instrumented binary prints what the plain one does and its profile covers SQLite and the runtime",
          plain.status === 0 &&
            ranPlain.status === 0 &&
            ranPlain.stdout === expected &&
            ranInstr.status === 0 &&
            ranInstr.stdout === ranPlain.stdout &&
            raws.length === 1 &&
            merged.status === 0 &&
            /^\s+sqlite3_\w+:$/m.test(profileShown.stdout) &&
            /^\s+nish_str_\w+:$/m.test(profileShown.stdout),
          `${ranPlain.status} ${JSON.stringify(ranPlain.stdout)} ${ranInstr.status} ${JSON.stringify(ranInstr.stdout)} ${raws.join(",")} ${merged.stderr} ${profileShown.stderr}`
        )
        // Relative to a working directory that is neither the checkout nor
        // runtime/sqlite/, which build.sh compiles SQLite from inside.
        const useDir = path.join(pgoDir, "elsewhere")
        fs.mkdirSync(useDir, { recursive: true })
        const optimised = path.join(pgoDir, "sqlite-pgo")
        const used = nish(
          [
            program,
            "-o",
            path.join(pgoDir, "pgo.ir") + "/",
            "--link",
            optimised,
            "--pgo-use",
            "../app.profdata",
          ],
          env,
          useDir
        )
        const usedLines = ccLines()
        const ranPgo = spawnSync(optimised, [], { encoding: "utf8", timeout: 120000 })
        check(
          "pgo: --pgo-use with a relative profile puts its real path on every unit and the link, and the binary prints the same",
          used.status === 0 &&
            runtimeUnits(usedLines) === runtimeUnits(trainedLines) &&
            usedLines.some(sqliteC) &&
            !usedLines.some(amalgamationAlone) &&
            usedLines.every((l) => l.includes(`-fprofile-use=${fs.realpathSync(profile)}`)) &&
            ranPgo.status === 0 &&
            ranPgo.stdout === ranPlain.stdout &&
            !instrumented(optimised),
          used.stderr + usedLines.join("\n") + ranPgo.stderr
        )

        // One cache, three links: plain, instrumented, plain.
        const first = nish(
          [hello, "-o", path.join(pgoDir, "hello.ll"), "--link", path.join(pgoDir, "hello-1")],
          env
        )
        const afterFirst = entries()
        const mid = nish(
          [
            hello,
            "-o",
            path.join(pgoDir, "hello.ll"),
            "--link",
            path.join(pgoDir, "hello-instr"),
            "--pgo-generate",
          ],
          env
        )
        const afterMid = entries()
        const second = nish(
          [hello, "-o", path.join(pgoDir, "hello.ll"), "--link", path.join(pgoDir, "hello-2")],
          env
        )
        ccLines()
        check(
          "pgo: an instrumented link between two plain ones adds no runtime cache entry, and only it is instrumented",
          first.status === 0 &&
            mid.status === 0 &&
            second.status === 0 &&
            afterMid.join(",") === afterFirst.join(",") &&
            entries().join(",") === afterFirst.join(",") &&
            afterFirst.length > 0 &&
            instrumented(path.join(pgoDir, "hello-instr")) &&
            !instrumented(path.join(pgoDir, "hello-1")) &&
            !instrumented(path.join(pgoDir, "hello-2")) &&
            !instrumented(plainSqlite),
          `${first.stderr}${mid.stderr}${second.stderr}${afterFirst.join(",")} / ${afterMid.join(",")}`
        )
        check(
          "pgo: the plain links before and after the instrumented one are byte-identical",
          fs.existsSync(path.join(pgoDir, "hello-1")) &&
            fs
              .readFileSync(path.join(pgoDir, "hello-1"))
              .equals(fs.readFileSync(path.join(pgoDir, "hello-2"))),
          "hello-1 and hello-2 differ"
        )
      }
    }
  }
}

export const netTlsResumeBenchSections = () => {
  if (!picks("netTlsResumeBench")) {
    return
  }
  // What TLS 1.3 resumption saves the server (docs/security/tls.md,
  // "Resumption"). `net_tls_resume_bench` runs 41 interleaved rounds of a full
  // handshake, the same full handshake again and a resumed one, each on a
  // server whose random and x25519 key are drawn fresh, and prints the medians
  // of the server's own time per handshake on stderr; the link loop above pins
  // its stdout, the counts, the bytes and a checksum folded from every
  // session's traffic secret. Measured after its first review round, nine
  // runs, eight of them: full 416-436 us, its byte-identical copy within 1.2%
  // of it (the noise band), resumed 256-262 us, 0.60-0.62x the full handshake;
  // the ninth, on a loaded machine, was slower in every arm alike (712 and
  // 452 us, 0.63x). psk_dhe_ke still does
  // the x25519 exchange and leaves out the certificate and the P-256 signature.
  // On the wire, 854 bytes a full handshake against 637 a resumed one, both
  // sides and the NewSessionTicket counted. The bound is the resumed median
  // below 0.85x the smaller full one, far outside the band.
  if (!only || "net_tls_resume_bench".includes(only)) {
    const fixture = linkTests.includes("net_tls_resume_bench")
    const exe = path.join(buildDir, "link", "net_tls_resume_bench", "app")
    const run = fixture && fs.existsSync(exe) ? spawnSync(exe, [], { encoding: "utf8" }) : null
    const missing = fixture ? `no such binary: ${exe}` : "no such fixture: tests/link/net_tls_resume_bench"
    const m =
      run === null ? null : /resume bench ns: full (\d+) copy (\d+) resumed (\d+)/.exec(String(run.stderr))
    const [full, copy, resumed] = m === null ? [0, 0, 0] : [Number(m[1]), Number(m[2]), Number(m[3])]
    check(
      "link/net_tls_resume_bench: a resumed handshake costs the server under 0.85x a full one",
      run !== null && run.status === 0 && m !== null && resumed > 0 && resumed < 0.85 * Math.min(full, copy),
      run !== null ? `exit ${run.status}\nstderr: ${run.stderr}` : missing
    )
  }
}

export const speedFlagsSections = () => {
  if (!picks("speedFlags")) {
    return
  }
  // Fastest S3 (#3442): what `--profile speed` hands clang. The profile is -O3,
  // LTO, -DNDEBUG and section GC, never a -march, -mcpu, -mtune or fast-math
  // flag, and it adds no tune-cpu, target-cpu or target-features to the .ll, so
  // its binary runs on every CPU of its architecture and no flag relaxes floating
  // point. Every whole-module tune measured slowed a bench row
  // (docs/perf-gaps.md, "result"). A CC shim logs each clang argument and keeps
  // a copy of each .ll it is handed before running clang.
  if (!only || "speed-flags".includes(only)) {
    const name = "speed-flags"
    const dir = path.join(buildDir, "speed_flags")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    const ll = path.join(dir, "res_basic.ll")
    const emitted = spawnNish([path.join(casesDir, "res_basic.ts"), "-o", ll], {
      cwd: root,
      encoding: "utf8",
      timeout: 120000,
    })
    check(`${name}: res_basic compiles to a .ll`, emitted.status === 0, shown(emitted))
    const shim = path.join(dir, "cc")
    fs.writeFileSync(
      shim,
      [
        "#!/usr/bin/env bash",
        'call=$(mktemp -p "$SPEED_FLAGS_KEEP" XXXXXXXX.args)',
        'for a in "$@"; do',
        '  printf "%s\\n" "$a" >> "$SPEED_FLAGS_LOG"',
        '  printf "%s\\n" "$a" >> "$call"',
        '  case "$a" in *.ll) cp -- "$a" "$(mktemp -p "$SPEED_FLAGS_KEEP" XXXXXXXX.ll)" ;; esac',
        "done",
        'exec clang "$@"',
        "",
      ].join("\n"),
      { mode: 0o755 }
    )
    // Links `inputs` (res_basic and the runtime) under `args`, and answers the
    // link, every argument clang was given, each call's arguments, and the .ll
    // copies clang read. build.sh runs its clang calls in parallel, so each copy
    // and each call's log takes a unique mktemp name.
    const linkWith = (label, args, inputs = [ll, path.join(root, "runtime", "runtime.c")]) => {
      const keep = path.join(dir, label)
      fs.mkdirSync(keep, { recursive: true })
      const log = path.join(dir, `${label}.log`)
      fs.writeFileSync(log, "")
      const exe = path.join(dir, `res_basic_${label}`)
      const linked = spawnSync(
        "bash",
        [path.join(root, "scripts", "build.sh"), ...inputs, "-o", exe, ...args],
        {
          cwd: root,
          encoding: "utf8",
          timeout: 300000,
          env: { ...process.env, CC: shim, SPEED_FLAGS_LOG: log, SPEED_FLAGS_KEEP: keep },
        }
      )
      const argv = fs
        .readFileSync(log, "utf8")
        .split("\n")
        .filter((a) => a !== "")
      const kept = fs.readdirSync(keep)
      const copies = kept
        .filter((f) => f.endsWith(".ll"))
        .map((f) => fs.readFileSync(path.join(keep, f), "utf8"))
      const calls = kept
        .filter((f) => f.endsWith(".args"))
        .map((f) =>
          fs
            .readFileSync(path.join(keep, f), "utf8")
            .split("\n")
            .filter((a) => a !== "")
        )
      return { linked, exe, argv, copies, calls }
    }
    const groupsOf = (ir) => ir.split("\n").filter((l) => /^attributes #\d+ = \{/.test(l))
    const tuned = (ir) => groupsOf(ir).filter((g) => g.includes('"tune-cpu"='))
    const portable = (argv) =>
      argv.filter((a) =>
        /^-march=|^-mcpu=|^-mtune=|^-Ofast$|fast-math|^-ffp-contract=fast|^-funsafe-math|^-ffinite-math|^-fno-honor|^-freciprocal-math|^-fassociative-math/.test(
          a
        )
      )
    if (emitted.status === 0) {
      const speed = linkWith("speed", ["--profile", "speed"])
      const shownSpeed = `${shown(speed.linked)}\nargv: ${speed.argv.join(" ")}`
      check(`${name}: res_basic links under --profile speed`, speed.linked.status === 0, shownSpeed)
      const ran =
        speed.linked.status === 0
          ? spawnSync(speed.exe, [], { encoding: "utf8", timeout: 60000 })
          : speed.linked
      check(
        `${name}: the speed build prints res_basic.out`,
        ran.status === 0 && ran.stdout === fs.readFileSync(path.join(casesDir, "res_basic.out"), "utf8"),
        shown(ran)
      )
      for (const flag of ["-O3", "-flto", "-DNDEBUG"]) {
        check(`${name}: the speed profile passes ${flag}`, speed.argv.includes(flag), shownSpeed)
      }
      check(
        `${name}: the speed profile passes no -march, -mcpu, -mtune or fast-math flag`,
        speed.argv.length > 0 && portable(speed.argv).length === 0,
        portable(speed.argv).join(" ") || shownSpeed
      )
      // The horizontal-reduction seed is off in both halves of an LTO build: the
      // compile alone or the link alone still packs vec3's loop
      // (docs/perf-gaps.md, "vec3"). The link half needs lld (or ld64).
      // The one-command link above passes the seed flag on its own line, so a
      // compile half is read from `--runtime-objects`, whose `-c` compiles take
      // `compile` and nothing else, as the run cache's runtime build does.
      const seedOff = (argv) =>
        argv.some((a, i) => a === "-mllvm" && argv[i + 1] === "-slp-vectorize-hor=false")
      check(
        `${name}: the speed profile's one-command link turns off SLP's horizontal-reduction seed`,
        seedOff(speed.argv),
        shownSpeed
      )
      const objects = linkWith(
        "speed_objects",
        ["--profile", "speed", "--runtime-objects", path.join(dir, "objects")],
        [path.join(root, "runtime", "runtime.c")]
      )
      const compiles = objects.calls.filter((call) => call.includes("-c"))
      check(
        `${name}: the speed profile's -c compile turns off SLP's horizontal-reduction seed`,
        objects.linked.status === 0 && compiles.length > 0 && compiles.every(seedOff),
        `${shown(objects.linked)}\n${compiles.map((call) => call.join(" ")).join("\n")}`
      )
      // GNU ld and gold take no -mllvm, so a link without lld (or ld64) gets
      // the compile half alone; that host is told so rather than passed.
      if (speed.argv.includes("-fuse-ld=lld") || process.platform === "darwin") {
        check(
          `${name}: the speed profile turns off SLP's horizontal-reduction seed in the LTO link`,
          speed.argv.includes("-Wl,-mllvm,-slp-vectorize-hor=false"),
          shownSpeed
        )
      } else {
        skip(`${name}: no lld on this host, so the LTO link's horizontal-reduction flag is not checked`)
      }
      check(
        `${name}: the module's own .ll is left untuned`,
        tuned(fs.readFileSync(ll, "utf8")).length === 0,
        tuned(fs.readFileSync(ll, "utf8")).join("\n")
      )
      check(
        `${name}: the .ll clang reads under speed sets no tune-cpu, target-cpu or target-features`,
        speed.copies.length > 0 &&
          speed.copies.every((ir) => !/"tune-cpu"=|"target-cpu"=|"target-features"=/.test(ir)),
        speed.copies.flatMap(groupsOf).join("\n") || shownSpeed
      )
      check(
        `${name}: the shim kept one copy of each .ll clang was given under speed`,
        speed.copies.length === speed.argv.filter((a) => a.endsWith(".ll")).length,
        `${speed.copies.length} copies\n${shownSpeed}`
      )
      const size = linkWith("size", ["--profile", "size"])
      check(
        `${name}: the size profile's .ll is untuned`,
        size.linked.status === 0 &&
          size.copies.length > 0 &&
          size.copies.every((ir) => tuned(ir).length === 0),
        `${shown(size.linked)}\n${size.copies.flatMap(tuned).join("\n")}`
      )
      check(
        `${name}: the shim kept one copy of each .ll clang was given under size`,
        size.copies.length === size.argv.filter((a) => a.endsWith(".ll")).length,
        `${size.copies.length} copies\nargv: ${size.argv.join(" ")}`
      )
    }
  }
}

export const tfbLockStressSections = () => {
  if (!picks("tfbLockStress")) {
    return
  }
  // --- bench/techempower/lock-stress.sh: what fails it ---
  // The script proves an absence, so every way it can pass without having looked
  // is a check here. Stand-ins for Postgres, wrk, psql, the compiler and the
  // entries give it each outcome, in a tree of its own.
  if (!only || "tfb_lock_stress".includes(only)) {
    const tree = fs.mkdtempSync(path.join(os.tmpdir(), "nish-lock-stress-"))
    const bin = path.join(tree, "bin")
    fs.mkdirSync(path.join(tree, "bench", "techempower"), { recursive: true })
    fs.mkdirSync(path.join(tree, "scripts"))
    fs.mkdirSync(bin)
    const script = path.join("bench", "techempower", "lock-stress.sh")
    for (const file of [script, path.join("scripts", "nish-compiler.sh")]) {
      fs.copyFileSync(path.join(root, file), path.join(tree, file))
    }
    const standIns = {
      // Not root, whatever the runner is: no runuser and no chown.
      id: "echo 1000",
      nproc: 'echo "$FAKE_CPUS"',
      initdb: 'mkdir -p "$2"',
      ...snakeKeys({ pgCtl: '[ "$3" != -l ] || : >"$4"' }),
      postgres: "echo postgres 0 16",
      // $2 is the cluster's directory. The provoked deadlock fails one session of two.
      psql: 'case $(cat) in *"id = 2;"*pg_sleep*) for _ in $(seq "$FAKE_PROVOKED"); do echo "40P01:ERROR:  deadlock detected" >>"$2/log"; done ;; esac',
      wrk: 'echo "  $FAKE_REQUESTS requests in 1.00s"; [ -z "$FAKE_WRK" ] || echo "$FAKE_WRK"; exit "$FAKE_WRK_EXIT"',
      nish: '[ "$1" != --help ] || exit 0\n[ "$1" != "$FAKE_BUILD" ] || exit 1\n[ -z "$FAKE_BUILD" ] || { sleep 0.5; echo done >late; }\ncp bin/entry "$3"',
      entry: `say() { for _ in $(seq "$1"); do echo "$2"; done; }
name=\${0##*/}
trap '[ "$name" = db-entry ] || say "$((\${8} - FAKE_SILENT))" "async-db-503 busy=0 sql_40P01=$FAKE_COUNTED" | tr -d "$FAKE_DROP"; exit "$FAKE_EXIT"' TERM
[ -z "$FAKE_DEAF" ] || exit 1
say "$FAKE_CONNECTIONS" "00000:LOG:  connection authorized: user=nish_tfb" >>build/tfb/lock-pg/log
say "$FAKE_DEADLOCKS" "40P01:ERROR:  deadlock detected" >>build/tfb/lock-pg/log
echo listening
while :; do sleep 0.05; done`,
    }
    for (const [name, body] of Object.entries(standIns)) {
      fs.writeFileSync(path.join(bin, name), `#!/usr/bin/env bash\n${body}\n`, { mode: 0o755 })
    }
    const stress = (fakes, args, stdio = "pipe") =>
      spawnSync("bash", [script, "--duration", "1", ...args], {
        cwd: tree,
        encoding: "utf8",
        stdio,
        timeout: 60000,
        env: {
          ...process.env,
          PATH: `${bin}${path.delimiter}${process.env.PATH}`,
          PG_BIN: bin,
          NISH: path.join(bin, "nish"),
          FAKE_CPUS: "2",
          FAKE_PROVOKED: "1",
          FAKE_REQUESTS: "100",
          FAKE_WRK: "",
          FAKE_WRK_EXIT: "0",
          FAKE_BUILD: "",
          FAKE_SILENT: "0",
          FAKE_COUNTED: "0",
          FAKE_DROP: "\\r",
          FAKE_EXIT: "0",
          FAKE_DEAF: "",
          FAKE_CONNECTIONS: "2",
          FAKE_DEADLOCKS: "0",
          ...fakes,
        },
      })
    const db = ["--only", "db-entry"]
    const twin = ["--only", "async-db"]
    const line = "2xx=100 non2xx=0 socket_errors=0 log_40P01=0"
    const ditCases = [
      [
        "passes when both entries answered and neither deadlocked",
        {},
        [],
        0,
        `db-entry: ${line} entry_40P01=- lock_waits=0 connections=2\nasync-db: ${line} entry_40P01=0 lock_waits=0 connections=2\n`,
      ],
      ["fails on a deadlock in the log", { FAKE_DEADLOCKS: "1" }, db, 1, "log_40P01=1 "],
      ["fails on a deadlock an entry counted", { FAKE_COUNTED: "1" }, twin, 1, "entry_40P01=2 "],
      [
        "counts both workers whose counters share a line",
        { FAKE_COUNTED: "1", FAKE_DROP: "\\n" },
        twin,
        1,
        "entry_40P01=2 ",
      ],
      [
        "fails on an answer that is not 2xx",
        { FAKE_WRK: "  Non-2xx or 3xx responses: 7" },
        db,
        1,
        "2xx=93 non2xx=7 ",
      ],
      ["fails when nothing was answered", { FAKE_REQUESTS: "0" }, db, 1, "2xx=0 non2xx=0 "],
      [
        "fails on a socket error",
        { FAKE_WRK: "  Socket errors: connect 0, read 3, write 0, timeout 1" },
        db,
        1,
        "socket_errors=4 ",
      ],
      ["fails when wrk fails", { FAKE_WRK_EXIT: "1" }, db, 1, "100 requests in"],
      ["fails below two connections", { FAKE_CONNECTIONS: "1" }, db, 1, "connections=1\n"],
      [
        "fails when a worker printed no counters",
        { FAKE_SILENT: "1" },
        twin,
        1,
        "1 of async-db's 2 workers printed a sql_40P01 counter",
      ],
      ["fails when an entry does not exit 0", { FAKE_EXIT: "3" }, db, 1, "db-entry exited 3, not 0"],
      [
        "fails when an entry never listens",
        { FAKE_DEAF: "1" },
        db,
        1,
        "db-entry never said it was listening",
      ],
      [
        "fails when its count misses the provoked deadlock",
        { FAKE_PROVOKED: "0" },
        db,
        1,
        "the log shows 0 deadlocks for the one provoked",
      ],
      ["refuses one CPU", { FAKE_CPUS: "1" }, db, 1, "one CPU gives one worker"],
      ["runs at most 16 workers", { FAKE_CPUS: "40" }, twin, 0, ", 16 workers;"],
      ["exits 2 on an unknown argument", {}, ["--what"], 2, "unknown argument --what"],
      [
        "exits 2 on a duration that is not a number",
        {},
        ["--duration", "1s"],
        2,
        "--duration takes a positive whole number, not '1s'",
      ],
      ["exits 2 on an unknown entry", {}, ["--only", "db"], 2, "--only takes db-entry or async-db, not 'db'"],
    ]
    for (const [what, fakes, args, status, text] of ditCases) {
      const ran = stress(fakes, args)
      check(
        `tfb_lock_stress: ${what}`,
        ran.status === status && `${ran.stdout}${ran.stderr}`.includes(text),
        `exit ${ran.status}, not ${status} with ${JSON.stringify(text)}\n${ran.stdout}${ran.stderr}`
      )
    }
    // No pipes: a compiler left running holds them open, and spawnSync would wait for it.
    const broken = stress({ FAKE_BUILD: "bench/techempower/db-main.ts" }, [], "ignore")
    check(
      "tfb_lock_stress: a failed build fails it once the other build has ended",
      broken.status === 1 && fs.existsSync(path.join(tree, "late")),
      `exit ${broken.status}`
    )
    fs.rmSync(tree, { recursive: true, force: true })
  }
}

export const wp68BeLoadSections = () => {
  if (!picks("wp68BeLoad")) {
    return
  }
  // ---- wp68_be_load: getU32BE under Node ---------------------------------------
  //
  // `getU32BE` shifts its top byte in, which `<<` gives a sign under Node; its
  // `>>> 0` takes that back. The native half is `link/wp68_be_load`, whose
  // expected.out opens with these lines.
  if (!only || "wp68_be_load".includes(only)) {
    const dir = path.join(root, "tests", "link", "wp68_be_load")
    const want = fs
      .readFileSync(path.join(dir, "expected.out"), "utf8")
      .split("\n")
      .filter((line) => line.startsWith("be "))
    const run = runUnderPrelude(path.join(dir, "loads.ts"), [], "loads", { timeout: 60000 })
    check(
      "wp68_be_load: getU32BE under Node prints what it prints natively, bit 31 set or clear",
      run.status === 0 && want.length === 12 && run.stdout === `${want.join("\n")}\n`,
      shown(run)
    )
  }
}

export const realtimeBenchSections = async () => {
  if (!picks("realtimeBench")) {
    return
  }
  // ---- realtime-bench: the harness behind WP111's budgets ----------------------
  //
  // bench/realtime/run.mjs is read by a person, so what is checked here is that it
  // can be believed: known samples give the known median, band and verdict, a row
  // that fails is named and turns the exit status, and the GPU timer reaches the
  // thread that draws. The real rows run once, to see that they answer; a shared
  // runner's timing is not a gate.
  if (selects("realtime-bench")) {
    const benchWithin = (timeout, ...args) =>
      spawnSync(process.execPath, [path.join(root, "bench/realtime/run.mjs"), ...args], {
        cwd: root,
        env: { ...process.env, NISH },
        encoding: "utf8",
        timeout,
      })
    const bench = (...args) => benchWithin(300000, ...args)
    const fixture = (name) => path.join(root, "bench/realtime/fixtures", name)
    const prints = (run, ...lines) => lines.every((line) => run.stdout.split("\n").includes(line))

    const real = bench("--quick")
    check("realtime-bench: every real row is well formed and answers", real.status === 0, shown(real))

    // The scene of a real game's size builds and draws for longer than the rest together
    // should wait for, so it is a run of its own, and the run above has to say it left it out.
    // A folder whose every row is a big one leaves a plain --quick with nothing to
    // time. That is what was asked for, and not a name that no row has.
    const onlyBig = fs.mkdtempSync(path.join(os.tmpdir(), "nish-only-big-"))
    try {
      fs.mkdirSync(path.join(onlyBig, "rows"))
      fs.writeFileSync(
        path.join(onlyBig, "rows", "large.mjs"),
        `export const rows = [{
           id: "large", name: "Large", group: "big", stage: "S6", timing: "nothing", deadline: 1000,
           metrics: { value: { unit: "ms", budget: 5 } },
           measure: () => ({ values: { value: 1 } }),
         }]`
      )
      const left = bench("--rows", onlyBig, "--quick")
      check(
        "realtime-bench: a plain --quick over a folder of big rows alone leaves them all out, and passes",
        left.status === 0 &&
          prints(left, "- Large: a plain --quick leaves the big group out; add --only big"),
        shown(left)
      )
    } finally {
      fs.rmSync(onlyBig, { recursive: true, force: true })
    }
    /** Runs `code` as a module, with `big` the exports of bench/realtime/big.mjs. */
    const withBig = (code, env = {}) =>
      spawnSync(
        process.execPath,
        [
          "--input-type=module",
          "-e",
          `const big = await import(${JSON.stringify(pathToFileURL(path.join(root, "bench/realtime/big.mjs")).href)})
         ${code}`,
        ],
        { cwd: root, encoding: "utf8", timeout: 60000, env: { ...process.env, ...env } }
      )
    const whole =
      "draws 79 and 121 joints 306 written 600 meshes 480 largest 22500 vertices 750564 indices 1000494"
    const every = `frames 9 unready 0 short 0 ${whole}`
    const shortOf = [
      ["unready 0", "unready 1"],
      ["short 0", "short 1"],
      ["draws 79", "draws 78"],
      ["and 121", "and 120"],
      ["joints 306", "joints 289"],
      ["written 600", "written 0"],
      ["meshes 480", "meshes 479"],
    ].map(([from, to]) => every.replace(from, to))
    const counted = withBig(`for (const text of ${JSON.stringify([every, ...shortOf])}) {
           try {
             console.log(big.readCounts(text))
           } catch (error) {
             console.log(error.message)
           }
         }`)
    check(
      "realtime-bench: a big row reads the counts of a scene whose every frame was whole, and throws on any other",
      counted.status === 0 &&
        counted.stdout ===
          `${[whole, ...shortOf.map((text) => `the scene did not draw all it holds: ${text}`)].join("\n")}\n`,
      shown(counted)
    )
    // A base checkout from before the big scene: it has a compiler, and no big.ts to build with it.
    const older = fs.mkdtempSync(path.join(os.tmpdir(), "nish-older-base-"))
    try {
      fs.mkdirSync(path.join(older, "build"))
      fs.writeFileSync(path.join(older, "build", "nish"), "")
      const based = withBig(`console.log(JSON.stringify(big.buildBig("base")))`, { NISH_BENCH_BASE: older })
      check(
        "realtime-bench: a base checkout without the big scene is not measured, and the row says so",
        based.status === 0 &&
          based.stdout === '{"notMeasured":"the base checkout has no bench/realtime/big.ts"}\n',
        shown(based)
      )
    } finally {
      fs.rmSync(older, { recursive: true, force: true })
    }
    const bigRows = [
      "loop-thread time a frame",
      "garbage a frame",
      "start to first frame",
      "the module's memory",
    ]
    check(
      "realtime-bench: a plain --quick leaves the big scene out, and says so for each of its rows",
      !real.stdout.includes("| Big scene") &&
        prints(
          real,
          ...bigRows.map(
            (name) => `- Big scene: ${name}: a plain --quick leaves the big group out; add --only big`
          )
        ),
      shown(real)
    )
    // Five readings on an idle 4-core machine took 36 to 38.9 s: four times the slowest, which is
    // how far past its figure `tests/suite-budget.js` lets a section go.
    const big = benchWithin(160000, "--quick", "--only", "big")
    const dropped = bigRows.filter((name) => !big.stdout.includes(`| Big scene: ${name} | `))
    check(
      "realtime-bench: --quick --only big runs the big scene's rows and no other",
      big.status === 0 &&
        dropped.every((name) => big.stdout.includes(`\n- Big scene: ${name}: `)) &&
        big.stdout
          .split("\n")
          .filter((line) => /^\| (?!Row |---)/.test(line))
          .every((line) => line.startsWith("| Big scene: ")),
      shown(big)
    )
    if (dropped.length > 0) {
      skip(`realtime-bench: not measured here, and the run above says why: big scene ${dropped.join(", ")}`)
    }

    // The draw-data row races the scene's two culls. The rows above built it.
    const sceneModule = new WebAssembly.Module(
      fs.readFileSync(path.join(root, "build/realtime-scene/main.wasm"))
    )
    const openCull = () => {
      const panic = () => {
        throw new Error("the scene panicked")
      }
      // The scene declares its meshes in `setup`; the culls never read what a page would hold of them.
      let meshes = 0
      const page = {
        nishPageGfxMeshNew: () => ++meshes,
        nishPageGfxMeshVertices: () => 1,
        nishPageGfxMeshIndices: () => 1,
      }
      const { exports } = new WebAssembly.Instance(sceneModule, { nish: { panic }, "nish/page/gfx": page })
      exports.setup()
      return exports
    }
    const misses = openCull().cullMisses(20000)
    check(
      "realtime-bench: the vector cull keeps every box the plain one does over 20,000 frames",
      misses === 0,
      `${misses} blocks`
    )
    const vectorCull = openCull()
    const plainCull = openCull()
    plainCull.plainCull()
    const more = Array.from({ length: 2000 }, () => vectorCull.drawData(1) - plainCull.drawData(1))
    check(
      "realtime-bench: plainCull switches the cull, and the two never differ by more than one box in a frame",
      more.some((extra) => extra === 1) && more.every((extra) => extra === 0 || extra === 1),
      JSON.stringify([...new Set(more)])
    )

    const { generatorTrouble, held, works } = await import(
      pathToFileURL(path.join(root, "bench/realtime/server/rig.mjs")).href
    )
    const onTime = {
      overrun: false,
      sent: 100,
      received: 100,
      refused: 0,
      unsent: 0,
      unread: false,
      generator: 0.8,
      late: [[900, 100]],
      trip: [[9000, 100]],
    }
    // One for each thing `held` asks, each with nothing else wrong.
    const failing = [
      { overrun: true },
      { refused: 1 },
      { received: 98 },
      { late: [[1100, 100]] },
      { trip: [[16000, 100]] },
      // Six answers in a hundred had no new input, and are not timed.
      { trip: [[9000, 94]] },
    ]
    const wrong = failing.filter((reading) => held({ ...onTime, ...reading }))
    check(
      "realtime-bench: a core holds the clients it answers within a tick, and not those it is late for",
      held(onTime) && wrong.length === 0,
      `on time: ${held(onTime)}, held but should not be: ${JSON.stringify(wrong)}`
    )
    const doubtful = [{ unread: true }, { generator: 0.81 }, { unsent: 1 }].filter(
      (reading) => generatorTrouble({ ...onTime, ...reading }) === undefined
    )
    check(
      "realtime-bench: a run is thrown out when its generator was busy, unread or could not send",
      generatorTrouble(onTime) === undefined && doubtful.length === 0,
      `on time: ${generatorTrouble(onTime)}, trusted but should not be: ${JSON.stringify(doubtful)}`
    )
    const broken = [{ trip: [] }, { received: 49 }].filter((reading) => works({ ...onTime, ...reading }))
    check(
      "realtime-bench: a server that does not answer is broken, and a slow one is not",
      works({ ...onTime, ...failing[4], received: 98 }) && broken.length === 0,
      `works but should not: ${JSON.stringify(broken)}`
    )

    const { deadlineOf } = await import(pathToFileURL(path.join(root, "bench/realtime/reading.mjs")).href)
    const deadlines = [{}, { deadline: 600000 }, { deadline: 50 }].flatMap((row) => [
      deadlineOf(row, false),
      deadlineOf(row, true),
    ])
    check(
      "realtime-bench: --quick cuts a long deadline, so a row that hangs is named before this suite stops the run",
      deadlines.join() === "120000,60000,600000,60000,50,50",
      deadlines.join()
    )

    const good = bench("--rows", fixture("good"), "--rounds", "3")
    check(
      "realtime-bench: a metric prints each side's median and range, and the band, beside its budget",
      prints(
        good,
        "| Counter | calls | 3.5 calls | 4 (1 to 5) | 3 (2 to 6) | 1 | 3 calls | OVER |",
        "| Counter | held | 20 clients | 20 (20 to 20) | 20 (20 to 20) | 0 | at least 10 clients |  |",
        "| Counter | short | 20 clients | 20 (20 to 20) | 20 (20 to 20) | 0 | at least 30 clients | OVER |",
        "| Counter | open | 1 ms | 1 (1 to 1) | 1 (1 to 1) | 0 | set later |  |"
      ),
      shown(good)
    )
    check(
      "realtime-bench: a row over its budget is named and does not fail the run",
      good.status === 0 && prints(good, "- Counter, calls: the budget is 3 calls"),
      shown(good)
    )
    check(
      "realtime-bench: candidates get a line each, and a timing thrown away is counted",
      prints(
        good,
        "| Race, left | time | 1 ms | 1 (1 to 1) | 1 (1 to 1) | 0 | 5 ms |  |",
        "| Race, right | time | 2 ms | 2 (2 to 2) | 2 (2 to 2) | 0 | 5 ms |  |",
        "- Race, right: 2 of 6 timings thrown away: the generator ran out of CPU"
      ),
      shown(good)
    )
    check(
      "realtime-bench: a row with no reading says why",
      prints(
        good,
        "- Never: no such machine",
        "- Gpu: it needs --gpu",
        "- Empty (empty), filled by S2. Budget: time 5 ms"
      ),
      shown(good)
    )

    const timed = [1, 2].map((round) =>
      [...good.stderr.matchAll(/^round (\d+) of \d+, \S+: (.*)$/gm)]
        .filter((each) => Number(each[1]) === round)
        .map((each) => each[2])
        .filter((title, i, all) => title !== all[i - 1])
    )
    const [first, second] = timed.map((titles) =>
      titles.slice(1).map((title, i) => `${titles[i]} > ${title}`)
    )
    check(
      "realtime-bench: no row is timed after the same row in two rounds running",
      first.length >= 2 && second.length === first.length && !first.some((other) => second.includes(other)),
      shown(good)
    )

    const pair = bench("--rows", fixture("good"), "--only", "race", "--rounds", "4")
    const openers = [1, 2, 3, 4].map(
      (round) =>
        pair.stderr
          .split("\n")
          .find((line) => line.startsWith(`round ${round} of 4, `))
          ?.split(": ")[1]
    )
    check(
      "realtime-bench: two candidates each open as many rounds as the other",
      ["Race, left", "Race, right"].every((title) => openers.filter((each) => each === title).length === 2),
      shown(pair)
    )

    const bad = bench("--rows", fixture("bad"), "--rounds", "2")
    check(
      "realtime-bench: a row that fails is named and exits 1, and the others still print",
      bad.status === 1 &&
        prints(
          bad,
          "| Works | time | 1 ms | 1 (1 to 1) | 1 (1 to 1) | 0 | 5 ms |  |",
          "- Throws: it broke",
          "- Late: late answers: no answer within 50 ms",
          "- Blocks: blocks answers: no answer within 50 ms",
          "- Gap: no number for time"
        ),
      shown(bad)
    )
    check(
      "realtime-bench: a malformed row is refused by name",
      prints(
        bad,
        "- rows/broken.mjs, unbudgeted: metric time needs a budget, or budget: null and a budgetFrom",
        "- rows/broken.mjs, works: another row is already called works",
        "- rows/nothing.mjs: it exports no list called rows"
      ),
      shown(bad)
    )

    check(
      "realtime-bench: an error no promise hears fails its row, and the table still prints",
      prints(
        bad,
        "- Stray: an error nobody caught: the timer broke (it may be left over from an earlier row)"
      ),
      shown(bad)
    )

    const onlyServer = bench("--rows", fixture("good"), "--only", "server", "--quick")
    check(
      "realtime-bench: --only runs one group, and --quick reaches the row",
      onlyServer.status === 0 &&
        prints(onlyServer, "- Race, left: ran left quickly") &&
        !onlyServer.stdout.includes("Counter"),
      shown(onlyServer)
    )
    for (const [label, args] of [
      ["an --only that names nothing", ["--only", "nothing"]],
      ["a --rows folder with no rows", [], fixture("")],
      ["an unknown flag", ["--fast"]],
      ["--rounds 0", ["--rounds", "0"]],
      ["--rounds 0 beside --quick", ["--quick", "--rounds", "0"]],
      ["a flag given twice", ["--only", "server", "--only", "counter"]],
    ].map(([flagLabel, flagArgs, rows = fixture("good")]) => [flagLabel, ["--rows", rows, ...flagArgs]])) {
      const refused = bench(...args)
      check(
        `realtime-bench: ${label} exits 2`,
        refused.status === 2 && refused.stdout === "" && !refused.stderr.includes("undefined"),
        shown(refused)
      )
    }

    const { hasPlaywright } = await import(pathToFileURL(path.join(root, "bench/realtime/page.mjs")).href)
    if (hasPlaywright()) {
      const page = bench("--rows", fixture("browser"), "--rounds", "1")
      check(
        "realtime-bench: a page is served cross-origin isolated, and what it downloads is listed",
        page.status === 0 &&
          prints(page, "| Isolated | files | 2 files | 2 (2 to 2) | 2 (2 to 2) | 0 | 2 files |  |"),
        shown(page)
      )
      const brokenRun = bench("--rows", fixture("page-errors"), "--rounds", "1")
      check(
        "realtime-bench: a row whose page throws, on its thread or in a worker, fails by name",
        brokenRun.status === 1 &&
          prints(
            brokenRun,
            "| Fine | time | 1 ms | 1 (1 to 1) | 1 (1 to 1) | 0 | 5 ms |  |",
            "- Frame: the page threw: the frame broke",
            "- Worker: the page threw: the worker broke"
          ),
        shown(brokenRun)
      )
      check(
        "realtime-bench: a row whose worker does not load fails by name, whichever thread started it",
        prints(
          brokenRun,
          "- Unparsable: the page logged an error: the worker ./unparsable.js did not start",
          "- No such export: the page logged an error: the worker ./no-such-export.mjs did not start",
          "- Bad import: the page logged an error: the worker ./imports-unparsable.mjs did not start",
          "- Nested: the page logged an error: the worker ./unparsable.js did not start"
        ),
        shown(brokenRun)
      )
      check(
        "realtime-bench: a row whose page logs an error, or that WebGPU refuses something, fails by name",
        prints(brokenRun, "- Logged: the page logged an error: Error: the frame broke, and was caught") &&
          brokenRun.stdout.includes("- Refused buffer: the page logged an error: uncaught WebGPU error: "),
        shown(brokenRun)
      )
      check(
        "realtime-bench: a row whose page asks for a file that is not there fails by name",
        brokenRun.stdout
          .split("\n")
          .some(
            (line) =>
              line.startsWith("- Missing: ") &&
              !line.includes("Failed to load resource") &&
              ["/none.png", "/a%", "/%00"].every((url) =>
                line.includes(`the page asked for ${url}, which is not there`)
              )
          ),
        shown(brokenRun)
      )
      // The second open is at its first await when the session closes, and must
      // take down the server it is about to get. A turn of the event loop between
      // the two would give the session that server to close, and prove nothing. Node still lists a closed server
      // for a turn or two after its close callback, so the count waits for it to
      // go. One left open never goes, and is still there when the wait gives up.
      const late = spawnSync(
        process.execPath,
        [
          "--input-type=module",
          "-e",
          `const { createPages } = await import(${JSON.stringify(pathToFileURL(path.join(root, "bench/realtime/page.mjs")).href)})
         const root = ${JSON.stringify(fixture("page-errors"))}
         const pages = createPages({ gpu: false })
         const session = pages.session()
         await session.open({ path: "/page.html", root })
         const second = session.open({ path: "/page.html", root }).then(() => "opened", (error) => error.message)
         await session.close()
         console.log(await second)
         const servers = () => process.getActiveResourcesInfo().filter((name) => name === "TCPServerWrap").length
         for (let waits = 0; waits < 100 && servers() > 0; waits++) {
           await new Promise((resolve) => setTimeout(resolve, 10))
         }
         console.log(servers())
         await pages.close()`,
        ],
        { cwd: root, encoding: "utf8", timeout: 60000 }
      )
      check(
        "realtime-bench: a page still opening when its row ends leaves no server behind",
        late.status === 0 && late.stdout === "the row is over, and opens no more pages\n0\n",
        shown(late)
      )
      // The scene the frame rows time, stopped as a lost device stops it. Its row has
      // to end there: no more frames come, and the wait for them has no end of its own.
      const stopping = fs.mkdtempSync(path.join(os.tmpdir(), "nish-stopped-scene-"))
      try {
        fs.mkdirSync(path.join(stopping, "rows"))
        fs.writeFileSync(
          path.join(stopping, "rows", "stops.mjs"),
          `import { openScene } from ${JSON.stringify(pathToFileURL(path.join(root, "bench/realtime/scene.mjs")).href)}
         export const rows = [{
           id: "stops", name: "Stops", group: "frame", stage: "S3", timing: "nothing", deadline: 30000,
           metrics: { frames: { unit: "frames", budget: 5 } },
           measure: async ({ openPage }) => {
             const { page, nextFrames, notMeasured } = await openScene(openPage)
             if (notMeasured !== undefined) {
               return { notMeasured }
             }
             await page.evaluate(() => window.scene.stop())
             return { values: { frames: (await nextFrames(5)).length } }
           },
         }]`
        )
        const stopped = bench("--rows", stopping, "--rounds", "1")
        check(
          "realtime-bench: a row whose scene stops drawing fails by name, and does not wait for its frames",
          stopped.status === 1 && prints(stopped, "- Stops: the scene stopped after 0 of 5 frames"),
          shown(stopped)
        )
      } finally {
        fs.rmSync(stopping, { recursive: true, force: true })
      }
      const gpu = bench("--rows", fixture("browser"), "--rounds", "1", "--gpu")
      check(
        "realtime-bench: --gpu times every submit, from the page's thread and from a worker",
        gpu.status === 0 &&
          prints(
            gpu,
            "| Page | submits | 3 submits | 3 (3 to 3) | 3 (3 to 3) | 0 | 3 submits |  |",
            "| Worker | submits | 3 submits | 3 (3 to 3) | 3 (3 to 3) | 0 | 3 submits |  |"
          ),
        shown(gpu)
      )
      check(
        "realtime-bench: a software adapter gives no GPU time",
        prints(
          gpu,
          ...["swiftshader", "llvmpipe", "Microsoft Basic Render Driver", "fallback"].map(
            (name) => `- Software, ${name}: the adapter ${name} is software; the row needs a GPU`
          )
        ),
        shown(gpu)
      )
      check(
        "realtime-bench: a pass the timer cannot time is reported",
        prints(
          gpu,
          "- Own timestamps: the GPU timer failed: a pass writes timestamps of its own",
          "| Clock reset | unread | 1 submits | 1 (1 to 1) | 1 (1 to 1) | 0 | 1 submits |  |"
        ),
        shown(gpu)
      )
      check(
        "realtime-bench: a submit the device refuses is reported, and not read as a free frame",
        gpu.stdout.includes("- Refused: the GPU timer failed: the device refused a submit: "),
        shown(gpu)
      )
      check(
        "realtime-bench: the timer makes nothing for an encoder with no pass",
        prints(gpu, "| Copies | querySets | 1 sets | 1 (1 to 1) | 1 (1 to 1) | 0 | 1 sets |  |"),
        shown(gpu)
      )
    } else {
      skip("realtime-bench: the browser checks need Playwright (npm ci --prefix playground)")
    }
  }
}
