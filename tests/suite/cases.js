/**
 * The programs of tests/cases: the compile, the IR and the native run of each, and the checks on single cases.
 */
import { spawn, spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { withAllowPanics } from "../allow-panics.js"
import { defaultJobs, pool, run as spawnAsync } from "../pool.js"
import { panicOracle } from "../panics-oracle.js"
import { localNamesModule, namesInCompiler, namesThatDiffer } from "../local-names.js"
import {
  DRIVER_C,
  HAS_CLANG,
  HAS_LLVM_AS,
  NATIVE_RUN_LIMIT,
  NISH,
  RUNTIME_C,
  SHARD,
  SHARDS,
  SUITE,
  WASI_SYSROOT,
  buildCaseIn,
  buildDir,
  caseCompile,
  caseCompileArgs,
  caseCompiles,
  caseEnv,
  caseLl,
  caseReaders,
  casesDir,
  check,
  clearCaseState,
  dealtHere,
  delegate,
  fileFixtureCases,
  has,
  inNativeLane,
  leaveSection,
  linkDir,
  linkLine,
  linkNative,
  llByHand,
  noGetrandomHelper,
  normaliseProducer,
  only,
  panicCount,
  panicsListsRuns,
  reportCase,
  root,
  runCaseUnderPrelude,
  runFixtureUnderNode,
  runNative,
  runUnderPrelude,
  selectedCases,
  selects,
  shardJob,
  shown,
  skip,
  spawnNish,
  specimensOf,
  stripHeader,
  EVERY_CASE_RUNS,
  EXACT,
  goldenCases,
  picks,
} from "./harness.js"

const EVERY_SHARD = {
  seed: { gate: "seed.error !== undefined", seconds: 0 },
  compilerUnderTest: { gate: "the compiler under test: the seed (", seconds: 0 },
  fileFixtures: { gate: 'picks("fileFixtures")', seconds: 0.2 },
  nativeRunLimit: { gate: '"native run limit".includes(only)', seconds: 0.6 },
  panicOracle: { gate: 'picks("panicOracle")', seconds: 0 },
  panicOracleFloor: { gate: "only === undefined", seconds: 0 },
  netTcpConnect: { gate: '"net_tcp_connect".includes(only)', seconds: 0.4 },
  netSetOption: { gate: '"net_set_option".includes(only)', seconds: 0.3 },
  spawnFds: { gate: '"spawn_fds".includes(only)', seconds: 0.1 },
  misuse: { gate: '"misuse".includes(only)', seconds: 0.3 },
  fileWasmStubs: { gate: '"file_wasm_stubs".includes(only)', seconds: 0.3 },
  netUdp: { gate: '"net_udp".includes(only)', seconds: 0.7 },
  netDualStack: { gate: '"net_dual_stack".includes(only)', seconds: 0.2 },
  netLoop: { gate: '"net_loop".includes(only)', seconds: 0.3 },
  tlsRecordSizeLimit: { gate: '"net_tls_record_size_limit".includes(only)', seconds: 0.2 },
  netWindowBounds: { gate: '"net_window_ bounds".includes(only)', seconds: 0.2 },
  constRefused: { gate: '"reject_const_refused_initializer"', seconds: 0.1 },
  hygieneHeld: { gate: '"reject_hygiene_held"', seconds: 0.1 },
  handleRefusals: { gate: '"reject_ffi_handle_arrow_using"', seconds: 0.1 },
  computedSkip: { gate: '"reject_computed_skip".includes(only)', seconds: 0.1 },
  refusedOnce: { gate: '"reject_union_narrow_refused_once".includes(only)', seconds: 0.1 },
  nishImport: { gate: 'selectedCases.includes("io_nish_import")', seconds: 0.1 },
  portability: { gate: '"portability".includes(only)', seconds: 0.5 },
  arenaRemoved: { gate: '"arena_removed".includes(only)', seconds: 0.1 },
}

export const fileSections = async () => {
  /** `text` with each `"doc"` that names its own `"code"`'s diagnostics heading removed. */
  const withoutOwnDoc = (text) =>
    text.replace(
      /"code":"NL(\d)(\d{3})","doc":"docs\/reference\/diagnostics\/nl(\d)xxx\.md#nl(\d{4})",/g,
      (all, d, rest, page, anchor) =>
        page === d && anchor === `${d}${rest}` ? `"code":"NL${d}${rest}",` : all
    )

  /**
   * The shard that runs a golden case: its compile, the check of what it
   * compiled to (its rejection, its stdout or its IR against the golden) and
   * everything after -- `llvm-as`, the `--warn-portability`,
   * `--emit-capabilities`, `--emit-panics`, `--emit-arena` and
   * `--explain-memory` compiles, and the native link and run. No other shard
   * compiles the case in section A. A later section that reads its compile
   * (`build/test/<name>.ll` in the arrays, runtime and post-link checks, the
   * diagnostics' error counts) reads it through `caseLl` or `caseCompile`,
   * which compile it on the spot, with the same arguments, on a shard that did
   * not: those readers name a few hundred cases between them, and a compile
   * takes milliseconds, so the shard a reader runs in pays for its own and the
   * other seven are spared the corpus. Section A took 59 s of shard 2 in run
   * 43369900293, 30 s once the work past the IR check was dealt, and the rest
   * was the compiles every shard then kept (`docs/wp10-ci.md`, "Where the wall
   * clock goes").
   *
   * The deal is by position, each kind of case apart -- the linked ones, the
   * compiled-only ones, the `.stdout` ones and the rejections -- so each shard
   * gets an eighth of each kind whatever the corpus's order. The first linked
   * case with and without `--threads` stays in shard 1: it is the specimen the
   * `runtime objects:` checks replay there (`keepSpecimen`), and an unsharded
   * run keeps the same one. A filtered run deals only the cases it selects, as
   * it does the link programs.
   */
  const caseShard = (() => {
    if (SHARDS === 1) {
      return () => SHARD
    }
    const exists = (name, ext) => fs.existsSync(path.join(casesDir, `${name}.${ext}`))
    const kindOf = (name) =>
      ["err", "stdout"].find((ext) => exists(name, ext)) ?? (exists(name, "out") ? "linked" : "compiled")
    const byKind = Map.groupBy(goldenCases, kindOf)
    const shardOf = new Map(specimensOf(byKind.get("linked") ?? []).map((name) => [name, 1]))
    for (const group of byKind.values()) {
      let next = 0
      for (const name of group.filter((other) => !shardOf.has(other))) {
        shardOf.set(name, (next % SHARDS) + 1)
        next++
      }
    }
    return (name) => shardOf.get(name) ?? SHARD
  })()

  /**
   * Makes, in `dir`, the files the WP44 file cases open and cannot make
   * themselves: a FIFO and a socket for `file_open_errors` (the language has no
   * `mkfifo`, and a socket bound by the program would not run under Node), and,
   * with `large`, a sparse file of 2^32 + 16 bytes for `file_size_large`, made
   * with `fs.truncateSync`, so it costs no disk. A process that exits without
   * closing its server leaves the socket file behind, which is all `fileOpen`
   * needs.
   *
   * The socket is bound by its bare name from inside `dir`: `sun_path` holds
   * 108 bytes, and Node truncates a longer absolute path without an error, so a
   * checkout under a deep directory would bind a stray socket elsewhere and
   * leave none here.
   *
   * Answers whether both were made, and, if not, what the attempts reported.
   */
  const makeFileFixtures = (dir, { large }) => {
    fs.mkdirSync(dir, { recursive: true })
    const fifo = path.join(dir, "file_open_errors.fifo")
    const sock = path.join(dir, "file_open_errors.sock")
    for (const file of [fifo, sock]) {
      fs.rmSync(file, { force: true })
    }
    // Through `sh`, which is the binary knip sees, so `mkfifo` needs no entry of its own in knip.json.
    const made = spawnSync("sh", ["-c", "mkfifo file_open_errors.fifo"], { cwd: dir, encoding: "utf8" })
    const bound = spawnSync(
      "node",
      ["-e", 'require("net").createServer().listen("file_open_errors.sock", () => process.exit(0))'],
      { cwd: dir, encoding: "utf8", timeout: 10000 }
    )
    if (large) {
      const big = path.join(dir, "file_size_large.bin")
      fs.closeSync(fs.openSync(big, "w"))
      fs.truncateSync(big, 2 ** 32 + 16)
    }
    const kind = (file, test) => fs.existsSync(file) && test(fs.lstatSync(file))
    const hasFifo = kind(fifo, (st) => st.isFIFO())
    const hasSock = kind(sock, (st) => st.isSocket())
    const outcome = (holds, file, result) =>
      `${holds ? "made" : `missing ${file} (${Buffer.byteLength(file)} bytes)`}; ` +
      `exit ${result.status ?? result.signal ?? result.error?.message}${result.stderr ? `: ${result.stderr.trim()}` : ""}`
    return {
      ok: hasFifo && hasSock,
      detail: `mkfifo: ${outcome(hasFifo, fifo, made)}\nsocket bind: ${outcome(hasSock, sock, bound)}`,
    }
  }

  /**
   * The fixtures are made under a directory whose absolute socket path is longer
   * than `sun_path` (#1405): an absolute bind there is truncated to a stray
   * socket outside the directory, and only a relative bind leaves one in it.
   */
  const checkFileFixturesLongPath = () => {
    const deep = path.join(
      buildDir,
      `file-fixtures-long-path-${"d".repeat(Math.max(1, 120 - buildDir.length))}`
    )
    // Where a truncated absolute bind would land, removed so a regression leaves nothing behind.
    const stray = Buffer.from(path.join(deep, "file_open_errors.sock")).subarray(0, 108).toString()
    try {
      const made = makeFileFixtures(deep, { large: false })
      check(
        `file fixtures: made under a ${Buffer.byteLength(deep)}-byte directory, past sun_path's 108`,
        made.ok,
        made.detail
      )
    } finally {
      fs.rmSync(deep, { recursive: true, force: true })
      // Removed only when it is a socket (#1422): at a 107-byte build/test the
      // 108-byte prefix is build/test/ itself, and at 108 or more it ends in an
      // ancestor of it, so the path alone says nothing about what is there.
      if (!stray.endsWith(path.sep) && fs.lstatSync(stray, { throwIfNoEntry: false })?.isSocket()) {
        fs.rmSync(stray, { force: true })
      }
    }
  }
  const needsFileFixtures =
    !only ||
    "file_".includes(only) ||
    only.startsWith("file_") ||
    "wasi".includes(only) ||
    selectedCases.length === 0 ||
    selectedCases.some((name) => fileFixtureCases.includes(name))
  // The fixtures, made once in `build/test` before any section runs, because
  // the cases run natively here and under Node in the differential section,
  // which may be another shard. An exact run makes them whatever it picks,
  // since any section may run every case.
  const prepareFileCases = () => (needsFileFixtures ? makeFileFixtures(buildDir, { large: true }) : null)
  const fileFixtures = prepareFileCases()
  if (picks("fileFixtures") && fileFixtures !== null) {
    // Without them file_open_errors would print other errnos and fail with a
    // diff that does not say why, so a fixture that could not be made is named.
    check(
      "file fixtures: the FIFO and the socket file_open_errors opens were made",
      fileFixtures.ok,
      fileFixtures.detail
    )
    checkFileFixturesLongPath()
  }

  /**
   * One golden case from its compile to its native run, with what it found kept
   * as a list of steps rather than printed.
   *
   * The cases run `defaultJobs()` at a time and finish in any order, so nothing
   * here may reach the run's output or its counters directly: the loop below
   * replays each case's steps in corpus order, and N jobs print what one did. A
   * step is a check, a line to print, or the link specimen `linkNative` would
   * have kept at that point -- which case is kept first decides what the
   * `runtime objects:` check replays, so that is settled in corpus order too
   * rather than by whichever link happened to start first. A passing check's
   * detail is dropped on the spot, since `check` prints one only for a failure,
   * so that a finished case waiting its turn does not hold two copies of its IR.
   *
   * Every file a case writes is named after it (`build/test/<name>.ll`, its
   * `.portability.ll`, its executable), so two cases in flight never share an
   * output; the one thing they can share is the world their programs run in,
   * which is what {@link inNativeLane} is for.
   */
  const runCase = async (name) => {
    const src = path.join(casesDir, `${name}.ts`)
    const side = (ext) => path.join(casesDir, `${name}.${ext}`)
    const args = caseCompileArgs(name)
    const outLl = path.join(buildDir, `${name}.ll`)
    const steps = []
    const expect = (label, ok, detail) => {
      steps.push({ kind: "check", label, ok, detail: ok ? undefined : detail })
    }
    // A case another shard owns (`caseShard`) is that shard's whole: its
    // compile, its IR check and everything after them. A later section that
    // reads its compile here gets one from `caseCompile`.
    if (caseShard(name) !== SHARD) {
      return { compiled: null, steps, panicFunctions: 0, dealtTo: caseShard(name) }
    }
    const r = await spawnAsync(NISH, withAllowPanics(NISH, [src, "-o", outLl, ...args]), { cwd: root })
    const done = { compiled: r, steps, panicFunctions: 0, dealtTo: 0 }
    const stderr = String(r.stderr)

    if (fs.existsSync(side("err"))) {
      // One fragment per line; every one must appear (WP10: several errors from one compile).
      const needles = fs
        .readFileSync(side("err"), "utf8")
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
      const missing = needles.filter((n) => !stderr.includes(n))
      expect(
        `${name}: rejected with ${needles.map((n) => `"${n}"`).join(", ")}`,
        r.status === 1 && missing.length === 0,
        stderr || "(compiled successfully)"
      )
      return done
    }
    if (r.status !== 0) {
      expect(`${name}: compiles`, false, stderr)
      return done
    }
    // A `port_*` case exists for its warnings, and without the golden nothing
    // would compile it with the flag: it would pass while asserting nothing.
    if (name.startsWith("port_") && !fs.existsSync(side("portability"))) {
      expect(`${name}: has a .portability golden (an empty one for a quiet case)`, false)
    }
    if (fs.existsSync(side("portability"))) {
      // WP33: the warnings are off by default, so the case compiles a second
      // time with the flag, and its portability objects are the golden, one per
      // line and in report order. Paths are taken back to the repository's, as
      // for `.stdout`.
      const warnedLl = path.join(buildDir, `${name}.portability.ll`)
      const warned = await spawnAsync(
        NISH,
        withAllowPanics(NISH, [src, "-o", warnedLl, ...args, "--warn-portability", "--json"]),
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      // A `doc` that names its own code's heading is set aside on both sides:
      // the doc checks in the codes section pin it, and a golden from before
      // the field matches without it. A `doc` naming any other page stays in
      // and fails the compare.
      const want = withoutOwnDoc(fs.readFileSync(side("portability"), "utf8").trim())
      const got = withoutOwnDoc(
        warned.stdout
          .split("\n")
          .filter((l) => l.includes('"severity":"portability"'))
          .join("\n")
          .split(`${root}/`)
          .join("")
      )
      expect(
        `${name}: --warn-portability --json matches .portability`,
        warned.status === 0 && got === want,
        `--- expected\n${want}\n--- actual (exit ${warned.status})\n${got}\n${warned.stderr}`
      )
      // Warnings never reach the IR (wp33 §1 rule 6): both compiles wrote the same bytes.
      expect(
        `${name}: --warn-portability changes no byte of the IR`,
        fs.existsSync(warnedLl) && fs.readFileSync(warnedLl, "utf8") === fs.readFileSync(outLl, "utf8"),
        "the two .ll files differ"
      )
    }
    if (fs.existsSync(side("caps.json"))) {
      // WP35: the capability report, compiled a second time for the same reason
      // the portability warnings are -- the flag is not in `.args`, because the
      // tools that compile `tests/cases/` with the last release would refuse it.
      // The report's paths are relative to the entry's directory, so the file is
      // compared as it is, byte for byte: that it reads the same from any
      // checkout is part of what it promises (docs/wp35-capabilities.md §5).
      const capsLl = path.join(buildDir, `${name}.caps.ll`)
      const capsJson = path.join(buildDir, `${name}.caps.json`)
      const reported = await spawnAsync(
        NISH,
        withAllowPanics(NISH, [src, "-o", capsLl, ...args, "--emit-capabilities", capsJson]),
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      const want = fs.readFileSync(side("caps.json"), "utf8")
      const got = fs.existsSync(capsJson) ? fs.readFileSync(capsJson, "utf8") : ""
      expect(
        `${name}: --emit-capabilities matches .caps.json byte for byte`,
        reported.status === 0 && got === want,
        `--- expected\n${want}\n--- actual (exit ${reported.status})\n${got}\n${reported.stderr}`
      )
      // The report is read off the fixpoint and never written back into it.
      expect(
        `${name}: --emit-capabilities changes no byte of the IR`,
        fs.existsSync(capsLl) && fs.readFileSync(capsLl, "utf8") === fs.readFileSync(outLl, "utf8"),
        "the two .ll files differ"
      )
    }
    if (fs.existsSync(side("stdout"))) {
      // A dump flag (`--emit-ast`, `--emit-checked`): the compiler's stdout is the golden, no IR is written.
      // stage1 prints a module path the way it was handed one, and this suite
      // hands it absolute ones, so the checkout is taken back off: the goldens
      // name each module relative to the repository, as a user running from
      // the root would see it.
      const want = fs.readFileSync(side("stdout"), "utf8").trim()
      const got = String(r.stdout).split(`${root}/`).join("").trim()
      expect(`${name}: stdout matches .stdout`, got === want, `--- expected\n${want}\n--- actual\n${got}`)
      return done
    }

    // `-g` names the working directory in `DIFile`; keep the golden machine-independent.
    // It also names the compiler's version in the DWARF producer, which changes
    // at every release and is not a fact about the lowering -- so normalise it
    // the same way, and for the same reason one step further out: without this
    // the release pull request's own version bump turns `dbg_locals` and
    // `dbg_result` red, and a release cannot go green on itself. The version is
    // still pinned, by the `--version` checks and by the branding/package.json
    // equality check above; it is just not pinned once per golden.
    const actual = normaliseProducer(stripHeader(fs.readFileSync(outLl, "utf8")).split(root).join("<root>"))
    if (!fs.existsSync(side("ll"))) {
      if (process.env.UPDATE_GOLDENS) {
        fs.writeFileSync(side("ll"), actual + "\n")
        steps.push({ kind: "log", text: `WROTE ${name}.ll` })
      } else {
        expect(`${name}: has golden .ll (run with UPDATE_GOLDENS=1 to create)`, false)
        return done
      }
    }
    const expected = normaliseProducer(fs.readFileSync(side("ll"), "utf8").trim())
    expect(
      `${name}: IR matches golden`,
      actual === expected,
      `--- expected\n${expected}\n--- actual\n${actual}`
    )
    if (HAS_LLVM_AS) {
      const as = await spawnAsync("llvm-as", [outLl, "-o", "/dev/null"])
      expect(`${name}: llvm-as accepts IR`, as.status === 0, String(as.stderr))
    }

    // `--emit-panics`: every golden compiles a second time with the flag, which
    // must change no byte of the IR, and the sites it writes are held against
    // that IR (`tests/panics-oracle.js`). A `<name>.panics` file is the golden
    // of the list itself, paths taken back to the repository's. The flag is not
    // written into `.args`, for the reason `.portability`'s is not: the tools
    // that compile `tests/cases/` with the last release would refuse it.
    const panicsLl = path.join(buildDir, `${name}.panics.ll`)
    const panicsFile = path.join(buildDir, `${name}.panics.json`)
    const listed = await spawnAsync(
      NISH,
      withAllowPanics(NISH, [src, "-o", panicsLl, ...args, "--emit-panics", panicsFile]),
      {
        cwd: root,
        encoding: "utf8",
      }
    )
    const listedIr = fs.existsSync(panicsLl) ? fs.readFileSync(panicsLl, "utf8") : null
    const listText = fs.existsSync(panicsFile) ? fs.readFileSync(panicsFile, "utf8") : null
    if (listed.status !== 0 || listedIr === null || listText === null) {
      expect(`${name}: --emit-panics writes the sites`, false, `exit ${listed.status}\n${listed.stderr}`)
    } else {
      // The case is the program's only module that writes a `.ll`, so every
      // function of its own must be found in it (`panicOracle`'s `module`).
      const oracle = panicOracle(listedIr, JSON.parse(listText), src)
      done.panicFunctions = oracle.checked
      expect(
        `${name}: --emit-panics changes no byte of the IR, and agrees with it`,
        listedIr === fs.readFileSync(outLl, "utf8") && oracle.failures.length === 0,
        oracle.failures.length > 0 ? oracle.failures.join("\n") : "the two .ll files differ"
      )
      if (!panicsListsRuns(name) && fs.existsSync(side("panics"))) {
        const want = fs.readFileSync(side("panics"), "utf8").trim()
        const got = listText.split(`${root}/`).join("").trim()
        expect(
          `${name}: --emit-panics matches .panics`,
          got === want,
          `--- expected\n${want}\n--- actual\n${got}`
        )
      }
    }

    // `--emit-arena`: a case with a `<name>.arena` golden compiles a third time
    // with the flag, which must change no byte of the IR, and the placements it
    // writes are held against the golden, paths taken back to the repository's.
    // Only those cases: the report reads facts the compile already has, so there
    // is nothing a corpus-wide run would find that the goldens do not pin.
    if (fs.existsSync(side("arena"))) {
      const arenaLl = path.join(buildDir, `${name}.arena.ll`)
      const arenaFile = path.join(buildDir, `${name}.arena.json`)
      const placed = await spawnAsync(
        NISH,
        withAllowPanics(NISH, [src, "-o", arenaLl, ...args, "--emit-arena", arenaFile]),
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      if (placed.status !== 0 || !fs.existsSync(arenaLl) || !fs.existsSync(arenaFile)) {
        expect(
          `${name}: --emit-arena writes the placements`,
          false,
          `exit ${placed.status}\n${placed.stderr}`
        )
      } else {
        expect(
          `${name}: --emit-arena changes no byte of the IR`,
          fs.readFileSync(arenaLl, "utf8") === fs.readFileSync(outLl, "utf8"),
          "the two .ll files differ"
        )
        const want = fs.readFileSync(side("arena"), "utf8").trim()
        const got = fs.readFileSync(arenaFile, "utf8").split(`${root}/`).join("").trim()
        expect(
          `${name}: --emit-arena matches .arena`,
          got === want,
          `--- expected\n${want}\n--- actual\n${got}`
        )
      }
    }

    // `--explain-memory`: a case with a `<name>.memory` golden compiles once
    // more with the flag, which must change no byte of the IR, and the report's
    // lines on stderr (each `memory:` line and the summary) are held against
    // the golden, paths taken back to the repository's.
    if (fs.existsSync(side("memory"))) {
      const memoryLl = path.join(buildDir, `${name}.memory.ll`)
      const explained = await spawnAsync(
        NISH,
        withAllowPanics(NISH, [src, "-o", memoryLl, ...args, "--explain-memory"]),
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      if (explained.status !== 0 || !fs.existsSync(memoryLl)) {
        expect(`${name}: --explain-memory compiles`, false, `exit ${explained.status}\n${explained.stderr}`)
      } else {
        expect(
          `${name}: --explain-memory changes no byte of the IR`,
          fs.readFileSync(memoryLl, "utf8") === fs.readFileSync(outLl, "utf8"),
          "the two .ll files differ"
        )
        const want = fs.readFileSync(side("memory"), "utf8").trim()
        const got = explained.stderr
          .split("\n")
          .filter((line) => line.includes(": memory: ") || line.startsWith("explain-memory: "))
          .join("\n")
          .split(`${root}/`)
          .join("")
          .trim()
        expect(
          `${name}: --explain-memory matches .memory`,
          got === want,
          `--- expected\n${want}\n--- actual\n${got}`
        )
      }
    }

    if (fs.existsSync(side("out"))) {
      const driver = fs.existsSync(side("c")) ? side("c") : DRIVER_C
      // WP5: a case with its own exported `main` is a whole program; link it without the driver.
      // Either spelling declares it (WP22): `export function main` or `export const main = (...) => ...`,
      // and `export async function main` (WP49). A `script_*` case is one too: its top-level code
      // becomes `main` (src/checker/script.ts).
      const hasEntry =
        name.startsWith("script_") ||
        /\bexport\s+(?:(?:async\s+)?function\s+main\b|const\s+main\s*=)/.test(fs.readFileSync(src, "utf8"))
      const exe = path.join(buildDir, name)
      // WP20 T0: a case compiled with `--threads` references `@nish_arena` as a
      // thread-local global, so runtime.c has to define it as one. The macro is
      // what `scripts/build.sh --threads` passes, and the link is still the check:
      // ELF refuses a non-TLS reference to a TLS definition, so a case that got
      // this wrong fails here rather than running with two arenas. Since the
      // runtime is now a prebuilt object, the macro is also what picks *which*
      // object -- and the `runtime objects:` checks below hold that choice up.
      const threads = args.includes("--threads") ? ["-DNISH_THREADS=1"] : []
      // WP48: a module with a compact class references `@nish_arena_range_abi`,
      // which only the range runtime defines (the CLI's `--arena-range`), so the
      // link fails against the default objects rather than storing offsets from
      // a range nothing reserved.
      const range = fs.readFileSync(outLl, "utf8").includes("@nish_arena_range_abi")
        ? ["-DNISH_ARENA_RANGE=1"]
        : []
      // -lm: Math.sin/cos/exp/log/pow lower to LLVM intrinsics that become libm calls (WP7).
      const line = linkLine(outLl, {
        driver: hasEntry ? null : driver,
        defines: [...range, ...threads],
        libm: true,
      })
      if (line.error !== null) {
        expect(`${name}: links natively`, false, line.error)
        return done
      }
      steps.push({ kind: "specimen", key: line.key, specimen: line.specimen })
      const cc = await spawnAsync("clang", [...line.args, "-o", exe], { cwd: root })
      if (cc.status !== 0) {
        expect(`${name}: links natively`, false, String(cc.stderr))
        return done
      }
      const argv = fs.existsSync(side("argv"))
        ? fs.readFileSync(side("argv"), "utf8").trim().split(/\s+/).filter(Boolean)
        : []
      // Timed inside the lane, so the wait for a turn is not counted as the run.
      const run = await inNativeLane(() => runNative(name, exe, argv, { env: caseEnv(side("env")) }))
      if (run.death !== null) {
        expect(run.death, false, `stdout so far:\n${run.stdout}${run.stderr}`)
        return done
      }
      const want = fs.readFileSync(side("out"), "utf8").trim()
      expect(
        `${name}: native output matches .out`,
        run.status === 0 && String(run.stdout).trim() === want,
        `--- expected\n${want}\n--- actual (exit ${run.status})\n${run.stdout}${run.stderr}`
      )
      if (fs.existsSync(side("rerun.env"))) {
        const again = await inNativeLane(() =>
          runNative(name, exe, argv, { env: caseEnv(side("rerun.env")) })
        )
        expect(
          `${name}: native output under .rerun.env matches .out`,
          again.death === null && again.status === 0 && String(again.stdout).trim() === want,
          `${again.death ?? ""}\n--- expected\n${want}\n--- actual (exit ${again.status})\n${again.stdout}${again.stderr}`
        )
      }
    }
    return done
  }

  // Each case is reported as soon as every case before it has been, so the log
  // moves while the corpus runs and a slow case is still named where it sits.
  const caseRuns = new Array(goldenCases.length).fill(null)
  let reported = 0
  leaveSection()
  await pool(goldenCases, defaultJobs(), async (name, at) => {
    caseRuns[at] = await runCase(name)
    caseCompiles.set(name, caseRuns[at].compiled)
    while (reported < caseRuns.length && caseRuns[reported] !== null) {
      reportCase(caseRuns[reported])
      reported++
    }
  })
  // What this shard left to the others, per `caseShard`: each named once, by count.
  {
    const byShard = new Map()
    for (const run of caseRuns) {
      if (run.dealtTo > 0) {
        byShard.set(run.dealtTo, (byShard.get(run.dealtTo) ?? 0) + 1)
      }
    }
    for (const [i, count] of [...byShard].sort((a, b) => a[0] - b[0])) {
      delegate(
        `the compile, the IR or rejection check and the native run of ${count} golden case(s)`,
        shardJob(i)
      )
    }
  }
  // The bound on native runs, held to what it promises with a bound of half a
  // second, because the real one takes two minutes to prove. `runNative` is the
  // helper both case loops run their programs through, so a change that drops
  // the limit, or turns a program that outlives it into a skip or a `.out`
  // mismatch, fails here in about a second rather than hanging the next run that
  // meets a loop. `sh -c 'kill -9 $$'` is a death before the bound: it must be
  // named by its signal, not reported as the timeout.
  if (picks("nativeRunLimit") && (!only || "native run limit".includes(only))) {
    const limit = { ...NATIVE_RUN_LIMIT, timeout: 500 }
    const started = Date.now()
    const slept = await runNative("native run limit", "sleep", ["3"], {}, limit)
    const ms = Date.now() - started
    check(
      "native run limit: a program that outlives the bound is killed at it and fails by name",
      slept.death ===
        "native run limit: the native run was killed after 0.5 s without exiting (NATIVE_RUN_LIMIT)" &&
        ms < 2500,
      `death: ${slept.death}\nreturned after ${ms} ms, status ${slept.status}, signal ${slept.signal}`
    )
    const killed = await runNative("native run limit", "sh", ["-c", "kill -9 $$"], {}, limit)
    check(
      "native run limit: a program killed by a signal before the bound fails naming the signal",
      killed.death !== null &&
        killed.death.startsWith("native run limit: the native run died on SIGKILL after "),
      `death: ${killed.death}\nstatus ${killed.status}, signal ${killed.signal}`
    )
  }

  // The windows section once cleared a case's `.ll` with its state, and the
  // sections after it in the same shard skipped the case in silence. Either half
  // of the fix keeps those checks; each is held on its own here.
  if (SHARD === 1 && picks("caseReaders")) {
    const dir = path.join(buildDir, "case-readers")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(path.join(dir, "kept.d"), { recursive: true })
    for (const file of ["kept.ll", "kept.txt", "kept_too.txt"]) {
      fs.writeFileSync(path.join(dir, file), "")
    }
    clearCaseState("kept", dir)
    const left = fs.readdirSync(dir).sort().join(" ")
    check(
      "cases: clearing a case's state leaves its .ll and every other case's files",
      left === "kept.ll kept_too.txt",
      left
    )

    const compiled = []
    const lost = []
    const { compileOf, llOf } = caseReaders({
      made: new Map([
        ["removed", { status: 0 }],
        ["dealt", null],
        ["never", null],
        ["refused", { status: 1 }],
      ]),
      dir,
      compile: (name, ll) => {
        compiled.push(name)
        if (name !== "never") {
          fs.writeFileSync(ll, "")
        }
        return { status: 0 }
      },
      writesNone: (name) => name === "refused",
      lost: (name) => lost.push(name),
    })
    const present = ["removed", "removed", "dealt", "never", "never", "refused", "unselected"].map((name) =>
      fs.existsSync(llOf(name))
    )
    check(
      "cases: a case whose .ll has gone is compiled again, and one that still has none fails by name, once",
      present.join(" ") === "true true true false false false false" &&
        compiled.join(" ") === "removed dealt never" &&
        lost.join(" ") === "never" &&
        compileOf("refused").status === 1 &&
        compileOf("unselected") === null,
      `present: ${present.join(" ")}\ncompiled: ${compiled.join(" ")}\nlost: ${lost.join(" ")}`
    )
  }

  // A check that built a case's `.ll` path by hand would find the file only on
  // the shard that owns the case and skip as unbuilt on every other, so no
  // shard would fail when the check broke. Section A is the only place that
  // names a case's `.ll` under `buildDir` (the accessors above are handed it as
  // `dir`); a section that compiles a case itself writes it under a name of its own.
  if (SHARD === 1 && picks("caseLlByHand")) {
    const byHand = llByHand(SUITE.files)
    // runCase's output and perf_clamp_quiet's own compile: each names exactly
    // one site.
    const allowed = ["const outLl = ", "const clampQuietLl = "]
    const stray = byHand.filter(({ text }) => !allowed.some((start) => text.startsWith(start)))
    const counts = allowed.map((start) => byHand.filter(({ text }) => text.startsWith(start)).length)
    check(
      `cases: every later reader of a golden case's .ll goes through caseLl (${byHand.length} sites allowed by name)`,
      stray.length === 0 && counts.every((n) => n === 1),
      stray.map(({ place, text }) => `${place}: ${text}`).join("\n") ||
        allowed.map((start, i) => `${counts[i]}x ${start}`).join("\n")
    )
    // The same path on one line and on several, put together here so that this
    // file's own text holds neither.
    const layouts = [
      ["(", ", ", ")"],
      ["(\n  ", ",\n  ", "\n)"],
    ].map(([open, comma, close]) =>
      ["const ll = path.join", open, "buildDir", comma, 'stem + ".ll"', close].join("")
    )
    const found = layouts.map((text, i) => llByHand([{ name: `${i}.js`, text }]).map(({ place }) => place))
    check(
      "cases: a .ll path built by hand is found on one line and on several",
      JSON.stringify(found) === '[["0.js:1"],["1.js:1"]]',
      JSON.stringify(found)
    )
  }

  // The oracle is only as good as its reading of the IR, so it is handed each
  // panic path it claims to recognise, in a function listed as clean, and must
  // refuse every one; and the same function with an unproven site, which it
  // must leave alone.
  if (picks("panicOracle")) {
    const fn = (panics) => ({ functions: [{ name: "f", symbol: "f", module: "m.ts", panics }] })
    const clean = fn([
      { kind: "oom", allowed: true },
      { kind: "unchecked", allowed: true },
      { kind: "index", proven: true },
    ])
    const unproven = fn([{ kind: "index", proven: false }])
    const define = (lines) => ["define internal i32 @f(i32 %x) {", ...lines, "  ret i32 0", "}"].join("\n")
    const paths = [
      "  call void @nish_panic_index(i64 %0, i64 %1)",
      "  call void @nish_panic_slice(i64 %0, i64 %1, i64 %2)",
      "  call void @nish_panic_div(i1 zeroext %0)",
      "  call void @nish_panic_overflow(i32 0)",
      "  call void @nish_write(i8* %0, i32 2, i1 true)\n  call void @nish_exit(i32 1)",
      "ffi.nul:\n  call void @nish_panic(i8* %0)",
      "ffi.nul.3:\n  call void @nish_panic(i8* %0)",
    ]
    const missed = paths.filter((line) => panicOracle(define([line]), clean, null).failures.length !== 1)
    const flagged = paths.filter((line) => panicOracle(define([line]), unproven, null).failures.length > 0)
    const quiet = [
      "  call void @nish_write(i8* %0, i32 2, i1 false)",
      "  %1 = call i32 @nish_random_fill(%struct.nish_array* %0)",
      "  %2 = call i32 @nish_read_file(i8* %0, i8** %1)",
      "  %2 = call i32 @nish_write_file(i8* %0, i8* %1)",
      "  %2 = call i32 @nish_append_file(i8* %0, i8* %1)",
      "  call void @nish_exit(i32 %0)",
    ].filter((line) => panicOracle(define([line]), clean, null).failures.length > 0)
    check(
      "--emit-panics: the IR oracle refuses each panic path in a clean function, and nothing else",
      missed.length === 0 && flagged.length === 0 && quiet.length === 0,
      `missed: ${missed.join(" | ")}\nflagged despite a site: ${flagged.join(" | ")}\nnot a panic: ${quiet.join(" | ")}`
    )
    // A listed function the IR does not define: a failure for the module whose
    // IR is in hand, whatever its sites, and skipped for one of another module;
    // and the count of the module's own functions the link check asserts on.
    const absent = define([]).replace("@f(", "@g(")
    const own = [clean, unproven].map((report) => panicOracle(absent, report, "m.ts").failures.length)
    const other = [clean, unproven].map((report) => panicOracle(absent, report, "other.ts").failures.length)
    const counted = [panicOracle(absent, clean, "m.ts").own, panicOracle(absent, clean, "other.ts").own]
    check(
      "--emit-panics: the IR oracle fails a listed function its own module's IR does not define",
      own.every((n) => n === 1) && other.every((n) => n === 0) && counted[0] === 1 && counted[1] === 0,
      `failures for the module's own function: ${own.join(", ")}; for another module's: ${other.join(", ")}; own counted: ${counted.join(", ")}`
    )
  }

  // The oracle above passes vacuously on a function it never finds, so the run
  // says how many it read: every golden with a clean function contributes, and
  // a symbol spelling the oracle stopped recognising would take this to zero.
  // A shard reads only the cases dealt to it (`caseShard`), about one shard's share of
  // the corpus's 2,861 functions, so the floor is shared out the same way. A run
  // dealt as exact lists has one item that names every case, which owes all of it.
  if (only === undefined && EVERY_CASE_RUNS) {
    const read = caseRuns.reduce((sum, run) => sum + run.panicFunctions, 0)
    const floor = EXACT === null ? Math.floor(500 / SHARDS) : 500
    check(
      `--emit-panics: the IR oracle read ${read} functions with nothing left that can panic`,
      read >= floor,
      `fewer than ${floor}: the oracle is no longer finding the functions it is handed`
    )
  }

  // ---- The --emit-panics kinds and the map-seed site, against docs/LANGUAGE.md ------

  // Every kind `panicKindName` in `src/analysis/panics.ts` can write into an
  // `--emit-panics` report has a row in docs/LANGUAGE.md's table under "Panic
  // sites", and the row's "Allowed by default" cell says what `isAllowed`
  // answers for the constants that name it: "yes", "no", or, for a name two
  // constants share with different answers (`misuse`, which `--deny-misuse`
  // turns into `PANIC_MISUSE_DENIED`), "yes" with the flag that withdraws it.
  // A constant with no `case` is written as the `default:` name. The source is
  // read as text, so the check also fails when it finds fewer than 20 names.
  if (SHARD === 1 && picks("panicKinds") && selects("panics", "deny_panics")) {
    const source = fs.readFileSync(path.join(root, "src", "analysis/panics.ts"), "utf8")
    const constants = [...source.matchAll(/^(?:export )?const (PANIC_[A-Z0-9_]+): i32 = \d+$/gm)].map(
      (m) => m[1]
    )
    const switchAt = source.indexOf("const panicKindName = ")
    const switchText = source.slice(switchAt, source.indexOf("\n}\n", switchAt))
    /** Constant name to the kind name it is written as. */
    const named = new Map()
    let pending = []
    let defaultName
    for (const line of switchText.split("\n")) {
      const kase = /^\s*case (PANIC_[A-Z0-9_]+):$/.exec(line)
      const ret = /^\s*return "([a-z-]+)"$/.exec(line)
      if (kase) {
        pending.push(kase[1])
      } else if (/^\s*default:$/.test(line)) {
        pending.push("default")
      } else if (ret) {
        for (const c of pending) {
          if (c === "default") {
            defaultName = ret[1]
          } else {
            named.set(c, ret[1])
          }
        }
        pending = []
      }
    }
    const allowAt = source.indexOf("const isAllowed = ")
    const allowText = source.slice(allowAt, source.indexOf("\n\n", allowAt))
    const allowedConstants = new Set([...allowText.matchAll(/\b(PANIC_[A-Z0-9_]+)\b/g)].map((m) => m[1]))
    /** Kind name to the set of `isAllowed` answers of the constants it names. */
    const answers = new Map()
    for (const c of constants) {
      const name = named.get(c) ?? defaultName
      answers.set(name, (answers.get(name) ?? new Set()).add(allowedConstants.has(c)))
    }
    const docs = fs.readFileSync(path.join(root, "docs", "LANGUAGE.md"), "utf8")
    const sectionAt = docs.indexOf("\n### Panic sites\n")
    const section = docs.slice(sectionAt, docs.indexOf("\n### ", sectionAt + 1))
    const rows = new Map(
      [...section.matchAll(/^\| `([a-z-]+)` \| ([^|]+?) \| [^|]+ \|$/gm)].map((m) => [m[1], m[2]])
    )
    const saidIn = (cell) => {
      if (cell === undefined) {
        return "missing"
      }
      if (cell === "yes" || cell === "no") {
        return cell
      }
      return cell.startsWith("yes, but not under `--deny-misuse`") ? "mixed" : `unreadable (${cell})`
    }
    const wrong = []
    for (const [name, set] of answers) {
      const cell = rows.get(name)
      const sole = set.has(true) ? "yes" : "no"
      const want = set.size === 2 ? "mixed" : sole
      const said = saidIn(cell)
      if (said !== want) {
        wrong.push(`${name}: the checker answers ${want}, the table ${said}`)
      }
    }
    for (const name of rows.keys()) {
      if (!answers.has(name)) {
        wrong.push(`${name}: in the table, but no constant is written as it`)
      }
    }
    check(
      `--emit-panics: docs/LANGUAGE.md's table lists each of the ${answers.size} kinds src/analysis/panics.ts names, allowed as isAllowed says`,
      answers.size >= 20 && answers.has("oom") && allowedConstants.size >= 4 && wrong.length === 0,
      `${constants.length} constants, ${answers.size} names, ${allowedConstants.size} allowed constants, ${rows.size} rows\n${wrong.join("\n")}`
    )
  }

  // A local function is never taken for a builtin of the same name: every name
  // the compiler's source spells compiles to the IR of a name it does not know
  // (tests/local-names.js; docs/security/codegen.md, CG-20). A pass that asks a
  // call's name and not what it resolves to fails here, whichever pass it is.
  if (SHARD === 1 && picks("localNames") && selects("local_names", "bounds")) {
    const dir = path.join(buildDir, "local-names")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    const names = namesInCompiler(root)
    const chunks = []
    for (let at = 0; at < names.length; at += 200) {
      chunks.push(names.slice(at, at + 200))
    }
    const wrong = []
    /** The IR of one chunk's module, or an empty string and an entry in `wrong`. */
    const compiled = async (at, prefix) => {
      const src = path.join(dir, `m${at}${prefix}.ts`)
      const ll = path.join(dir, `m${at}${prefix}.ll`)
      fs.writeFileSync(src, localNamesModule(chunks[at], prefix))
      const built = await spawnAsync(NISH, withAllowPanics(NISH, [src, "-o", ll]), { encoding: "utf8" })
      if (built.status !== 0) {
        const lines = fs.readFileSync(src, "utf8").split("\n")
        for (const [, line, message] of built.stderr.matchAll(/:(\d+):\d+: error: (.*)/g)) {
          wrong.push(`${message}: ${lines[Number(line) - 1]}`)
        }
        return ""
      }
      return fs.readFileSync(ll, "utf8")
    }
    await pool(chunks, defaultJobs(), async (chunk, at) => {
      const ir = await compiled(at, "")
      const twin = await compiled(at, "zz")
      if (ir !== "" && twin !== "") {
        wrong.push(...namesThatDiffer(chunk, ir, twin))
      } else {
        wrong.push(`names ${chunk[0]} to ${chunk.at(-1)}: a module does not compile`)
      }
    })
    // A pattern that stopped finding the names would pass with nothing tried.
    const expected = ["panic", "exit", "uncheckedGet", "uncheckedSet", "misuse", "toI32"]
    wrong.push(...expected.filter((name) => !names.includes(name)).map((name) => `${name}: not tried`))
    check(
      `local_names: a local function named like any of ${names.length} strings of src/ compiles as one with an unknown name`,
      wrong.length === 0,
      wrong.slice(0, 40).join("\n")
    )
  }

  // The `map-seed` site is where docs/LANGUAGE.md says it is: one per
  // `probeTable` instantiation whose key the process's secret hashes, at its
  // `hashKey(key)` call in std/collections.ts, `"allowed": true`; a `string` and
  // an `i32` key each have one, an `f64` key none. Each program builds under
  // `--deny-panics`, as the guide's Maps and sets page says it does.
  if (SHARD === 1 && picks("mapSeed") && selects("map_seed", "panics")) {
    // Under build/, not a temporary directory: `linkNative` keeps the `.ll` it
    // links as a specimen the end of the run links again.
    const dir = path.join(buildDir, "map-seed")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    const lines = fs.readFileSync(path.join(root, "std", "collections.ts"), "utf8").split("\n")
    const probeAt = lines.findIndex((line) => line.startsWith("const probeTable = "))
    const callAt = lines.findIndex((line, at) => at > probeAt && line.includes("hashKey(key)"))
    const where = `${callAt + 1}:${lines[callAt].indexOf("hashKey(key)") + 1}`
    const keys = [
      { type: "string", key: '"a"', seeded: true },
      { type: "i32", key: "3", seeded: true },
      { type: "f64", key: "toF64(1) / toF64(2)", seeded: false },
    ]
    const wrong = []
    const seededExes = []
    for (const { type, key, seeded } of keys) {
      const src = path.join(dir, `${type}.ts`)
      const report = path.join(dir, `${type}.panics.json`)
      fs.writeFileSync(
        src,
        `export const main = (): i32 => {\n  const m = new Map<${type}, i32>()\n  m.set(${key}, 1)\n  console.log(\`\${m.get(${key}) ?? 0}\`)\n  return 0\n}\n`
      )
      // strict: the check is that --deny-panics accepts an allowed map-seed site
      const built = spawnSync(
        NISH,
        [src, "--deny-panics", "--emit-panics", report, "-o", path.join(dir, `${type}.ll`)],
        {
          encoding: "utf8",
        }
      )
      if (built.status !== 0) {
        wrong.push(`Map<${type}, i32>: exit ${built.status}\n${built.stderr}`)
        continue
      }
      const functions = JSON.parse(fs.readFileSync(report, "utf8")).functions
      const sites = functions.flatMap((fn) =>
        fn.panics.filter((site) => site.kind === "map-seed").map((site) => ({ fn, site }))
      )
      const probe = functions.find((fn) => fn.name === `probeTable<${type}>`)
      const want = seeded ? [`probeTable<${type}> std/collections.ts:${where} allowed`] : []
      const got = sites.map(
        ({ fn, site }) =>
          `${fn.name} ${fn.module}:${site.line}:${site.column}${site.allowed === true ? " allowed" : ""}`
      )
      if (probe === undefined) {
        wrong.push(`Map<${type}, i32>: no probeTable<${type}> in the report`)
      }
      if (got.join("\n") !== want.join("\n")) {
        wrong.push(
          `Map<${type}, i32>: map-seed sites\n  want: ${want.join(", ") || "none"}\n  got:  ${got.join(", ") || "none"}`
        )
      }
      if (seeded) {
        const exe = path.join(dir, type)
        const linked = linkNative(exe, path.join(dir, `${type}.ll`))
        if (check(`map_seed: Map<${type}, i32> links`, linked.status === 0, String(linked.stderr))) {
          seededExes.push({ type: `Map<${type}, i32>`, exe })
        }
      }
    }
    const docs = fs.readFileSync(path.join(root, "docs", "LANGUAGE.md"), "utf8")
    const entry = docs.slice(
      docs.indexOf("**`map-seed`**: "),
      docs.indexOf("- *What proves it away:*", docs.indexOf("**`map-seed`**: "))
    )
    const said = [
      "`hashKey(key)`",
      "`probeTable`",
      "`probeTable<f64>` has no site",
      "`Map: the system's entropy source failed`",
      "exits with status 1",
    ].filter((words) => !entry.replace(/\s+/g, " ").includes(words.replace(/\s+/g, " ")))
    if (said.length > 0) {
      wrong.push(`docs/LANGUAGE.md's map-seed entry no longer says: ${said.join(", ")}`)
    }
    check(
      `--emit-panics: map-seed is at std/collections.ts:${where} in probeTable<string> and probeTable<i32>, allowed, and absent for an f64 key`,
      wrong.length === 0,
      wrong.join("\n")
    )

    // The seed fails closed (#2594): with every `getrandom` refused, the
    // constructor that fills the hash key exits before `main`, with status 1 and
    // the panic message, so `main`'s line never reaches stdout. Run plain, the
    // same binary prints 1 and exits 0, so a constructor that went on with an
    // unfilled key, or a filter that stopped the program some other way, fails
    // one of the two. The program's status and its own output decide, never a
    // tool's words (docs/security/runtime.md, "Properties verified").
    // A `Set` is seeded by the same constructor; its program joins the runs.
    const setSrc = path.join(dir, "set.ts")
    fs.writeFileSync(
      setSrc,
      'export const main = (): i32 => {\n  const s = new Set<string>()\n  s.add("a")\n  console.log(`${s.size}`)\n  return 0\n}\n'
    )
    const setBuilt = spawnNish([setSrc, "-o", path.join(dir, "set.ll")], { encoding: "utf8" })
    const setLinked =
      setBuilt.status === 0 ? linkNative(path.join(dir, "set"), path.join(dir, "set.ll")) : setBuilt
    if (check("map_seed: Set<string> links", setLinked.status === 0, String(setLinked.stderr))) {
      seededExes.push({ type: "Set<string>", exe: path.join(dir, "set") })
    }
    const seedHelper =
      process.platform === "linux" && seededExes.length > 0 ? noGetrandomHelper(dir, "map_seed", []) : null
    if (seedHelper !== null) {
      for (const { type, exe } of seededExes) {
        const plain = spawnSync(exe, [], { cwd: root, encoding: "utf8" })
        const refused = spawnSync(seedHelper, [exe], { cwd: root, encoding: "utf8" })
        check(
          `map_seed: ${type} with getrandom refused exits 1 before main with "Map: the system's entropy source failed", and prints 1 with it allowed`,
          plain.status === 0 &&
            plain.stdout === "1\n" &&
            refused.status === 1 &&
            refused.stdout === "" &&
            refused.stderr.includes("Map: the system's entropy source failed"),
          `plain: ${shown(plain)}\nrefused: ${shown(refused)}`
        )
      }
    }
  }

  // ---- The host builtins, against the clock, the kernel and Node (WP34 N3) ----------
  //
  // What a golden cannot say about `Date.now`, `crypto.getRandomValues`,
  // `statMtimeSync` and the signal descriptor, because the answers are the world's
  // rather than the program's. Each `tests/cases/os_*` program is built here with
  // `--link` into a directory of its own, so no check depends on what section A left
  // behind, and each claim is asked of the native binary and, where the TypeScript
  // reading is class A, of the same source under `runtime/nish.mjs`.
  if (dealtHere("osHost")) {
    const osDir = path.join(buildDir, "os")
    fs.rmSync(osDir, { recursive: true, force: true })
    fs.mkdirSync(osDir, { recursive: true })
    const osNative = (exe, args) => spawnSync(exe, args, { cwd: root, encoding: "utf8" })
    const linesOf = (r) => r.stdout.split("\n").filter((l) => l.length > 0)

    // Date.now: a whole number of milliseconds held between two readings of Node's
    // own clock, taken either side of the run. Both are CLOCK_REALTIME floored to
    // the millisecond, so the bracket is exact rather than a tolerance: seconds,
    // microseconds or the monotonic clock would each fall outside it.
    const nowExe = buildCaseIn(osDir, "os_now")
    for (const [side, run] of [
      ["natively", (args) => osNative(nowExe, args)],
      ["under the prelude", (args) => runCaseUnderPrelude("os_now", args)],
    ]) {
      if (nowExe === null) {
        break
      }
      const before = Date.now()
      const r = run(["print"])
      const after = Date.now()
      const lines = linesOf(r)
      const t = Number(lines[2])
      check(
        `os_now: Date.now() ${side} is a whole millisecond between two readings of Node's clock`,
        r.status === 0 &&
          lines[0] === "true" &&
          lines[1] === "true" &&
          Number.isInteger(t) &&
          before <= t &&
          t <= after,
        `${before} <= ${lines[2]} <= ${after}?\n${shown(r)}`
      )
    }

    // getRandomValues: two draws in a run differ, two runs differ, and each draw
    // is 32 bytes of hex. The Node run fills through the prelude's wrapper, which
    // is what a plain array needs there.
    const randomExe = buildCaseIn(osDir, "os_random")
    if (randomExe !== null) {
      const draws = [
        osNative(randomExe, ["print"]),
        osNative(randomExe, ["print"]),
        runCaseUnderPrelude("os_random", ["print"]),
      ]
      const hexes = draws.map((r) => linesOf(r).slice(4))
      const all = hexes.flat()
      check(
        "os_random: every draw is 32 bytes, and no two draws agree across two native runs and one under the prelude",
        draws.every((r) => r.status === 0 && linesOf(r).slice(0, 4).join(" ") === "true 0 65536 4") &&
          hexes.every((h) => h.length === 2) &&
          all.every((h) => /^[0-9a-f]{64}$/.test(h)) &&
          new Set(all).size === all.length,
        draws.map(shown).join("\n")
      )
    }

    // The limit: 0 and 65,536 bytes fill, 65,537 answers `Err(22)` without a
    // panic, under `--deny-panics`, and the same under the prelude.
    const limitExe = buildCaseIn(osDir, "os_random_limit")
    const limitWant = "filled 0\nfilled 65536\nerr 22\n"
    if (limitExe !== null) {
      for (const [side, r] of [
        ["natively", osNative(limitExe, [])],
        ["under the prelude", runCaseUnderPrelude("os_random_limit", [])],
      ]) {
        check(
          `os_random_limit: 65,537 bytes answer Err(22) ${side}, after 0 and 65,536 filled, and the program exits 0`,
          r.status === 0 && r.stdout === limitWant,
          shown(r)
        )
      }
    }

    // A source that fails: a helper `noGetrandomHelper` builds installs a seccomp filter
    // that answers EPERM to `getrandom`, then execs the program. Every non-empty
    // draw answers `Err`: EPERM's 1 from the source, 22 past the limit before the
    // source is asked; the empty draw asks nothing and fills. Nothing exits: the
    // program reports each answer and exits 0. Exit statuses and the program's own
    // stdout decide, never a tool's words (docs/security/runtime.md, "Properties verified").
    const osHelper =
      process.platform === "linux" && (limitExe !== null || randomExe !== null)
        ? noGetrandomHelper(osDir, "os_random_limit", [])
        : null
    if (osHelper !== null) {
      if (limitExe !== null) {
        const r = spawnSync(osHelper, [limitExe], { cwd: root, encoding: "utf8" })
        check(
          "os_random_limit: with getrandom refused, every non-empty draw answers its errno and the program exits 0",
          r.status === 0 && r.stdout === "filled 0\nerr 1\nerr 22\n",
          shown(r)
        )
      }
      if (randomExe !== null) {
        const r = spawnSync(osHelper, [randomExe, "print"], { cwd: root, encoding: "utf8" })
        check(
          "os_random: with getrandom refused, the 32-byte draws answer Err, the empty one fills, and the first non-empty `expect` ends the program with status 1",
          r.status === 1 && r.stdout === "false\n0\n",
          shown(r)
        )
      }
    }

    // statMtimeSync: a file whose mtime is set to a fraction of a millisecond, read
    // natively and under the prelude, and both held to `fs.statSync().mtimeMs`
    // printed as JavaScript prints it. The fraction is the point: a runtime that
    // truncated to milliseconds, or computed in another order, prints other digits.
    const mtimeExe = buildCaseIn(osDir, "os_mtime")
    if (mtimeExe !== null) {
      const file = path.join(osDir, "mtime.txt")
      fs.writeFileSync(file, "x")
      fs.utimesSync(file, 1700000000, 1700000000.1234567)
      const want = fs.statSync(file).mtimeMs
      check(
        "os_mtime: the fixture's mtime has a sub-millisecond fraction to read back",
        !Number.isInteger(want),
        `mtimeMs ${want}`
      )
      for (const [side, r] of [
        ["natively", osNative(mtimeExe, [file])],
        ["under the prelude", runCaseUnderPrelude("os_mtime", [file])],
      ]) {
        check(
          `os_mtime: statMtimeSync ${side} prints Node's mtimeMs, ${want}`,
          r.status === 0 && linesOf(r).join(" ") === `true true ${want}`,
          shown(r)
        )
      }
    }

    // The path builtins (#2888, #2981) under `runtime/nish.mjs`: one the
    // prelude leaves out is a ReferenceError here rather than a line of
    // `io_path_results.out` (RT-61).
    {
      const r = runCaseUnderPrelude("io_path_results", [])
      check(
        "io_path_results: under runtime/nish.mjs all six path builtins print io_path_results.out",
        r.status === 0 && r.stdout === fs.readFileSync(path.join(casesDir, "io_path_results.out"), "utf8"),
        shown(r)
      )
    }

    // The descriptor and stat builtins (#2889, #2981) the same way: one the
    // prelude leaves out is a ReferenceError rather than a line of
    // `io_fd_results.out` (RT-62).
    {
      const r = runCaseUnderPrelude("io_fd_results", [])
      check(
        "io_fd_results: under runtime/nish.mjs all six fd builtins print io_fd_results.out",
        r.status === 0 && r.stdout === fs.readFileSync(path.join(casesDir, "io_fd_results.out"), "utf8"),
        shown(r)
      )
    }

    // `--emit-ts` leaves `fileReadAt(...)` a bare call, so the window check
    // there is `runtime/core/host.mjs`'s: a window past the buffer's end is the
    // slice panic before the host reads, never an `Ok` or an `Err` (RT-62).
    // Without that guard the read runs and prints its answer.
    {
      const dir = path.join(root, "build", "test")
      fs.mkdirSync(dir, { recursive: true })
      const data = path.join(dir, "fd_read_window.txt")
      const entry = path.join(dir, "fd_read_window.ts")
      fs.writeFileSync(data, "0123456789abcdef")
      fs.writeFileSync(
        entry,
        [
          "export const main = (): i32 => {",
          `  const opened = fileOpen(${JSON.stringify(data)});`,
          "  if (!opened.ok) { console.log(`open: err ${opened.error}`); return 2; }",
          "  const buf: u8[] = new Array<u8>(8);",
          "  const r = fileReadAt(opened.value, buf, 0, 100, toI64(0));",
          "  console.log(r.ok ? `read: ok ${r.value}` : `read: err ${r.error}`);",
          "  return 0;",
          "};",
          "",
        ].join("\n")
      )
      const r = runUnderPrelude(entry, [])
      check(
        "fileReadAt: under runtime/nish.mjs a window past the buffer is the slice panic, not a read",
        r.status !== 0 && r.status !== 2 && r.stderr.includes("slice out of range: [0, 100) of length 8"),
        shown(r)
      )
    }

    // The signal descriptor. The program prints `ready` once its descriptor is
    // made, and only then is the first signal sent, so nothing races the
    // `signalFd()` call; the second goes once the first has been read back. A lost
    // signal is a timeout and a SIGKILL, never a hang.
    const signalRun = (exe, first, second) =>
      new Promise((resolve) => {
        const child = spawn(exe, [], { cwd: root, stdio: ["ignore", "pipe", "pipe"] })
        let out = ""
        let err = ""
        let sent = 0
        let timedOut = false
        const timer = setTimeout(() => {
          timedOut = true
          child.kill("SIGKILL")
        }, 10000)
        child.stdout.on("data", (chunk) => {
          out += chunk
          const after = out.split("ready\n")
          if (sent === 0 && after.length > 1) {
            sent = 1
            child.kill(first)
          } else if (sent === 1 && after[1].includes("\n")) {
            sent = 2
            child.kill(second)
          }
        })
        child.stderr.on("data", (chunk) => {
          err += chunk
        })
        child.on("close", (code, signal) => {
          clearTimeout(timer)
          resolve({ code, signal, out, err, timedOut })
        })
      })
    for (const [name, first, second, want] of [
      ["os_signal", "SIGTERM", "SIGINT", "-1\ntrue\n-1\n143\nready\n15\n2\n"],
      ["os_signal_import", "SIGINT", "SIGTERM", "ready\n2\n15\n"],
    ]) {
      const exe = buildCaseIn(osDir, name)
      if (exe === null) {
        continue
      }
      const r = await signalRun(exe, first, second)
      check(
        `${name}: ${first} then ${second} are read back as their numbers, and the program exits 0`,
        !r.timedOut && r.code === 0 && r.out === want,
        `${r.timedOut ? "timed out after 10 s: a signal was lost\n" : ""}exit ${r.code} signal ${r.signal}\n` +
          `stdout: ${JSON.stringify(r.out)}\nwant:   ${JSON.stringify(want)}\nstderr: ${r.err}`
      )
    }
    // No synchronous reading exists under Node (docs/wp33-round-trip.md), and the
    // prelude says so rather than answering something else.
    const loud = runCaseUnderPrelude("os_signal", [])
    check(
      "os_signal: under the prelude signalFd fails loudly rather than answering",
      loud.status !== 0 && loud.stderr.includes("signalFd has no synchronous reading under Node"),
      shown(loud)
    )

    // WP34 N12: the core count and the memory size, natively and under the prelude.
    // Natively the count is the smallest of the online cores, the affinity mask and
    // the cgroup quota, so it is at most Node's `os.availableParallelism()` (the
    // mask alone); a positive NISH_NUM_THREADS caps it on both sides. The memory
    // size is the kernel's, the number `os.totalmem()` reads.
    const cpuExe = buildCaseIn(osDir, "os_cpu")
    const memoryExe = buildCaseIn(osDir, "os_memory")
    const nodeCores = os.availableParallelism()
    for (const [side, cpu, memory] of [
      [
        "natively",
        (args, env) => spawnSync(cpuExe, args, { cwd: root, encoding: "utf8", env }),
        (args) => osNative(memoryExe, args),
      ],
      [
        "under the prelude",
        (args, env) => {
          const saved = process.env.NISH_NUM_THREADS
          process.env.NISH_NUM_THREADS = env.NISH_NUM_THREADS ?? ""
          const r = runCaseUnderPrelude("os_cpu", args)
          process.env.NISH_NUM_THREADS = saved ?? ""
          if (saved === undefined) {
            delete process.env.NISH_NUM_THREADS
          }
          return r
        },
        (args) => runCaseUnderPrelude("os_memory", args),
      ],
    ]) {
      if (cpuExe === null || memoryExe === null) {
        break
      }
      const unset = { ...process.env }
      delete unset.NISH_NUM_THREADS
      const free = cpu(["print"], unset)
      const cores = Number(linesOf(free)[1])
      check(
        `os_cpu: availableParallelism() ${side} is at least 1 and at most Node's ${nodeCores}`,
        free.status === 0 &&
          linesOf(free)[0] === "true" &&
          Number.isInteger(cores) &&
          cores >= 1 &&
          cores <= nodeCores,
        shown(free)
      )
      const capped = cpu(["print"], { ...unset, NISH_NUM_THREADS: "1" })
      check(
        `os_cpu: availableParallelism() ${side} is 1 under NISH_NUM_THREADS=1`,
        capped.status === 0 && linesOf(capped).join(" ") === "true 1",
        shown(capped)
      )
      const m = memory(["print"])
      check(
        `os_memory: totalMemory() ${side} is Node's os.totalmem(), ${os.totalmem()}`,
        m.status === 0 && linesOf(m).join(" ") === `true ${os.totalmem()}`,
        shown(m)
      )
    }

    // spawn, kill and waitPid under the prelude. A child is reaped by the event
    // loop, which a synchronous wait never returns to, so `spawn` and `waitPid`
    // fail loudly rather than answering; `kill` has a synchronous reading and
    // answers what runtime-os.c answers, -3 for a pid no process has and -22 for a
    // signal outside 0, 2, 9 and 15.
    const loudSpawn = runCaseUnderPrelude("os_spawn", [])
    check(
      "os_spawn: under the prelude spawn fails loudly rather than answering",
      loudSpawn.status !== 0 && loudSpawn.stderr.includes("`spawn` has no synchronous reading under Node"),
      shown(loudSpawn)
    )
    const reaper = path.join(osDir, "reaper.ts")
    fs.writeFileSync(
      reaper,
      "export const main = (): number => {\n  console.log(kill(2147483647, 0));\n  console.log(kill(1, 7));\n  console.log(kill(-1, 15));\n  console.log(waitPid(-1, 1)[0]);\n  return 0;\n};\n"
    )
    const reaped = runUnderPrelude(reaper, [])
    check(
      "waitPid: under the prelude kill answers -3 and -22, and waitPid then fails loudly rather than answering",
      reaped.status !== 0 &&
        reaped.stdout === "-3\n-22\n-22\n" &&
        reaped.stderr.includes("`waitPid` has no synchronous reading under Node"),
      shown(reaped)
    )

    // setNice and setIdlePriority under the prelude. Node has `os.setPriority`
    // but no SCHED_IDLE, so both throw, naming themselves, before printing.
    const nicer = path.join(osDir, "nicer.ts")
    fs.writeFileSync(
      nicer,
      "export const main = (): number => {\n  console.log(setNice(1));\n  return 0;\n};\n"
    )
    const loudNice = runUnderPrelude(nicer, [])
    check(
      "os_nice: under the prelude setNice fails loudly rather than answering",
      loudNice.status !== 0 &&
        loudNice.stdout === "" &&
        loudNice.stderr.includes("`setNice` has no reading under Node"),
      shown(loudNice)
    )
    const idler = path.join(osDir, "idler.ts")
    fs.writeFileSync(
      idler,
      "export const main = (): number => {\n  console.log(setIdlePriority());\n  return 0;\n};\n"
    )
    const idled = runUnderPrelude(idler, [])
    check(
      "os_nice: under the prelude setIdlePriority fails loudly rather than answering",
      idled.status !== 0 &&
        idled.stdout === "" &&
        idled.stderr.includes("`setIdlePriority` has no reading under Node"),
      shown(idled)
    )
  }
}

export const fnrefWasiSections = () => {
  // A generic function-type alias instantiated at each use (WP93) runs on
  // wasm32 as it does natively: the case's own .out, so a wasm32 regression in
  // how an alias-typed parameter is stored or called is red in the wasi shard.
  if (dealtHere("fnrefWasi")) {
    if (WASI_SYSROOT && has("wasm-ld")) {
      const dir = path.join(buildDir, "fnref-wasi")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const module = path.join(dir, "fnref_generic_alias.wasm")
      const source = path.join(casesDir, "fnref_generic_alias.ts")
      const built = spawnNish([source, "-o", dir + path.sep, "--link", module, "--profile", "wasi"], {
        cwd: root,
        encoding: "utf8",
      })
      const ran =
        built.status === 0
          ? spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", module], {
              cwd: root,
              encoding: "utf8",
              timeout: 60000,
            })
          : built
      const want = fs.readFileSync(path.join(casesDir, "fnref_generic_alias.out"), "utf8")
      check(
        `fnref_generic_alias: the \`--profile wasi\` build (sysroot ${WASI_SYSROOT}) prints its .out`,
        ran.status === 0 && ran.stdout.trim() === want.trim(),
        shown(ran)
      )
    } else {
      skip(
        `skipped: fnref_generic_alias: no WASI sysroot${has("wasm-ld") ? "" : " and no wasm-ld"} (set WASI_SYSROOT): its wasi build is not run`
      )
    }
  }
}

export const file2Sections = () => {
  // WP44 §9 Q7: the checker refuses the four file builtins on a wasm32 target
  // (NL2718), but IR compiled for the host reaches `--profile wasm` unchecked.
  // runtime-wasm.c answers each -38 (`ENOSYS`), so such a module links, imports
  // nothing, and every call says there is no file system: an `Err` of 38.
  if (picks("fileWasmStubs") && (!only || only.startsWith("file_") || "file_wasm_stubs".includes(only))) {
    if (has("wasm-ld")) {
      const stubsTs = path.join(buildDir, "file_wasm_stubs.ts")
      const stubsLl = path.join(buildDir, "file_wasm_stubs.ll")
      const stubsWasm = path.join(buildDir, "file_wasm_stubs.wasm")
      fs.writeFileSync(
        stubsTs,
        [
          "export const openProbe = (): i32 => {",
          '  const r = fileOpen("missing");',
          "  if (r.isErr()) { return r.error; }",
          "  return -1;",
          "};",
          "export const readProbe = (): i32 => {",
          "  const buf: u8[] = new Array<u8>(4);",
          "  const pos: i64 = 0;",
          "  const r = fileReadAt(3, buf, 0, 4, pos);",
          "  if (r.isErr()) { return r.error; }",
          "  return -1;",
          "};",
          "export const sizeProbe = (): i32 => {",
          "  const r = fileSize(3);",
          "  if (r.isErr()) { return r.error; }",
          "  return -1;",
          "};",
          "export const closeProbe = (): i32 => {",
          "  const r = fileClose(3);",
          "  if (r.isErr()) { return r.error; }",
          "  return -1;",
          "};",
          "",
        ].join("\n")
      )
      const sc = spawnNish([stubsTs, "-o", stubsLl], { cwd: root })
      const sl =
        sc.status === 0
          ? spawnSync(
              "bash",
              ["scripts/build.sh", stubsLl, "runtime/runtime-wasm.c", "-o", stubsWasm, "--profile", "wasm"],
              { cwd: root }
            )
          : sc
      const stubsProbe = [
        "const m = new WebAssembly.Module(require('fs').readFileSync(process.argv[1]))",
        "const e = new WebAssembly.Instance(m, {}).exports",
        "console.log([WebAssembly.Module.imports(m).length, e.openProbe(), e.readProbe(), e.sizeProbe(), e.closeProbe()].join(' '))",
      ].join("\n")
      const sr = sl.status === 0 ? spawnSync("node", ["-e", stubsProbe, stubsWasm], { cwd: root }) : null
      check(
        "wasm profile links host IR calling fileOpen, fileReadAt, fileSize and fileClose, and each answers Err 38",
        sr !== null && String(sr.stdout).trim() === "0 38 38 38 38",
        String(sc.stderr) + String(sl.stderr) + (sr ? String(sr.stdout) + String(sr.stderr) : "")
      )
    } else {
      skip(
        "skipped: file_wasm_stubs: no wasm-ld: the --profile wasm link of the file builtins is not checked"
      )
    }
  }
}

export const fnrefSections = () => {
  // ---- WP51 function references under the debug profile --------------------------
  //
  // The golden loop links the speed profile. Each `fnref_*` case links here under
  // `--profile debug` too, whose dispatchers check the tag on entry, and must
  // print its `.out` all the same. `fnref_debug_check` then has a tag outside
  // its place's set forged into its debug IR: `g` can hold only `twice`, and the
  // forged call hands `g`'s dispatcher `dec`'s tag, a tag of the right signature
  // that the place pass proves `g` never holds. The debug binary must panic with
  // the set message; the speed IR, its golden, has no check to reach.
  if (dealtHere("fnref")) {
    const fnrefDir = path.join(buildDir, "fnref-debug")
    fs.mkdirSync(fnrefDir, { recursive: true })
    const pairCases = fs
      .readdirSync(casesDir)
      .filter((f) => /^fnref_.*\.ts$/.test(f))
      .map((f) => f.slice(0, -3))
    for (const name of pairCases) {
      const want = fs.readFileSync(path.join(casesDir, `${name}.out`), "utf8")
      const exe = path.join(fnrefDir, name)
      const linked = spawnNish([path.join(casesDir, `${name}.ts`), "--link", exe, "--profile", "debug"], {
        cwd: root,
        encoding: "utf8",
      })
      const ran = linked.status === 0 ? spawnSync(exe, { encoding: "utf8" }) : linked
      check(`${name}: --profile debug prints its .out`, ran.status === 0 && ran.stdout === want, shown(ran))
    }

    const ll = path.join(fnrefDir, "fnref_debug_check.ll")
    const emitted = spawnNish([path.join(casesDir, "fnref_debug_check.ts"), "--profile", "debug", "-o", ll], {
      cwd: root,
      encoding: "utf8",
    })
    const ir = emitted.status === 0 ? fs.readFileSync(ll, "utf8") : ""
    const tags =
      /define internal [^@]*@\$ref\.0\.fr1\.i32\.i32\.0\([\s\S]*?switch i32 %\$t, label %ref\.outside \[ i32 (\d+), label %ref\.inside i32 (\d+),/.exec(
        ir
      )
    const single = /call i32 @(\$ref\.0\.fr1\.i32\.i32\.1)\(i32 (%\d+), i32 3\)/.exec(ir)
    check(
      "fnref_debug_check: the debug dispatchers check their tags, by a switch and by a compare",
      tags !== null && single !== null && ir.includes("icmp eq i32 %$t,"),
      emitted.stderr +
        ir
          .split("\n")
          .filter((l) => l.includes("$ref"))
          .join("\n")
    )
    if (tags !== null && single !== null) {
      // `dec`'s tag, the second member of the array's set, handed to `g`'s dispatcher.
      const forged = ir.replace(single[0], `call i32 @${single[1]}(i32 ${tags[2]}, i32 3)`)
      const forgedLl = path.join(fnrefDir, "fnref_debug_forged.ll")
      fs.writeFileSync(forgedLl, forged)
      const exe = path.join(fnrefDir, "fnref_debug_forged")
      const built = spawnSync(
        "bash",
        [
          path.join(root, "scripts", "build.sh"),
          forgedLl,
          path.join(root, "runtime", "runtime.c"),
          "-o",
          exe,
          "--profile",
          "debug",
        ],
        { cwd: root, encoding: "utf8" }
      )
      const ran = built.status === 0 ? spawnSync(exe, { encoding: "utf8" }) : built
      check(
        "fnref_debug_check: a forged tag outside the place's set panics under --profile debug",
        built.status === 0 &&
          ran.status !== 0 &&
          ran.stderr.includes("function reference holds a function outside its place's set"),
        shown(ran)
      )
    }
    // WP93 S3, docs/security/wasm-host.md: a host that writes a tag into a
    // field of a class a sidecar describes reaches a member of the set. The
    // speed golden's `fs[0]` call has its tag replaced with 2^30 + 7, which no
    // member of the array's set holds; the `switch` dispatcher's `default` is
    // its last member, `dec`, so the program prints `0` where it printed `2`.
    const speedIr = fs.readFileSync(path.join(casesDir, "fnref_debug_check.ll"), "utf8")
    const setCall = /call i32 @\$ref\.0\.fr1\.i32\.i32\.0\(i32 (%\d+), i32 1\)/.exec(speedIr)
    const outsideLl = path.join(fnrefDir, "fnref_switch_forged.ll")
    fs.writeFileSync(
      outsideLl,
      setCall === null ? "" : speedIr.replace(setCall[0], setCall[0].replace(setCall[1], String(2 ** 30 + 7)))
    )
    const outsideExe = path.join(fnrefDir, "fnref_switch_forged")
    const outsideBuilt =
      setCall === null
        ? { status: 1, stdout: "", stderr: "no `fs[0]` call through the set's dispatcher in the golden" }
        : spawnSync(
            "bash",
            [
              path.join(root, "scripts", "build.sh"),
              outsideLl,
              path.join(root, "runtime", "runtime.c"),
              "-o",
              outsideExe,
            ],
            { cwd: root, encoding: "utf8", timeout: 300000 }
          )
    const outsideRan =
      outsideBuilt.status === 0 ? spawnSync(outsideExe, { encoding: "utf8", timeout: 60000 }) : outsideBuilt
    check(
      "fnref_debug_check: a tag outside a switch dispatcher's set reaches its default, the last member, in the speed build",
      outsideRan.status === 0 && outsideRan.stdout === "0 0 6\n",
      shown(outsideRan)
    )
    // WP93 S3, docs/security/runtime.md: `--emit-header` lists `Stage`'s
    // function-typed field, and C must read it where Nish's build put it. Per
    // target, the header case is compiled with its header, `%struct.Stage`'s
    // offsets and sizes are derived from its IR (an `i32` tag, then a pointer of
    // clang's `__SIZEOF_POINTER__`), and a C file including the header asserts
    // them: a `void *` spelling of the tag is 8 bytes on the host and fails.
    for (const [target, nishArgs, clangArgs] of [
      ["host", [], []],
      ["wasm32", ["--target", "wasm32"], ["--target=wasm32-unknown-unknown"]],
    ]) {
      const outDir = path.join(fnrefDir, `header_${target}`)
      fs.rmSync(outDir, { recursive: true, force: true })
      const header = path.join(fnrefDir, `fnref_header_${target}.h`)
      const built = spawnNish(
        [
          path.join(root, "tests", "link", "fnref_sidecar_emit_header", "main.ts"),
          ...nishArgs,
          "-o",
          `${outDir}/`,
          "--emit-header",
          header,
        ],
        { cwd: root, encoding: "utf8", timeout: 120000 }
      )
      const stagesLl = path.join(outDir, "stages.ll")
      const irType = fs.existsSync(stagesLl)
        ? /^%struct\.Stage = type \{ ([^}]*) \}$/m.exec(fs.readFileSync(stagesLl, "utf8"))
        : null
      const macros = spawnSync("clang", [...clangArgs, "-dM", "-E", "-x", "c", "/dev/null"], {
        encoding: "utf8",
        timeout: 60000,
      })
      const ptr = /#define __SIZEOF_POINTER__ (\d+)/.exec(String(macros.stdout))
      const fields = irType === null ? [] : irType[1].split(", ")
      const derived =
        built.status === 0 &&
        ptr !== null &&
        fields.length === 2 &&
        fields[0] === "i32" &&
        fields[1] === "%struct.Stage*"
      const ptrBytes = ptr === null ? 0 : Number(ptr[1])
      const nextAt = Math.ceil(4 / ptrBytes) * ptrBytes
      const size = Math.ceil((nextAt + ptrBytes) / ptrBytes) * ptrBytes
      const src = path.join(fnrefDir, `fnref_header_${target}.c`)
      fs.writeFileSync(
        src,
        [
          "/* Generated by tests/run.js: `Stage`'s layout as the header spells it, against the IR's. */",
          "#include <stddef.h>",
          `#include "${header}"`,
          '_Static_assert(offsetof(struct Stage, op) == 0, "op is field 0 of %struct.Stage");',
          '_Static_assert(sizeof(((struct Stage *)0)->op) == 4, "op is the i32 tag");',
          `_Static_assert(offsetof(struct Stage, next) == ${nextAt}, "next is field 1 of %struct.Stage");`,
          `_Static_assert(sizeof(struct Stage) == ${size}, "struct Stage is the size of %struct.Stage");`,
          "",
        ].join("\n")
      )
      const compiled = derived
        ? spawnSync(
            "clang",
            [
              ...clangArgs,
              "-std=c11",
              "-Wall",
              "-Wextra",
              "-Werror",
              `-I${path.join(root, "runtime")}`,
              "-fsyntax-only",
              src,
            ],
            { encoding: "utf8", timeout: 60000 }
          )
        : {
            status: 1,
            stdout: "",
            stderr: `${shown(built)}\n%struct.Stage: ${irType?.[1]}; pointer ${ptr?.[1]}`,
          }
      check(
        `fnref_sidecar_emit_header: on ${target} the header's \`Stage.op\` is an int32_t at the offset and size of the IR's i32 tag`,
        compiled.status === 0,
        shown(compiled)
      )
    }
    // The header lists every struct, so a field that holds an enum, or a member
    // type, is the IR's `i32` there. A `void *` would move the fields behind it.
    {
      const source = path.join(fnrefDir, "enum_header.ts")
      const header = path.join(fnrefDir, "enum_header.h")
      const client = path.join(fnrefDir, "enum_header.c")
      const outDir = path.join(fnrefDir, "enum_header")
      fs.rmSync(header, { force: true })
      fs.rmSync(outDir, { recursive: true, force: true })
      fs.writeFileSync(
        source,
        [
          "enum Phase { Open, Shut }",
          "class Line {",
          "  readonly phase: Phase = Phase.Open",
          "  readonly first: Phase.Shut = Phase.Shut",
          "  readonly length: i32 = 7",
          "}",
          "export const lengthOf = (line: Line): i32 => line.phase === Phase.Open ? line.length : 0",
          "export const count = (phases: Phase[]): i32 => phases.length",
          "export const main = (): i32 => lengthOf(new Line()) - 7",
          "",
        ].join("\n")
      )
      const built = spawnNish([source, "-o", `${outDir}/`, "--emit-header", header], {
        cwd: root,
        encoding: "utf8",
        timeout: 120000,
      })
      fs.writeFileSync(
        client,
        [
          "#include <stddef.h>",
          `#include "${header}"`,
          '_Static_assert(offsetof(struct Line, first) == 4, "phase is an i32");',
          '_Static_assert(offsetof(struct Line, length) == 8, "first is an i32");',
          '_Static_assert(sizeof(struct Line) == 12, "struct Line is three i32s");',
          "",
        ].join("\n")
      )
      const compiled = spawnSync(
        "clang",
        ["-std=c11", "-Werror", `-I${path.join(root, "runtime")}`, "-fsyntax-only", client],
        { encoding: "utf8", timeout: 60000 }
      )
      const text = fs.existsSync(header) ? fs.readFileSync(header, "utf8") : ""
      check(
        "fnref: --emit-header lays out an enum field and a member-type field as an i32, and names an enum array's elements",
        built.status === 0 && compiled.status === 0 && text.includes("Phase elements"),
        `${shown(built)}\n${shown(compiled)}\n${text}`
      )
    }
    // WP93 S3: a nullable function-typed field's header comment parenthesises
    // the function type, so `(f64) => f64 | null` does not read as a function
    // returning `f64 | null`.
    {
      const header = path.join(fnrefDir, "fnref_header_nullable.h")
      const outDir = path.join(fnrefDir, "header_nullable")
      fs.rmSync(header, { force: true })
      fs.rmSync(outDir, { recursive: true, force: true })
      const built = spawnNish(
        [
          path.join(root, "tests", "link", "fnref_sidecar_emit_header_nullable", "main.ts"),
          "-o",
          `${outDir}/`,
          "--emit-header",
          header,
        ],
        { cwd: root, encoding: "utf8", timeout: 120000 }
      )
      const text = fs.existsSync(header) ? fs.readFileSync(header, "utf8") : ""
      check(
        "fnref_sidecar_emit_header_nullable: the header's `Holder.h` comment parenthesises the function type before `| null`",
        built.status === 0 && text.includes("int32_t h; /* h: ((f64) => f64) | null */"),
        `${shown(built)}\n${text}`
      )
    }
    // §4.4: no reference call leaks. Each program runs at 1000x and 100000x its
    // loop length (`new P(i % 8)` keeps its sums in range) for its peak resident
    // set. `fnref_place_set` and the half of `fnref_escape_join` that calls
    // through the set that keeps nothing must peak alike; the half that calls
    // `slot.use`, whose set keeps `p`, grows the arena as a direct call of
    // `keepIt` does, so it is pinned to that direct call instead. Each check
    // bounds growth only: the second peak may not reach 128 KB over the first.
    // Linux moves a process's resident-page count in steps of 32 pages, or of
    // twice the CPU count from 17 CPUs up, so with 4 KB pages 128 KB is the
    // least a reading moves by when a leak takes one more arena chunk (64 KB). A
    // leak only raises the second peak, so a second peak lower than the first
    // passes.
    //
    // One reading can be a whole step out either way: address randomisation
    // moves a program across a step's edge, and a move to another CPU leaves
    // part of the count behind. So each program is built once and run
    // `PEAK_RUNS` times, on one CPU with randomisation off where the host has
    // `setarch` and `taskset`, and the lowest reading is its peak. The lowest
    // alone is not enough: it picks out the readings a CPU move left short.
    const rssExe = path.join(fnrefDir, "rss")
    const rssBuilt = spawnSync("clang", ["-O2", path.join(root, "bench", "rss.c"), "-o", rssExe], {
      encoding: "utf8",
    })
    const PEAK_RUNS = 5
    const procStatus = fs.existsSync("/proc/self/status") ? fs.readFileSync("/proc/self/status", "utf8") : ""
    const firstCpu = /^Cpus_allowed_list:\s*(\d+)/m.exec(procStatus)?.[1] ?? "0"
    const pinned = ["setarch", "-R", "taskset", "-c", firstCpu]
    const steady = spawnSync(pinned[0], [...pinned.slice(1), "true"]).status === 0
    const [peakCmd, ...peakArgs] = steady ? [...pinned, rssExe] : [rssExe]
    // -1 when any run failed or printed no number, with that run's output.
    const lowestPeak = (runs) => {
      const readings = runs.map((r) => (r.status === 0 ? Number(r.stdout.trim()) : -1))
      const bad = readings.findIndex((kb) => !(kb > 0))
      return bad === -1
        ? { kb: Math.min(...readings), detail: `readings ${readings.join(" ")}` }
        : { kb: -1, detail: `run ${bad + 1} of ${runs.length}: ${shown(runs[bad])}` }
    }
    const peakOf = (label, source) => {
      const ts = path.join(fnrefDir, `${label}.ts`)
      const exe = path.join(fnrefDir, label)
      fs.writeFileSync(ts, source)
      const linked = spawnNish([ts, "--link", exe], { cwd: root, encoding: "utf8" })
      if (linked.status !== 0) {
        return { kb: -1, detail: shown(linked) }
      }
      return lowestPeak(
        Array.from({ length: PEAK_RUNS }, () => spawnSync(peakCmd, [...peakArgs, exe], { encoding: "utf8" }))
      )
    }
    const scaled = (name, bound, times, edit = (t) => t) =>
      edit(fs.readFileSync(path.join(casesDir, `${name}.ts`), "utf8"))
        .replace(`while (i < ${bound})`, `while (i < ${bound * times})`)
        .replaceAll("new P(i)", "new P(i % 8)")
    // `leaks` turns the check round for the controls below, which must grow.
    const flat = (label, few, many, leaks = false) =>
      check(
        label,
        rssBuilt.status === 0 && few.kb > 0 && many.kb > 0 && many.kb - few.kb >= 128 === leaks,
        `peak ${few.kb} KB and ${many.kb} KB\n${rssBuilt.stderr}${few.detail}\n${many.detail}`
      )
    flat(
      "fnref_place_set: 100x the loop peaks where 1x does",
      peakOf("place_set_1x", scaled("fnref_place_set", 9, 1000)),
      peakOf("place_set_100x", scaled("fnref_place_set", 9, 100000))
    )
    // WP51 stage 2: the same loop through an argument, a nullable element and
    // a `Map` value.
    for (const variant of ["arg", "nullable", "map"]) {
      flat(
        `fnref_place_set_${variant}: 100x the loop peaks where 1x does`,
        peakOf(`place_set_${variant}_1x`, scaled(`fnref_place_set_${variant}`, 9, 1000)),
        peakOf(`place_set_${variant}_100x`, scaled(`fnref_place_set_${variant}`, 9, 100000))
      )
    }
    const keepless = (t) => t.replace(/\n\s*sum = sum \+ slot\.use\(new P\(i\), k\)/, "")
    flat(
      "fnref_escape_join: 100x the loop through the set that keeps nothing peaks where 1x does",
      peakOf("escape_join_1x", scaled("fnref_escape_join", 4, 1000, keepless)),
      peakOf("escape_join_100x", scaled("fnref_escape_join", 4, 100000, keepless))
    )
    const direct = (t) => t.replace("slot.use(new P(i), k)", "keepIt(new P(i), k)")
    flat(
      "fnref_escape_join: at 100x, the call through the keeping set peaks where a direct call of `keepIt` does",
      peakOf("escape_join_direct", scaled("fnref_escape_join", 4, 100000, direct)),
      peakOf("escape_join_100x_keep", scaled("fnref_escape_join", 4, 100000))
    )
    // The controls: `fnref_place_set` made to keep an object, 8 bytes, on every
    // pass and on every fourth. A reading can hide a step at each length, so a
    // control that grows by less than two steps over the bound proves nothing on
    // this host and is skipped: with 4 KB pages, from about 100 CPUs up.
    const pageKb = Number(spawnSync("getconf", ["PAGESIZE"], { encoding: "utf8" }).stdout) / 1024
    const stepKb = Math.max(32, 2 * os.cpus().length) * pageKb
    const leaky = (every) => (t) =>
      t.replace("    i = i + 1", `    if (i % ${every} === 0) sum = sum + keepIt(new P(i), k)\n    i = i + 1`)
    for (const every of [1, 4]) {
      const label = `fnref_place_set: a leak on 1 pass in ${every} is reported as growing`
      const leakKb = (9 * (100000 - 1000) * 8) / every / 1024
      if (!(leakKb >= 128 + 2 * stepKb)) {
        skip(
          `${label}: it grows by ${Math.floor(leakKb)} KB, too little where a reading moves by ${stepKb} KB`
        )
        continue
      }
      flat(
        label,
        peakOf(`place_set_leak${every}_1x`, scaled("fnref_place_set", 9, 1000, leaky(every))),
        peakOf(`place_set_leak${every}_100x`, scaled("fnref_place_set", 9, 100000, leaky(every))),
        true
      )
    }
    const ran = (status, stdout) => ({ status, stdout, stderr: "" })
    const spoiled = [ran(1, "1248\n"), ran(0, ""), ran(0, "none\n")].map((r) =>
      lowestPeak([ran(0, "1248\n"), r])
    )
    check(
      "fnref peaks: one run that fails or prints no number spoils the lowest of its runs",
      spoiled.every((p) => p.kb === -1 && p.detail.startsWith("run 2 of 2")),
      JSON.stringify(spoiled)
    )

    const speedLl = path.join(casesDir, "fnref_debug_check.ll")
    const speed = fs.existsSync(speedLl) ? fs.readFileSync(speedLl, "utf8") : "ref.outside: no golden"
    check(
      "fnref_debug_check: the speed golden checks no tag",
      !speed.includes("ref.outside") && !speed.includes("outside its place's set"),
      speed
        .split("\n")
        .filter((l) => l.includes("$ref"))
        .join("\n")
    )

    // `-g` (§5.3 of docs/wp51-function-references.md): a reference is described
    // as an enumeration of its signature's members, each named for its function
    // with its tag as the value, so a debugger prints the function a reference
    // holds. A dispatcher is artificial and every location in it is line 0, so a
    // debugger's `step` treats it as code with no source. The program is linked
    // under `--profile debug`, whose symbols the speed profile strips, and asked
    // of gdb and lldb where they are installed.
    const gSrc = path.join(fnrefDir, "fnref_g.ts")
    fs.writeFileSync(
      gSrc,
      [
        "type Op = (x: i32) => i32",
        "const inc = (x: i32): i32 => x + 1",
        "const twice = (x: i32): i32 => x * 2",
        "export const main = (): number => {",
        "  let h: Op = inc",
        "  if (Date.now() > 0) {",
        "    h = twice",
        "  }",
        "  const r = h(3)",
        "  console.log(`${r}`)",
        "  return 0",
        "}",
        "",
      ].join("\n")
    )
    const gOut = path.join(fnrefDir, "g-ir") + path.sep
    const gIr = spawnNish([gSrc, "-g", "-o", gOut], { cwd: root, encoding: "utf8" })
    const gLlPath = path.join(gOut, "fnref_g.ll")
    const gLl = gIr.status === 0 && fs.existsSync(gLlPath) ? fs.readFileSync(gLlPath, "utf8") : shown(gIr)
    const enumTag = /!DICompositeType\(tag: DW_TAG_enumeration_type, name: "\(i32\) => i32",[^\n]*size: 32/
    check(
      "fnref -g: a reference's DWARF type is an enumeration of its members, valued by tag",
      gLl.includes('!DIEnumerator(name: "inc", value: 1)') &&
        gLl.includes('!DIEnumerator(name: "twice", value: 2)') &&
        enumTag.test(gLl),
      gLl
        .split("\n")
        .filter((l) => l.includes("Enumer") || l.includes("enumeration"))
        .join("\n") || gLl.slice(0, 2000)
    )
    // The small signed integers' own DWARF types (WP99 S2).
    const narrowSrc = path.join(fnrefDir, "small_signed_g.ts")
    fs.writeFileSync(
      narrowSrc,
      "const widen = (a: i8, b: i16): i32 => toI32(a) + toI32(b)\nexport const main = (): i32 => widen(toI8(1), toI16(2))\n"
    )
    const narrowOut = path.join(fnrefDir, "narrow-ir") + path.sep
    const narrowIr = spawnNish([narrowSrc, "-g", "-o", narrowOut], { cwd: root, encoding: "utf8" })
    const narrowLlPath = path.join(narrowOut, "small_signed_g.ll")
    const narrowG =
      narrowIr.status === 0 && fs.existsSync(narrowLlPath)
        ? fs.readFileSync(narrowLlPath, "utf8")
        : shown(narrowIr)
    check(
      "-g: an i8 is a signed 8-bit DWARF integer and an i16 a 16-bit one",
      narrowG.includes('!DIBasicType(name: "signed char", size: 8, encoding: DW_ATE_signed_char)') &&
        narrowG.includes('!DIBasicType(name: "short", size: 16, encoding: DW_ATE_signed)'),
      narrowG
        .split("\n")
        .filter((l) => l.includes("DIBasicType"))
        .join("\n") || narrowG.slice(0, 2000)
    )
    // A nullable reference's tag 0 is `null`: its enumeration names it, so a
    // debugger prints `h = null` rather than `0`.
    const gnSrc = path.join(fnrefDir, "fnref_gn.ts")
    fs.writeFileSync(
      gnSrc,
      [
        "type Op = (x: i32) => i32",
        "const inc = (x: i32): i32 => x + 1",
        "const twice = (x: i32): i32 => x * 2",
        "export const main = (): number => {",
        "  let h: Op | null = null",
        "  if (Date.now() > 0) {",
        "    h = inc",
        "  }",
        "  if (Date.now() > 1) {",
        "    h = twice",
        "  }",
        "  if (h !== null) {",
        "    console.log(`${h(3)}`)",
        "  }",
        "  return 0",
        "}",
        "",
      ].join("\n")
    )
    const gnOut = path.join(fnrefDir, "gn-ir") + path.sep
    const gnIr = spawnNish([gnSrc, "-g", "-o", gnOut], { cwd: root, encoding: "utf8" })
    const gnLlPath = path.join(gnOut, "fnref_gn.ll")
    const gnLl =
      gnIr.status === 0 && fs.existsSync(gnLlPath) ? fs.readFileSync(gnLlPath, "utf8") : shown(gnIr)
    const nullableTag =
      /!DICompositeType\(tag: DW_TAG_enumeration_type, name: "\(i32\) => i32 \| null",[^\n]*size: 32/
    check(
      "fnref -g: a nullable reference's enumeration names tag 0 `null`, then its members",
      gnLl.includes('!DIEnumerator(name: "null", value: 0)') &&
        gnLl.includes('!DIEnumerator(name: "inc", value: 1)') &&
        gnLl.includes('!DIEnumerator(name: "twice", value: 2)') &&
        nullableTag.test(gnLl),
      gnLl
        .split("\n")
        .filter((l) => l.includes("Enumer") || l.includes("enumeration"))
        .join("\n") || gnLl.slice(0, 2000)
    )
    const dispatcherSp = gLl
      .split("\n")
      .find((l) => l.includes("DISubprogram(") && l.includes('name: "$ref.'))
    const dispatcherId = gLl.match(/^!(\d+) = distinct !DISubprogram\(name: "\$ref\./m)
    const dispatcherScope = dispatcherId === null ? "none" : dispatcherId[1]
    const dispatcherLocs = gLl
      .split("\n")
      .filter((l) => l.includes("!DILocation(") && l.includes(`scope: !${dispatcherScope})`))
    check(
      "fnref -g: the dispatcher is artificial, at line 0, and every location in it is line 0",
      dispatcherSp !== undefined &&
        dispatcherSp.includes("line: 0,") &&
        dispatcherSp.includes("DIFlagArtificial") &&
        dispatcherLocs.length > 0 &&
        dispatcherLocs.every((l) => l.includes("line: 0,")),
      [dispatcherSp ?? "no $ref DISubprogram", ...dispatcherLocs].join("\n")
    )
    if (HAS_LLVM_AS) {
      const as = spawnSync("llvm-as", [gLlPath, "-o", "/dev/null"], { encoding: "utf8" })
      check("fnref -g: the IR passes llvm-as", as.status === 0, shown(as))
    } else {
      skip("fnref -g: llvm-as is not installed")
    }

    const gExe = path.join(fnrefDir, "fnref_g")
    const gLinked = spawnNish([gSrc, "-g", "--link", gExe, "--profile", "debug"], {
      cwd: root,
      encoding: "utf8",
    })
    const gRan = gLinked.status === 0 ? spawnSync(gExe, { encoding: "utf8" }) : gLinked
    check("fnref -g: the debug build prints 6", gRan.status === 0 && gRan.stdout === "6\n", shown(gRan))
    if (gRan.status !== 0) {
      // Nothing to debug.
    } else if (has("gdb")) {
      // At the call, `h` prints as the function it holds and compares equal to
      // it; two steps from the call reach the member, the first stopping in the
      // dispatcher.
      const gdb = spawnSync(
        "gdb",
        [
          "-batch",
          "-nx",
          "-ex",
          "break fnref_g.ts:9",
          "-ex",
          "run",
          "-ex",
          "print h",
          "-ex",
          "print h == twice",
          "-ex",
          "step",
          "-ex",
          "frame",
          "-ex",
          "echo -- second step --\\n",
          "-ex",
          "step",
          "-ex",
          "frame",
          gExe,
        ],
        { encoding: "utf8", timeout: 60000 }
      )
      const said = `${gdb.stdout}${gdb.stderr}`
      check("fnref -g: gdb prints a reference as the function it holds", /\$1 = twice\b/.test(said), said)
      check("fnref -g: gdb compares a reference with a function", /\$2 = 1\b/.test(said), said)
      const [firstStop, secondStop] = said.split("-- second step --")
      check(
        "fnref -g: gdb's first step from the call stops in the dispatcher",
        secondStop !== undefined && /#0 .*\$ref\.[^ ]* \(/.test(firstStop),
        said
      )
      check(
        "fnref -g: gdb's second step reaches the member",
        secondStop !== undefined && /#0 .*\btwice \(/.test(secondStop),
        said
      )
    } else {
      skip("fnref -g: gdb is not installed")
    }
    if (gRan.status === 0 && has("lldb")) {
      const lldb = spawnSync(
        "lldb",
        [
          "--batch",
          "--no-lldbinit",
          "-o",
          "breakpoint set --file fnref_g.ts --line 9",
          "-o",
          "run",
          "-o",
          "frame variable h",
          gExe,
        ],
        { encoding: "utf8", timeout: 60000 }
      )
      const said = `${lldb.stdout}${lldb.stderr}`
      check(
        "fnref -g: lldb stops at the call's breakpoint",
        /stop reason = breakpoint/.test(said) && /fnref_g\.ts:9\b/.test(said),
        said
      )
      check("fnref -g: lldb prints a reference as the function it holds", /\bh = twice\b/.test(said), said)
    } else if (gRan.status === 0) {
      skip("fnref -g: lldb is not installed")
    }
  }

  // ---- WP93 S2: a set of more than eight is a masked table -----------------------
  //
  // `fnref_wide_table`'s dispatchers, twelve members returning `i32` and nine
  // returning nothing, load their member from a constant table at the tag under
  // a mask and make one indirect call (docs/wp93-closures.md, "S2"). The nine
  // returning a string keep their `switch`: each arm keeps its answer past an
  // arena mark, so it is more than a call the table could stand for. Then `pick(10)`'s tag, `op7`'s, has
  // 2^30 added to it in the speed IR: the mask must bring it back to `op7`, so
  // the binary prints what the unforged one does. Without the mask the load
  // reads 8 GiB past the table and the binary dies.
  if (dealtHere("fnref")) {
    const wideDir = path.join(buildDir, "fnref-wide")
    fs.mkdirSync(wideDir, { recursive: true })
    const golden = fs.readFileSync(path.join(casesDir, "fnref_wide_table.ll"), "utf8")
    const dispatchers = golden
      .split("\ndefine ")
      .filter((d) => d.startsWith("internal") && d.includes("@$ref."))
    const tabled = dispatchers.filter(
      (d) => /%tab\.i = and i32 %\$t, 15\n/.test(d) && !d.includes("switch i32")
    )
    const kept = dispatchers.filter((d) => d.includes("@nish_arena_keep(") && d.includes("switch i32 %$t"))
    check(
      "fnref_wide_table: the i32 and void sets index a table under a mask; the string set keeps its switch",
      dispatchers.length === 3 && tabled.length === 2 && kept.length === 1 && !kept[0].includes("%tab."),
      dispatchers.join("\ndefine ")
    )
    const ll = path.join(wideDir, "fnref_wide_table.ll")
    const emitted = spawnNish(
      [path.join(casesDir, "fnref_wide_table.ts"), "-o", ll, "--no-warn-performance"],
      {
        cwd: root,
        encoding: "utf8",
        timeout: 120000,
      }
    )
    const ir = emitted.status === 0 ? fs.readFileSync(ll, "utf8") : ""
    const table = /^@\$ref\.0\.fr1\.i32\.i32\.0\.tab = .*$/m.exec(ir)
    const slot = table === null ? -1 : table[0].split(", ").findIndex((s) => s.endsWith("@op7"))
    const call = /call i32 @\$ref\.0\.fr1\.i32\.i32\.0\(i32 (%\d+), i32 10\)/.exec(ir)
    if (slot > 0 && call !== null) {
      const forgedLl = path.join(wideDir, "fnref_wide_forged.ll")
      fs.writeFileSync(forgedLl, ir.replace(call[0], call[0].replace(call[1], String(2 ** 30 + slot))))
      const exe = path.join(wideDir, "fnref_wide_forged")
      const built = spawnSync(
        "bash",
        [
          path.join(root, "scripts", "build.sh"),
          forgedLl,
          path.join(root, "runtime", "runtime.c"),
          "-o",
          exe,
        ],
        { cwd: root, encoding: "utf8", timeout: 300000 }
      )
      const ran = built.status === 0 ? spawnSync(exe, { encoding: "utf8", timeout: 60000 }) : built
      const want = fs.readFileSync(path.join(casesDir, "fnref_wide_table.out"), "utf8")
      check(
        "fnref_wide_table: a tag 2^30 past the table reaches its member under the mask",
        ran.status === 0 && ran.stdout === want,
        shown(ran)
      )
    } else {
      check(
        "fnref_wide_table: the speed IR has `op7`'s slot and `pick(10)`'s call to forge",
        false,
        emitted.stderr + ir
      )
    }
    // On wasm32 the same set lowers to the same table: the IR masks the tag with
    // 15 and loads from `.tab`, and clang at -O0 (where the dispatcher is not
    // inlined into callers that pass a constant tag) keeps `i32.and` and one
    // `call_indirect` in the dispatcher's body.
    const wasmLl = path.join(wideDir, "fnref_wide_table.wasm32.ll")
    const wasmEmitted = spawnNish(
      [
        path.join(casesDir, "fnref_wide_table.ts"),
        "--target",
        "wasm32",
        "--no-warn-performance",
        "-o",
        wasmLl,
      ],
      { cwd: root, encoding: "utf8", timeout: 120000 }
    )
    const wasmIr = wasmEmitted.status === 0 ? fs.readFileSync(wasmLl, "utf8") : ""
    const wasmAsm =
      wasmIr === ""
        ? wasmEmitted
        : spawnSync(
            "clang",
            ["-O0", "-S", "-Wno-override-module", "--target=wasm32-wasi", wasmLl, "-o", "-"],
            {
              encoding: "utf8",
              maxBuffer: 64 * 1024 * 1024,
              timeout: 120000,
            }
          )
    const asmText = wasmAsm.status === 0 ? wasmAsm.stdout : ""
    const bodyAt = asmText.indexOf("\n$ref.0.fr1.i32.i32.0:")
    const body = bodyAt < 0 ? "" : asmText.slice(bodyAt, asmText.indexOf("end_function", bodyAt))
    check(
      "fnref_wide_table: on wasm32 the i32 set masks its tag and makes one call_indirect through its table",
      /^@\$ref\.0\.fr1\.i32\.i32\.0\.tab = internal unnamed_addr constant \[16 x /m.test(wasmIr) &&
        /%tab\.i = and i32 %\$t, 15\n/.test(wasmIr) &&
        /i32\.const\s+15\n/.test(body) &&
        /\bi32\.and\b/.test(body) &&
        body.includes("$ref.0.fr1.i32.i32.0.tab") &&
        (body.match(/call_indirect/g) ?? []).length === 1,
      wasmIr === "" ? shown(wasmEmitted) : body || shown(wasmAsm)
    )
  }
}

export const rejectConstRefusedInitializerSections = () => {
  // ---- A refused `const` is one diagnostic (#275) --------------------------------------
  // A `.err` is a substring match, so it cannot see a cascade after the line it
  // names. A `const` whose initializer is refused is declared as the error type,
  // and each case here uses one afterwards; the count is what says those uses
  // stayed silent rather than each reporting `Unknown identifier` or `Unknown function`.
  for (const name of picks("constRefused")
    ? [
        "reject_const_refused_initializer",
        "reject_rng_array_zero_fill",
        "reject_arrow_as_value",
        "reject_switch_clause_refused",
        "reject_switch_fallthrough_after",
        "reject_switch_fallthrough_held",
        "reject_switch_fallthrough_head",
        "reject_switch_fallthrough_loop",
        "reject_switch_fallthrough_narrow",
      ]
    : []) {
    if (only && !name.includes(only)) {
      continue
    }
    // A case renamed or deleted fails here rather than leaving the check empty.
    const r = caseCompile(name)
    if (r === null) {
      check(
        `${name}: the refusal is the only diagnostic, and the uses after it are silent`,
        false,
        "(no such case)"
      )
      continue
    }
    // The case's own compile: one summary line per error.
    const errors = String(r.stderr)
      .split("\n")
      .filter((l) => /:\d+:\d+: error: /.test(l))
    check(
      `${name}: the refusal is the only diagnostic, and the uses after it are silent`,
      r.status === 1 && errors.length === 1,
      String(r.stderr)
    )
  }

  // ---- The mistakes every type accepts wait for every other rule (src/checker/hygiene.ts) ---------
  // `reject_hygiene_held` has a type error and an unread local. The local's
  // finding is held until everything else passes, so the count is what says the
  // type error was reported alone; a `.err` substring could not.
  for (const name of picks("hygieneHeld") ? ["reject_hygiene_held"] : []) {
    if (only && !name.includes(only)) {
      continue
    }
    const r = caseCompile(name)
    const errors =
      r === null
        ? []
        : String(r.stderr)
            .split("\n")
            .filter((l) => /:\d+:\d+: error: /.test(l))
    check(
      `${name}: an unread local is not reported beside the type error that stops the program`,
      r !== null && r.status === 1 && errors.length === 1,
      r === null ? "(no such case)" : String(r.stderr)
    )
  }

  // ---- A handle case reports exactly its own refusals (WP53 H1.1) -----------------------
  // The same blind spot for the handle pass: each `.err` line names one refusal,
  // and the count says nothing else was found, so a check that starts firing
  // twice, or on a body it should skip (an arrow lifted out of its method), fails.
  for (const [name, count] of picks("handleRefusals")
    ? [
        ["reject_ffi_handle_arrow_using", 2],
        ["reject_ffi_handle_dispose_forms", 15],
        ["reject_ffi_handle_walk_forms", 8],
        ["reject_ffi_handle_walk_ctor_param", 6],
        ["reject_ffi_handle_walk_function_type", 2],
      ]
    : []) {
    if (only && !name.includes(only)) {
      continue
    }
    const r = caseCompile(name)
    const errors =
      r === null
        ? []
        : String(r.stderr)
            .split("\n")
            .filter((l) => /:\d+:\d+: error: /.test(l))
    check(
      `${name}: exactly ${count} refusals`,
      r !== null && r.status === 1 && errors.length === count,
      r === null ? "(no such case)" : String(r.stderr)
    )
  }

  // ---- A computed key cut short is one syntax error (#348) -------------------------------
  // The same blind spot for the parser: the literal skips the broken property to
  // its `,` and parses the next one, where abandoning the literal would report
  // every token after it.
  if (picks("computedSkip") && (!only || "reject_computed_skip".includes(only))) {
    const r = caseCompile("reject_computed_skip")
    const errors =
      r === null
        ? []
        : String(r.stderr)
            .split("\n")
            .filter((l) => /:\d+:\d+: (syntax )?error: /.test(l))
    check(
      "reject_computed_skip: the broken key is the only diagnostic, and the property after it parses",
      r !== null && r.status === 1 && errors.length === 1,
      r === null ? "(no such case)" : String(r.stderr)
    )
  }

  // ---- A refused variant is reported once, not once per reference (#800) ------------------
  // The case names each of its two bad unions three times. A union that failed is
  // resolved again at every reference, so the count is what says the variant was
  // refused at one of them only, in the text and in the `--json` a program reads.
  if (picks("refusedOnce") && (!only || "reject_union_narrow_refused_once".includes(only))) {
    const name = "reject_union_narrow_refused_once"
    const r = caseCompile(name)
    const errors =
      r === null
        ? []
        : String(r.stderr)
            .split("\n")
            .filter((l) => /:\d+:\d+: error: /.test(l))
    check(
      `${name}: NL2559 and NL2523 print once each`,
      r !== null && r.status === 1 && errors.length === 2,
      r === null ? "(no such case)" : String(r.stderr)
    )
    const json = spawnNish(
      [path.join("tests", "cases", `${name}.ts`), "--json", "-o", path.join(buildDir, `${name}.json.ll`)],
      { cwd: root, encoding: "utf8" }
    )
    const codes = `${json.stdout}${json.stderr}`
      .split("\n")
      .filter((line) => line.startsWith("{"))
      .map((line) => JSON.parse(line).code)
    check(
      `${name}: --json reports NL2559 and NL2523 once each`,
      json.status === 1 && codes.sort().join() === "NL2523,NL2559",
      `${json.stdout}${json.stderr}`
    )
  }
}

export const unsafeGetSetSections = () => {
  if (!picks("unsafeGetSet")) {
    return
  }
  // `nish:unsafe` under Node: `runtime/nish.mjs` answers the import and installs the
  // five functions, so `unsafe_get_set` and `unsafe_wrapping` run unmodified and must
  // print the `.out` the native round trip in section A is held to -- the wraps at
  // INT_MAX and INT_MIN included, at `i32` through `| 0` and `Math.imul` and at `i64`
  // through `BigInt.asIntN`.
  for (const name of ["unsafe_get_set", "unsafe_wrapping"]) {
    if (only && !name.includes(only) && !"nish:unsafe node".includes(only)) {
      continue
    }
    const want = fs.readFileSync(path.join(casesDir, `${name}.out`), "utf8")
    const run = runCaseUnderPrelude(name, [])
    check(
      `${name}: runs under runtime/nish.mjs and prints the native .out`,
      run.status === 0 && run.stdout === want,
      `--- native (.out)\n${want}--- node\n${shown(run)}`
    )
  }

  // ---- NL7003: a bare `number` warns ----------------------------------------------
  //
  // One warning per module of the root package that writes the type `number`, at the
  // first one, with the count and an edit for each. Silent where `number` is the
  // right word: an f64 build, every `--compat` build, a host module, a dependency
  // and the standard library.
  if (!only || "number_warning".includes(only)) {
    const file = path.join("tests", "cases", "number_warning.ts")
    const sentence = (count) =>
      `\`number\` is \`i32\` here, not JavaScript's double (${count} in this file); write \`i32\`, or \`f64\` for a fraction`
    const compileTo = (out, entry, extra = [], cwd = root) =>
      spawnNish([entry, "-o", out, ...extra], { cwd, encoding: "utf8" })
    const ll = (name) => path.join(buildDir, `number_warning_${name}.ll`)
    /** Each NL7003 line of a compile as `file:line:col count`. */
    const warnings = (r) =>
      r.stderr
        .split("\n")
        .map((line) =>
          /([^/]+:\d+:\d+): deprecation: (`number` is `i32` here.*\((\d+) in this file\).*)$/.exec(line)
        )
        .filter((m) => m !== null)
        .map((m) => `${m[1]} ${m[2] === sentence(m[3]) ? m[3] : m[2]}`)
    const says = (r, want) => r.status === 0 && warnings(r).sort().join("\n") === want.join("\n")
    /** Writes `files` into a fresh directory of the build and answers its path. */
    const planted = (name, files) => {
      const dir = path.join(buildDir, `number_warning_${name}`)
      fs.rmSync(dir, { recursive: true, force: true })
      for (const [at, text] of Object.entries(files)) {
        fs.mkdirSync(path.dirname(path.join(dir, at)), { recursive: true })
        fs.writeFileSync(path.join(dir, at), text)
      }
      return dir
    }

    const warned = compileTo(ll("plain"), file)
    check(
      "number_warning: three `number`s are one warning, at the first, and the compile exits 0",
      says(warned, ["number_warning.ts:5:17 3"]),
      shown(warned)
    )
    const json = compileTo(ll("json"), file, ["--json"])
    const lines = `${json.stdout}${json.stderr}`.split("\n").filter((line) => line.startsWith("{"))
    const parsed = lines.map((line) => JSON.parse(line)).filter((one) => one.code === "NL7003")
    check(
      "number_warning: --json reports it once as NL7003, severity deprecation, with an `i32` edit per site",
      json.status === 0 &&
        parsed.length === 1 &&
        parsed[0].severity === "deprecation" &&
        parsed[0].message === sentence(3) &&
        parsed[0].fix.map((edit) => `${edit.line}:${edit.column} ${edit.text}`).join() ===
          "5:17 i32,5:28 i32,8:17 i32",
      shown(json)
    )
    for (const args of [
      ["--number-mode", "f64"],
      ["--compat"],
      ["--compat=labels"],
      ["--compat", "--number-mode", "i32"],
      ["--compat=labels", "--number-mode", "i32"],
    ]) {
      const quiet = compileTo(ll("quiet"), file, args)
      check(`number_warning: ${args.join(" ")} compiles it and says nothing`, says(quiet, []), shown(quiet))
    }

    // The fix moves no instruction: the module is compiled from one path before and after.
    const fixDir = planted("fix", { "number_warning.ts": fs.readFileSync(path.join(root, file), "utf8") })
    const before = compileTo("before.ll", "number_warning.ts", [], fixDir)
    const fixed = spawnNish(["--fix", "number_warning.ts"], { cwd: fixDir, encoding: "utf8" })
    const after = compileTo("after.ll", "number_warning.ts", [], fixDir)
    const textOf = (name) => fs.readFileSync(path.join(fixDir, name), "utf8")
    check(
      "number_warning: --fix writes `i32` at all three, the next build says nothing and its IR is the same",
      says(before, ["number_warning.ts:5:17 3"]) &&
        fixed.status === 0 &&
        textOf("number_warning.ts").includes("(a: i32, b: i32): boolean") &&
        textOf("number_warning.ts").includes("counts: i32[]") &&
        says(after, []) &&
        textOf("before.ll") === textOf("after.ll"),
      `${shown(fixed)}\n${shown(after)}`
    )

    // Modules: each of the root package's own warns for itself, and a dependency's
    // and the standard library's do not. `nish/array` writes `number` on purpose.
    const modules = planted("modules", {
      "package.json": '{ "name": "app" }\n',
      "node_modules/dep/package.json": '{ "name": "dep", "main": "index.ts" }\n',
      "node_modules/dep/index.ts": "export const one = (): number => 1\n",
      "half.ts": "export const two = (): number => 2\n",
      "main.ts": [
        'import { map } from "nish/array"',
        'import { one } from "./node_modules/dep/index"',
        'import { two } from "./half"',
        "",
        "export const main = (): number => {",
        "  console.log(one())",
        "  console.log(map([two()], (x: i32): i32 => x).length)",
        "  return 0",
        "}",
        "",
      ].join("\n"),
    })
    const many = compileTo("out/", "main.ts", [], modules)
    check(
      "number_warning: each module of the root package warns for itself, a dependency's and std/'s say nothing",
      /: number\b/.test(fs.readFileSync(path.join(root, "std", "array.ts"), "utf8")) &&
        says(many, ["half.ts:1:24 1", "main.ts:5:25 1"]),
      shown(many)
    )
    const std = compileTo(ll("std"), path.join("std", "array.ts"), ["--allow-panics"])
    check("number_warning: a std/ module compiled as the entry says nothing", says(std, []), shown(std))

    // A host module is the page's own TypeScript, where `number` is right.
    // nish-function: a host module's exports are read as `export function`
    const host = planted("host", {
      "page.ts": "export function twice(x: number): number {\n  return x * 2\n}\n",
      "main.ts": 'import { twice } from "./page"\nexport const f = (): i32 => twice(2)\n',
    })
    const page = compileTo("main.ll", "main.ts", ["--target", "wasm32", "--host", "page.ts"], host)
    check("number_warning: a host module's `number` says nothing", says(page, []), shown(page))

    // A script's statements become `main` at the place of the first one, so the tree
    // reaches the `let` before the function above it; the warning still sits at the
    // first site in the file.
    const script = planted("script", {
      "script.ts":
        "console.log(1)\nconst same = (a: number): number => a\nlet w: number = 3\nconsole.log(same(w))\n",
    })
    const top = compileTo("script.ll", "script.ts", [], script)
    check(
      "number_warning: a script's warning is at the first `number` of the file and counts every one",
      says(top, ["script.ts:2:18 3"]),
      shown(top)
    )

    // `tsc` refuses a type parameter named `number`. Writing `i32` for its uses would
    // leave the parameter nothing to be inferred from, so `--fix` stays out of it.
    const shadow = planted("shadow", {
      "shadow.ts":
        "const same = <number>(x: number): number => x\nexport const f = (n: number): i32 => same(n)\n",
    })
    const own = compileTo("shadow.ll", "shadow.ts", [], shadow)
    check(
      "number_warning: a declaration with a type parameter named `number` is left out of the count and the edits",
      says(own, ["shadow.ts:2:22 1"]),
      shown(own)
    )
  }

  // ---- NL9032: an import that can break memory warns -----------------------------
  //
  // One warning per `import` statement of the root package that names one of the six
  // functions of `nish:unsafe` that can break memory, at the statement and on by
  // default. The four that cannot, a dependency's import and the standard library's
  // are silent, and what refuses is still `--deny unsafe`.
  const importCases = [
    "unsafe_import_warns",
    "perf_unsafe_import",
    "unsafe_import_quiet",
    "caps_dep_unsafe_import",
  ]
  if (!only || importCases.some((name) => name.includes(only))) {
    const compileTo = (out, file, extra = []) =>
      spawnNish([file, "-o", out, ...extra], { cwd: root, encoding: "utf8" })
    const run = (file, extra) =>
      compileTo(path.join(buildDir, `unsafe_import_${path.basename(file, ".ts")}.ll`), file, extra)
    const ofCase = (name, extra) => run(path.join("tests", "cases", `${name}.ts`), extra)
    const reads = "nothing checks its index, so a wrong one reads memory the array does not own"
    const getWarning = `performance: \`uncheckedGet\` is unsafe: ${reads}`
    /** Each NL9032 line of a compile as `line:col sentence`; no other rule's sentence says "is unsafe: nothing checks". */
    const warnings = (r) =>
      r.stderr
        .split("\n")
        .map((line) => /:(\d+:\d+): (performance: .*` is unsafe: nothing checks .*)$/.exec(line))
        .filter((m) => m !== null)
        .map((m) => `${m[1]} ${m[2]}`)
    const says = (r, want) => r.status === 0 && warnings(r).join("\n") === want.join("\n")

    const warned = ofCase("unsafe_import_warns")
    check(
      "unsafe_import_warns: an import of uncheckedGet warns once, at the import, and the compile exits 0",
      says(warned, [`4:1 ${getWarning}`]),
      shown(warned)
    )
    const json = ofCase("unsafe_import_warns", ["--json"])
    const lines = `${json.stdout}${json.stderr}`.split("\n").filter((line) => line.startsWith("{"))
    const parsed = lines.length === 1 ? JSON.parse(lines[0]) : {}
    check(
      "unsafe_import_warns: --json reports it as NL9032, severity performance",
      json.status === 0 && parsed.code === "NL9032" && parsed.severity === "performance" && parsed.line === 4,
      shown(json)
    )
    const hushed = ofCase("unsafe_import_warns", ["--no-warn-performance"])
    check("unsafe_import_warns: --no-warn-performance silences it", says(hushed, []), shown(hushed))

    /** Compiles a program that only imports `names`: the ones Node has no definition of cannot be a case, which runs there too. */
    const importing = (name, names) => {
      const file = path.join(buildDir, `unsafe_import_${name}.ts`)
      fs.writeFileSync(
        file,
        `import { ${names} } from "nish:unsafe"\n\nexport const main = (): i32 => {\n  return 0\n}\n`
      )
      return compileTo(path.join(buildDir, `unsafe_import_${name}.ll`), file)
    }

    // The renamed, mixed and repeated imports: the exported name, once each, and
    // never a wrapping function beside it.
    const shapes = ofCase("perf_unsafe_import")
    check(
      "perf_unsafe_import: one warning per import statement, naming each memory function it takes once and by its exported name",
      says(shapes, [
        `7:1 ${getWarning}; \`uncheckedSet\` is unsafe: nothing checks its index, so a wrong one writes memory the array does not own`,
        `9:1 ${getWarning}`,
      ]),
      shown(shapes)
    )
    const copies = importing("copies", "readCString, readStruct, readCBytes, writeCBytes")
    check(
      "perf_unsafe_import: one import of the four functions that copy C memory says what can go wrong with each",
      says(copies, [
        "1:1 performance: `readCString` is unsafe: nothing checks that its pointer is to text a `NUL` ends, so a wrong one reads memory the text does not own; " +
          "`readStruct` is unsafe: nothing checks that its pointer is to a whole struct, so a wrong one reads memory the struct does not own; " +
          "`readCBytes` is unsafe: nothing checks that its count of bytes is at its pointer, so a wrong one reads memory the buffer does not own; " +
          "`writeCBytes` is unsafe: nothing checks that its bytes fit at its pointer, so a wrong one writes memory the buffer does not own",
      ]),
      shown(copies)
    )
    const quiet = ofCase("unsafe_import_quiet")
    check(
      "unsafe_import_quiet: an import of only the wrapping functions does not warn",
      says(quiet, []),
      shown(quiet)
    )
    const errno = importing("errno", "cErrno")
    check("unsafe_import_quiet: an import of cErrno does not warn", says(errno, []), shown(errno))

    // The warning refuses nothing and replaces no refusal.
    for (const name of ["unsafe_import_warns", "unsafe_wrapping"]) {
      const denied = ofCase(name, ["--deny", "unsafe"])
      check(
        `${name}: --deny unsafe still refuses the call`,
        denied.status === 1 && denied.stderr.includes("unsafe") && warnings(denied).length === 0,
        shown(denied)
      )
    }

    const linkOut = path.join(buildDir, "unsafe_import_dep")
    fs.mkdirSync(linkOut, { recursive: true })
    const dep = compileTo(`${linkOut}/`, path.join("tests", "link", "caps_dep_unsafe_import", "main.ts"))
    check(
      "caps_dep_unsafe_import: an import in each module of the root package warns and the granted dependency's does not",
      dep.status === 0 &&
        warnings(dep).length === 2 &&
        ["main.ts:5:1", "last.ts:2:1"].every((at) =>
          dep.stderr.includes(`caps_dep_unsafe_import/${at}: ${getWarning}`)
        ),
      shown(dep)
    )

    // `std/compress/checksum.ts` imports `uncheckedGet`: silent as the entry too,
    // where its module is in the root package by name and the library by place.
    const std = path.join("std", "compress", "checksum.ts")
    const entry = run(std, ["--allow-panics"])
    check(
      "unsafe_import_warns: a std/ module that imports uncheckedGet is silent, compiled as the entry",
      /import \{[^}]*\buncheckedGet\b[^}]*\} from "nish:unsafe"/.test(
        fs.readFileSync(path.join(root, std), "utf8")
      ) && says(entry, []),
      shown(entry)
    )

    // The words an editor shows, on both declarations of each function: the global
    // and the one in `declare module "nish:unsafe"` that an import resolves to.
    const memory = ["uncheckedGet", "uncheckedSet", "readCString", "readStruct", "readCBytes", "writeCBytes"]
    const dts = fs.readFileSync(path.join(root, "runtime", "nish.d.ts"), "utf8").split("\n")
    /** The first paragraph of the doc comment over each declaration of `name`. */
    const openings = (name) => {
      const declares = new RegExp(`^\\s*(?:declare|export) function ${name}\\b`)
      return dts.flatMap((line, at) =>
        declares.test(line)
          ? [
              dts
                .slice(dts.lastIndexOf(line.startsWith(" ") ? "  /**" : "/**", at) + 1, at)
                .join("\n")
                .split(/\n\s*\*\s*\n/)[0]
                .replace(/^\s*\* ?/gm, "")
                .replace(/\s+/g, " "),
            ]
          : []
      )
    }
    // The reference shows that paragraph on the function's card, so no two are alike.
    const everyOpening = memory.map((name) => openings(name)[0])
    const unmarked = memory.filter((name) => {
      const opens = openings(name)
      return (
        opens.length !== 2 ||
        !opens[0].startsWith("Unsafe: ") ||
        opens[0] !== opens[1] ||
        everyOpening.filter((opening) => opening === opens[0]).length !== 1
      )
    })
    check(
      'unsafe_import_warns: both declarations of each memory function in runtime/nish.d.ts open with one "Unsafe:" paragraph of its own',
      unmarked.length === 0,
      `not so: ${unmarked.join(", ")}`
    )

    // Every page that names the module says what importing it does, and so does
    // every passage that calls the import an opt-in. The two references also explain
    // unrelated warnings, so there it is the code that shows the rule is stated.
    const pages = ["docs/guide", "skills"].flatMap((dir) =>
      fs
        .readdirSync(path.join(root, dir), { recursive: true })
        .map((file) => path.join(dir, String(file)))
        .filter((file) => file.endsWith(".md"))
    )
    const references = ["docs/LANGUAGE.md", "docs/AI.md"]
    const read = (file) => ({ file, text: fs.readFileSync(path.join(root, file), "utf8") })
    const naming = [...pages, ...references].map(read).filter(({ text }) => text.includes("nish:unsafe"))
    const mute = naming.filter(({ file, text }) => {
      const paragraphs = text.split(/\n\s*\n/)
      return !paragraphs.some(
        (p) =>
          /\bimport/i.test(p) &&
          /\bwarns?\b/.test(p) &&
          (references.includes(file)
            ? p.includes("NL9032")
            : /unsafe|`(?:unchecked|read|write|cErrno)/.test(p))
      )
    })
    check(
      "unsafe_import_warns: every guide, skill and reference page that names nish:unsafe says its import warns",
      naming.length > 2 && mute.length === 0,
      `silent about it: ${mute.map(({ file }) => file).join(", ")}`
    )
    // One passage is one paragraph, bullet or table row.
    const optIns = naming.flatMap(({ file, text }) =>
      text
        .split(/\n\s*\n|\n(?=\s*(?:[-*] |\|))/)
        .filter((p) => p.includes("nish:unsafe") && /\bopt(?:s|ed)?[- ]in\b/i.test(p))
        .map((p) => ({ file, p }))
    )
    const unsaid = optIns.filter(({ p }) => !/\bwarns?\b/.test(p))
    check(
      "unsafe_import_warns: every passage that calls the nish:unsafe import an opt-in says it warns",
      optIns.length > 4 && unsaid.length === 0,
      unsaid.map(({ file, p }) => `${file}: ${p.trim().slice(0, 80)}`).join("; ")
    )
  }

  // ---- small_signed_prelude: toI8 and toI16 under Node ---------------------------
  //
  // An `i64` or `u64` is a BigInt under `runtime/nish.mjs`, where a conversion wraps
  // it as the native one does; a number clamps, and NaN is 0. #2793.
  if (!only || "small_signed_prelude".includes(only)) {
    const probe =
      "process.stdout.write([toI8(300n), toI8(-1n), toI8(-129n), toI16(40000n), toI16(-1n), " +
      "toI8(300), toI8(-300), toI8(NaN), toI16(40000), toI16(-40000)].join(' '))"
    const ran = spawnSync("node", ["--import", path.join(root, "runtime", "nish.mjs"), "-e", probe], {
      cwd: root,
      encoding: "utf8",
    })
    check(
      "small_signed_prelude: under runtime/nish.mjs toI8 and toI16 wrap a BigInt and clamp a number",
      ran.status === 0 && ran.stdout === "44 -1 127 -25536 -1 127 -128 0 32767 -32768",
      shown(ran)
    )
    // The hint names two ways out, and each one compiles: a guard never proves an
    // `i8` or `i16` operation, the same sum in `i32` is proven from 0 up, and
    // where an operand may be negative `wrappingAdd` on the `i32`s is no site.
    const hintDir = path.join(buildDir, "small_signed_prelude")
    fs.rmSync(hintDir, { recursive: true, force: true })
    fs.mkdirSync(hintDir, { recursive: true })
    const guard = "  if (x < 0 || x > 60 || y < 0 || y > 60) {\n    return toI8(0)\n  }\n"
    const build = (name, body, imports = "") => {
      const file = path.join(hintDir, `${name}.ts`)
      fs.writeFileSync(file, `${imports}export const add = (a: i8, b: i8): i8 => {\n${body}}\n`)
      // strict: the hint is the default build's, so this one takes no `--allow-panics`.
      return spawnSync(NISH, [file, "-o", path.join(hintDir, `${name}.ll`)], { encoding: "utf8" })
    }
    const inI8 = build("narrow", `  const x = a\n  const y = b\n${guard}  return x + y\n`)
    const inI32 = build("wide", `  const x = toI32(a)\n  const y = toI32(b)\n${guard}  return toI8(x + y)\n`)
    const wrapped = build(
      "wrapped",
      "  return toI8(wrappingAdd(toI32(a), toI32(b)))\n",
      'import { wrappingAdd } from "nish:unsafe"\n'
    )
    check(
      "small_signed_prelude: a guarded i8 sum is refused with the hint to compute in i32, and both sums the hint describes compile",
      inI8.status === 1 &&
        inI8.stderr.includes(
          "no `i8` operation is ever proven, so compute in `i32` and convert the result with `toI8`, which keeps its low bits: a guard that holds each `i32` between 0 and a limit proves the operation, and where one may be negative, `wrappingAdd(x, y)` from `nish:unsafe` is exact on widened `i8`s"
        ) &&
        inI32.status === 0 &&
        wrapped.status === 0,
      `${shown(inI8)}\n${shown(inI32)}\n${shown(wrapped)}`
    )
  }
}

export const arenaUsingExitPathsSections = () => {
  if (!picks("arenaUsingExitPaths")) {
    return
  }
  // #224: a `nish/threads` program prints the same under Node, through the path
  // docs/RUN_UNDER_NODE.md documents, as it does natively. The std bodies are the
  // sequential meaning and are what Node runs, so a reduce whose blocking used
  // `i64` threw there (a BigInt meets a number) while the native build was right.
  // Node's stdout is compared with `expected.out`, which the link loop above holds
  // the native binary to, and the specifier is the one a program writes:
  // `nish/threads`, answered by `runtime/nish.mjs`'s resolve hook.
  //
  // WP29 P2 adds the scope's four programs. Under Node a task runs at its spawn
  // and stores its answer there, and natively when its scope joins; the checker
  // refuses a program that reads a destination, or writes what a task may read,
  // before the scope's block ends, so every scope program prints the same both
  // ways (docs/RUN_UNDER_NODE.md). `using` needs `--js-explicit-resource-management` on
  // Node 22, where the flag is otherwise harmless, and is native from Node 24.
  //
  // WP29 P3 adds the lock's five. Under Node the tasks' critical sections run
  // in spawn order, one of the orders the native threads can run them in, and
  // each program's guarded updates commute exactly (integer counts, a histogram,
  // a running total), so the totals print the same both ways.
  // `thread_mutex_scalar` also proves a store to `g.value` itself reaches the
  // `Mutex` under Node. `thread_mutex_or_return` is native only, because
  // `orReturn` throws under Node (docs/RUN_UNDER_NODE.md).
  //
  // And the channel's four. Under Node every sender runs at its spawn, before the
  // one receiver (C6), so the receiver walks everything they sent; natively it
  // waits for them on another thread. Each prints only what the interleaving of
  // two senders cannot change: counts and integer sums.
  //
  // `arena_using_exit_paths` is the `using a = arena()` program: its block's
  // disposal does nothing under Node and `Arena.*` answers zero there, so the
  // lines it prints, each of which ends with how far the arena moved, are the
  // native ones exactly when every exit released.
  //
  // And the two of #564/#567 and the private-write rule: `thread_task_private`,
  // whose tasks and map body fill arrays only they reach, each zeroed with
  // `fill` because `new Array(n)` is holes under Node; and
  // `thread_channel_ctor_reads`, whose channel-holding constructor reads and
  // updates its own fields. Neither writes anything another task can read, so
  // spawn order and join order print the same. `thread_scope_region_fresh_object`
  // writes an object of its own between a spawn and the join, and
  // `thread_scope_region_kept_own` builds objects whose constructors keep what
  // they are handed there, writing nothing of the task's.
  // `thread_scope_region_own_handoff` hands the task's argument to a function
  // that returns a fresh object of its own, and to a method that writes a fresh
  // counter from it: neither keeps the task's memory where a write reaches it.
  // `thread_scope_region_map_set`, `thread_scope_region_map_get_or_insert` and
  // `thread_scope_region_set_add` fill a `Map` or a `Set` of their own there,
  // whose methods write the table and nothing of the task's.
  // `thread_scope_region_own_tables` walks, memoises and indexes tables of its
  // own, and `thread_scope_region_read_back` writes through what it reads back
  // out of its own containers, each a fresh object it made.
  // `thread_scope_region_param_lookup` looks a key up in its argument's table.
  // `thread_scope_task_map_reads` has two tasks read one `Map` and one `Set`,
  // and `par_map_table_reads` has a parallel map's body read them.
  // `par_map_read_into` and `par_map_read_into_keys` read a `Map` and a `Set`
  // through the element while `dst` shares their value or key type, and
  // `par_map_read_capture` reads a captured `Map` beside a `dst` parameter:
  // a table's own arrays are private to it, so neither is `dst`.
  // `thread_task_own_writes` has tasks write only what they made: a holder poked
  // through a method, a `Map` and a `Set`, an object's array fields, an array
  // handed back by a helper returning its argument, and an array under a second
  // declarator. `par_map_captured_strings` has a body build a literal of a
  // captured string and drop it.
  //
  // And the forms that answer a new array, `par_map_new` and `par_from`, and the
  // two capture programs, whose bodies read their function's `const` locals:
  // Node's arrows close over them, and natively each one travels as a parameter,
  // so the same values print both ways. `par_map_vector` is the scramble of
  // bench/par-regions.ts over a map, the program the check below vectorises.
  // `par_into_fresh_pipeline` and `par_into_fresh_object` (#612) read a
  // `parallelMap` result, a config object and a `const self = this` beside a
  // fresh `dst` nothing was handed before the call; `par_into_fresh_reads`
  // indexes, fills and walks that `dst` first.
  //
  // `thread_scope_libc_named_tasks` (#610) names its tasks `read`, `write` and
  // `free`, and its map body `close`: each task stores only its own answer, so
  // spawn order and join order print the same.
  // `thread_no_strict_hidden_task` (#618) is a private `read` handed to two
  // spawns under `--no-strict-exports`: hidden, so `@read$`, and accepted.
  // `thread_private_prefixed_names` holds private `_` and `napi_` names, spelled
  // apart and accepted, whose tasks store only their own answers.
  //
  // And the task forms: `thread_task_arrow`, whose arrow tasks read their
  // function's `const` locals, which Node's arrows close over and natively each
  // travel in the task's payload; `thread_task_void`, whose tasks have no
  // destination and update a lock's data or send on a channel; and
  // `std_random`, whose generators answer the same bits both ways because
  // `nish:unsafe` names every wrap.
  //
  // And the atomics: `thread_atomic_tasks`, whose named, arrow and void tasks
  // update one `AtomicI32` and one `AtomicI64` with commuting operations and a
  // `compareExchange` loop, and `par_atomic`, whose four data-parallel bodies
  // each make an atomic update their one shared write, and their array twins
  // `thread_atomic_array` and `par_atomic_array`, which update elements of one
  // `AtomicI32Array` and one `AtomicI64Array`. Every update commutes,
  // so spawn order, iteration order and the pool's threads print the same.
  // `thread_sibling_disjoint_mutex`, `_mutex_types` and `_atomics` are the
  // sibling scopes of one `using` whose tasks reach locks or atomics each made
  // in a `const` of its own, of one type or of two, which share nothing.
  //
  // And copy-at-join: `thread_task_string`, whose tasks answer strings and
  // scalar arrays; `par_map_string`, whose data-parallel bodies do; and
  // `thread_channel_string` and `thread_mutex_string`, which send strings on
  // channels and store them through guards; `thread_mutex_null_store`, whose
  // guards store `null` over those copies and read the empty slots back through
  // `?.`; and `thread_adopt_lifetime`, whose
  // answers the caller adopts and then releases. Each reads what crossed after
  // `churn()`, and prints only what every task order agrees on.
  //
  // And the frames that free a map's result: `par_map_reclaim`, whose helper
  // functions and `using` block give each map back, `mem_using_arena_map`,
  // whose blocks free a map of numbers and one of strings and fill an outer
  // array of numbers, and
  // `par_map_reclaim_escapes`, whose results are returned, stored into a field
  // and into an outer array, captured by a later task, answered as strings and
  // as `string[][]`, chosen by a ternary, pushed, put in a `Map` or a `Set`,
  // sent on a channel, stored through a mutex guard, handed to a callee that
  // keeps them, aliased, and carried into the next iteration, each read after
  // `churn()`; and `par_map_reclaim_strings`, whose frames hand a string map's
  // result to a `string[]` callee that keeps it by a field, a return, a map's
  // body, a push, a `Map`, `new`, a constructor's `this`, a second declarator,
  // an alias, a relay or a `string[][]`, each read after `churn()`. And the
  // frames that spawn into a scope: `thread_scope_reclaim`, which gives back what
  // its frames, passes and `using` block spawned, and
  // `thread_scope_reclaim_escapes`, whose spawned arrays are stored into a field,
  // returned, pushed, put in a `Map`, passed to `new`, handed out by a
  // constructor's `this`, relayed, answered by the task, captured, spawned
  // through a second declarator, aliased, or spawned onto an outer scope from a
  // loop's passes, each read after `churn()`.
  for (const name of [
    "arena_using_exit_paths",
    "par_map",
    "par_reduce",
    "par_map_new",
    "par_from",
    "par_capture",
    "par_capture_large",
    "par_into_fresh_object",
    "par_into_fresh_pipeline",
    "par_into_fresh_reads",
    "par_map_vector",
    "thread_scope_basic",
    "thread_scope_exit_paths",
    "thread_scope_many_arrays",
    "thread_scope_nested_arena",
    "thread_mutex_counter",
    "thread_mutex_exit_paths",
    "thread_mutex_histogram",
    "thread_mutex_contended",
    "thread_mutex_scalar",
    "thread_mutex_using_mixed",
    "thread_mutex_helper",
    "thread_channel_pipeline",
    "thread_channel_two_producers",
    "thread_channel_parent_drain",
    "thread_channel_exit_paths",
    "thread_task_private",
    "thread_channel_ctor_reads",
    "thread_scope_region_fresh_object",
    "thread_scope_region_kept_own",
    "thread_scope_region_own_handoff",
    "thread_scope_region_map_set",
    "thread_scope_region_map_get_or_insert",
    "thread_scope_region_set_add",
    "thread_scope_region_own_tables",
    "thread_scope_region_read_back",
    "thread_scope_region_param_lookup",
    "thread_scope_task_map_reads",
    "par_map_table_reads",
    "par_map_read_into",
    "par_map_read_into_keys",
    "par_map_read_capture",
    "thread_task_own_writes",
    "par_map_captured_strings",
    "thread_scope_libc_named_tasks",
    "thread_no_strict_hidden_task",
    "thread_private_prefixed_names",
    "thread_task_arrow",
    "thread_task_void",
    "thread_atomic_tasks",
    "thread_atomic_unreached",
    "thread_atomic_array",
    "thread_sibling_disjoint_mutex",
    "thread_sibling_disjoint_mutex_types",
    "thread_sibling_disjoint_atomics",
    "par_atomic",
    "par_atomic_array",
    "thread_task_string",
    "par_map_string",
    "thread_channel_string",
    "thread_mutex_string",
    "thread_mutex_null_store",
    "thread_adopt_lifetime",
    "par_map_reclaim",
    "par_map_reclaim_escapes",
    "par_map_reclaim_strings",
    "thread_scope_reclaim",
    "thread_scope_reclaim_escapes",
    "mem_using_arena_map",
    "std_random",
  ]) {
    if (only && !name.includes(only) && !"threads-under-node".includes(only)) {
      continue
    }
    const entry = path.join(linkDir, name, "main.ts")
    const fixture = fs.existsSync(entry)
    const run = fixture ? runFixtureUnderNode(entry, "utf8") : null
    const want = fixture ? fs.readFileSync(path.join(linkDir, name, "expected.out"), "utf8") : ""
    check(
      `link/${name}: nish/threads-under-node prints what the native binary prints`,
      run !== null && run.status === 0 && run.stdout === want,
      run === null
        ? `no such fixture: tests/link/${name}`
        : `exit ${run.status}\n--- native (expected.out)\n${want}--- node\n${run.stdout}${run.stderr}`
    )
  }
}

export const rangeExportSections = () => {
  if (!picks("rangeExport")) {
    return
  }
  // WP15 §2.4, the build-mode rule (`hostVisible` in `src/checker/visibility.ts`). A
  // `--link` build with no sidecar, no wasm and no C function declared is its own
  // final link, so an exported function takes the facts its call sites prove:
  // `tests/link/range_export` is AWFY Permute as an exported class, and its
  // `Permute.swap` carries no check. Every host-facing mode builds the same class
  // and keeps both checks. The `tests/link/` loop above has already built and run
  // the modes that link natively; the wasm and IR-only modes are built here, and
  // their IR is read whether or not a link was possible.
  if (!only || "range_export".includes(only) || only.startsWith("range_export") || "wasi".includes(only)) {
    const swapChecks = (file) =>
      fs.existsSync(file) ? panicCount(fs.readFileSync(file, "utf8"), "Permute\\.swap") : -1
    for (const [name, count, mode] of [
      ["range_export", 0, "`--link`, closed world"],
      ["range_export_header", 2, "`--emit-header`"],
      ["range_export_napi", 2, "`--emit-napi`"],
      ["range_export_napi_async", 2, "`--emit-napi-async`"],
      ["range_export_dts", 2, "`--emit-dts`"],
      ["range_export_foreign", 2, "a `declare function`"],
    ]) {
      const ll = path.join(buildDir, "link", name, "permute.ll")
      if (!fs.existsSync(ll)) {
        continue
      }
      const got = swapChecks(ll)
      check(
        `link/${name}: ${mode} leaves \`Permute.swap\` ${count} bounds check${count === 1 ? "" : "s"}`,
        got === count,
        `found ${got}`
      )
    }
    // Closed is not a licence: `pick`'s two call sites, in another module, are
    // joined, one proves nothing, and the link loop has seen the second panic.
    const unproven = path.join(buildDir, "link", "range_export_unproven", "pick.ll")
    if (fs.existsSync(unproven)) {
      const got = panicCount(fs.readFileSync(unproven, "utf8"), "pick")
      check(
        "link/range_export_unproven: a call site that proves nothing leaves `pick` 1 bounds check",
        got === 1,
        `found ${got}`
      )
    }
    const entry = path.join(linkDir, "range_export", "main.ts")
    const built = (name, args) => {
      const dir = path.join(buildDir, "range_export_modes", name)
      fs.rmSync(dir, { recursive: true, force: true })
      const r = spawnNish([entry, "-o", `${dir}${path.sep}`, ...args], { cwd: root, encoding: "utf8" })
      return { dir, status: r.status, stderr: r.stderr, checks: swapChecks(path.join(dir, "permute.ll")) }
    }
    // IR only: a host links the modules. Linked here with the runtime alone, the
    // program still runs as the executable does.
    const irOnly = built("ir_only", [])
    check(
      "range_export: `-o` without `--link` leaves `Permute.swap` 2 bounds checks",
      irOnly.checks === 2,
      `found ${irOnly.checks}\n${irOnly.stderr}`
    )
    if (has("clang") && irOnly.status === 0) {
      const exe = path.join(irOnly.dir, "app")
      const lls = fs
        .readdirSync(irOnly.dir)
        .filter((f) => f.endsWith(".ll"))
        .map((f) => path.join(irOnly.dir, f))
      const cc = spawnSync("clang", ["-Wno-override-module", "-O2", ...lls, ...RUNTIME_C, "-lm", "-o", exe], {
        cwd: root,
        encoding: "utf8",
      })
      const run = cc.status === 0 ? spawnSync(exe, { encoding: "utf8" }) : null
      check(
        "range_export: the IR-only build, linked by hand, prints `true` and 8660",
        run !== null && run.status === 0 && run.stdout === "true\n8660\n",
        run ? `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}` : cc.stderr
      )
    }
    // wasm: a host instantiates the module and calls its exports. The link needs
    // a WASI sysroot, and the IR is written before it is attempted.
    const wasi = built("wasi", [
      "--link",
      path.join(buildDir, "range_export_modes", "wasi.wasm"),
      "--profile",
      "wasi",
    ])
    check(
      "range_export: `--profile wasi` leaves `Permute.swap` 2 bounds checks",
      wasi.checks === 2,
      `found ${wasi.checks}\n${wasi.stderr}`
    )
    const wasm = path.join(buildDir, "range_export_modes", "wasi.wasm")
    if (wasi.status === 0 && fs.existsSync(wasm)) {
      const run = spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", wasm], {
        cwd: root,
        encoding: "utf8",
      })
      check(
        "range_export: the `--profile wasi` module prints `true` and 8660 under Node's WASI",
        run.status === 0 && run.stdout === "true\n8660\n",
        `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}`
      )
    } else if (WASI_SYSROOT && has("wasm-ld")) {
      check(
        `range_export: \`--profile wasi\` links against the sysroot at ${WASI_SYSROOT}`,
        false,
        wasi.stderr
      )
    } else {
      skip("skipped: range_export: `--profile wasi` did not link (no WASI sysroot), so its module is not run")
    }
    // The same with a wasm triple and the default profile: whatever the link
    // makes of it, the IR was written for a wasm host.
    const target = built("wasm_target", [
      "--link",
      path.join(buildDir, "range_export_modes", "wasm_target.app"),
      "--target",
      "wasm32-unknown-unknown",
    ])
    check(
      "range_export: `--target wasm32-unknown-unknown` leaves `Permute.swap` 2 bounds checks",
      target.checks === 2,
      `found ${target.checks}\n${target.stderr}`
    )
  }
  // WP15 §2.4: an exit fact (#2223) never crosses a module. `inRange` in
  // `tests/link/range_exit_export/fits.ts` leaves `0 <= i < xs.length` on every
  // return that answers true, but it is exported and lives in another module, so
  // `pick` in `main.ts` takes nothing from it and keeps its check. Removing the
  // exported/own-module guards in `takesExitFacts` (src/analysis/ranges.ts) drops it to 0.
  if (!only || "range_exit_export".includes(only) || only.startsWith("range_exit_export")) {
    const ir = path.join(buildDir, "link", "range_exit_export", "main.ll")
    const got = fs.existsSync(ir) ? panicCount(fs.readFileSync(ir, "utf8"), "pick") : -1
    check(
      "link/range_exit_export: an exported callee in another module gives `pick` no exit fact, so it keeps 1 bounds check",
      got === 1,
      got === -1 ? `${ir} was not built` : `found ${got}`
    )
  }
}

export const ctorEmptyInitSections = () => {
  if (!picks("ctorEmptyInit")) {
    return
  }
  // ---- #740: a constructor's prologue writes `this` ------------------------------------
  // The field initialisers are stored outside the written body, so an empty
  // constructor's `this` is written, while a method that only reads it, and an
  // empty constructor with nothing to store, keep `readonly`. The golden pins the
  // whole text; these name the three attributes the fix is about.
  if (!only || "ctor_empty_init".includes(only) || "codegen".includes(only)) {
    const ll = fs.readFileSync(path.join(casesDir, "ctor_empty_init_basic.ll"), "utf8")
    const thisOf = (fn) => {
      const line = ll.split("\n").find((l) => l.startsWith("define ") && l.includes(`@${fn}(`))
      return line === undefined ? null : line.slice(line.indexOf("("), line.indexOf("%this"))
    }
    const ctor = thisOf("Dn.constructor")
    check(
      "#740: an empty constructor with field initialisers does not mark `this` readonly",
      ctor !== null && !ctor.includes("readonly"),
      ctor
    )
    const method = thisOf("Dn.scaled")
    check(
      "#740: a method that only reads `this` keeps it readonly",
      method !== null && method.includes("readonly"),
      method
    )
    const bare = thisOf("Bare.constructor")
    check(
      "#740: an empty constructor with no initialiser keeps `this` readonly",
      bare !== null && bare.includes("readonly"),
      bare
    )
  }
}

export const fnrefEscapeJoinHeapSections = () => {
  if (!picks("fnrefEscapeJoinHeap")) {
    return
  }
  // --- WP93 S1: NL2736's skip for a heap argument changes no allocation ---
  // A call through a set mixing a member that keeps `p` with one that does not
  // is admitted when `p` is a field or element read (`fnref_escape_join_heap`).
  // The skip is sound only if it moves nothing: the program's allocations
  // (every `alloca` of a struct and every runtime allocation call) are the same
  // as the program that calls the keeping member directly, by name.
  if (!only || "fnref_escape_join_heap".includes(only)) {
    const dir = path.join(buildDir, "fnref_escape_join_heap.allocations")
    fs.mkdirSync(dir, { recursive: true })
    const source = fs.readFileSync(path.join(casesDir, "fnref_escape_join_heap.ts"), "utf8")
    const through = "uses[i % 2](h.p, k)"
    const throughElement = "uses[i % 2](ps[i % 2], k)"
    const emit = (label, text) => {
      const ts = path.join(dir, `${label}.ts`)
      const ll = path.join(dir, `${label}.ll`)
      fs.writeFileSync(ts, text)
      const built = spawnNish([ts, "-o", ll], { cwd: root, encoding: "utf8", timeout: 120000 })
      return built.status === 0 ? fs.readFileSync(ll, "utf8") : `failed: ${shown(built)}`
    }
    const allocations = (ir) =>
      [...ir.matchAll(/alloca %struct\.\w+\b(?!\*)|call [^@\n]*@nish_alloc\w*/g)]
        .map((m) => m[0])
        .sort()
        .join("\n")
    const set = emit("through_set", source)
    const direct = emit(
      "direct",
      source
        .replace(through, "keepIt(h.p, k)")
        .replace(throughElement, "keepIt(ps[i % 2], k)")
        .replace("const uses: Use[]", "const _uses: Use[]")
    )
    check(
      "fnref_escape_join_heap: a field or element argument through the mixed set allocates what the direct call does",
      source.includes(through) &&
        source.includes(throughElement) &&
        !set.startsWith("failed") &&
        !direct.startsWith("failed") &&
        allocations(set) !== "" &&
        allocations(set) === allocations(direct),
      set.startsWith("failed") || direct.startsWith("failed")
        ? `${set.slice(0, 400)}\n${direct.slice(0, 400)}`
        : `through the set:\n${allocations(set)}\ndirect:\n${allocations(direct)}`
    )
  }

  // --- WP51 #3361: a shared instance reports each panic site once ---
  // `reject_fnref_set_member_panics` passes `apply` one reference set from two
  // calls. Each `may panic here` is reported once per site: the instance kept
  // for the set has `apply`'s multiply, and the one merged into it is not
  // checked again. One instance per call reported that site twice.
  if (!only || "reject_fnref_set_member_panics".includes(only)) {
    const out = path.join(buildDir, "reject_fnref_set_member_panics.count.ll")
    // strict: the check counts the errors --deny-panics reports, so it must deny panics
    const r = spawnSync(
      NISH,
      [path.join(casesDir, "reject_fnref_set_member_panics.ts"), "--deny-panics", "-o", out],
      {
        cwd: root,
        encoding: "utf8",
        timeout: 120000,
      }
    )
    const sites = [...String(r.stderr).matchAll(/^(\S+): error: `overflow` may panic here/gm)].map(
      (m) => m[1]
    )
    check(
      "reject_fnref_set_member_panics: two calls passing one set report each panic site once",
      r.status === 1 && sites.length === 2 && new Set(sites).size === 2,
      shown(r)
    )
  }
}

export const fbS4CountedPanicsSections = () => {
  if (!picks("fbS4CountedPanics")) {
    return
  }
  // Fastest S4: the early index test decides once whether a counted loop's
  // checks can fire; it never drops one. In `fb_s4_counted_panics` the limit
  // reaches `xs.length`; each other case sets the preheader's flag through one
  // term alone (a negative start, a negative step, a `<` limit past
  // `xs.length` with a step), so dropping that term lets the site skip its
  // check. `fb_s4_counted_i64` takes the test with an `i64` counter, and
  // `fb_s4_counted_resize` pops its array mid-loop, so it must keep the plain
  // check against the length it has then. Every case must still panic where
  // the unguarded loop would. The link
  // is spelled out rather than `linkNative`, which sets no timeout.
  for (const [name, out, msg] of [
    ["fb_s4_counted_panics", "1,2,3", "index out of range: 3 >= 3"],
    ["fb_s4_counted_negstart", "", "index out of range: 18446744073709551615 >= 3"],
    ["fb_s4_counted_negstep", "1", "index out of range: 18446744073709551615 >= 3"],
    ["fb_s4_counted_ltstep", "1,3", "index out of range: 4 >= 4"],
    ["fb_s4_counted_i64", "1,2,3", "index out of range: 3 >= 3"],
    ["fb_s4_counted_resize", "1,2,3", "index out of range: 3 >= 3"],
  ]) {
    if (only && !name.includes(only)) {
      continue
    }
    if (!HAS_CLANG) {
      skip(`${name}: clang not found`)
      continue
    }
    const ll = caseLl(name)
    if (!fs.existsSync(ll)) {
      continue
    }
    const exe = path.join(buildDir, name)
    const cc = spawnSync(
      "clang",
      ["-Wno-override-module", "-O2", ll, "runtime/runtime.c", "runtime/runtime-text.c", "-o", exe],
      {
        cwd: root,
        timeout: 120000,
      }
    )
    const run = cc.status === 0 ? spawnSync(exe, [], { timeout: 30000 }) : null
    check(
      `${name}: the guarded counted loop still reaches its panic`,
      run !== null &&
        run.status === 1 &&
        String(run.stderr).includes(msg) &&
        String(run.stdout)
          .split("\n")
          .filter((l) => l.length > 0)
          .join(",") === out,
      run ? `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}` : String(cc.stderr)
    )
  }

  // Fastest S2 (#3442): fib's accumulator loop keeps its overflow check. The
  // loop carries the sum's headroom below MAX and leaves for the checked replay
  // in rec.call on a step's borrow (src/features/accumulate/emit.ts), so each run of
  // tests/cases/fb_s2_fib_overflow.ts that passes MAX or MIN must panic as its
  // --no-elision build does, byte for byte, with "attempt to add with
  // overflow" and exit 1; and the default build must be the loop with its
  // borrow test, or there is no loop under test.
  if (!only || "fb_s2_fib_overflow".includes(only)) {
    const name = "fb_s2_fib_overflow"
    const dir = path.join(buildDir, "fb-s2")
    fs.mkdirSync(dir, { recursive: true })
    const src = path.join(casesDir, `${name}.ts`)
    const exes = []
    let failed = null
    for (const [side, flags] of [
      ["loop", []],
      ["recursion", ["--no-elision"]],
    ]) {
      const base = path.join(dir, `${name}-${side}`)
      const built = spawnNish([src, "-o", `${base}.ll`, ...flags], {
        cwd: root,
        encoding: "utf8",
        timeout: 120000,
      })
      const linked = built.status === 0 ? linkNative(base, `${base}.ll`) : null
      if (linked === null || linked.status !== 0) {
        failed = `${side} build:\n${shown(linked ?? built)}`
        break
      }
      exes.push(base)
    }
    const ir = failed === null ? fs.readFileSync(`${exes[0]}.ll`, "utf8") : ""
    check(
      `${name}: the default build is the loop, testing a usub borrow, and the --no-elision build the recursion`,
      failed === null &&
        ir.includes("\nrec.head:") &&
        ir.includes("@llvm.usub.with.overflow.i32") &&
        !fs.readFileSync(`${exes[1]}.ll`, "utf8").includes("\nrec.head:"),
      failed ?? ir
    )
    for (const argv of [["0"], ["1"], ["2"], ["3"]]) {
      const [loop, recursion] =
        failed === null ? exes.map((exe) => spawnSync(exe, argv, { timeout: 60000 })) : [null, null]
      check(
        `${name} ${argv[0]}: panics with "attempt to add with overflow", exit 1, as its --no-elision build does`,
        loop !== null &&
          loop.status === 1 &&
          String(loop.stdout) === "" &&
          String(loop.stderr).includes("attempt to add with overflow") &&
          loop.status === recursion.status &&
          loop.stdout.equals(recursion.stdout) &&
          loop.stderr.equals(recursion.stderr),
        loop === null ? failed : `--- loop\n${shown(loop)}\n--- --no-elision\n${shown(recursion)}`
      )
    }
  }

  // Fastest S2 (#3442): fib's loop is written rotated (src/features/accumulate/emit.ts),
  // so LLVM has no rotation to decline: entry runs a copy of the n < 2 test on
  // the incoming n and leaves for a copy of the base (if.then.enter, which adds
  // the incoming n to a sum of 0) or enters the loop, and rec.body, after the
  // header's borrow test, runs the original as the latch's. The cold call's
  // prev is MAX - (last + room), the spelling that keeps llc from merging the
  // exit's add into the cold block's. A build that loses either test, branches
  // from entry to rec.head again, sends the guard to the loop's own base, or
  // spells prev as rec.sum - rec.last fails here. tests/cases/fb_s2_fib_edges.ts
  // takes each exit, and its run 0 passes MAX at the latch's base, where it must
  // panic as its --no-elision build does.
  if (!only || "fb_s2_fib_edges".includes(only)) {
    const name = "fb_s2_fib_edges"
    const dir = path.join(buildDir, "fb-s2")
    fs.mkdirSync(dir, { recursive: true })
    const shaped = path.join(dir, "fb_s2_fib-rotated.ll")
    const built = spawnNish([path.join(casesDir, "fb_s2_fib.ts"), "-o", shaped], {
      cwd: root,
      encoding: "utf8",
      timeout: 120000,
    })
    const ir = built.status === 0 ? fs.readFileSync(shaped, "utf8") : ""
    const start = ir.indexOf("define internal noundef i32 @fib(")
    const fib = start < 0 ? "" : ir.slice(start, ir.indexOf("\n}\n", start))
    const block = (label) => {
      const at = fib.indexOf(`\n${label}:\n`)
      if (at < 0) {
        return ""
      }
      const end = fib.indexOf("\n\n", at + 1)
      return fib.slice(at, end < 0 ? fib.length : end)
    }
    const entry = fib.slice(0, fib.indexOf("\n\n") < 0 ? fib.length : fib.indexOf("\n\n"))
    check(
      `${name}: fib's loop is rotated, entry testing n.in < 2 for its own base copy and the latch in rec.body testing n < 2 after the header's borrow test`,
      built.status === 0 &&
        entry.includes("icmp slt i32 %n.in, 2") &&
        entry.includes("label %if.then.enter, label %if.end") &&
        !entry.includes("br label %rec.head") &&
        block("if.then.enter").includes("@llvm.sadd.with.overflow.i32(i32 0, i32 %n.in)") &&
        block("rec.call").includes("%rec.spent = add i32 %rec.last, %rec.room") &&
        block("rec.head").includes("br i1 %rec.cold, label %rec.call, label %rec.body") &&
        block("rec.body").includes("icmp slt i32 %n, 2") &&
        fib.includes("@llvm.usub.with.overflow.i32"),
      built.status === 0 ? fib : shown(built)
    )
    const src = path.join(casesDir, `${name}.ts`)
    const exes = []
    let failed = null
    for (const [side, flags] of [
      ["loop", []],
      ["recursion", ["--no-elision"]],
    ]) {
      const base = path.join(dir, `${name}-${side}`)
      const made = spawnNish([src, "-o", `${base}.ll`, ...flags], {
        cwd: root,
        encoding: "utf8",
        timeout: 120000,
      })
      const linked = made.status === 0 ? linkNative(base, `${base}.ll`) : null
      if (linked === null || linked.status !== 0) {
        failed = `${side} build:\n${shown(linked ?? made)}`
        break
      }
      exes.push(base)
    }
    const [loop, recursion] =
      failed === null ? exes.map((exe) => spawnSync(exe, ["0"], { timeout: 60000 })) : [null, null]
    check(
      `${name} 0: MAX passed at the latch's base panics with "attempt to add with overflow", exit 1, as its --no-elision build does`,
      loop !== null &&
        fs.readFileSync(`${exes[0]}.ll`, "utf8").includes("\nrec.head:") &&
        loop.status === 1 &&
        String(loop.stdout) === "" &&
        String(loop.stderr).includes("attempt to add with overflow") &&
        loop.status === recursion.status &&
        loop.stdout.equals(recursion.stdout) &&
        loop.stderr.equals(recursion.stderr),
      loop === null ? failed : `--- loop\n${shown(loop)}\n--- --no-elision\n${shown(recursion)}`
    )
  }
}

export const closureNoAllocSections = () => {
  if (!picks("closureNoAlloc")) {
    return
  }
  // --- WP93 S4: a closure allocates nothing ---
  // `closure_no_alloc` makes closures, keeps them in a local, a stack array and
  // a stack object's field, returns them and calls them: its module calls no
  // runtime allocator, because a closure's captures live inline in its value.
  // A copy that also stores one in a `Map` must call one (the table), so the
  // pattern is shown to find an allocation where there is one.
  if (!only || "closure_no_alloc".includes(only)) {
    const dir = path.join(buildDir, "closure_no_alloc.allocations")
    fs.mkdirSync(dir, { recursive: true })
    const source = fs.readFileSync(path.join(casesDir, "closure_no_alloc.ts"), "utf8")
    const emit = (label, text) => {
      const ts = path.join(dir, `${label}.ts`)
      const ll = path.join(dir, `${label}.ll`)
      fs.writeFileSync(ts, text)
      const built = spawnNish([ts, "-o", ll], { cwd: root, encoding: "utf8", timeout: 120000 })
      return built.status === 0 ? fs.readFileSync(ll, "utf8") : `failed: ${shown(built)}`
    }
    const allocations = (ir) => [...ir.matchAll(/call [^@\n]*@nish_alloc\w*/g)].map((m) => m[0])
    const plain = emit("plain", source)
    const kept = "  for (const op of ops) {\n"
    const mapped = emit(
      "map",
      source.replace(
        kept,
        `  const m = new Map<i32, Pick>();\n  m.set(0, near);\n  console.log(\`\${m.size}\`);\n${kept}`
      )
    )
    check(
      "closure_no_alloc: making, keeping, returning and calling closures calls no allocator",
      !plain.startsWith("failed") && plain.includes("$arrow") && allocations(plain).length === 0,
      plain.startsWith("failed") ? plain.slice(0, 600) : allocations(plain).join("\n")
    )
    check(
      "closure_no_alloc: the same program keeping a closure in a Map calls an allocator",
      source.includes(kept) && !mapped.startsWith("failed") && allocations(mapped).length > 0,
      mapped.slice(0, 600)
    )
  }

  // --- WP93 S9: a stored closure's captures escape ---
  // `closure_escape`'s `hold` stores a closure over `p` in `h.g`, so
  // src/analysis/escape.ts (the `nodeFnRefs` captures of an arrow stored as a
  // value) must promote `p` to the heap: on its stack, `smash` would overwrite
  // it before `h.g()` reads it. The copy that reads `p` without storing a
  // closure over it keeps `p` on the stack, so the pattern is shown to find a
  // stack `P` where there is one.
  if (!only || "closure_escape".includes(only)) {
    const dir = path.join(buildDir, "closure_escape.promotion")
    fs.mkdirSync(dir, { recursive: true })
    const source = fs.readFileSync(path.join(casesDir, "closure_escape.ts"), "utf8")
    const holdOf = (label, text) => {
      const ts = path.join(dir, `${label}.ts`)
      const ll = path.join(dir, `${label}.ll`)
      fs.writeFileSync(ts, text)
      const built = spawnNish([ts, "-o", ll], { cwd: root, encoding: "utf8", timeout: 120000 })
      if (built.status !== 0) {
        return `failed: ${shown(built)}`
      }
      const ir = fs.readFileSync(ll, "utf8")
      return /^define [^\n]*@hold\([\s\S]*?^\}/m.exec(ir)?.[0] ?? `no \`define\` of @hold in ${ll}`
    }
    const stackP = /alloca %struct\.P\b(?!\*)/
    const stored = "  h.g = (): i32 => p.v;\n"
    const promoted = holdOf("stored", source)
    const kept = holdOf("read", source.replace(stored, "  h.g = zero;\n  console.log(`${p.v}`);\n"))
    check(
      "closure_escape: `hold` heap-allocates the `P` a closure stored in `h.g` captures",
      promoted.includes("@nish_alloc_struct(") && !stackP.test(promoted),
      promoted.slice(0, 1200)
    )
    check(
      "closure_escape: the same `hold` reading `p` without storing a closure over it keeps `P` on its stack",
      source.includes(stored) && stackP.test(kept) && !kept.includes("@nish_alloc_struct("),
      kept.slice(0, 1200)
    )
  }
}

export const genConstraintIfaceMethodSections = () => {
  if (!picks("genConstraintIfaceMethod")) {
    return
  }
  // --- WP60 S1: `<T extends I>` moves no IR ---
  // A method call through `T extends Counter`, where `Counter` is an interface
  // that declares `bump`, binds `T` to the class at each call site just as a
  // constraint naming the class itself does: the two cases differ only in the
  // constraint and must lower to the same IR, byte for byte.
  if (!only || "gen_constraint_iface_method".includes(only)) {
    const golden = (name) => fs.readFileSync(path.join(casesDir, `${name}.ll`), "utf8")
    check(
      "gen_constraint_iface_method: a call through `T extends <interface>` lowers to the same IR as through `T extends <class>`",
      golden("gen_constraint_iface_method") === golden("gen_constraint_iface_method_class"),
      "tests/cases/gen_constraint_iface_method.ll and gen_constraint_iface_method_class.ll differ"
    )
  }

  // --- WP60 S2: a `Dyn<I>` set of one is the direct call ---
  // `Dyn<Shape>` that only `Square` ever enters lowers to `Square*` with no tag
  // and its call to `@Square.area` with no dispatcher (docs/wp60-dyn-dispatch.md
  // §2.3): the IR equals the program that names `Square`, once each file's own
  // name is taken out.
  if (!only || "dyn_set_of_one".includes(only)) {
    const named = (name) =>
      fs.readFileSync(path.join(casesDir, `${name}.ll`), "utf8").replaceAll(name, "<case>")
    const dyn = named("dyn_set_of_one")
    check(
      "dyn: a set of one is the direct call",
      dyn === named("dyn_set_of_one_direct") && !dyn.includes("$dyn."),
      "tests/cases/dyn_set_of_one.ll and dyn_set_of_one_direct.ll differ"
    )
  }

  // --- WP60 S2: `Dyn<I>` under the debug profile ---
  // Each `dyn_*` case links under `--profile debug`, whose dispatchers check the
  // tag on entry, and prints its `.out` all the same. dyn_call's debug IR then
  // has `areaOf`'s value retagged to 9, which no member of `Shape`'s set of
  // three holds: the debug binary must panic with the set message. The speed
  // golden has no check to reach.
  if (!only || "dyn_debug".includes(only)) {
    const dynDir = path.join(buildDir, "dyn-debug")
    fs.mkdirSync(dynDir, { recursive: true })
    const cases = fs
      .readdirSync(casesDir)
      .filter((f) => /^dyn_.*\.ts$/.test(f))
      .map((f) => f.slice(0, -3))
    // A case with no `main` of its own links with the shared driver, as
    // section A links it, and prints what its `test` returns.
    for (const name of cases) {
      const src = path.join(casesDir, `${name}.ts`)
      const want = fs.readFileSync(path.join(casesDir, `${name}.out`), "utf8").trim()
      const hasEntry = /\bexport\s+(?:(?:async\s+)?function\s+main\b|const\s+main\s*=)/.test(
        fs.readFileSync(src, "utf8")
      )
      const ll = path.join(dynDir, `${name}.ll`)
      const exe = path.join(dynDir, name)
      const emitted = spawnNish([src, "--profile", "debug", "-o", ll], { cwd: root, encoding: "utf8" })
      const built =
        emitted.status === 0
          ? linkNative(exe, ll, { driver: hasEntry ? null : DRIVER_C, libm: true })
          : emitted
      const ran = built.status === 0 ? spawnSync(exe, { encoding: "utf8", timeout: 60000 }) : built
      check(
        `${name}: --profile debug prints its .out`,
        ran.status === 0 && `${ran.stdout}`.trim() === want,
        shown(ran)
      )
    }

    const ll = path.join(dynDir, "dyn_call.ll")
    const emitted = spawnNish([path.join(casesDir, "dyn_call.ts"), "--profile", "debug", "-o", ll], {
      cwd: root,
      encoding: "utf8",
    })
    const ir = emitted.status === 0 ? fs.readFileSync(ll, "utf8") : ""
    const call = "call i32 @$dyn.0.Shape.area.0({ i32, %struct.Shape* } %s)"
    check(
      "dyn_debug: the debug dispatcher checks its tag by a switch over the set",
      ir.includes(call) &&
        /switch i32 %\d+, label %dyn\.outside\d* \[ i32 1, label %dyn\.inside\d* i32 2, label %dyn\.inside\d* i32 3,/.test(
          ir
        ),
      emitted.stderr +
        ir
          .split("\n")
          .filter((l) => l.includes("dyn"))
          .join("\n")
    )
    const callLine = ir.split("\n").find((l) => l.includes(call))
    if (callLine !== undefined) {
      const forged = ir.replace(
        callLine,
        "  %forged = insertvalue { i32, %struct.Shape* } %s, i32 9, 0\n" +
          callLine.replace("%struct.Shape* } %s)", "%struct.Shape* } %forged)")
      )
      const forgedLl = path.join(dynDir, "dyn_debug_forged.ll")
      fs.writeFileSync(forgedLl, forged)
      const exe = path.join(dynDir, "dyn_debug_forged")
      const built = linkNative(exe, forgedLl, { driver: DRIVER_C, libm: true })
      const ran = built.status === 0 ? spawnSync(exe, { encoding: "utf8", timeout: 60000 }) : built
      check(
        "dyn_debug: a forged tag outside the set panics under --profile debug",
        built.status === 0 &&
          ran.status !== 0 &&
          `${ran.stderr}`.includes("holds a class outside its place's set"),
        shown(ran)
      )
    }
    const speed = fs.readFileSync(path.join(casesDir, "dyn_call.ll"), "utf8")
    check(
      "dyn_debug: the speed golden checks no tag",
      !speed.includes("dyn.outside") && !speed.includes("outside its place's set"),
      speed
        .split("\n")
        .filter((l) => l.includes("$dyn"))
        .join("\n")
    )
  }

  // --- WP60 S2: a place's set across modules ---
  // A parameter is reached from another module through an import and its alias,
  // from itself, and through a call whose arguments swap the parameters. Each
  // set is the union of what every module stores, and a class only another
  // place holds stays out of it (docs/wp60-dyn-dispatch.md §2.4). The program
  // links as a whole, which is what lets its exported functions take a `Dyn`.
  if (!only || "dyn_modules".includes(only)) {
    const dynDir = path.join(buildDir, "dyn-modules")
    fs.mkdirSync(dynDir, { recursive: true })
    const member = (name, n) =>
      `export class ${name} implements Shape {\n  id(k: i32): i32 {\n    return ${n} + k\n  }\n}\n`
    fs.writeFileSync(
      path.join(dynDir, "shapes.ts"),
      `import { Dyn } from "nish:dyn"
export interface Shape {
  id(k: i32): i32
}
${member("A", 100)}${member("B", 200)}${member("C", 300)}${member("E", 500)}export const show = (s: Dyn<Shape>): i32 => s.id(1)
export const next = (n: i32, s: Dyn<Shape>): Dyn<Shape> => (n > 0 ? next(n - 1, s) : s)
export const swap = (n: i32, a: Dyn<Shape>, b: Dyn<Shape>): i32 => (n > 0 ? swap(n - 1, b, a) : a.id(2))
export const local = (): i32 => show(new A())
`
    )
    fs.writeFileSync(
      path.join(dynDir, "main.ts"),
      `import { Dyn } from "nish:dyn"
import { Shape, A, B, C, E, show as display, next, swap, local } from "./shapes"
export const main = (): i32 => {
  const far: Dyn<Shape> = next(2, new C())
  const own: Dyn<Shape> = new E()
  console.log(\`\${local()} \${display(new B())} \${far.id(3)} \${own.id(4)}\`)
  console.log(\`\${swap(3, new A(), new B())} \${swap(2, new A(), new B())}\`)
  return 0
}
`
    )
    const want = "101 201 303 504\n202 102\n"
    for (const profile of ["speed", "debug"]) {
      const outDir = path.join(dynDir, profile)
      fs.mkdirSync(outDir, { recursive: true })
      const exe = path.join(outDir, "dyn_modules")
      const built = spawnNish(
        [
          path.join(dynDir, "main.ts"),
          "--allow-panics",
          "--profile",
          profile,
          "-o",
          outDir + path.sep,
          "--link",
          exe,
        ],
        { cwd: root, encoding: "utf8" }
      )
      const ran = built.status === 0 ? spawnSync(exe, { encoding: "utf8", timeout: 60000 }) : built
      check(
        `dyn_modules: --profile ${profile} calls each module's class`,
        ran.status === 0 && ran.stdout === want,
        shown(ran)
      )
      if (profile !== "speed" || built.status !== 0) {
        continue
      }
      const ir = fs
        .readdirSync(outDir)
        .filter((f) => f.endsWith(".ll"))
        .map((f) => fs.readFileSync(path.join(outDir, f), "utf8"))
        .join("\n")
      // The classes the dispatcher behind the call inside `fn` can run.
      const defined = (fn) => ir.split(/^define /m).find((d) => d.split("\n")[0].includes(`@${fn}(`)) ?? ""
      const setOf = (fn) => {
        const dispatcher = /call [^@\n]*@(\$dyn\.[\w.$]+)\(/.exec(defined(fn))?.[1] ?? "no dispatcher"
        return [...defined(dispatcher).matchAll(/@([A-Z])\.id\(/g)]
          .map((m) => m[1])
          .sort()
          .join("")
      }
      const sets = ["show", "swap"].map((fn) => `${fn}:${setOf(fn)}`).join(" ")
      check(
        "dyn_modules: a parameter's set is the union over the modules, and no more",
        sets === "show:AB swap:AB",
        sets
      )
    }
  }

  // --- WP60 S2: `-g` in a module that cannot name what a `Dyn` brings it ---
  // The link cases' own builds pass no `-g`. Under it, a module describes a
  // class it never imported: `Tone`'s one class by a forward declaration, as
  // it holds no layout for it, and the `Label` a method returns in full.
  for (const [name, module, described] of [
    ["dyn_unnamed_class", "main", /name: "Bell"[^\n]*flags: DIFlagFwdDecl\)/],
    ["dyn_unnamed_in_template", "generic", /name: "Crate"[^\n]*elements: /],
    ["dyn_unnamed_signature", "main", /name: "Label"[^\n]*elements: /],
  ]) {
    if (only && !name.includes(only)) {
      continue
    }
    const outDir = path.join(buildDir, `${name}-g`)
    fs.mkdirSync(outDir, { recursive: true })
    const dir = path.join(root, "tests", "link", name)
    const exe = path.join(outDir, name)
    const flags = ["--allow-panics", "-g", "-o", outDir + path.sep, "--link", exe]
    const built = spawnNish([path.join(dir, "main.ts"), ...flags], { cwd: root, encoding: "utf8" })
    const ran = built.status === 0 ? spawnSync(exe, { encoding: "utf8", timeout: 60000 }) : built
    const ir = built.status === 0 ? fs.readFileSync(path.join(outDir, `${module}.ll`), "utf8") : ""
    check(
      `${name}: -g describes the class ${module}.ts does not import and prints expected.out`,
      ran.status === 0 &&
        ran.stdout === fs.readFileSync(path.join(dir, "expected.out"), "utf8") &&
        described.test(ir),
      shown(ran)
    )
  }
}
