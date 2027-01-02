/**
 * The C runtime: arrays, threads, its size budgets and its symbols, and the sanitizer runs.
 */
import { execFileSync, spawnSync } from "node:child_process"
import crypto from "node:crypto"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { pathToFileURL } from "node:url"
import zlib from "node:zlib"
import {
  budgetLabel,
  RUNTIME_BUDGETS,
  SQLITE_BUILD_DEFINES,
  WASM_HOST_SIZE_BUDGETS,
  WASM_PLAIN_DIGESTS,
  WASM_THREADS_CODE_BUDGETS,
  WASM_THREADS_CODE_FLAGS,
  WASM_TWO_MEMORY_OVERHEAD,
  WASM_TWO_MEMORY_PAGE_OVERHEAD,
} from "../runtime-budgets.js"
import { withAllowPanics } from "../allow-panics.js"
import {
  DRIVER_C,
  HAS_CLANG,
  HAS_OPT,
  IS_MACHO,
  NATIVE_RUN_LIMIT,
  NISH,
  RUNTIME_C,
  WASI_SYSROOT,
  buildDir,
  caseArgs,
  caseEnv,
  caseLl,
  cases,
  casesDir,
  check,
  dealtHere,
  delegate,
  diagnosticsOf,
  envWithThreads,
  has,
  linkDir,
  linkNative,
  linkTests,
  only,
  panicCount,
  panicsListsRuns,
  root,
  runUnderPrelude,
  runtimeObjects,
  sanitizerProbe,
  selects,
  shown,
  skip,
  spawnNish,
  srcModules,
  wasmHostCompile,
  wasmHostTools,
  picks,
} from "./harness.js"

/**
 * The runtime unit test built with `-DNISH_THREADS`: `{ status, stderr, exe }`.
 * Built once per process, on first use, by whichever section asks first, so
 * neither depends on the other having run (.claude/testing.md, "A filtered run's
 * count").
 */
let runtimeTestThreads = null
const buildRuntimeTestThreads = () => {
  if (runtimeTestThreads === null) {
    const exe = path.join(buildDir, "runtime_test_threads")
    const cc = spawnSync(
      "clang",
      [
        "-std=c11",
        "-Wall",
        "-Wextra",
        "-Werror",
        "-O2",
        "-DNISH_THREADS=1",
        "-pthread",
        // Every translation unit, as its non-threaded sibling names them:
        // `runtime-test.c` exercises the file I/O, which lives in runtime-os.c
        // since the split, so naming only the core leaves `nish_write_file`,
        // `nish_append_file` and `nish_read_file` undefined at link time.
        ...RUNTIME_C,
        "tests/runtime-test.c",
        "-o",
        exe,
      ],
      { cwd: root, encoding: "utf8" }
    )
    runtimeTestThreads = { status: cc.status, stderr: cc.stderr, exe }
  }
  return runtimeTestThreads
}

export const sanitizersSections = () => {
  // ---- The runtime under the sanitizers, and the fuzz targets' replays --------------
  // This and every section from here to the end of the split are dealt like the
  // link programs (`DEALT_SECTIONS`) rather than left to shard 1, where they
  // were about five and a half minutes of a thirteen-minute tail in run
  // 40820090678. Each works in a directory of its own under build/test and reads
  // nothing another section writes; one that came to need another's output
  // would go back after the split, where shard 1 runs everything.

  // `--delegate-sanitizers` hands the `sanitizers` section's builds and runs to
  // ci.yml's `fuzz-smoke` job, which makes the same ones on every push: its
  // `scripts/fuzz.sh --smoke` builds every fuzz target with this checkout's
  // compiler and replays it over its corpus and regressions before it fuzzes,
  // and its next step is `node tests/run.js runtime_sanitize`, which fails on a
  // SKIP. So the `test` job passes the flag, and the checks are delegated to
  // that job rather than made twice. Like `--delegate-fixed-point`, the flag is
  // honoured only in a GitHub Actions run: from a terminal it names a job that is
  // not running, and the checks run here. The guard on ci.yml (with the other
  // ci.yml checks, after the link programs) fails if the `test` job asks for
  // the delegation while `fuzz-smoke` no longer runs both.
  const DELEGATE_SANITIZERS =
    process.argv.includes("--delegate-sanitizers") && process.env.GITHUB_ACTIONS === "true"

  // The runtime unit test again, under AddressSanitizer and UndefinedBehavior-
  // Sanitizer, built single-threaded and with -DNISH_THREADS: a report is a
  // runtime finding (docs/security/runtime.md), not noise to suppress.
  // `-fno-sanitize-recover=undefined` makes the first UB report exit non-zero
  // rather than print and carry on, so the check cannot pass over one.
  if (dealtHere("sanitizers") && (!only || "runtime_sanitize".includes(only))) {
    const flags = ["-fsanitize=address,undefined", "-fno-sanitize-recover=undefined"]
    const probe = DELEGATE_SANITIZERS ? null : sanitizerProbe(flags)
    // The range unit test (tests/runtime/range-test.c) builds the range runtime
    // without -DNISH_ASAN, so its chunks are carved; ASan's shadow lies where the
    // fixed range would be, so it takes the based shape, as on macOS.
    const range = ["-DNISH_ARENA_RANGE=1", "-DNISH_RANGE_TEST_BASED=1"]
    // The last row adds -DNISH_ASAN, the differential ASan build's runtime:
    // with the range on it reserves nothing (`unreserved`).
    for (const [label, defines, test, exeName, args] of [
      ["single-threaded", [], "tests/runtime-test.c", "runtime_test_sanitize", []],
      [
        "-DNISH_THREADS",
        ["-DNISH_THREADS=1", "-pthread"],
        "tests/runtime-test.c",
        "runtime_test_sanitize_threads",
        [],
      ],
      ["the compact-class range", range, "tests/runtime/range-test.c", "range_test_sanitize", []],
      [
        "the compact-class range, -DNISH_THREADS",
        [...range, "-DNISH_THREADS=1", "-pthread"],
        "tests/runtime/range-test.c",
        "range_test_sanitize_threads",
        [],
      ],
      [
        "the compact-class range with -DNISH_ASAN, which reserves nothing",
        ["-DNISH_ARENA_RANGE=1", "-DNISH_ASAN"],
        "tests/runtime/range-test.c",
        "range_test_sanitize_asan",
        ["unreserved"],
      ],
    ]) {
      const name = `runtime_sanitize: the ${test === "tests/runtime-test.c" ? "runtime" : "range"} unit test (${label}) runs clean under ASan and UBSan`
      if (DELEGATE_SANITIZERS) {
        delegate(name, "ci.yml's `fuzz-smoke` job, which runs `node tests/run.js runtime_sanitize`")
        continue
      }
      if (probe?.skip !== undefined) {
        skip(`${name} (${probe.skip})`)
        continue
      }
      const exe = path.join(buildDir, exeName)
      const cc =
        probe === null
          ? spawnSync(
              "clang",
              ["-std=c11", "-g", "-O1", ...flags, ...defines, ...RUNTIME_C, test, "-o", exe],
              { cwd: root, encoding: "utf8" }
            )
          : { status: 1, stderr: probe.error }
      const run =
        cc.status === 0
          ? spawnSync(exe, args, {
              encoding: "utf8",
              env: {
                ...envWithThreads(null),
                ASAN_OPTIONS: "detect_leaks=1:abort_on_error=0",
                UBSAN_OPTIONS: "print_stacktrace=1",
              },
              timeout: 120_000,
            })
          : null
      check(
        name,
        run !== null && run.status === 0,
        cc.status !== 0
          ? cc.stderr
          : `exit ${run.status} ${run.signal ?? ""}\n${run.stdout}${run.stderr}`.slice(-4000)
      )
    }
  }

  // The libFuzzer targets (tests/fuzz/README.md): every tests/fuzz/targets/*.ts
  // built by scripts/fuzz.sh with this checkout's compiler, and replayed once
  // over its seed corpus and its regressions. A regression input is a crash a
  // fix removed, so a replay that crashes is that bug back. Fuzzing itself is
  // CI's `fuzz-smoke` job and the scheduled fuzz.yml, not this suite; in CI the
  // replays are that job's too (`--delegate-sanitizers`, above).
  if (dealtHere("sanitizers") && (!only || "fuzz".includes(only))) {
    const script = fs.readFileSync(path.join(root, "scripts", "fuzz.sh"), "utf8")
    const listed = (script.match(/^RUNTIME_C=\(\n([\s\S]*?)\n\)/m)?.[1] ?? "").split(/\s+/).filter(Boolean)
    check(
      "fuzz: scripts/fuzz.sh links the runtime units tests/run.js's RUNTIME_C names",
      listed.join(" ") === RUNTIME_C.join(" "),
      `fuzz.sh: ${listed.join(" ")}\nrun.js:  ${RUNTIME_C.join(" ")}`
    )
    const targets = fs
      .readdirSync(path.join(root, "tests", "fuzz", "targets"))
      .filter((f) => f.endsWith(".ts"))
      .map((f) => f.slice(0, -3))
      .sort()
    const probe = sanitizerProbe(["-fsanitize=fuzzer,address,undefined"])
    const replay = (target, env) =>
      probe === null
        ? spawnSync("bash", ["scripts/fuzz.sh", "--replay", target], {
            cwd: root,
            encoding: "utf8",
            env: { ...process.env, NISH, ...env },
            maxBuffer: 1 << 26,
          })
        : { status: 1, stdout: "", stderr: probe.error }
    for (const target of targets) {
      const name = `fuzz: ${target} builds and replays its corpus and regressions without a crash`
      const corpus = path.join(root, "tests", "fuzz", "corpus", target)
      const seeds = fs.existsSync(corpus) ? fs.readdirSync(corpus).length : 0
      // scripts/fuzz.sh replays a target with regressions and no seed corpus,
      // and this check does not, so an empty corpus still fails here.
      if (DELEGATE_SANITIZERS && seeds > 0) {
        delegate(
          name,
          "ci.yml's `fuzz-smoke` job, whose `scripts/fuzz.sh --smoke` builds and replays every target"
        )
        continue
      }
      if (probe?.skip !== undefined) {
        skip(`${name} (${probe.skip})`)
        continue
      }
      const r = replay(target, { FUZZ_OUT: path.join(buildDir, "fuzz") })
      check(
        name,
        r.status === 0 && seeds > 0,
        seeds === 0 ? `no seed corpus in ${corpus}` : `${r.stdout}${r.stderr}`.slice(-4000)
      )
    }

    // The replays above prove something only if a target that panics is a crash.
    // tests/fuzz/selftest/ holds one that fails on purpose, a way per input of
    // its corpus, and no CI job fuzzes it, so this is never delegated. The
    // verdict is libFuzzer's exit status for a crash, 77, which neither
    // scripts/fuzz.sh (2) nor a panic that only ended the process (1) uses.
    // `index` and `divide` are the inputs that fail without -DNISH_FUZZ_ABORT:
    // those checks end in `_exit(1)`, which libFuzzer never sees, while a
    // `panic` ends in `exit(1)`, which its atexit handler reports by itself.
    const crashed = 77
    const selftest = path.join("tests", "fuzz", "selftest")
    const selftestOut = path.join(buildDir, "fuzz-selftest")
    const replayName =
      "fuzz: scripts/fuzz.sh --replay exits with libFuzzer's crash status on a target that panics"
    if (probe?.skip !== undefined) {
      skip(`${replayName} (${probe.skip})`)
    } else {
      fs.rmSync(selftestOut, { recursive: true, force: true })
      const replayed = replay("panics", { FUZZ_DIR: selftest, FUZZ_OUT: selftestOut })
      check(replayName, replayed.status === crashed, shown(replayed))
      for (const [input, status] of [
        ["none", 0],
        ["panic", crashed],
        ["expect", crashed],
        ["index", crashed],
        ["divide", crashed],
      ]) {
        const ran = spawnSync(
          path.join(selftestOut, "bin", "panics"),
          [`-artifact_prefix=${selftestOut}${path.sep}`, path.join(selftest, "corpus", "panics", input)],
          { cwd: root, encoding: "utf8", timeout: 60_000 }
        )
        check(
          `fuzz: the self-test target exits ${status} on its \`${input}\` input`,
          ran.status === status,
          shown(ran)
        )
      }
    }
  }
}

export const runtimeCacheSections = () => {
  // ---- the runtime cache: the C runtime compiled once per recipe -----------------------
  // `--link` and `nish run` (debug, speed, size) compile the runtime's twenty translation
  // units once into `$XDG_CACHE_HOME/nish/runtime/<sha256 of the key>/` and link every
  // later program against those objects (src/compile.ts `cachedRuntime`,
  // docs/security/cli.md CLI-11). What a link compiled is read off a `CC` wrapper on
  // PATH that logs every `.c` it is handed and then runs clang, so "reused" means no
  // runtime source reached the compiler, not that the link was quick.
  if (dealtHere("runtimeCache")) {
    if (!HAS_CLANG) {
      skip("runtime cache: clang not on PATH, so nothing can be linked")
    } else {
      const rcDir = path.join(buildDir, "runtime-cache")
      fs.rmSync(rcDir, { recursive: true, force: true })
      const tools = path.join(rcDir, "tools")
      fs.mkdirSync(tools, { recursive: true })
      const ccLog = path.join(rcDir, "cc.log")
      const wrapper = (name) =>
        fs.writeFileSync(
          path.join(tools, name),
          `#!/bin/sh\nfor a in "$@"; do case "$a" in *.c) echo "$a" >> '${ccLog}' ;; esac; done\nexec clang "$@"\n`,
          { mode: 0o755 }
        )
      wrapper("cc-log")
      wrapper("cc-log-too")
      const compiledC = () =>
        fs.existsSync(ccLog)
          ? fs
              .readFileSync(ccLog, "utf8")
              .split("\n")
              .filter((l) => l.length > 0)
              .map((l) => path.basename(l))
              .sort()
          : []
      const cache = path.join(rcDir, "cache")
      const runtimeRoot = path.join(cache, "nish", "runtime")
      const runtimeEntries = (dir = runtimeRoot) => (fs.existsSync(dir) ? fs.readdirSync(dir).sort() : [])
      const toolEnv = { XDG_CACHE_HOME: cache, CC: "cc-log", PATH: `${tools}:${process.env.PATH}` }
      // The debug profile unless a check names another: it is `nish run`'s, so a
      // run and a link share its entry, and it keeps every section, so a planted
      // object that was linked would show in the binary.
      const link = (source, out, flags = ["--profile", "debug"], env = {}, compiler = NISH) =>
        spawnSync(compiler, withAllowPanics(compiler, [source, "--link", path.join(rcDir, out), ...flags]), {
          cwd: root,
          encoding: "utf8",
          env: { ...process.env, ...toolEnv, ...env },
        })
      const runOut = (out, args = []) => spawnSync(path.join(rcDir, out), args, { encoding: "utf8" })
      const units = [
        "runtime.c",
        "runtime-text.c",
        "runtime-os.c",
        "runtime-parallel.c",
        "runtime-cross.c",
        "runtime-host.c",
        "runtime-net.c",
        "runtime-uring.c",
        "runtime-simd.c",
        "runtime-aes.c",
        "runtime-sha256.c",
        "runtime-chacha20.c",
        "runtime-checksum.c",
        "runtime-term.c",
        "runtime-bytes.c",
        "runtime-sandbox.c",
        "runtime-shm.c",
        "runtime-region.c",
        "runtime-async.c",
        "runtime-keychain.c",
      ]
      const entryFiles = ["key", ...units.map((u) => u.replace(/\.c$/, ".o"))].sort().join(",")

      const first = link("examples/hello.ts", "hello")
      const afterFirst = runtimeEntries()
      const entry = afterFirst.length === 1 ? path.join(runtimeRoot, afterFirst[0]) : ""
      check(
        "runtime cache: a miss creates one entry, named by 64 hex digits, holding the twenty objects and the key and nothing else",
        first.status === 0 &&
          runOut("hello").stdout === "hello from Nish\n" &&
          afterFirst.length === 1 &&
          /^[0-9a-f]{64}$/.test(afterFirst[0]) &&
          fs.readdirSync(entry).sort().join(",") === entryFiles,
        first.stderr + afterFirst.join(", ") + (entry.length > 0 ? fs.readdirSync(entry).join(", ") : "")
      )
      check(
        "runtime cache: the miss compiled each of the twenty runtime units once",
        compiledC().join(",") === [...units].sort().join(","),
        compiledC().join(", ")
      )
      check(
        "runtime cache: the root is private to its owner (0700)",
        fs.existsSync(runtimeRoot) && (fs.statSync(runtimeRoot).mode & 0o777) === 0o700,
        fs.existsSync(runtimeRoot) ? (fs.statSync(runtimeRoot).mode & 0o777).toString(8) : "no root"
      )

      fs.rmSync(ccLog, { force: true })
      const second = link("examples/multi/main.ts", "multi", ["--profile", "debug"])
      check(
        "runtime cache: a second link, of a different program, compiles no runtime source and links",
        second.status === 0 &&
          runOut("multi").status === 49 &&
          compiledC().length === 0 &&
          runtimeEntries().length === 1,
        second.stderr + compiledC().join(", ")
      )
      const viaRun = spawnNish(["run", "examples/argv.ts", "4", "5"], {
        cwd: root,
        encoding: "utf8",
        env: { ...process.env, ...toolEnv },
      })
      check(
        "runtime cache: `nish run` links against the same entry, and compiles no runtime source either",
        viaRun.status === 2 && viaRun.stdout.includes("sum of the integers: 9") && compiledC().length === 0,
        viaRun.stdout + viaRun.stderr + compiledC().join(", ")
      )

      // Every input of the recipe names its own entry, and each binary runs.
      // The entry's own runtime.o says the input reached the compile, not only
      // the key: `--threads` puts the arena in thread-local storage (`.tbss`,
      // `__thread_bss` on Mach-O), `-g` adds DWARF, speed and size keep LTO
      // bitcode (`BC\xc0\xde`), and the debug entry above has none of them.
      const objectOf = (dir) => {
        const file = path.join(runtimeRoot, dir, "runtime.o")
        return fs.existsSync(file) ? fs.readFileSync(file, "latin1") : ""
      }
      const isTls = (o) => o.includes(".tbss") || o.includes("__thread_bss")
      const isDwarf = (o) => o.includes("debug_info")
      const isBitcode = (o) => o.startsWith("BC\xc0\xde") || o.startsWith("\xde\xc0\x17\x0b")
      const debugObject = objectOf(afterFirst.length === 1 ? afterFirst[0] : "")
      check(
        "runtime cache: the debug entry's runtime.o is native code, with no thread-local arena and no DWARF",
        debugObject.length > 0 && !isTls(debugObject) && !isDwarf(debugObject) && !isBitcode(debugObject),
        `${debugObject.length} bytes`
      )
      const variants = [
        ["--threads", ["--profile", "debug", "--threads"], {}, (o) => isTls(o) && !isBitcode(o)],
        ["-g", ["--profile", "debug", "-g"], {}, (o) => isDwarf(o) && !isTls(o)],
        ["--profile speed", ["--profile", "speed"], {}, isBitcode],
        ["--profile size", ["--profile", "size"], {}, isBitcode],
        ["a CC of another name", ["--profile", "debug"], { CC: "cc-log-too" }, (o) => o === debugObject],
      ]
      for (const [what, flags, env, objectIs] of variants) {
        const before = runtimeEntries()
        fs.rmSync(ccLog, { force: true })
        const out = `hello-${what.replace(/[^a-z]+/g, "-")}`
        const r = link("examples/hello.ts", out, flags, env)
        const ran = runOut(out)
        const added = runtimeEntries().filter((e) => !before.includes(e))
        const object = added.length === 1 ? objectOf(added[0]) : ""
        check(
          `runtime cache: ${what} is an entry of its own, compiled with it, and its binary links and runs`,
          r.status === 0 &&
            ran.status === 0 &&
            ran.stdout === "hello from Nish\n" &&
            added.length === 1 &&
            compiledC().length === units.length &&
            objectIs(object),
          `${r.stderr}${ran.stdout}${ran.stderr}new entries: ${added.join(", ")}; runtime.o ${object.length} bytes`
        )
      }

      // A fingerprinted file edited in place: one copied package, linked before
      // and after each edit, so its path -- and the runtime directory the key
      // also names -- stays the same and only the file's bytes change.
      const copy = path.join(rcDir, "package")
      fs.mkdirSync(path.join(copy, "bin"), { recursive: true })
      fs.copyFileSync(NISH, path.join(copy, "bin", "nish"))
      fs.chmodSync(path.join(copy, "bin", "nish"), 0o755)
      for (const dir of ["scripts", "runtime", "std"]) {
        fs.cpSync(path.join(root, dir), path.join(copy, dir), { recursive: true })
      }
      const linkCopy = (out) =>
        link("examples/hello.ts", out, ["--profile", "debug"], {}, path.join(copy, "bin", "nish"))
      const unedited = linkCopy("hello-copy")
      const afterCopy = runtimeEntries().length
      fs.rmSync(ccLog, { force: true })
      const again = linkCopy("hello-copy-again")
      const copyEntries = runtimeEntries().length
      check(
        "runtime cache: a copied package links, and a second link of it reuses its entry",
        unedited.status === 0 &&
          again.status === 0 &&
          runOut("hello-copy-again").stdout === "hello from Nish\n" &&
          compiledC().length === 0 &&
          copyEntries === afterCopy,
        `${unedited.stderr}${again.stderr}compiled on the second link: ${compiledC().join(", ")}; entries ${afterCopy} then ${copyEntries}`
      )
      for (const [what, file, line] of [
        ["runtime.c", path.join("runtime", "runtime.c"), "\n/* edited */\n"],
        ["nish.h", path.join("runtime", "nish.h"), "\n/* edited */\n"],
        ["scripts/build.sh", path.join("scripts", "build.sh"), "\n# edited\n"],
      ]) {
        const before = runtimeEntries().length
        fs.appendFileSync(path.join(copy, file), line)
        fs.rmSync(ccLog, { force: true })
        const out = `hello-edited-${path.basename(file).replace(/\W/g, "-")}`
        const edited = linkCopy(out)
        check(
          `runtime cache: ${what} edited in place is an entry of its own, compiled again`,
          before >= copyEntries &&
            edited.status === 0 &&
            runOut(out).stdout === "hello from Nish\n" &&
            runtimeEntries().length === before + 1 &&
            compiledC().length === units.length,
          edited.stderr + runtimeEntries().join(", ")
        )
      }

      // A damaged entry is compiled again, never linked: no key and a missing
      // object, then a key that is not this recipe's beside a runtime.o that
      // works and carries a marker. The debug profile keeps every section, so a
      // planted object that was linked would leave its marker in the binary.
      if (entry.length === 0) {
        check(
          "runtime cache: an entry with no key and a missing object is compiled again, and the link runs",
          false,
          "no entry to damage"
        )
        check(
          "runtime cache: an entry whose key is not this recipe's is compiled again, and its planted object is never linked",
          false,
          "no entry to damage"
        )
      } else {
        const debugKey = fs.readFileSync(path.join(entry, "key"), "utf8")
        fs.rmSync(path.join(entry, "key"))
        fs.rmSync(path.join(entry, "runtime-simd.o"))
        fs.rmSync(ccLog, { force: true })
        const noKey = link("examples/hello.ts", "hello-nokey")
        check(
          "runtime cache: an entry with no key and a missing object is compiled again, and the link runs",
          noKey.status === 0 &&
            runOut("hello-nokey").stdout === "hello from Nish\n" &&
            compiledC().length === units.length &&
            fs.readFileSync(path.join(entry, "key"), "utf8") === debugKey &&
            fs.readdirSync(entry).sort().join(",") === entryFiles,
          noKey.stderr + compiledC().join(", ")
        )
        const planted = path.join(rcDir, "planted.c")
        fs.writeFileSync(
          planted,
          `#include "${path.join(root, "runtime", "runtime.c")}"\n` +
            '__attribute__((used)) const char nish_planted_marker[] = "PLANTED-RUNTIME-OBJECT";\n'
        )
        const plantedBuild = spawnSync(
          "clang",
          ["-Wno-override-module", "-c", planted, "-o", path.join(entry, "runtime.o")],
          {
            encoding: "utf8",
          }
        )
        fs.writeFileSync(
          path.join(entry, "key"),
          debugKey.replace("runtime-objects\n", "runtime-objects\nnot this recipe\n")
        )
        fs.rmSync(ccLog, { force: true })
        const mismatched = link("examples/hello.ts", "hello-mismatched")
        const mismatchedBinary = fs.existsSync(path.join(rcDir, "hello-mismatched"))
          ? fs.readFileSync(path.join(rcDir, "hello-mismatched"), "latin1")
          : ""
        check(
          "runtime cache: an entry whose key is not this recipe's is compiled again, and its planted object is never linked",
          plantedBuild.status === 0 &&
            mismatched.status === 0 &&
            runOut("hello-mismatched").stdout === "hello from Nish\n" &&
            compiledC().length === units.length &&
            !mismatchedBinary.includes("PLANTED-RUNTIME-OBJECT") &&
            fs.readFileSync(path.join(entry, "key"), "utf8") === debugKey,
          plantedBuild.stderr + mismatched.stderr + compiledC().join(", ")
        )
      }

      // Two links on a cold cache at once: each compiles, each moves its objects
      // over the other's, and both link and run. The compiler behind them sleeps
      // a second before each runtime unit, so the second link is sure to look
      // while the first is still compiling, and both miss: the log then holds
      // every unit twice.
      const slowLog = path.join(rcDir, "slow.log")
      fs.writeFileSync(
        path.join(tools, "cc-slow"),
        `#!/bin/sh\nfor a in "$@"; do case "$a" in runtime*.c) echo "$a" >> '${slowLog}'; sleep 1 ;; esac; done\nexec clang "$@"\n`,
        { mode: 0o755 }
      )
      const coldCache = path.join(rcDir, "cold")
      const coldErr = (which) => path.join(rcDir, `cold-${which}.stderr`)
      const both = spawnSync(
        "bash",
        [
          "-c",
          '"$1" examples/hello.ts --link "$2/cold-a" 2>"$3" & a=$!; "$1" examples/argv.ts --link "$2/cold-b" 2>"$4" & b=$!; wait $a; sa=$?; wait $b; echo "$sa $?"',
          "bash",
          NISH,
          rcDir,
          coldErr("a"),
          coldErr("b"),
        ],
        {
          cwd: root,
          encoding: "utf8",
          env: {
            ...process.env,
            XDG_CACHE_HOME: coldCache,
            CC: "cc-slow",
            PATH: `${tools}:${process.env.PATH}`,
          },
        }
      )
      const coldEntries = runtimeEntries(path.join(coldCache, "nish", "runtime"))
      const slowCompiles = fs.existsSync(slowLog)
        ? fs
            .readFileSync(slowLog, "utf8")
            .split("\n")
            .filter((l) => l.length > 0)
            .sort()
        : []
      const readErr = (which) =>
        fs.existsSync(coldErr(which)) ? fs.readFileSync(coldErr(which), "utf8") : ""
      check(
        "runtime cache: two links on a cold cache at once both miss, both succeed, and both binaries run",
        both.stdout.trim() === "0 0" &&
          runOut("cold-a").stdout === "hello from Nish\n" &&
          runOut("cold-b", ["2"]).stdout.includes("sum of the integers: 2") &&
          slowCompiles.join(",") === [...units, ...units].sort().join(",") &&
          coldEntries.length === 1 &&
          fs
            .readdirSync(path.join(coldCache, "nish", "runtime", coldEntries[0]))
            .sort()
            .join(",") === entryFiles,
        `exits ${both.stdout.trim()}; compiled ${slowCompiles.join(", ")}; entries ${coldEntries.join(", ")}\n` +
          `cold-a stderr:\n${readErr("a")}cold-b stderr:\n${readErr("b")}${both.stderr}`
      )

      // A relative XDG_CACHE_HOME is ignored, as the run cache ignores it (CLI-3);
      // with no absolute root at all, --link compiles the runtime itself.
      const home = path.join(rcDir, "home")
      const relative = spawnNish(
        [path.join(root, "examples", "hello.ts"), "--link", path.join(rcDir, "hello-relative")],
        {
          cwd: rcDir,
          encoding: "utf8",
          env: { ...process.env, XDG_CACHE_HOME: "relative-cache", HOME: home },
        }
      )
      check(
        "runtime cache: a relative XDG_CACHE_HOME is ignored, and the entry goes under $HOME/.cache/nish/runtime",
        relative.status === 0 &&
          !fs.existsSync(path.join(rcDir, "relative-cache")) &&
          runtimeEntries(path.join(home, ".cache", "nish", "runtime")).length === 1,
        relative.stderr
      )
      // A link at the root's path is not this user's directory, whatever it
      // names (CLI-7's owner check): the link compiles the runtime itself and
      // keeps nothing there.
      const linkedCache = path.join(rcDir, "linked")
      const elsewhere = path.join(rcDir, "elsewhere")
      fs.mkdirSync(path.join(linkedCache, "nish"), { recursive: true })
      fs.mkdirSync(elsewhere, { recursive: true })
      fs.symlinkSync(elsewhere, path.join(linkedCache, "nish", "runtime"))
      const throughLink = spawnNish(["examples/hello.ts", "--link", path.join(rcDir, "hello-linked")], {
        cwd: root,
        encoding: "utf8",
        env: { ...process.env, XDG_CACHE_HOME: linkedCache },
      })
      check(
        "runtime cache: a symbolic link at the root's path is not used -- the link compiles the runtime itself and keeps nothing there",
        throughLink.status === 0 &&
          runOut("hello-linked").stdout === "hello from Nish\n" &&
          fs.readdirSync(elsewhere).length === 0,
        throughLink.stderr + fs.readdirSync(elsewhere).join(", ")
      )
      const rootless = spawnNish(["examples/hello.ts", "--link", path.join(rcDir, "hello-rootless")], {
        cwd: root,
        encoding: "utf8",
        env: Object.fromEntries(
          Object.entries(process.env).filter(([k]) => k !== "HOME" && k !== "XDG_CACHE_HOME")
        ),
      })
      check(
        "runtime cache: with neither HOME nor XDG_CACHE_HOME, --link compiles the runtime itself and links",
        rootless.status === 0 && runOut("hello-rootless").stdout === "hello from Nish\n",
        rootless.stderr
      )

      // The binaries are the uncached recipe's: for speed and size, the same
      // stdout and the same size as `scripts/build.sh` compiling every source in
      // one command, over programs of one module and of several.
      const programs = [
        ["examples/hello.ts", []],
        ["examples/argv.ts", ["7", "x"]],
        ["examples/sets.ts", []],
        ["examples/wordcount.ts", []],
        ["examples/multi/main.ts", []],
      ]
      for (const profile of ["speed", "size"]) {
        for (const [source, args] of programs) {
          const name = `${profile}-${path.basename(path.dirname(source))}-${path.basename(source, ".ts")}`
          const cached = link(source, `${name}-cached`, ["--profile", profile])
          const irDir = path.join(rcDir, `${name}-ir`)
          const ir = spawnNish([source, "-o", `${irDir}/`], { cwd: root, encoding: "utf8" })
          const lls = fs.existsSync(irDir)
            ? fs
                .readdirSync(irDir)
                .sort()
                .map((f) => path.join(irDir, f))
            : []
          const plain = spawnSync(
            "bash",
            [
              path.join(root, "scripts", "build.sh"),
              ...lls,
              path.join(root, "runtime", "runtime.c"),
              "-o",
              path.join(rcDir, `${name}-plain`),
              "--profile",
              profile,
            ],
            { cwd: root, encoding: "utf8" }
          )
          const a = runOut(`${name}-cached`, args)
          const b = runOut(`${name}-plain`, args)
          const sizeOf = (f) =>
            fs.existsSync(path.join(rcDir, f)) ? fs.statSync(path.join(rcDir, f)).size : -1
          check(
            `runtime cache: ${source} under --profile ${profile} prints what the uncached recipe's binary prints, and is its size`,
            cached.status === 0 &&
              ir.status === 0 &&
              plain.status === 0 &&
              a.status === b.status &&
              a.stdout === b.stdout &&
              sizeOf(`${name}-cached`) === sizeOf(`${name}-plain`),
            `${cached.stderr}${plain.stderr}sizes ${sizeOf(`${name}-cached`)} vs ${sizeOf(`${name}-plain`)}`
          )
        }
      }

      // A build.sh stopped by a signal stops the compiles it started. The C
      // compiler here records its pid and sleeps, so every job is still running
      // when the script is sent TERM; afterwards none of them may be. The
      // `-dumpmachine` build.sh asks to pick its control-flow flag is not a
      // compile, and answers at once, as a real driver's does.
      const sleeper = path.join(tools, "cc-sleeps")
      const sleeperPids = path.join(rcDir, "sleeper-pids")
      fs.writeFileSync(
        sleeper,
        `#!/bin/sh\n[ "$1" = -dumpmachine ] && exit 0\necho $$ > '${sleeperPids}'/$$\nexec sleep 60\n`,
        { mode: 0o755 }
      )
      for (const [mode, args] of [
        [
          "--runtime-objects",
          [path.join(root, "runtime", "runtime.c"), "--runtime-objects", path.join(rcDir, "stopped")],
        ],
        [
          "--runtime-from",
          [
            path.join(rcDir, "hello.ll"),
            "--runtime-from",
            entry.length > 0 ? entry : path.join(rcDir, "no-entry"),
            "-o",
            path.join(rcDir, "stopped-out"),
          ],
        ],
      ]) {
        fs.rmSync(sleeperPids, { recursive: true, force: true })
        fs.mkdirSync(sleeperPids, { recursive: true })
        const expected = mode === "--runtime-objects" ? units.length : 1
        const stopped = spawnSync(
          "bash",
          [
            "-c",
            'bash "$@" & p=$!; n=0; until [ "$(ls "$PIDS" | wc -l)" -ge "$WANT" ] || [ $n -ge 300 ]; do sleep 0.1; n=$((n + 1)); done; ' +
              'kill -TERM $p; wait $p; echo "exit $?"; for f in "$PIDS"/*; do kill -0 "$(cat "$f")" 2>/dev/null && echo "alive $(cat "$f")"; done; true',
            "bash",
            path.join(root, "scripts", "build.sh"),
            ...args,
            "--profile",
            "debug",
          ],
          {
            cwd: root,
            encoding: "utf8",
            env: { ...process.env, CC: sleeper, PIDS: sleeperPids, WANT: String(expected) },
          }
        )
        const started = fs.readdirSync(sleeperPids).length
        check(
          `runtime cache: build.sh ${mode} stopped by TERM stops every compile it started`,
          started === expected && stopped.stdout.includes("exit 143") && !stopped.stdout.includes("alive"),
          `${started} compiles started; ${stopped.stdout}${stopped.stderr}`
        )
      }

      // build.sh's two modes are for the profiles they cache, and a build they
      // do not cover is refused rather than half done.
      for (const [what, flags] of [
        ["--profile wasm", ["--profile", "wasm"]],
        ["--profile napi", ["--profile", "napi"]],
        ["--profile wasi", ["--profile", "wasi"]],
        ["--pgo-generate", ["--profile", "speed", "--pgo-generate"]],
      ]) {
        for (const mode of ["--runtime-objects", "--runtime-from"]) {
          const r = spawnSync(
            "bash",
            [
              path.join(root, "scripts", "build.sh"),
              path.join(root, "runtime", "runtime.c"),
              mode,
              path.join(rcDir, "refused"),
              "-o",
              path.join(rcDir, "refused-out"),
              ...flags,
            ],
            { cwd: root, encoding: "utf8" }
          )
          check(
            `runtime cache: build.sh ${mode} refuses ${what} with exit 2`,
            r.status === 2 &&
              r.stderr.includes(mode === "--runtime-objects" ? "--runtime-objects" : "--runtime-from"),
            r.stderr
          )
        }
      }
    }
  }
}

export const threadWasiSections = () => {
  if (dealtHere("threadWasi")) {
    // WP29 P3: on wasm32 a scope's tasks run one after another on the one
    // thread there is, as they do for `scope()` today (runtime/runtime-parallel.c).
    // What this pins is that the lock's compare-and-swap and release store lower
    // for a module without shared memory, and that `nish_mutex_wait` links on
    // WASI: the counter builds for `--profile wasi` and prints what the native
    // binary prints. It cannot tell a lock from none, because nothing on wasm32
    // runs two tasks at once; the native round trips are what test exclusion.
    if (!only || "thread_mutex_counter".includes(only) || "wasi".includes(only)) {
      if (WASI_SYSROOT && has("wasm-ld")) {
        const mutexDir = path.join(buildDir, "wasi_thread_mutex_counter")
        const mutexWasm = path.join(mutexDir, "app.wasm")
        const mutexEntry = path.join(linkDir, "thread_mutex_counter", "main.ts")
        const mutexBuilt = spawnNish(
          [mutexEntry, "-o", `${mutexDir}${path.sep}`, "--link", mutexWasm, "--profile", "wasi"],
          { cwd: root, encoding: "utf8" }
        )
        const mutexRun =
          mutexBuilt.status === 0
            ? spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", mutexWasm], {
                cwd: root,
                encoding: "utf8",
              })
            : mutexBuilt
        const mutexWant = fs.readFileSync(path.join(linkDir, "thread_mutex_counter", "expected.out"), "utf8")
        check(
          `link/thread_mutex_counter: the \`--profile wasi\` build (sysroot ${WASI_SYSROOT}) prints expected.out under Node's WASI`,
          mutexBuilt.status === 0 && mutexRun.status === 0 && mutexRun.stdout === mutexWant,
          shown(mutexRun)
        )
      } else {
        skip(
          `skipped: link/thread_mutex_counter: no WASI sysroot${has("wasm-ld") ? "" : " and no wasm-ld"} (set WASI_SYSROOT): the wasi build of the lock is not run`
        )
      }
    }
  }
}

export const arrayChecksSections = async () => {
  /** Whether util-linux's `prlimit` is on the path, for `spawnFaulting`. */
  const HAS_PRLIMIT = spawnSync("prlimit", ["--version"], { stdio: "ignore" }).status === 0

  /**
   * `spawnSync(exe, args, options)` for a program a check expects to die of a
   * signal, run with `RLIMIT_CORE` at 1 byte so the kernel writes no core for
   * it. A process that reserved the debug arena or the compact-class range
   * dumps every page of the reservation: a 1 TiB core, and minutes of kernel
   * time on a CI runner whose `core_pattern` pipes the core to a helper. A limit
   * of 1 is the one the kernel reads as "no core" for a pipe too, where 0 would
   * only stop a core file. Without `prlimit` the program runs as it is, and the
   * first such run prints one `NOTE` line saying the cores are back.
   */
  let warnedNoPrlimit = false
  const spawnFaulting = (exe, args, options) => {
    if (HAS_PRLIMIT) {
      return spawnSync("prlimit", ["--core=1:1", "--", exe, ...args], options)
    }
    if (!warnedNoPrlimit) {
      warnedNoPrlimit = true
      console.log(
        "NOTE  no `prlimit` on the path: the checks that expect a fault run with this shell's core limit"
      )
    }
    return spawnSync(exe, args, options)
  }

  if (dealtHere("arrayChecks")) {
    // WP15 §2.4: call-site ranges. The positives prove a callee's accesses from what
    // every call site guarantees, so the function named carries no check; each
    // negative breaks one rule the proof rests on, keeps its check, and panics when
    // run. `arr_range_call_exported` is driven by a C host, the caller the compiler
    // cannot see.
    if (!only || "arr_range_call".includes(only) || only.startsWith("arr_range_call")) {
      for (const [name, fn, count] of [
        ["arr_range_call", "Permute.swap", 0],
        ["arr_range_call_loop", "Counts.bump", 0],
        ["arr_range_call_loop", "total", 0],
        ["arr_range_call_countdown", "sumDown", 0],
        ["arr_range_call_countdown", "pairs", 0],
        ["arr_range_call_callee_pop", "Stack.get", 1],
        ["arr_range_call_grow", "visit", 1],
        ["arr_range_call_no_proof", "at", 1],
        ["arr_range_call_rebind", "Box.get", 1],
        ["arr_range_call_rebind_callee", "Box.take", 1],
        ["arr_range_call_two_sites", "at", 1],
        ["arr_range_call_exported", "pick", 1],
        ["arr_range_call_arrow", "at9", 1],
        ["arr_range_call_generic", "at9", 1],
        // #209's dominance rules, which `arr_repeat_check_flow` no longer reaches.
        ["arr_range_call_flow", "inBranch", 2],
        ["arr_range_call_flow", "shortCircuit", 2],
        ["arr_range_call_flow", "ternary", 2],
        ["arr_range_call_flow", "inLoop", 2],
        ["arr_range_call_flow", "inCondition", 1],
      ]) {
        const ll = caseLl(name)
        if (!fs.existsSync(ll)) {
          continue
        }
        const got = panicCount(fs.readFileSync(ll, "utf8"), fn.replace(".", "\\."))
        check(
          `${name}: \`${fn}\` keeps ${count} bounds check${count === 1 ? "" : "s"}`,
          got === count,
          `found ${got}`
        )
      }
      if (has("clang")) {
        for (const [name, rule, stdout, message] of [
          ["arr_range_call_no_proof", "a caller with no proof", "8", "5 >= 3"],
          ["arr_range_call_two_sites", "a second call site that proves nothing", "7\n8\n9", "5 >= 3"],
          ["arr_range_call_callee_pop", "a `pop` in a callee between the proof and the call", "4", "1 >= 1"],
          ["arr_range_call_grow", "a recursion whose index grows", "1\n2\n3", "3 >= 3"],
          [
            "arr_range_call_rebind",
            "a callee that stores the receiver's field before the call",
            "0",
            "5 >= 0",
          ],
          ["arr_range_call_rebind_callee", "a store to the field inside the callee", "", "2 >= 0"],
          ["arr_range_call_exported", "a host calling an exported function", "20", "7 >= 3"],
          ["arr_range_call_arrow", "a call from a lifted arrow", "2", "9 >= 3"],
          ["arr_range_call_generic", "a call from a generic instantiation", "2", "9 >= 3"],
        ]) {
          const ll = caseLl(name)
          if (!fs.existsSync(ll)) {
            continue
          }
          const exe = path.join(buildDir, name)
          const host = path.join(casesDir, `${name}.c`)
          const cc = linkNative(exe, ll, { driver: fs.existsSync(host) ? host : null })
          const run = cc.status === 0 ? spawnSync(exe) : null
          check(
            `${name}: ${rule} keeps the check, and the access panics`,
            run !== null &&
              run.status === 1 &&
              String(run.stderr).includes(`index out of range: ${message}`) &&
              String(run.stdout).trim() === stdout,
            run ? `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}` : String(cc.stderr)
          )
        }
      }
    }

    // An offset index (`offsetIndex` in `src/analysis/bounds.ts`). `arr_bounds_offset` is
    // the positive: a guard on the sum `i + c` proves `xs[i + c]`, so every
    // function in it keeps no check but `passed`, whose first access proves the
    // two after it. Each negative breaks one rule the proof rests on — the reach,
    // the floor, the exact sum — keeps its check, and panics when run. The
    // released compiler keeps twelve checks in the positive; this one keeps one.
    if (!only || "arr_bounds_offset".includes(only) || only.startsWith("arr_bounds_offset")) {
      for (const [name, fn, count] of [
        ["arr_bounds_offset", "sum4", 0],
        ["arr_bounds_offset", "pairs", 0],
        ["arr_bounds_offset", "window2", 0],
        ["arr_bounds_offset", "tail", 0],
        ["arr_bounds_offset", "passed", 1],
        ["arr_bounds_offset_reach", "tooFar", 1],
        ["arr_bounds_offset_other", "mixed", 1],
        ["arr_bounds_offset_floor", "pick", 1],
      ]) {
        const ll = caseLl(name)
        if (!fs.existsSync(ll)) {
          continue
        }
        const got = panicCount(fs.readFileSync(ll, "utf8"), fn)
        check(
          `${name}: \`${fn}\` keeps ${count} bounds check${count === 1 ? "" : "s"}`,
          got === count,
          `found ${got}`
        )
      }
      if (has("clang")) {
        for (const [name, rule, stdout, message] of [
          ["arr_bounds_offset_reach", "a guard that reaches one short", "", "3 >= 3"],
          ["arr_bounds_offset_other", "a guard on another array's length", "", "2 >= 2"],
          [
            "arr_bounds_offset_floor",
            "a sum with no floor under its local",
            "2",
            "18446744073709551612 >= 3",
          ],
        ]) {
          const ll = caseLl(name)
          if (!fs.existsSync(ll)) {
            continue
          }
          const exe = path.join(buildDir, name)
          const cc = linkNative(exe, ll, { driver: null })
          const run = cc.status === 0 ? spawnSync(exe) : null
          check(
            `${name}: ${rule} keeps the check, and the access panics`,
            run !== null &&
              run.status === 1 &&
              String(run.stderr).includes(`index out of range: ${message}`) &&
              String(run.stdout).trim() === stdout,
            run ? `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}` : String(cc.stderr)
          )
        }
      }
    }

    // A computed index proved by its range (`provesByRange` in `src/analysis/bounds.ts`).
    // `arr_bounds_range` is the positive: `c + r`, `c - r + 7` and `r * 4 + c`
    // stay inside the lengths the arrays were made with, so no check survives.
    // Each negative breaks one rule the proof rests on and keeps its check: a
    // range past the length, a range below zero, and an index whose call or whose
    // `new`'s constructor shrinks the array panic when run; an unsigned sum and a
    // length known only at run time are pinned by their counts.
    if (!only || "arr_bounds_range".includes(only) || only.startsWith("arr_bounds_range")) {
      for (const [name, fn, count] of [
        ["arr_bounds_range", "diagonals", 0],
        ["arr_bounds_range", "board", 0],
        ["arr_bounds_range_past", "diagonals", 1],
        ["arr_bounds_range_negative", "diagonals", 1],
        ["arr_bounds_range_call", "nish_main", 1],
        ["arr_bounds_range_new", "nish_main", 1],
        ["arr_bounds_range_kept", "unsignedSum", 1],
        ["arr_bounds_range_kept", "unknownLength", 1],
      ]) {
        const ll = caseLl(name)
        if (!fs.existsSync(ll)) {
          continue
        }
        const got = panicCount(fs.readFileSync(ll, "utf8"), fn)
        check(
          `${name}: \`${fn}\` keeps ${count} bounds check${count === 1 ? "" : "s"}`,
          got === count,
          `found ${got}`
        )
      }
      if (has("clang")) {
        for (const [name, rule, stdout, message] of [
          ["arr_bounds_range_past", "a range that reaches the length", "", "14 >= 14"],
          ["arr_bounds_range_negative", "a range that goes below zero", "", "18446744073709551615 >= 16"],
          ["arr_bounds_range_call", "an index whose call shrinks the array", "", "15 >= 15"],
          ["arr_bounds_range_new", "an index whose constructor shrinks the array", "", "15 >= 15"],
        ]) {
          const ll = caseLl(name)
          if (!fs.existsSync(ll)) {
            continue
          }
          const exe = path.join(buildDir, name)
          const cc = linkNative(exe, ll, { driver: null })
          const run = cc.status === 0 ? spawnSync(exe) : null
          check(
            `${name}: ${rule} keeps the check, and the access panics`,
            run !== null &&
              run.status === 1 &&
              String(run.stderr).includes(`index out of range: ${message}`) &&
              String(run.stdout).trim() === stdout,
            run ? `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}` : String(cc.stderr)
          )
        }
      }
    }

    // The length of an array a helper returns (`returnedLength` in
    // `src/analysis/bounds.ts`). `arr_bounds_returned` is the positive: `filled(8, 2)`,
    // `sized()`, `grown(3)`, `either(true)` and `this.rows = filledFlags(8)` each
    // start the caller's array with the length the helper built, so no check
    // survives. Each negative breaks one rule the proof rests on and keeps its
    // check: a helper that pops its array, hands it to a function, or stores it;
    // a second return that is shorter; a store whose call rebinds the receiver;
    // and a size whose name the body declares again, shadowing a module constant
    // or a parameter — each panics when run. `arr_bounds_returned_through` hands
    // the array to a callee that keeps its length, through a chain and a
    // recursion, and its negatives panic where the callee returns the array,
    // hands it on to one that pops, pops inside a recursion, stores it, or is a
    // function parameter, and where an answer drawn on a recursion's assumption
    // would have been remembered (`_through_memo`). A size the call does not fix, a size
    // the body computes, a generic helper, an arrow in the body, a method and a
    // `let` receiver are pinned by their counts.
    if (!only || "arr_bounds_returned".includes(only) || only.startsWith("arr_bounds_returned")) {
      for (const [name, fn, count] of [
        ["arr_bounds_returned", "sum8", 0],
        ["arr_bounds_returned", "corners", 0],
        ["arr_bounds_returned", "Board.reset", 0],
        ["arr_bounds_returned_pop", "nish_main", 1],
        ["arr_bounds_returned_passed", "nish_main", 1],
        ["arr_bounds_returned_stored", "nish_main", 1],
        ["arr_bounds_returned_least", "nish_main", 1],
        ["arr_bounds_returned_rebind", "nish_main", 1],
        ["arr_bounds_returned_shadow", "nish_main", 1],
        ["arr_bounds_returned_shadow_param", "nish_main", 1],
        ["arr_bounds_returned_through", "ends", 0],
        ["arr_bounds_returned_through_return", "nish_main", 1],
        ["arr_bounds_returned_through_deep", "nish_main", 1],
        ["arr_bounds_returned_through_cycle", "nish_main", 1],
        ["arr_bounds_returned_through_store", "nish_main", 1],
        ["arr_bounds_returned_through_param", "nish_main", 1],
        ["arr_bounds_returned_through_memo", "nish_main", 1],
        ["arr_bounds_returned_kept", "unknownSize", 1],
        ["arr_bounds_returned_kept", "computedSize", 1],
        ["arr_bounds_returned_kept", "shadowedSize", 1],
        ["arr_bounds_returned_kept", "genericSize", 1],
        ["arr_bounds_returned_kept", "arrowSize", 1],
        ["arr_bounds_returned_kept", "methodSize", 1],
        ["arr_bounds_returned_kept", "letReceiver", 1],
      ]) {
        const ll = caseLl(name)
        if (!fs.existsSync(ll)) {
          continue
        }
        const got = panicCount(fs.readFileSync(ll, "utf8"), fn)
        check(
          `${name}: \`${fn}\` keeps ${count} bounds check${count === 1 ? "" : "s"}`,
          got === count,
          `found ${got}`
        )
      }
      if (has("clang")) {
        for (const [name, rule, stdout, message] of [
          ["arr_bounds_returned_pop", "a helper that pops its array", "", "3 >= 3"],
          ["arr_bounds_returned_passed", "a helper that hands its array to a function", "", "3 >= 3"],
          ["arr_bounds_returned_stored", "a helper that stores its array", "", "3 >= 3"],
          ["arr_bounds_returned_least", "a shorter second return", "2", "5 >= 2"],
          ["arr_bounds_returned_rebind", "a call that rebinds the receiver", "", "5 >= 0"],
          ["arr_bounds_returned_shadow", "a local that shadows the size's constant", "", "7 >= 2"],
          ["arr_bounds_returned_shadow_param", "a local that shadows the size's parameter", "", "7 >= 1"],
          ["arr_bounds_returned_through_return", "a callee that returns its array", "", "3 >= 3"],
          [
            "arr_bounds_returned_through_deep",
            "a callee that hands its array to one that pops",
            "",
            "3 >= 3",
          ],
          ["arr_bounds_returned_through_cycle", "a recursion that pops on the way", "", "3 >= 3"],
          ["arr_bounds_returned_through_store", "a callee that stores its array", "", "3 >= 3"],
          ["arr_bounds_returned_through_param", "a call of a function parameter", "", "3 >= 3"],
          ["arr_bounds_returned_through_memo", "an answer drawn on a recursion's assumption", "2", "3 >= 2"],
        ]) {
          const ll = caseLl(name)
          if (!fs.existsSync(ll)) {
            continue
          }
          const exe = path.join(buildDir, name)
          const cc = linkNative(exe, ll, { driver: null })
          const run = cc.status === 0 ? spawnSync(exe) : null
          check(
            `${name}: ${rule} keeps the check, and the access panics`,
            run !== null &&
              run.status === 1 &&
              String(run.stderr).includes(`index out of range: ${message}`) &&
              String(run.stdout).trim() === stdout,
            run ? `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}` : String(cc.stderr)
          )
        }
      }
    }

    // A helper in another module gives no length when it hands its array to a
    // function: a call in its body is resolved only in the caller's own module
    // (`passesKeepingLength`), so `tests/link/arr_bounds_returned_import`'s
    // `main` keeps its one check. The link loop runs it and checks its output.
    if (!only || "arr_bounds_returned_import".includes(only) || only.startsWith("arr_bounds_returned")) {
      const dir = path.join(buildDir, "arr_bounds_returned_import")
      fs.rmSync(dir, { recursive: true, force: true })
      const r = spawnNish(
        [
          path.join("tests", "link", "arr_bounds_returned_import", "main.ts"),
          "--link",
          path.join(dir, "exe"),
        ],
        { cwd: root, encoding: "utf8", env: { ...process.env, CC: "true" } }
      )
      const ll = path.join(dir, "exe.modules", "main.ll")
      const ir = r.status === 0 && fs.existsSync(ll) ? fs.readFileSync(ll, "utf8") : ""
      const got = ir === "" ? -1 : panicCount(ir, "nish_main")
      check(
        "arr_bounds_returned_import: a helper from another module that hands its array on keeps the caller's check",
        got === 1,
        ir === "" ? `exit ${r.status}\n${r.stderr}` : `found ${got}`
      )
    }

    // The rule's reason for being: AWFY Queens fills its four boards with
    // `filledBooleans(n)` and `filledMinusOne(n)`, and with the lengths those calls
    // return, the call-site ranges of a `--link` build carry them into the
    // recursion, where `c + r` and `c - r + 7` are proved by their ranges
    // (`provesByRange`). Its three hot methods carry no check. `CC=true` stops at
    // the IR, as `range_reference` does.
    if (!only || "arr_bounds_returned_awfy".includes(only) || only.startsWith("arr_bounds_returned")) {
      const dir = path.join(buildDir, "arr_bounds_returned_awfy")
      fs.rmSync(dir, { recursive: true, force: true })
      const r = spawnNish([path.join("bench", "awfy", "main.ts"), "--link", path.join(dir, "exe")], {
        cwd: root,
        encoding: "utf8",
        env: { ...process.env, CC: "true" },
      })
      const ll = path.join(dir, "exe.modules", "queens.ll")
      const ir = r.status === 0 && fs.existsSync(ll) ? fs.readFileSync(ll, "utf8") : ""
      for (const fn of ["Queens.getRowColumn", "Queens.setRowColumn", "Queens.placeQueen"]) {
        const got = ir === "" ? -1 : panicCount(ir, fn)
        check(
          `arr_bounds_returned_awfy: \`${fn}\` keeps no bounds check in a \`--link\` build`,
          got === 0,
          ir === "" ? `exit ${r.status}\n${r.stderr}` : `found ${got}`
        )
      }
    }

    // The soundness pin of the call-site ranges pass's narrowing and shortcuts
    // (`src/analysis/ranges.ts`; docs/ARCHITECTURE.md, the call-site ranges row).
    // `--range-reference` runs the pass by the rule #222 shipped — every access
    // pass 2 left checked opens a body, every round joins every entry again, every
    // reached caller is walked to its end — and the default must prove exactly
    // what it proves. `src/` is the largest program there is, and the closed world
    // of `--link` is where the pass has the most candidates, so both are compiled
    // both ways and every module's IR and every warning must be byte-identical. The
    // executable is not the point: `CC=true` turns the link into a no-op after the
    // IR is written. AWFY, whose recursions walk the most rounds, goes the same way.
    if (!only || "range_reference".includes(only) || only.startsWith("range_reference")) {
      for (const [label, entry] of [
        ["src/", path.join("src", "compile.ts")],
        ["bench/awfy", path.join("bench", "awfy", "main.ts")],
      ]) {
        for (const [mode, args] of [
          ["--link", (dir) => ["--link", path.join(dir, "exe")]],
          ["IR only", (dir) => ["-o", `${dir}${path.sep}`]],
        ]) {
          const out = {}
          for (const flavour of ["narrowed", "reference"]) {
            const dir = path.join(
              buildDir,
              "range_reference",
              label.replace(/\W/g, "_"),
              mode === "--link" ? "link" : "ir",
              flavour
            )
            fs.rmSync(dir, { recursive: true, force: true })
            const extra = flavour === "reference" ? ["--range-reference"] : []
            const r = spawnNish([entry, ...args(dir), "--json", ...extra], {
              cwd: root,
              encoding: "utf8",
              env: { ...process.env, CC: "true" },
              maxBuffer: 64 * 1024 * 1024,
            })
            const modules = mode === "--link" ? path.join(dir, "exe.modules") : dir
            const lls = fs.existsSync(modules)
              ? fs
                  .readdirSync(modules)
                  .filter((f) => f.endsWith(".ll"))
                  .sort()
              : []
            out[flavour] = {
              status: r.status,
              warnings: r.stdout,
              modules: lls.map((f) => [f, fs.readFileSync(path.join(modules, f), "utf8")]),
            }
          }
          const a = out.narrowed
          const b = out.reference
          const differ = []
          if (a.modules.length !== b.modules.length) {
            differ.push(`${a.modules.length} modules against ${b.modules.length}`)
          }
          for (let k = 0; k < a.modules.length && k < b.modules.length; k++) {
            if (a.modules[k][0] !== b.modules[k][0] || a.modules[k][1] !== b.modules[k][1]) {
              differ.push(a.modules[k][0])
            }
          }
          if (a.warnings !== b.warnings) {
            differ.push("the --json warnings")
          }
          check(
            `range_reference: ${label} (${mode}) proves the same with the narrowed candidates as with every candidate (${a.modules.length} modules)`,
            a.status === 0 && b.status === 0 && a.modules.length > 0 && differ.length === 0,
            `exit ${a.status} / ${b.status}; differ: ${differ.join(", ")}`
          )
        }
      }
    }

    // The reference build of the soundness differential (`--no-elision`,
    // `noElision` in `src/driver/options.ts`; `tests/differential/soundness.js`). One
    // program reaches every proof the flag turns off: `sum` indexes by a loop
    // counter proven in bounds whose increment is proven to fit, `norm` builds a
    // `Point` that never escapes, `width` makes a string per iteration that the
    // inferred loop arena reclaims. The default build must show each elision and
    // the reference none of them, so a switch that stops working cannot leave the
    // differential comparing a build with itself. Then a sample of `tests/cases`
    // runs both ways and must print the same.
    if (!only || "no_elision".includes(only) || only.startsWith("no_elision")) {
      const dir = path.join(buildDir, "no_elision")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const src = path.join(dir, "elide.ts")
      fs.writeFileSync(
        src,
        [
          "class Point { x: i32; y: i32; constructor(x: i32, y: i32) { this.x = x; this.y = y } }",
          "const sum = (xs: i32[]): i32 => { let total = 0; for (let i = 0; i < xs.length; i++) { total += xs[i] } return total }",
          "const norm = (x: i32, y: i32): i32 => { const p = new Point(x, y); return p.x * p.x + p.y * p.y }",
          "const width = (n: i32): i32 => { let w = 0; for (let i = 0; i < n; i++) { const s = `${i}`; w = w + s.length } return w }",
          "export const main = (): void => { console.log(`${sum([1, 2, 3])} ${norm(3, 4)} ${width(12)}`) }",
          "",
        ].join("\n")
      )
      const irOf = (extra) => {
        const out = path.join(dir, `${extra.length > 0 ? "reference" : "default"}.ll`)
        const r = spawnNish([src, "-o", out, ...extra], { cwd: root, encoding: "utf8" })
        return {
          status: r.status,
          stderr: r.stderr,
          ir: fs.existsSync(out) ? fs.readFileSync(out, "utf8") : "",
        }
      }
      // One function's body, from its `define` to the closing brace.
      const bodies = (ir) => {
        const body = (name) => {
          const at = ir.search(new RegExp(`^define [^\\n]*@${name}\\(`, "m"))
          return at < 0 ? "" : ir.slice(at, ir.indexOf("\n}\n", at) + 2)
        }
        return { sum: body("sum"), norm: body("norm"), width: body("width") }
      }
      const elided = irOf([])
      const reference = irOf(["--no-elision"])
      check(
        "no_elision: the program compiles both ways",
        elided.status === 0 && reference.status === 0,
        `${elided.stderr}\n${reference.stderr}`
      )
      const a = bodies(elided.ir)
      const b = bodies(reference.ir)
      const arena = /nish_arena_(mark|release)|@nish_arena\b/
      // The runtime prelude's declarations keep their attributes: they state the
      // runtime's contract, not a proof about this program.
      const attributes = /\b(noalias|nocapture|willreturn|readonly|dereferenceable)\b|!tbaa/
      const own = (fns) => Object.values(fns).join("")
      for (const [what, ok, detail] of [
        ["a proven index has no `nish_panic_index`", !a.sum.includes("nish_panic_index"), a.sum],
        ["the reference keeps `nish_panic_index`", b.sum.includes("nish_panic_index"), b.sum],
        ["a proven add carries `nsw`", / add nsw /.test(a.sum), a.sum],
        [
          "the reference has no `nsw` and checks the add",
          !/ nsw /.test(reference.ir) &&
            b.sum.includes("llvm.sadd.with.overflow") &&
            b.sum.includes("nish_panic_overflow"),
          b.sum,
        ],
        [
          "the default has proof-backed attributes and TBAA",
          attributes.test(own(a)) && own(a).includes("!tbaa"),
          own(a),
        ],
        [
          "the reference has none",
          !attributes.test(own(b)),
          own(b)
            .split("\n")
            .filter((line) => attributes.test(line))
            .slice(0, 5)
            .join("\n"),
        ],
        ["a `Point` that never escapes is an `alloca`", /alloca %struct\.Point\b(?!\*)/.test(a.norm), a.norm],
        [
          "the reference allocates it",
          !/alloca %struct\.Point\b(?!\*)/.test(b.norm) && b.norm.includes("@nish_alloc_struct("),
          b.norm,
        ],
        ["the loop's strings are reclaimed by an inferred arena", arena.test(a.width), a.width],
        ["the reference reclaims nothing", !arena.test(b.width), b.width],
      ]) {
        check(`no_elision: ${what}`, ok, detail)
      }
      const runs = [[], ["--no-elision"]].map((extra) => {
        const exe = path.join(dir, extra.length > 0 ? "reference" : "default")
        const link = spawnNish([src, "--link", exe, ...extra], { cwd: root, encoding: "utf8" })
        return link.status === 0 ? spawnSync(exe, [], { encoding: "utf8" }).stdout : `link: ${link.stderr}`
      })
      check(
        "no_elision: both builds print `6 25 14`",
        runs[0] === "6 25 14\n" && runs[1] === runs[0],
        runs.join("\n---\n")
      )
      // The `ffi-length` check a `toU64(buf.length)` count proves is written
      // only by the reference.
      const ffi = path.join(dir, "ffi.ts")
      fs.writeFileSync(
        ffi,
        [
          "declare function strnlen(s: readonly u8[], n: u64): u64",
          "export const find = (xs: readonly u8[]): u64 => strnlen(xs, toU64(xs.length))",
          "",
        ].join("\n")
      )
      const ffiIr = [[], ["--no-elision"]].map((extra) => {
        const out = path.join(dir, `ffi${extra.length > 0 ? "-reference" : ""}.ll`)
        const r = spawnNish([ffi, "-o", out, ...extra], { cwd: root, encoding: "utf8" })
        return r.status === 0 ? fs.readFileSync(out, "utf8") : `compile: ${r.stderr}`
      })
      check(
        "no_elision: a proven FFI count has no `ffi.length` check",
        ffiIr[0].includes("@strnlen(") && !ffiIr[0].includes("ffi.length"),
        ffiIr[0]
      )
      check("no_elision: the reference checks the count", ffiIr[1].includes("ffi.length"), ffiIr[1])
      // One function per switch of `Options.noElision` the first program does not
      // reach, each with the mark its proof leaves in the default IR and the
      // reference must not have. The flag changes every function's attributes, so
      // only a pin per switch shows that one is wired.
      const switches = path.join(dir, "switches.ts")
      fs.writeFileSync(
        switches,
        [
          'import { parallelFrom } from "nish/threads"',
          "class Board { cells: i32[]; constructor() { this.cells = [0, 0, 0, 0] } }",
          "const clampHead = (s: string): string => { const n = s.length; return s.substring(0, n) }",
          "const entry = (b: u8): integer<0, 255> => { const r: integer<0, 255> = toI32(b); return r }",
          "const disjoint = (): u8[] => { const dst: u8[] = [0, 0, 0, 0]; const src: u8[] = [1, 2]; dst.set(src, 1); return dst }",
          "const raise = (m: Map<string, number>, k: string): boolean => { if (m.has(k)) { m.set(k, 10); return true } return false }",
          "const piece = (i: i32): string => `${i},`",
          'const joined = (n: i32): string => { let s = ""; for (let i = 0; i < n; i++) { s = s + piece(i) } return s }',
          "const pick = (xs: i32[], i: i32): i32 => xs[i]",
          "const picks = (xs: i32[]): i32 => { let t = 0; for (let i = 0; i < xs.length; i++) { t = t + pick(xs, i) } return t }",
          "const last = <T>(xs: T[], x: T): T => { let r = x; for (let i = 0; i < xs.length; i++) { r = xs[i] } return r }",
          "const widths = (n: i32): i32[] => parallelFrom(n, (i) => `${i}`.length)",
          "const headOf = <T>(s: string, x: T): string => { const n = s.length; return s.substring(0, n) }",
          "const entryOf = <T>(b: u8, x: T): integer<0, 255> => { const r: integer<0, 255> = toI32(b); return r }",
          "const spliceOf = <T>(x: T): u8[] => { const dst: u8[] = [0, 0, 0, 0]; const src: u8[] = [1, 2]; dst.set(src, 1); return dst }",
          "const raiseOf = <T>(m: Map<string, T>, k: string, v: T): boolean => { if (m.has(k)) { m.set(k, v); return true } return false }",
          "export const main = (): void => {",
          "  const m = new Map<string, number>()",
          '  m.set("a", 1)',
          "  const w = widths(12)",
          '  console.log(`${new Board().cells.length} ${clampHead("abc")} ${entry(7)} ${disjoint().length} ${raise(m, "a")}`)',
          '  console.log(`${joined(3)} ${picks([1, 2])} ${last([1, 2], 0)} ${last(["x"], "y")} ${w[11]}`)',
          '  console.log(`${headOf("abc", 1)} ${entryOf(7, 1)} ${spliceOf(1).length} ${raiseOf(m, "a", 20)}`)',
          "}",
          "",
        ].join("\n")
      )
      const [sw, swRef] = [[], ["--no-elision"]].map((extra) => {
        const out = path.join(dir, `switches${extra.length > 0 ? "-reference" : ""}${path.sep}`)
        const r = spawnNish([switches, "-o", out, "--no-warn-performance", ...extra], {
          cwd: root,
          encoding: "utf8",
        })
        const ll = path.join(out, "switches.ll")
        return r.status === 0 && fs.existsSync(ll) ? fs.readFileSync(ll, "utf8") : `compile: ${r.stderr}`
      })
      const fn = (ir, name) => {
        const at = ir.search(new RegExp(`^define [^\\n]*@${name.replace(/\$/g, "\\$")}\\(`, "m"))
        return at < 0 ? `no @${name}` : ir.slice(at, ir.indexOf("\n}\n", at) + 2)
      }
      const count = (text, re) => (text.match(re) ?? []).length
      const clamps = /@llvm\.smin\.i64\(/g
      for (const [what, ok, detail] of [
        [
          "a proven `substring` bound is not clamped",
          count(fn(sw, "clampHead"), clamps) < count(fn(swRef, "clampHead"), clamps),
          `${fn(sw, "clampHead")}\n---\n${fn(swRef, "clampHead")}`,
        ],
        [
          "a proven range entry has no check",
          !fn(sw, "entry").includes("rng.fail") && fn(swRef, "entry").includes("rng.fail"),
          `${fn(sw, "entry")}\n---\n${fn(swRef, "entry")}`,
        ],
        [
          "a disjoint `set` is a memcpy",
          fn(sw, "disjoint").includes("@llvm.memcpy") && fn(swRef, "disjoint").includes("@llvm.memmove"),
          `${fn(sw, "disjoint")}\n---\n${fn(swRef, "disjoint")}`,
        ],
        [
          "a fused `has`/`set` shares one probe",
          fn(sw, "raise$").includes(".setValueAt(") && !fn(swRef, "raise$").includes(".setValueAt("),
          `${fn(sw, "raise$")}\n---\n${fn(swRef, "raise$")}`,
        ],
        [
          "a call site reclaims what its callee left",
          fn(sw, "joined").includes("@nish_arena_keep(") &&
            !fn(swRef, "joined").includes("@nish_arena_keep("),
          `${fn(sw, "joined")}\n---\n${fn(swRef, "joined")}`,
        ],
        [
          "a fixed-length array field is laid inline",
          /^%struct\.Board = type \{ \{ %struct\.nish_array, \[4 x i32\] \} \}$/m.test(sw) &&
            /^%struct\.Board = type \{ %struct\.nish_array\* \}$/m.test(swRef),
          `${sw.match(/^%struct\.Board = .*$/m)}\n---\n${swRef.match(/^%struct\.Board = .*$/m)}`,
        ],
        [
          "an index every call site proves has no check",
          !fn(sw, "pick").includes("nish_panic_index") && fn(swRef, "pick").includes("nish_panic_index"),
          `${fn(sw, "pick")}\n---\n${fn(swRef, "pick")}`,
        ],
        [
          "an instantiation's proven index has no check",
          ["last$i32", "last$str"].every(
            (f) => !fn(sw, f).includes("nish_panic_index") && fn(swRef, f).includes("nish_panic_index")
          ),
          `${fn(sw, "last$i32")}\n---\n${fn(swRef, "last$i32")}`,
        ],
        // The instantiation tables, one switch at a time: `forgetProofs` clears
        // each table of each instance apart from the program's own.
        [
          "an instantiation's proven no-overflow is `nsw`",
          fn(sw, "last$i32").includes("add nsw") && !fn(swRef, "last$i32").includes("add nsw"),
          `${fn(sw, "last$i32")}\n---\n${fn(swRef, "last$i32")}`,
        ],
        [
          "an instantiation's proven `substring` bound is not clamped",
          count(fn(sw, "headOf$i32"), clamps) < count(fn(swRef, "headOf$i32"), clamps),
          `${fn(sw, "headOf$i32")}\n---\n${fn(swRef, "headOf$i32")}`,
        ],
        [
          "an instantiation's proven range entry has no check",
          !fn(sw, "entryOf$i32").includes("rng.fail") && fn(swRef, "entryOf$i32").includes("rng.fail"),
          `${fn(sw, "entryOf$i32")}\n---\n${fn(swRef, "entryOf$i32")}`,
        ],
        [
          "an instantiation's disjoint `set` is a memcpy",
          fn(sw, "spliceOf$i32").includes("@llvm.memcpy") &&
            fn(swRef, "spliceOf$i32").includes("@llvm.memmove"),
          `${fn(sw, "spliceOf$i32")}\n---\n${fn(swRef, "spliceOf$i32")}`,
        ],
        [
          "an instantiation's fused `has`/`set` shares one probe",
          fn(sw, "raiseOf$i32").includes(".setValueAt(") &&
            !fn(swRef, "raiseOf$i32").includes(".setValueAt("),
          `${fn(sw, "raiseOf$i32")}\n---\n${fn(swRef, "raiseOf$i32")}`,
        ],
        [
          "a parallel body gets an arena scope",
          fn(sw, "widths$arrow0").includes("@nish_arena_mark(") &&
            !fn(swRef, "widths$arrow0").includes("nish_arena_"),
          `${fn(sw, "widths$arrow0")}\n---\n${fn(swRef, "widths$arrow0")}`,
        ],
      ]) {
        check(`no_elision: ${what}; the reference keeps it`, ok, detail)
      }
      // The runner, as CI runs it, through the differential itself.
      const soundness = (args) =>
        spawnSync(process.execPath, [path.join(root, "tests", "differential", "soundness.js"), ...args], {
          cwd: root,
          encoding: "utf8",
          maxBuffer: 64 * 1024 * 1024,
        })
      const summary = (r) => {
        const counts = {}
        for (const [, k, v] of String(r.stdout).matchAll(/\b(\w+)=(\d+)\b/g)) {
          counts[k] = Number(v)
        }
        return counts
      }
      // The flag changes the IR and must change nothing a program prints: a
      // sample spread across the corpus. Every one of the sample is to be
      // compared, and every one built two different programs: a runner that
      // handed the flag to both sides, or to neither, compares nothing.
      const sample = soundness([
        "--corpus",
        path.join(root, "tests", "cases"),
        "--sample",
        "40",
        "--compiler",
        NISH,
      ])
      const counts = summary(sample)
      check(
        "no_elision: a sample of tests/cases prints the same with and without --no-elision",
        sample.status === 0 && counts.agree === 40 && counts.elided === 40,
        `exit ${sample.status}\n${sample.stdout.slice(-4000)}\n${sample.stderr.slice(-2000)}`
      )
      // And it sees a difference that is only in stderr: a compiler that builds
      // the reference from a program whose panic says something else. Both exit 1
      // and print the same stdout.
      const pair = path.join(dir, "pair")
      for (const [side, word] of [
        ["default", "one"],
        ["reference", "two"],
      ]) {
        fs.mkdirSync(path.join(pair, side), { recursive: true })
        fs.writeFileSync(
          path.join(pair, side, "panics.ts"),
          `export const main = (): void => { console.log("a"); panic("${word}") }\n`
        )
      }
      const swap = path.join(dir, "swap.mjs")
      fs.writeFileSync(
        swap,
        [
          "#!/usr/bin/env node",
          'import { spawnSync } from "node:child_process"',
          "const args = process.argv.slice(2)",
          `const swapped = args.includes("--no-elision") ? args.map((a) => a.replace(${JSON.stringify(`${path.sep}default${path.sep}`)}, ${JSON.stringify(`${path.sep}reference${path.sep}`)})) : args`,
          `process.exitCode = spawnSync(${JSON.stringify(NISH)}, swapped, { stdio: "inherit" }).status ?? 1`,
          "",
        ].join("\n")
      )
      fs.chmodSync(swap, 0o755)
      const differs = soundness([
        "--corpus",
        path.join(pair, "default"),
        "--only",
        "panics",
        "--compiler",
        swap,
      ])
      check(
        "no_elision: a panic only stderr tells apart is a difference",
        differs.status === 1 && differs.stdout.includes("panic: default one, --no-elision two"),
        `exit ${differs.status}\n${differs.stdout}\n${differs.stderr}`
      )
      // And a hang on one side only is a difference, not the runner's limit: the
      // reference never ends, and the default prints and exits. The reference
      // keeps printing, so where the kill cuts its output differs between its two
      // runs, and still it is a difference rather than nondeterministic.
      fs.writeFileSync(
        path.join(pair, "default", "hangs.ts"),
        'export const main = (): void => { console.log("a") }\n'
      )
      fs.writeFileSync(
        path.join(pair, "reference", "hangs.ts"),
        [
          "export const main = (): void => {",
          "  let i = 0",
          "  let n = 0",
          "  while (true) { i = i + 1; if (i === 20000000) { i = 0; n = n + 1; console.log(`${n}`) } }",
          "}",
          "",
        ].join("\n")
      )
      const hangs = soundness([
        "--corpus",
        path.join(pair, "default"),
        "--only",
        "hangs",
        "--run-timeout",
        "2",
        "--compiler",
        swap,
      ])
      check(
        "no_elision: a run that hangs on one side only is a difference",
        hangs.status === 1 &&
          hangs.stdout.includes("ending: default exit 0, --no-elision timeout") &&
          summary(hangs).differ === 1,
        `exit ${hangs.status}\n${hangs.stdout}\n${hangs.stderr}`
      )
    }

    // #183: a function that can reach `nish_panic_index` through an unproven
    // `charCodeAt` is not `willreturn`. With the attribute on `main`, the speed
    // profile's optimiser deleted the loop that panics and the program exited 0.
    // The link goes through `--profile speed` itself rather than `linkNative`, so
    // the check covers the pipeline a user's build runs.
    if (has("clang") && (!only || "attr_panic_charcodeat".includes(only))) {
      const exe = path.join(buildDir, "attr_panic_charcodeat")
      const link = spawnNish(
        [path.join(casesDir, "attr_panic_charcodeat.ts"), "--link", exe, "--profile", "speed"],
        { cwd: root, encoding: "utf8" }
      )
      const run = link.status === 0 ? spawnSync(exe, { encoding: "utf8" }) : null
      check(
        "attr_panic_charcodeat: --profile speed keeps the panic of an unproven charCodeAt (exit 1, `5 >= 0`)",
        run !== null &&
          run.status === 1 &&
          run.stderr.includes("index out of range: 5 >= 0") &&
          run.stdout.trim() === "before",
        run ? `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}` : link.stderr
      )
    }

    if (!only || only.startsWith("destructur")) {
      const ll = caseLl("destructure_out_of_range")
      if (!fs.existsSync(ll)) {
        skip("destructure_out_of_range: no .ll was built for it")
      } else {
        const exe = path.join(buildDir, "destructure_out_of_range")
        const cc = linkNative(exe, ll)
        const run = cc.status === 0 ? spawnSync(exe) : null
        check(
          "destructure_out_of_range: `const [a, , , , , f] = xs` over 3 elements exits 1 with `index out of range: 5 >= 3`, as `xs[5]` does",
          run !== null &&
            run.status === 1 &&
            String(run.stderr).includes("index out of range: 5 >= 3") &&
            String(run.stdout).trim() === "3",
          run ? `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}` : String(cc.stderr)
        )
      }
      // A struct a pattern reads stays on the stack: `destructure_stack`'s
      // `Point` is an `alloca`, and nothing in `sum` reaches the arena or heap.
      const stack = caseLl("destructure_stack")
      if (!fs.existsSync(stack)) {
        skip("destructure_stack: no .ll was built for it")
      } else {
        const sum = /^define [^\n]*@sum\([\s\S]*?^\}/m.exec(fs.readFileSync(stack, "utf8"))
        const text = sum ? sum[0] : ""
        check(
          "destructure_stack: sum allocates its Point with alloca and calls no arena or heap allocator",
          /alloca %struct\.Point,/.test(text) &&
            !/call [^\n]*@(nish_arena_\w*|nish_alloc\w*|malloc|calloc|realloc)\(/.test(text),
          text
        )
      }
      // Loop-flow reads a pattern's names as it reads hand-written locals, and
      // the element-reference pass roots them where the twin's are (R5-1): each
      // pattern is refused exactly where its twin is.
      for (const name of ["loop_flow", "moved_field", "moved_nested", "moved_this", "moved_call"]) {
        const twins = [`reject_destructure_${name}`, `reject_destructure_${name}_plain`].map((c) =>
          fs.readFileSync(path.join(casesDir, `${c}.err`), "utf8")
        )
        check(
          `reject_destructure_${name}: the pattern and its hand-written twin are refused with the same diagnostic`,
          twins[0] === twins[1],
          `${twins[0]}\n----\n${twins[1]}`
        )
      }
      // A pattern is the reads it stands for: each `<form>_pattern` body is its
      // `<form>_plain` twin's, unoptimised (local names aside) and after `opt -O2`.
      const zero = caseLl("destructure_zero_cost")
      // `member` reads through `h.pt` and `h.items`, a field path the pattern
      // reads again where it is written, as the twin does.
      const forms = [
        "object",
        "array",
        "for",
        "local",
        "fresh",
        "guard",
        "guard_loop",
        "call",
        "hole",
        "let",
        "rows",
        "member",
      ]
      // The local a `<form>_plain` twin names its receiver, which the pattern
      // holds in its hidden `pattern.N` instead (a field path has none).
      const twinReceiver = { for: "point", local: "point", fresh: "xs", call: "p", rows: "row" }
      const bodyOf = (ir, name) => {
        const m = new RegExp(`^define [^\\n]*@${name}\\([^]*?^\\}`, "m").exec(ir)
        return m ? m[0].replace(`@${name}(`, "@F(") : null
      }
      if (!fs.existsSync(zero)) {
        skip("destructure_zero_cost: no .ll was built for it")
      } else {
        const raw = fs.readFileSync(zero, "utf8")
        // Unoptimised, only a pattern's hidden receiver's number and the
        // absolute ids of numbered temporaries and metadata may differ: each is
        // renumbered by its first use in the body, so a temporary read in
        // another order, or one more of them, still fails, and every named local
        // must match.
        const renumber = (text, re, prefix) => {
          const seen = new Map()
          return text.replace(re, (id) => {
            if (!seen.has(id)) {
              seen.set(id, `${prefix}${seen.size}`)
            }
            return seen.get(id)
          })
        }
        const plain = (name) => {
          const b = bodyOf(raw, name)
          return b
            ? renumber(renumber(b.replace(/%pattern\.\d+/g, "%pattern.N"), /%\d+\b/g, "%t"), /!\d+\b/g, "!m")
            : null
        }
        for (const form of forms) {
          const pattern = plain(`${form}_pattern`)
          const receiver = twinReceiver[form]
          const twin = plain(`${form}_plain`)
          const named =
            twin !== null && receiver
              ? twin.replace(new RegExp(`%${receiver}\\.addr\\b`, "g"), "%pattern.N.addr")
              : twin
          check(
            `destructure_zero_cost: unoptimised, ${form}_pattern compiles to the body of ${form}_plain`,
            pattern !== null && pattern === named,
            `${pattern}\n----\n${named}`
          )
        }
      }
      if (!has("opt")) {
        skip("destructure_zero_cost: no `opt` on this host for the -O2 comparison")
      } else if (fs.existsSync(zero)) {
        const o2 = spawnSync("opt", ["-O2", "-S", zero, "-o", "-"], { encoding: "utf8" })
        // Inlining mints alias scopes per function, and instcombine numbers the
        // `%.not` it names per function; neither is the body.
        const body = (name) => {
          const b = bodyOf(o2.stdout, name)
          return b
            ? b.replace(/!(alias\.scope|noalias) !\d+/g, "!$1 !N").replace(/%\.not\d+\b/g, "%.not")
            : null
        }
        for (const form of forms) {
          const pattern = body(`${form}_pattern`)
          check(
            `destructure_zero_cost: after opt -O2, ${form}_pattern compiles to the body of ${form}_plain`,
            o2.status === 0 && pattern !== null && pattern === body(`${form}_plain`),
            o2.status === 0 ? `${pattern}\n----\n${body(`${form}_plain`)}` : o2.stderr
          )
        }
      }
    }

    // #1640: a byte-class lookup in a constant table is one load once optimised.
    // The header is a constant whose `data` field LLVM folds to the private
    // `.data` global, and a u8 index into 256 entries needs no bounds check, so
    // after `opt -O2` the exported `classOf` loads the element and nothing else:
    // no `len`, no `data` pointer, no panic branch.
    if (!only || "const_table_load".includes(only)) {
      if (has("opt")) {
        const dir = path.join(buildDir, "const_table_load")
        fs.mkdirSync(dir, { recursive: true })
        const src = path.join(dir, "main.ts")
        const ll = path.join(dir, "main.ll")
        const cls = (b) => {
          if (b >= 48 && b < 58) {
            return 1
          }
          if ((b >= 65 && b < 91) || (b >= 97 && b < 123)) {
            return 2
          }
          return (b >= 9 && b <= 13) || b === 32 ? 3 : 0
        }
        const entries = Array.from({ length: 256 }, (_, b) => cls(b)).join(", ")
        fs.writeFileSync(
          src,
          `const CLASS: readonly u8[] = [${entries}]\nexport const classOf = (c: u8): u8 => CLASS[c]\n`
        )
        const built = spawnNish([src, "-o", ll], { cwd: root, encoding: "utf8" })
        const o =
          built.status === 0
            ? spawnSync("opt", ["-O2", "-S", "-mtriple=x86_64-unknown-linux-gnu", ll], { encoding: "utf8" })
            : { status: 1, stdout: "", stderr: built.stderr }
        const body = o.stdout.match(/define[^\n]*@classOf\b[\s\S]*?\n}/)?.[0] ?? ""
        const loads = body.match(/= load /g) ?? []
        check(
          "const_table_load: after opt -O2 a u8 lookup in a 256-entry constant table is one load of the element",
          o.status === 0 &&
            loads.length === 1 &&
            /= getelementptr inbounds i8, ptr @nish_const_\d+_CLASS\.data, i64 %\d+\n\s+%\d+ = load i8, ptr %\d+/.test(
              body
            ) &&
            !body.includes("call ") &&
            !body.includes("br "),
          o.status === 0 ? body || o.stdout : o.stderr
        )
      } else {
        skip("const_table_load: opt is not installed")
      }
    }

    // #2702: `r.context(...)` on an `Ok` hands `r` through under its new error
    // type. For a boxed `Result` the Ok arm allocates nothing: it answers `r`
    // retyped. A packed one (an enum error) still allocates the boxed Ok its
    // new error type needs, but `r` itself stays a frame object
    // that the return no longer forces onto the heap.
    if (!only || "res_context".includes(only)) {
      const contextBody = (ir, fn) => {
        const at = ir.search(new RegExp(`^define [^\\n]*@nish\\.${fn}\\$`, "m"))
        const end = ir.indexOf("\n}\n", at)
        return at < 0 || end < 0 ? "" : ir.slice(at, end)
      }
      const okArm = (body) => {
        const at = body.indexOf("\nif.then:")
        const end = body.indexOf("\nif.end:", at)
        return at < 0 || end < 0 ? "" : body.slice(at, end)
      }
      // Each boxed body, from the case that instantiates it.
      for (const [name, fn] of [
        ["res_context_ok", "resultContextText"],
        ["res_context_class", "resultContext"],
        ["res_context_failure", "resultContextVoid"],
        ["res_context_generic_void", "resultContextTextVoid"],
      ]) {
        const ll = caseLl(name)
        if (!fs.existsSync(ll)) {
          continue
        }
        const arm = okArm(contextBody(fs.readFileSync(ll, "utf8"), fn))
        check(
          `${name}: \`${fn}\`'s Ok arm returns \`r\` retyped, with no nish_alloc_struct`,
          arm.includes("bitcast %struct.nish_result.") && !arm.includes("nish_alloc_struct"),
          arm
        )
      }
      const enumLl = caseLl("res_context_enum")
      if (fs.existsSync(enumLl)) {
        const body = contextBody(fs.readFileSync(enumLl, "utf8"), "resultContextEnum")
        const entry = body.slice(0, body.indexOf("\nif.then:"))
        check(
          "res_context_enum: a packed `r` handed through stays a frame object, not a heap one",
          body !== "" &&
            entry.includes("= alloca %struct.nish_result.") &&
            !entry.includes("nish_alloc_struct"),
          entry
        )
        const arm = okArm(body)
        check(
          "res_context_enum: a packed `r`'s Ok arm allocates the one boxed Ok its new error type needs",
          arm.split("@nish_alloc_struct(").length === 2,
          arm
        )
      }
    }

    // WP67 S4: `expect` on an `Err` prints `message: `, the error, and one
    // `caused by: ` line per further cause, escaped as `errorText` escapes, and
    // stops at a link it has read or after 64 links. Each argument of
    // `res_expect_chain` fails one `expect`; the location's directory is cut,
    // since it is the path the case was compiled from. The `chain` arm puts DEL
    // in a code and a control byte in a `Failure`'s message and in a cause's
    // message, so dropping the escape at any of those writes fails the arm.
    if (!only || "res_expect_chain".includes(only) || only === "panics") {
      const chainLl = caseLl("res_expect_chain")
      if (fs.existsSync(chainLl)) {
        const exe = path.join(buildDir, "res_expect_chain")
        const cc = linkNative(exe, chainLl)
        const at = (line, col) => `(res_expect_chain.ts:${line}:${col})`
        const steps = []
        for (let i = 69; i > 69 - 64; i--) {
          steps.push(`STEP: ${i} ${at(40, 9)}`)
        }
        for (const [arm, stdout, stderr] of [
          [
            "chain",
            "",
            `load user: NOT\\x7fFOUND: no\\x02user ${at(29, 16)}\ncaused by: DbError: disk\\x01 gone\n`,
          ],
          ["long", "7\n", `long chain: ${steps.join("\ncaused by: ")}\n(cause chain truncated)\n`],
          ["loop", "7\n70\n", "looped: Loop: again\ncaused by: Loop: again\n(cause chain truncated)\n"],
          ["string", "7\n70\n2\n", "read text: tab\\x09here\n"],
          ["enum", "7\n70\n2\n1\n", "pick reason: odd\\x1bcode\n"],
          ["class", "7\n70\n2\n1\n3\n", "open db: DbError: locked\n"],
        ]) {
          const run = cc.status === 0 ? spawnSync(exe, [arm], { encoding: "utf8" }) : null
          const got =
            run === null ? "" : run.stderr.replace(/\([^()]*res_expect_chain\.ts:/g, "(res_expect_chain.ts:")
          check(
            `res_expect_chain: \`${arm}\` exits 1 with the error and its causes on stderr`,
            run !== null && run.status === 1 && run.stdout === stdout && got === stderr,
            run
              ? `exit ${run.status}\nstdout: ${run.stdout}\n--- expected\n${stderr}--- actual\n${got}`
              : String(cc.stderr)
          )
        }
        // ERRR-5: the chain prints with the heap spent. A preloaded `write`
        // caps RLIMIT_AS at the first write to stderr, which comes after
        // `nish_panic_chain` has written its message, then mallocs blocks from
        // 4096 bytes down to 1 until each size fails and prints `spent` to stdout.
        // A malloc in the walk gets NULL, and an arena that needs a new chunk
        // panics `nish: out of memory`; either breaks the exact stderr below.
        // An arena allocation that fits the chunk already held is not caught.
        // Linux only: macOS does not enforce RLIMIT_AS.
        if (process.platform === "linux" && HAS_CLANG && cc.status === 0) {
          const spendC = path.join(buildDir, "errr5_spend.c")
          const spendSo = path.join(buildDir, "errr5_spend.so")
          fs.writeFileSync(
            spendC,
            [
              "#define _GNU_SOURCE",
              "#include <dlfcn.h>",
              "#include <stdio.h>",
              "#include <stdlib.h>",
              "#include <sys/resource.h>",
              "#include <unistd.h>",
              "static int spent;",
              "ssize_t write(int fd, const void *p, size_t n) {",
              "  static ssize_t (*real)(int, const void *, size_t);",
              '  if (!real) real = (ssize_t (*)(int, const void *, size_t))dlsym(RTLD_NEXT, "write");',
              "  if (fd == 2 && !spent) {",
              "    spent = 1;",
              '    FILE *f = fopen("/proc/self/statm", "r");',
              "    unsigned long pages = 0;",
              '    if (f && fscanf(f, "%lu", &pages) == 1) {',
              "      fclose(f);",
              "      rlim_t cap = (rlim_t)pages * (rlim_t)sysconf(_SC_PAGESIZE) + ((rlim_t)1 << 20);",
              "      struct rlimit lim = { cap, cap };",
              "      if (setrlimit(RLIMIT_AS, &lim) == 0) {",
              "        /* Kept in a volatile, or the compiler drops a malloc whose block is unused. */",
              "        for (size_t size = 4096; size > 0; size /= 2)",
              "          for (void *volatile s = malloc(size); s; s = malloc(size)) {}",
              '        real(1, "spent\\n", 6);',
              "      }",
              "    }",
              "  }",
              "  return real(fd, p, n);",
              "}",
              "",
            ].join("\n")
          )
          const so = spawnSync(
            "clang",
            ["-shared", "-fPIC", "-O2", "-Wall", "-Werror", spendC, "-o", spendSo, "-ldl"],
            {
              encoding: "utf8",
            }
          )
          const run =
            so.status === 0
              ? spawnSync(exe, ["chain"], {
                  encoding: "utf8",
                  timeout: 60000,
                  env: { ...process.env, LD_PRELOAD: spendSo },
                })
              : null
          const got =
            run === null ? "" : run.stderr.replace(/\([^()]*res_expect_chain\.ts:/g, "(res_expect_chain.ts:")
          const want = `load user: NOT\\x7fFOUND: no\\x02user ${at(29, 16)}\ncaused by: DbError: disk\\x01 gone\n`
          check(
            "res_expect_chain: `chain` prints the whole chain and exits 1 with malloc and the address space spent",
            run !== null && run.status === 1 && run.stdout === "spent\n" && got === want,
            run
              ? `exit ${run.status} ${run.signal ?? ""}\nstdout: ${run.stdout}\n--- expected\n${want}--- actual\n${got}`
              : so.stderr
          )
        }
      }
    }

    if (!only || "arrays".includes(only) || only.startsWith("arr")) {
      if (has("opt")) {
        for (const name of cases.filter((c) => c.startsWith("arr_") && (!only || c.includes(only)))) {
          const ll = caseLl(name)
          if (!fs.existsSync(ll)) {
            continue
          }
          const v = spawnSync("opt", ["-passes=verify", "-disable-output", ll])
          check(`${name}: opt -passes=verify accepts IR`, v.status === 0, String(v.stderr))
        }
      }
      const panicLl = caseLl("arr_bounds_panic")
      if (fs.existsSync(panicLl)) {
        const exe = path.join(buildDir, "arr_bounds_panic")
        const cc = linkNative(exe, panicLl)
        const run = cc.status === 0 ? spawnSync(exe) : null
        check(
          "arr_bounds_panic: exits 1 with `index out of range: 5 >= 3` on stderr (stdout keeps the earlier line)",
          run !== null &&
            run.status === 1 &&
            String(run.stderr).includes("index out of range: 5 >= 3") &&
            String(run.stdout).trim() === "3",
          run ? `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}` : String(cc.stderr)
        )
      }
      // WP15 §2: the proof is not a licence. The loop condition proves `i < xs.length`
      // on the way in, but the callee pops through the same array, so the fact dies at
      // the call and the access after it still panics.
      const shrinkLl = caseLl("arr_bounds_shrink_panic")
      if (fs.existsSync(shrinkLl)) {
        const exe = path.join(buildDir, "arr_bounds_shrink_panic")
        const cc = spawnSync(
          "clang",
          ["-Wno-override-module", "-O2", shrinkLl, "runtime/runtime.c", "runtime/runtime-text.c", "-o", exe],
          {
            cwd: root,
          }
        )
        const run = cc.status === 0 ? spawnSync(exe) : null
        check(
          "arr_bounds_shrink_panic: a `pop` through a callee kills the proof, so the next access panics",
          run !== null &&
            run.status === 1 &&
            String(run.stderr).includes("index out of range: 1 >= 1") &&
            String(run.stdout)
              .split("\n")
              .filter((l) => l.length > 0)
              .join(",") === "2,1,1",
          run ? `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}` : String(cc.stderr)
        )
      }
      // #106: a length fact keyed by a property path (`h.xs`, `this.state.idx`) is
      // only as sound as the rules that drop it, so each rule has a program that
      // proves `i < h.xs.length`, breaks it by that rule alone, and reads `h.xs[i]`
      // anyway. Every one must still panic. Each was checked against a compiler
      // with its rule removed, where it reads past the array instead of panicking.
      for (const [name, rule, stdout] of [
        ["arr_path_callee_pop", "a `pop` through a callee", "2 1"],
        ["arr_path_callee_string", "a callee's store to a string field", "97"],
        ["arr_path_reassign", "a store to `h.xs` in the loop", "1"],
        ["arr_path_alias_shrink", "a `pop` through a second holder", "1"],
        ["arr_path_alias_store", "a store to `xs` through an alias of `h`", "1"],
        ["arr_path_record_store", "a whole-record store over the root's element", "1"],
        ["arr_path_root", "a reassignment of the root", "1"],
        ["arr_path_nullable", "a rebind of a root declared `Holder | null`", "1"],
      ]) {
        const ll = caseLl(name)
        if (!fs.existsSync(ll)) {
          continue
        }
        const exe = path.join(buildDir, name)
        const cc = linkNative(exe, ll)
        const run = cc.status === 0 ? spawnSync(exe) : null
        check(
          `${name}: ${rule} drops the path fact, so the next access panics`,
          run !== null &&
            run.status === 1 &&
            String(run.stderr).includes("index out of range: 1 >= 1") &&
            String(run.stdout).trim() === stdout,
          run ? `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}` : String(cc.stderr)
        )
      }
      // An ordering the walk got wrong for locals before paths existed, and paths
      // then inherited (#179's review). A later `&&` / `||` operand's effects have
      // to kill an earlier operand's facts. Each program proves an index, breaks the
      // proof inside the condition, or in an `if` nested between the proof and the
      // read, and reads anyway; each read past the array before the fix.
      for (const [name, rule, stdout, message] of [
        ["arr_path_cond_call", "a call in a later `&&` operand", "", "5 >= 1"],
        ["arr_path_cond_store", "a field store in a nested `if`", "", "5 >= 1"],
        ["arr_path_cond_root", "a root reassignment in a nested `if`", "", "5 >= 1"],
        ["arr_path_cond_or", "a call in a later `||` operand", "", "5 >= 1"],
        ["arr_path_cond_ternary", "a call in a later operand of a ternary's test", "", "5 >= 1"],
        ["arr_path_cond_while", "a call in a later operand of a `while` test", "1", "1 >= 1"],
        ["arr_path_cond_string", "a string field replaced by a later operand", "", "3 >= 1"],
        ["arr_path_cond_generic", "a call in a later operand, in a generic class", "", "5 >= 1"],
        ["arr_path_cond_f64", "a call in a later operand, under --number-mode f64", "", "5 >= 1"],
        ["arr_bounds_cond_effect", "a `pop` in a later operand, on a local", "", "2 >= 2"],
        ["arr_bounds_cond_assign", "a rebind in a nested `if`, on a local", "", "2 >= 1"],
        // #181: a `continue` reaches the `for` update or the `do/while` condition
        // with its branch's effects applied, so those are judged from the join of
        // every `continue` and the end of the body.
        ["arr_path_continue_for", "a field store before `continue`, in a `for` update", "", "7 >= 1"],
        [
          "arr_bounds_continue_for",
          "a rebind before `continue`, in a `for` update, on a local",
          "",
          "7 >= 1",
        ],
        ["arr_path_continue_do", "a call before `continue`, in a `do/while` condition", "", "3 >= 1"],
        [
          "arr_bounds_continue_do",
          "a rebind before `continue`, in a `do/while` condition, on a local",
          "",
          "3 >= 1",
        ],
        ["arr_bounds_continue_nested", "an outer `continue` before an inner loop with its own", "", "7 >= 1"],
        ["arr_bounds_continue_switch", "a `continue` inside a `switch` clause", "", "7 >= 1"],
        // #181's `break` counterpart: a `break` leaves a `for` or `while` past the
        // condition that re-established a fact, so the state after the loop is the
        // join of the condition's exit and every `break`.
        ["arr_bounds_break_for", "a move before `break`, after a `for` condition", "", "1000 >= 3"],
        ["arr_bounds_break_while", "a rebind before `break`, after a `while` condition", "", "5 >= 1"],
        [
          "arr_bounds_break_for_string",
          "an index moved before a guarded `break`, on a string",
          "",
          "100 >= 3",
        ],
        ["arr_bounds_break_while_string", "a rebind before `break`, on a string", "", "2 >= 1"],
        // #182: an argument evaluated on the `Err` path alone proves nothing after the call.
        ["arr_bounds_lazy_unwrap_or", "an `unwrapOr` fallback that did not run", "", "50 >= 3"],
        ["arr_bounds_lazy_expect", "an `expect` message that did not run", "", "50 >= 3"],
        // #180: the header hoist counts a whole-record store the way the proof does.
        ["arr_header_hoist_record_store", "a whole-record store under a hoisted `const` view", "1", "1 >= 1"],
        ["arr_header_hoist_record_view", "a whole-record store under a class field's view", "", "1 >= 1"],
        // A generic's instantiations are proved against their own verdicts: one
        // that stores a pointer or a value proves `r.xs[i]`, the `Rec` one must not.
        ["arr_bounds_generic_instances", "a record store in `walk<Rec>`, beside `walk<Box>`", "15", "1 >= 1"],
        [
          "arr_bounds_generic_instances_prim",
          "a record store in `walk<Rec>`, beside `walk<i32>`",
          "15",
          "1 >= 1",
        ],
        [
          "arr_bounds_generic_instances_method",
          "a record store in `Store<Rec>.walk`, beside `Store<Box>`",
          "15",
          "1 >= 1",
        ],
        [
          "arr_bounds_generic_instances_iface",
          "a record store through `Cell<Rec>`, beside `Cell<string>`",
          "15",
          "1 >= 1",
        ],
      ]) {
        const ll = caseLl(name)
        if (!fs.existsSync(ll)) {
          continue
        }
        const exe = path.join(buildDir, name)
        // The f64 case exports `test`, so it is driven the way a `.out` case is.
        const hasMain = /\bexport\s+const\s+main\s*=/.test(
          fs.readFileSync(path.join(casesDir, `${name}.ts`), "utf8")
        )
        const cc = linkNative(exe, ll, { driver: hasMain ? null : DRIVER_C })
        const run = cc.status === 0 ? spawnSync(exe) : null
        check(
          `${name}: ${rule} takes the proof away, so the access panics`,
          run !== null &&
            run.status === 1 &&
            String(run.stderr).includes(`index out of range: ${message}`) &&
            String(run.stdout).trim() === stdout,
          run ? `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}` : String(cc.stderr)
        )
      }
      // #180's rule stops at inline records: an element store into an array of
      // classes stores a pointer, so `this.src` and `this.nodes` keep their headers
      // in the preheader and the loop reloads no field of `this`.
      const classStoreLl = caseLl("arr_header_hoist_record_class")
      if (fs.existsSync(classStoreLl)) {
        const ir = fs.readFileSync(classStoreLl, "utf8")
        const fn = ir.slice(ir.search(/^define[^\n]*@Grid\.sumAndStamp\(/m))
        const body = fn.slice(fn.indexOf("for.cond:"), fn.indexOf("\n}\n"))
        const reloads = (body.match(/load %struct\.nish_array\*/g) || []).length
        check(
          "arr_header_hoist_record_class: a class-element store leaves both headers hoisted",
          reloads === 0,
          `${reloads} array header loads inside the loop`
        )
      }
      // And it stops at what the store can reach: a whole-record store into `rs`
      // rewrites a `Rec` slot, and `g.src` is read off a class, so its header stays
      // in the preheader.
      const classRootLl = caseLl("arr_header_hoist_record_class_root")
      if (fs.existsSync(classRootLl)) {
        const ir = fs.readFileSync(classRootLl, "utf8")
        const fn = ir.slice(ir.search(/^define[^\n]*@stamp\(/m))
        const body = fn.slice(fn.indexOf("for.cond:"), fn.indexOf("\n}\n"))
        const reloads = (body.match(/load %struct\.nish_array\*/g) || []).length
        check(
          "arr_header_hoist_record_class_root: a record store leaves a class-rooted header hoisted",
          reloads === 0,
          `${reloads} array header loads inside the loop`
        )
      }
      // The declared-type rule on its own: `narrowed` and `plain` are one loop over
      // a `Holder | null` narrowed by a guard and over a `Holder`. Only the second
      // may lose its check. The round trip above cannot show this, because the
      // root rule catches the same program; this is the rule by itself.
      const nullableLl = caseLl("arr_path_nullable")
      if (fs.existsSync(nullableLl)) {
        const ir = fs.readFileSync(nullableLl, "utf8")
        const panics = (fn) => panicCount(ir, fn)
        check(
          "arr_path_nullable: a path from a root declared `Holder | null` keeps its check, and the same path from a `Holder` does not",
          panics("narrowed") === 1 && panics("plain") === 0,
          `narrowed ${panics("narrowed")} bounds checks, plain ${panics("plain")}`
        )
      }

      // (arr_alias_domains multiplies with `wrappingMul`: `src[i] * 2` is unbounded,
      // and a checked `*`'s overflow exit would take the single trip count and the
      // vectoriser below with it, by design rather than by regression.)
      // WP15: the array header and the element buffer are separate alias domains, so an
      // element store cannot be read as a clobber of a header. The consequence a golden
      // cannot express is that LICM then hoists `len` and `data` out of a loop that writes
      // elements: after `opt -O2` every `%struct.nish_array` access in `@scale` must sit
      // in the preheader, none in the loop body. Without the domains all four were reloaded
      // per iteration, which measured 1.6x on the same shape.
      const aliasLl = caseLl("arr_alias_domains")
      if (has("opt") && fs.existsSync(aliasLl)) {
        const o = spawnSync("opt", ["-O2", "-S", "-mtriple=x86_64-unknown-linux-gnu", aliasLl])
        const body = String(o.stdout).match(/define[^\n]*@scale\b[\s\S]*?\n}/)?.[0] ?? ""
        // Everything from the loop's back-edge target onwards is the loop; the preheader is before it.
        // The GEPs hoist on their own (they are pure address arithmetic), so what tells the two builds
        // apart is the *loads*: `len` is `load i64` and `data` is `load ptr`, and the elements here are
        // `i32`, so neither spelling can be element traffic.
        const loop = body.slice(body.indexOf("\nwhile.body:"))
        const reloads = (loop.match(/load (i64|ptr),/g) ?? []).join(" ")
        check(
          "arr_alias_domains: opt -O2 hoists every array header load out of the loop",
          o.status === 0 && body !== "" && loop !== "" && reloads === "",
          o.status === 0 ? `reloaded in the loop: ${reloads || "(none)"}\n${body}` : String(o.stderr)
        )
        // WP15 §2b: the hoist above is not the whole of what the domains bought. The loop
        // vectorises as well -- which §2c had read as something only an invariant header
        // could buy ("3.23x, and it vectorises"), and which main reaches without one on
        // this shape, a loop over two array *parameters*. Be clear about what this pins and
        // what it does not: it pins §2b's banked win against going quiet -- the way that
        // would happen is a header load creeping back into the loop and taking LICM, and
        // the vectoriser, with it -- and it says nothing about WP15 item 1b, which is open
        // for candidate 2 on a shape this case does not have. That shape is the same loop
        // with the array in a class field, it is 2.48x short of this one, and its
        // acceptance program is written out in wp15-performance.md §2c rather than living
        // here, because a corpus case is compiled by both compilers and diffed against a
        // golden, which is a poor place to keep a number nobody has earned yet.
        check(
          "arr_alias_domains: opt -O2 vectorises the element loop (<4 x i32> or <8 x i32>)",
          o.status === 0 && /<(4|8) x i32>/.test(body),
          o.status === 0 ? body : String(o.stderr)
        )
        // WP15 §2c's criterion, pinned for the first time. Vectorising is the
        // *consequence*; what makes it possible is that the two lengths this loop
        // compares against — `src.length` for the `while` and `dst.length` for the
        // bounds check — collapse into a single trip count in the preheader, so the
        // loop has one exit. `llvm.umin.i64` is that collapse, by name. §2c reached
        // "no header load left in the loop" by hand, with metadata, and measured the
        // program 5 ms *slower*, because two lengths were still two lengths; the
        // `umin` is the thing that was actually different about the fast builds, and
        // nothing here asserted it until now.
        check(
          "arr_alias_domains: opt -O2 collapses the two lengths into one trip count (llvm.umin)",
          o.status === 0 && /call i64 @llvm\.umin\.i64\(/.test(body),
          o.status === 0 ? body : String(o.stderr)
        )
      }

      // The same loop under the checked default (arr_alias_domains_checked): the
      // multiply keeps its overflow check, so the loop is neither collapsed to one trip
      // count nor vectorised, but the alias domains do not depend on the mode, and every
      // header load must still be hoisted out of it.
      const aliasCheckedLl = caseLl("arr_alias_domains_checked")
      if (has("opt") && fs.existsSync(aliasCheckedLl)) {
        const o = spawnSync("opt", ["-O2", "-S", "-mtriple=x86_64-unknown-linux-gnu", aliasCheckedLl])
        const body = String(o.stdout).match(/define[^\n]*@scale\b[\s\S]*?\n}/)?.[0] ?? ""
        const loop = body.slice(body.indexOf("\nwhile.body:"))
        const reloads = (loop.match(/load (i64|ptr),/g) ?? []).join(" ")
        check(
          "arr_alias_domains_checked: opt -O2 hoists every array header load out of the checked loop",
          o.status === 0 && body !== "" && loop !== "" && reloads === "",
          o.status === 0 ? `reloaded in the loop: ${reloads || "(none)"}\n${body}` : String(o.stderr)
        )
        check(
          "arr_alias_domains_checked: opt -O2 keeps the multiply's overflow check in the loop",
          o.status === 0 && /call void @nish_panic_overflow\(i32 2\)/.test(loop),
          o.status === 0 ? body : String(o.stderr)
        )
      }

      // An element store cannot write the class field that holds the array, and the
      // element's own `!tbaa` tag is what tells LLVM so (`elementTbaa`, src/codegen/tbaa.ts).
      // Without it `opt -O3` reloads `this.v` and its `data` after `this.v[i] = ...` in
      // AWFY Permute's swap: two field loads (before the repeated checks were proven in
      // `src/analysis/bounds.ts` it reloaded the length too and checked `j` a second time). With
      // it the swap loads the field once and the length once. The two checks left are
      // `i`'s and `j`'s, and they must stay on: a swap with none passes nothing it
      // should. The field load is the one `load ptr` that carries `!tbaa` and no alias
      // scope (elements and header fields carry both), with the header facts a field's
      // array pointer carries (`arrayLoadFacts`, src/analysis/attributes.ts); the length is the
      // header's `load i64`.
      const reloadLl = caseLl("arr_field_reload")
      if (has("opt") && fs.existsSync(reloadLl)) {
        const o = spawnSync("opt", ["-O3", "-S", "-mtriple=x86_64-unknown-linux-gnu", reloadLl])
        const body = String(o.stdout).match(/define[^\n]*@Swap\.swap\b[\s\S]*?\n}/)?.[0] ?? ""
        const fieldLoads =
          body.match(/= load ptr, ptr %\w+, align 8, !tbaa ![0-9]+(?:, !nonnull[^\n]*)?\n/g) ?? []
        const lengthLoads =
          body.match(/= load i64, ptr %\w+, align 8, (?:!tbaa ![0-9]+, )?!alias\.scope/g) ?? []
        const checks = body.match(/call void @nish_panic_index\(/g) ?? []
        check(
          "arr_field_reload: opt -O3 loads the field and its length once in the swap, and keeps exactly two checks",
          o.status === 0 &&
            body !== "" &&
            fieldLoads.length === 1 &&
            lengthLoads.length === 1 &&
            checks.length === 2,
          o.status === 0
            ? `field loads ${fieldLoads.length}, length loads ${lengthLoads.length}, checks ${checks.length}\n${body}`
            : String(o.stderr)
        )
      }

      // A class field's array pointer carries the header facts only where the read
      // is written inside a loop (`Emitter.inLoopSource`, src/codegen/emit.ts): `Out`'s
      // `this.buf` reads sit in `room` and `byte`, outside any loop, so the case's
      // golden `.ll` carries no `!nonnull` on them. Given the facts everywhere,
      // inlined loops such as `Inflater.step` hoisted header loads that spilled.
      const factsLl = caseLl("arr_field_header_facts")
      if (fs.existsSync(factsLl)) {
        const ll = fs.readFileSync(factsLl, "utf8")
        const bodies = ["room", "byte"].map(
          (m) => ll.match(new RegExp(`define[^\\n]*@Out\\.${m}\\b[\\s\\S]*?\\n}`))?.[0] ?? ""
        )
        check(
          "arr_field_header_facts: a this.field read outside any loop carries no header facts",
          bodies.every((b) => b !== "" && /= load %struct\.nish_array\*, /.test(b) && !/!nonnull/.test(b)),
          bodies.join("\n")
        )
      }

      // An interface field's array pointer gets none of those facts: the case's
      // golden `.ll` pins its plain load, and this pins that no `!nonnull` reaches it.
      const ifaceFactsLl = caseLl("arr_field_header_facts_interface")
      if (fs.existsSync(ifaceFactsLl)) {
        const body = fs.readFileSync(ifaceFactsLl, "utf8").match(/define[^\n]*@total\b[\s\S]*?\n}/)?.[0] ?? ""
        check(
          "arr_field_header_facts_interface: an interface field's array load carries no header facts",
          body !== "" && /= load %struct\.nish_array\*, /.test(body) && !/!nonnull/.test(body),
          body
        )
      }

      // The plan's loop: an array held in a class field, read under `k < n && k <
      // toI32(a.length)` with a call in the body. With the header facts on the loop's
      // `this.field` loads (`loadField`, src/codegen/classes.ts) and on an element load
      // of an array type (`loadElement`, src/codegen/arrays.ts), `opt -O2` loads each
      // header and data pointer once, before the loop: the loop keeps no `load ptr`
      // but an object element's own (one in `sumThings` and `sumBoxes`) and no bounds
      // check. Without the field facts the `u8[]`, `i64[]` and `Thing[]` loops reload
      // the data pointer after each call; without the element facts the `i64[][]`
      // and `Thing[][]` rows' loops do.
      const loopCallLl = caseLl("arr_field_loop_call")
      if (has("opt") && fs.existsSync(loopCallLl)) {
        const o = spawnSync("opt", ["-O2", "-S", "-mtriple=x86_64-unknown-linux-gnu", loopCallLl])
        const ir = String(o.stdout)
        // The blocks of a function's one loop: those reachable from its header that
        // reach the header back, the header being the first block that reaches itself.
        const loopOf = (body) => {
          const blocks = new Map()
          let name = "entry"
          for (const line of body.split("\n").slice(1)) {
            const label = line.match(/^([\w.]+):/)
            if (label) {
              name = label[1]
              blocks.set(name, [])
              continue
            }
            if (!blocks.has(name)) {
              blocks.set(name, [])
            }
            blocks.get(name).push(line)
          }
          const succ = (b) =>
            [...(blocks.get(b) ?? []).join("\n").matchAll(/label %([\w.]+)/g)].map((m) => m[1])
          const reach = (from) => {
            const seen = new Set()
            const todo = [from]
            while (todo.length > 0) {
              for (const s of succ(todo.pop())) {
                if (!seen.has(s)) {
                  seen.add(s)
                  todo.push(s)
                }
              }
            }
            return seen
          }
          const header = [...blocks.keys()].find((b) => reach(b).has(b))
          if (header === undefined) {
            return ""
          }
          return [...reach(header)]
            .filter((b) => reach(b).has(header))
            .map((b) => blocks.get(b).join("\n"))
            .join("\n")
        }
        const wanted = [
          ["sumBytes", 0],
          ["sumWide", 0],
          ["sumThings", 1],
          ["sumGrid", 0],
          ["sumBoxes", 1],
        ]
        const found = wanted.map(([m, want]) => {
          const body = ir.match(new RegExp(`define[^\\n]*@Holder\\.${m}\\b[\\s\\S]*?\\n}`))?.[0] ?? ""
          const loop = loopOf(body)
          const ptrs = (loop.match(/= load ptr, /g) ?? []).length
          return { m, ok: loop !== "" && ptrs === want && !/@nish_panic_index\(/.test(loop), ptrs }
        })
        check(
          "arr_field_loop_call: opt -O2 loads no field or row header and runs no bounds check in the loops",
          o.status === 0 && found.every((f) => f.ok),
          o.status === 0
            ? found.map((f) => `${f.m}: load ptr ${f.ptrs}${f.ok ? "" : " (fails)"}`).join("\n")
            : String(o.stderr)
        )
      }

      // A field compound assignment carries the field's `!tbaa` tag on its load and
      // its store, as a plain field assignment does (src/codegen/classes.ts). Untagged,
      // `opt -O3` reloads `this.end` after the `u8` element store in `@Sink.fill`'s
      // loop; tagged, it loads it once before the loop.
      const compoundLl = caseLl("cls_field_compound_loop")
      if (has("opt") && fs.existsSync(compoundLl)) {
        const o = spawnSync("opt", ["-O3", "-S", "-mtriple=x86_64-unknown-linux-gnu", compoundLl])
        const body = String(o.stdout).match(/define[^\n]*@Sink\.fill\b[\s\S]*?\n}/)?.[0] ?? ""
        const loads = body.match(/= load i32, /g) ?? []
        check(
          "cls_field_compound_loop: opt -O3 keeps this.end in a register across the element store",
          o.status === 0 && body !== "" && loads.length === 1,
          o.status === 0 ? `load i32 ${loads.length}\n${body}` : String(o.stderr)
        )
      }

      // A vector store cannot write a class field either: `emitVectorAccess` tags it as
      // the element data a scalar access of its lane type is (src/codegen/arrays.ts).
      // Untagged, `opt -O3` reloads `this.count` after every `store(v, this.out, i)` in
      // `@Sink.fill`; tagged, it promotes the field to a register for the whole loop.
      const vectorReloadLl = caseLl("simd_store_field_reload")
      if (has("opt") && fs.existsSync(vectorReloadLl)) {
        const o = spawnSync("opt", ["-O3", "-S", "-mtriple=x86_64-unknown-linux-gnu", vectorReloadLl])
        const body = String(o.stdout).match(/define[^\n]*@Sink\.fill\b[\s\S]*?\n}/)?.[0] ?? ""
        const loop = body.slice(body.indexOf("\nwhile.body:"), body.indexOf("\nwhile.end:"))
        const reloads = loop.match(/= load i32, ptr %this\b/g) ?? []
        check(
          "simd_store_field_reload: opt -O3 keeps the field in a register across the vector store",
          o.status === 0 && body !== "" && loop.includes("store <16 x i8>") && reloads.length === 0,
          o.status === 0 ? `field loads in the loop: ${reloads.length}\n${body}` : String(o.stderr)
        )
      }

      // A class-field store cannot write an array header, and the header's own `!tbaa`
      // subtree is what tells LLVM so (`headerTbaa`, src/codegen/tbaa.ts). Without it `opt -O3`
      // reloads `this.piles`'s `data` after `top.next = null` and again after
      // `disk.next = top` in AWFY Towers' inlined `moveTopDisk`, three loads of each of
      // `len` and `data` per move where one of each will do. The header's tags are read
      // out of the metadata rather than assumed, because nodes are numbered per module.
      //
      // The negatives are the other half: in each of them a header really does change
      // between two reads (`push` in a callee, `pop` through an alias, `nish_array_grow`
      // on an alloca header, a record array growing under untagged record stores). The
      // golden round trips link against the runtime's objects, so the C behind those
      // calls stays opaque there; here each is linked the way `--link` links, `-O3
      // -flto` over the runtime's sources, so `nish_array_grow` is inlined into the
      // Nish code with clang's own TBAA root beside ours, and the answers must not move.
      const headerTbaaLl = caseLl("arr_header_tbaa")
      if (has("opt") && fs.existsSync(headerTbaaLl)) {
        const o = spawnSync("opt", ["-O3", "-S", "-mtriple=x86_64-unknown-linux-gnu", headerTbaaLl])
        const out = String(o.stdout)
        const header = out.match(/^(![0-9]+) = !\{!"array header",/m)?.[1]
        const tagOf = (offset) =>
          header === undefined
            ? undefined
            : out.match(new RegExp(`^(![0-9]+) = !\\{${header}, ![0-9]+, i64 ${offset}\\}$`, "m"))?.[1]
        const lenTag = tagOf(0)
        const dataTag = tagOf(16)
        const body = out.match(/define[^\n]*@Towers\.moveTopDisk\b[\s\S]*?\n}/)?.[0] ?? ""
        const loads = (type, tag) =>
          tag === undefined
            ? -1
            : (body.match(new RegExp(`= load ${type}, ptr %\\w+, align 8, !tbaa ${tag}(?![0-9])`, "g")) ?? [])
                .length
        const lengthLoads = loads("i64", lenTag)
        const dataLoads = loads("ptr", dataTag)
        check(
          "arr_header_tbaa: opt -O3 loads the header's length and data once per Towers move",
          o.status === 0 && body !== "" && lengthLoads === 1 && dataLoads === 1,
          o.status === 0
            ? `header ${header}, len tag ${lenTag}, data tag ${dataTag}: length loads ${lengthLoads}, data loads ${dataLoads}\n${body}`
            : String(o.stderr)
        )
      }
      if (!HAS_CLANG || !has("ld.lld")) {
        skip("arr_header_tbaa: the -O3 -flto round trips need clang and ld.lld")
      } else {
        for (const name of [
          "arr_header_tbaa",
          "arr_header_tbaa_push",
          "arr_header_tbaa_pop",
          "arr_header_tbaa_records",
          "arr_header_tbaa_stack",
          "arr_header_tbaa_threads",
        ]) {
          const ll = caseLl(name)
          if (!fs.existsSync(ll)) {
            continue
          }
          const threads = name.endsWith("_threads")
            ? ["-DNISH_THREADS=1", "-ftls-model=initial-exec", "-pthread"]
            : []
          const exe = path.join(buildDir, `${name}_lto`)
          const link = spawnSync(
            "clang",
            [
              "-Wno-override-module",
              "-O3",
              "-flto",
              "-fuse-ld=lld",
              ...threads,
              ll,
              DRIVER_C,
              ...RUNTIME_C,
              "-lm",
              "-o",
              exe,
            ],
            { cwd: root }
          )
          const run = link.status === 0 ? spawnSync(exe) : null
          const want = fs.readFileSync(path.join(casesDir, `${name}.out`), "utf8")
          check(
            `${name}: linked -O3 -flto with the runtime inlined, the answer is the golden's`,
            run !== null && run.status === 0 && String(run.stdout) === want,
            run === null ? String(link.stderr) : `got ${String(run.stdout)}want ${want}`
          )
        }
      }

      // WP15 §2c candidate 2: the emitter lifts an array header into the loop's
      // preheader. Two things are asserted and they are not the same thing.
      //
      // The first is the hoist: no load in the *header* alias domain is left inside
      // `@fieldScale`'s loop. §2b's domains do not reach this shape on their own,
      // because the header load sits in a bounds-checked block where LLVM may not
      // speculate it out — which is exactly what §2c found in `src/analysis/bounds.ts`.
      //
      // The second is §2c's criterion, and it is the one that matters: the `len` the
      // `while` condition compares against and the `len` the bounds check compares
      // against must be *the same SSA value*. A preheader load per use satisfies
      // "hoisted once per loop" and buys nothing, because two lengths are two loop
      // exits whatever they were loaded from. One value is the emitter saying so by
      // construction rather than hoping GVN merges them.
      const hoistLl = caseLl("arr_header_hoist")
      if (fs.existsSync(hoistLl)) {
        const ir = fs.readFileSync(hoistLl, "utf8")
        // `!alias.scope !N` where !N is the header scope list; read the number out
        // of the metadata rather than assuming it, since nodes are interned per
        // module and a new one anywhere would renumber them.
        const headerNode = ir.match(/^(![0-9]+) = !\{!"header",/m)?.[1]
        const headerScope = headerNode
          ? ir.match(new RegExp(`^(![0-9]+) = !\\{${headerNode.replace("!", "!")}\\}$`, "m"))?.[1]
          : undefined
        for (const fn of ["fieldScale", "constScale"]) {
          const body = ir.match(new RegExp(`define[^\\n]*@${fn}\\b[\\s\\S]*?\\n}`))?.[0] ?? ""
          const loop = body.slice(body.indexOf("\nwhile.cond:"))
          const left = headerScope
            ? (loop.match(new RegExp(`= load [^\\n]*!alias\\.scope ${headerScope}(?![0-9])`, "g")) ?? [])
            : []
          check(
            `arr_header_hoist: @${fn} has no array-header load inside the loop`,
            headerScope !== undefined && body !== "" && loop !== "" && left.length === 0,
            `header scope ${headerScope}, left in the loop: ${left.join(" | ") || "(none)"}\n${body}`
          )
        }
        // §2c's criterion — one length value feeding the loop condition and every
        // check that reads that array — is now met by there being *no* check on
        // `h.xs` at all: `src/analysis/bounds.ts` keys length facts by property path too
        // (#106), so `h.xs.length` proves `h.xs[i]` the way `xs.length` proves
        // `xs[i]`. What is pinned is the strongest form of that: `@fieldScale`'s
        // loop *is* `@constScale`'s, instruction for instruction once the registers
        // are numbered from the top of the loop. The condition reads the preheader's
        // `len`, and the one check left is `dst`'s, in both.
        const loopOf = (fn) => {
          const body = ir.match(new RegExp(`define[^\\n]*@${fn}\\b[\\s\\S]*?\\n}`))?.[0] ?? ""
          const loop = body.slice(body.indexOf("\nwhile.cond:"))
          const names = new Map()
          return loop.replace(/%[0-9]+\b/g, (r) => {
            if (!names.has(r)) {
              names.set(r, `%v${names.size}`)
            }
            return names.get(r)
          })
        }
        const fieldLoop = loopOf("fieldScale")
        const constLoop = loopOf("constScale")
        check(
          "arr_header_hoist: @fieldScale's loop is @constScale's, register for register",
          fieldLoop.includes("while.cond:") && fieldLoop === constLoop,
          `fieldScale:\n${fieldLoop}\nconstScale:\n${constLoop}`
        )
        // And the gap #104 measured and #106 closed, as a count so that it cannot
        // silently reopen: `const xs = h.xs` and `h.xs` carry the same checks. Before
        // #106 `fieldScale` carried two and `constScale` one, and the second was the
        // second loop exit that kept the vectoriser away.
        const panics = (fn) => panicCount(ir, fn)
        check(
          "arr_header_hoist: the checker's proof reaches @fieldScale's element read as it does @constScale's",
          panics("constScale") === 1 && panics("fieldScale") === panics("constScale"),
          `constScale ${panics("constScale")} bounds checks, fieldScale ${panics("fieldScale")}`
        )
        // A `Holder | null` narrowed by a guard *inside* the loop: the preheader is
        // outside that guard, so the path is refused on its *declared* type. Reading
        // the type the checker records at the use site -- the narrowed one -- made
        // this a null dereference in the preheader of a loop that runs zero times.
        // The `.out` catches that by running; this says which property broke.
        const guarded = ir.match(/define[^\n]*@guarded\b[\s\S]*?\n}/)?.[0] ?? ""
        check(
          "arr_header_hoist: @guarded narrows a `Holder | null` in the loop, so nothing is lifted above the guard",
          guarded !== "" && !guarded.slice(0, guarded.indexOf("\nwhile.cond:")).includes("getelementptr"),
          guarded
        )
        // The two refusals that are about the *path* rather than the header. Each is
        // a proof that could otherwise break in silence, since the hoist they refuse
        // is the one that reads a stale field load.
        //
        // `@replaced` stores `h.xs` inside the loop it reads `h.xs[i]` in, so the
        // path is shadowed by name and nothing is lifted. `@declaredInside` roots
        // its path at a `const` the loop body declares, which the preheader runs
        // before -- and it is the discriminating case, because `hs` *is* a
        // parameter and *is* hoisted in the same preheader: the refusal is per path,
        // not a blanket refusal of the loop. So both assert on the field *GEP*
        // specifically: a bare `getelementptr` would catch the array header `hs`
        // legitimately contributes, and a bare `%struct.Holder` would catch the
        // parameter's own type in the `define` line and the `alloca` of the local.
        for (const fn of ["replaced", "declaredInside"]) {
          const body = ir.match(new RegExp(`define[^\\n]*@${fn}\\b[\\s\\S]*?\\n}`))?.[0] ?? ""
          const preheader = body.slice(0, body.indexOf("\nwhile.cond:"))
          check(
            `arr_header_hoist: @${fn} refuses the path, so no \`Holder.xs\` load is lifted above the loop`,
            body !== "" && preheader !== "" && !preheader.includes("getelementptr inbounds %struct.Holder"),
            body
          )
          if (fn === "declaredInside") {
            // The positive half, and the half that makes this case discriminating.
            // Without it a regression to "hoist nothing in this loop at all" would
            // leave the preheader even freer of `%struct.Holder` and the check
            // above would still pass. `hs` is a parameter, it is indexed in the
            // loop, and it *is* lifted — under `--plain`, which turns this pass
            // off, this entry block holds no `getelementptr` at all and `hs`'s
            // header GEP appears twice inside the loop body instead.
            check(
              "arr_header_hoist: @declaredInside still hoists `hs`, so the refusal is per path and not per loop",
              preheader.includes("getelementptr inbounds %struct.nish_array, %struct.nish_array* %hs"),
              body
            )
          }
        }
        // The other half of the fact: a loop that grows the array it reads may not
        // be hoisted at all, because `push` is what moves `len`, `cap` and `data`.
        const grown = ir.match(/define[^\n]*@grown\b[\s\S]*?\n}/)?.[0] ?? ""
        const grownLoop = grown.slice(grown.indexOf("\nwhile.cond:"))
        check(
          "arr_header_hoist: @grown pushes in the loop, so nothing is hoisted out of it",
          grown !== "" && grownLoop.includes("getelementptr inbounds %struct.nish_array"),
          grown
        )
      }
      if (has("opt")) {
        const checkedLl = caseLl("arr_sum")
        if (fs.existsSync(checkedLl)) {
          const oc = spawnSync("opt", ["-O2", "-S", "-mtriple=x86_64-unknown-linux-gnu", checkedLl])
          const outc = String(oc.stdout)
          // The vector body lives in @nish_main (inlined sum, constant length); @sum itself stays scalar.
          const mainBody = outc.slice(outc.indexOf("@nish_main("))
          check(
            "opt -O2 vectorises the checked arr_sum loop once inlined into main (bounds check folded)",
            oc.status === 0 && /<(4|8) x i32>/.test(mainBody),
            oc.status === 0 ? outc : String(oc.stderr)
          )
        }
      }
    }

    // ---- WP15 §4: the fast slice ---------------------------------------------------------
    // 1. Every str_ module must satisfy the IR verifier, because `slice`'s range check adds
    //    blocks and an `unreachable` the way the array bounds check does.
    // 2. A failed range check exits 1 naming the interval that was asked for, and the earlier
    //    line still reaches stdout. The case slices a reversed pair, which is what separates
    //    `slice` from `substring`: JavaScript's `substring` would swap the ends and answer.
    // 3. The check is what the clamp is not: provable. `str_slice.ts` slices constant offsets
    //    out of a literal, so after `opt -O2` not one `nish_panic_slice` call is left in the
    //    module — the lean lowering costs nothing at all where the bounds are known, which is
    //    the argument for having it beside `substring` rather than instead of it.
    if (!only || "strings".includes(only) || only.startsWith("str")) {
      if (HAS_OPT) {
        for (const name of cases.filter((c) => c.startsWith("str_") && (!only || c.includes(only)))) {
          const ll = caseLl(name)
          if (!fs.existsSync(ll)) {
            continue
          }
          const v = spawnSync("opt", ["-passes=verify", "-disable-output", ll])
          check(`${name}: opt -passes=verify accepts IR`, v.status === 0, String(v.stderr))
        }
        const sliceLl = caseLl("str_slice")
        if (fs.existsSync(sliceLl)) {
          const o = spawnSync("opt", ["-O2", "-S", sliceLl])
          const out = String(o.stdout)
          check(
            "str_slice: opt -O2 proves every constant slice in range and drops the panic",
            o.status === 0 && out !== "" && !out.includes("nish_panic_slice"),
            o.status === 0 ? out : String(o.stderr)
          )
        }
      }
      const slicePanicLl = caseLl("str_slice_panic")
      if (fs.existsSync(slicePanicLl)) {
        const exe = path.join(buildDir, "str_slice_panic")
        const cc = spawnSync(
          "clang",
          [
            "-Wno-override-module",
            "-O2",
            slicePanicLl,
            "runtime/runtime.c",
            "runtime/runtime-text.c",
            "-o",
            exe,
          ],
          {
            cwd: root,
          }
        )
        const run = cc.status === 0 ? spawnSync(exe) : null
        check(
          "str_slice_panic: exits 1 with `slice out of range: [4, 2) of length 5` on stderr",
          run !== null &&
            run.status === 1 &&
            String(run.stderr).includes("slice out of range: [4, 2) of length 5") &&
            String(run.stdout).trim() === "el",
          run ? `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}` : String(cc.stderr)
        )
      }
    }

    // ---- WP6: memory --------------------------------------------------------------------
    // 1. Every mem_ module passes the IR verifier (allocas, scope calls, null compares).
    // 2. mem_stack_struct.ts has no arena allocation left: every object is an alloca, so the
    //    module never references nish_alloc_struct (and therefore emits no arena prelude).
    // 3. mem_scope_dynamic_array.ts builds a `new Array<number>(n)` per call and is called
    //    100000 times: the function's automatic arena scope releases each one, so the two
    //    `Arena.used()` lines (before and after the loop) must be identical, with no
    //    OS-specific RSS tooling involved. mem_stack_loop / mem_scope_string_temp print
    //    their own `true` for the same property (checked by their .out files).
    // 4. --no-stack-alloc keeps every object in the arena: the same source then does
    //    reference nish_alloc_struct, and still runs to the same output.
    if (!only || "memory".includes(only) || only.startsWith("mem")) {
      if (HAS_OPT) {
        for (const name of cases.filter((c) => c.startsWith("mem_") && (!only || c.includes(only)))) {
          const ll = caseLl(name)
          if (!fs.existsSync(ll)) {
            continue
          }
          const v = spawnSync("opt", ["-passes=verify", "-disable-output", ll])
          check(`${name}: opt -passes=verify accepts IR`, v.status === 0, String(v.stderr))
        }
      }
      const stackLl = caseLl("mem_stack_struct")
      if (fs.existsSync(stackLl)) {
        const ir = fs.readFileSync(stackLl, "utf8")
        check(
          "mem_stack_struct: no nish_alloc_struct and no arena prelude, five `alloca %struct.` objects",
          !ir.includes("nish_alloc_struct") &&
            !ir.includes("@nish_arena =") &&
            (ir.match(/= alloca %struct\.(Pair|Point|Counter), align 8/g) ?? []).length === 5,
          ir
        )
      }
      const noStackLl = path.join(buildDir, "mem_stack_struct_nostack.ll")
      const ns = spawnNish(
        [path.join(casesDir, "mem_stack_struct.ts"), "--no-stack-alloc", "-o", noStackLl],
        { cwd: root }
      )
      const nsIr = ns.status === 0 ? fs.readFileSync(noStackLl, "utf8") : ""
      check(
        "--no-stack-alloc puts mem_stack_struct's objects back in the arena",
        ns.status === 0 &&
          nsIr.includes("call i8* @nish_alloc_struct(i64 8)") &&
          !/alloca %struct\.(Pair|Point|Counter), align/.test(nsIr),
        String(ns.stderr) || nsIr
      )
      if (ns.status === 0) {
        const exe = path.join(buildDir, "mem_stack_struct_nostack")
        const cc = linkNative(exe, noStackLl)
        const run = cc.status === 0 ? spawnSync(exe) : null
        check(
          "mem_stack_struct with --no-stack-alloc prints the same output",
          run !== null && String(run.stdout).trim() === "21\n7\n22",
          run ? String(run.stdout) + String(run.stderr) : String(cc.stderr)
        )
      }
      // Linked here from the case's compile rather than taken from its binary:
      // only the shard `caseShard` deals the case to links it, and this block
      // runs wherever its group was dealt.
      const scopeLl = caseLl("mem_scope_dynamic_array")
      const scopeExe = path.join(buildDir, "mem_scope_dynamic_array_flat")
      if (fs.existsSync(scopeLl)) {
        const cc = linkNative(scopeExe, scopeLl, { driver: null, libm: true })
        const run = cc.status === 0 ? spawnSync(scopeExe) : null
        const lines = run === null ? [] : String(run.stdout).trim().split("\n")
        check(
          "mem_scope_dynamic_array: Arena.used() is identical before and after 100000 scoped calls (arena stays flat)",
          run !== null && run.status === 0 && lines.length === 4 && lines[1] === lines[3],
          run === null ? String(cc.stderr) : String(run.stdout) + String(run.stderr)
        )
      }
    }

    // ---- WP6: every allocating builtin is an allocation site -----------------------------
    // `isAllocatingBuiltin` in src/analysis/escape.ts names the identifier builtins whose result is
    // fresh arena memory. A builtin that belongs there and is missing is not a lost
    // optimisation: the function that returns its result gets an automatic arena scope
    // whose `nish_arena_release` runs before the `ret`, rewinding the arena past the bytes
    // the caller is about to read. That shipped in 0.1.0 for `getenv` and printed a correct
    // value that the next allocation overwrote, which is silent corruption rather than a
    // crash (`tests/cases/mem_getenv_scope`, and `mem_read_scope` /
    // `mem_readdir_scope` for the other two). Three cases pin three builtins; this pins the
    // class, in two halves that are each derived rather than listed again:
    //
    //  1. **Which builtins allocate, mechanically.** A builtin allocates when its lowering
    //     calls a runtime callee whose declaration answers a pointer and is `noalias`. In
    //     the runtime table `noalias` means "a fresh allocation per call", which is exactly
    //     the property the set is about, and it is the reason the two pointer-answering
    //     non-allocators are not candidates: `nish_platform` hands back the same constant
    //     and is deliberately not `noalias`, and `process.argv` is `malloc`ed once by the
    //     entry wrapper (neither is an identifier builtin either). The builtins are the ones
    //     `isBuiltinFunction` in src/checker/builtins.ts names, the callees of each are what
    //     `identifierBuiltinCalleesNamed` in src/codegen/builtins.ts answers for it -- the
    //     list the attribute pass itself reads, so this asks the emitter rather than a copy
    //     of the emitter -- and the table is the compiler's own, printed by
    //     `--runtime-decls`.
    //  2. **What membership buys, by compiling a probe.** For every builtin the signal
    //     names, a generated program returns the builtin's result from a function that also
    //     allocates locally -- the shape of `mem_getenv_scope` -- and the emitted IR must
    //     contain no `nish_arena_release`.
    //
    // What this does not prove: that the C behind a `noalias` entry really bumps the arena
    // (the table is where that fact is declared, and the interop section is what holds it to
    // nish.h), and nothing about a hypothetical builtin that allocates through the inline
    // allocator instead of a named runtime symbol -- a lowering like that would have to say
    // so in its callees to keep its caller's attributes honest, and saying so is what this
    // reads. The two source files are read as the compiler under test was built from them,
    // so the halves cannot be describing two different compilers.
    if (!only || "allocating builtins".includes(only) || only.startsWith("mem")) {
      const selfSource = (file) => fs.readFileSync(path.join(root, "src", file), "utf8")
      /** The text of `export const <name> = ...` or `const <name> = ...`, up to the next top-level `}` or `)`. */
      const declarationOf = (text, name) => {
        const at = text.search(new RegExp(`^(?:export )?const ${name}\\b`, "m"))
        if (at < 0) {
          return null
        }
        const rest = text.slice(at)
        // An arrow with no braces (`=>` ending its first line) has no closing
        // line of its own: it ends at the blank line after it, so the next
        // declaration's `name === "…"` tests are not read as its own.
        const end = /^[^\n]*=>\n/.test(rest) ? rest.search(/^$/m) : rest.search(/^\)?\};?$|^ {2}\);?$/m)
        return end < 0 ? null : rest.slice(0, end)
      }
      const namesTestedIn = (text) => [...(text ?? "").matchAll(/name === "([^"]+)"/g)].map((m) => m[1])

      const builtinsDecl = declarationOf(selfSource("checker/builtins.ts"), "isBuiltinFunction")
      // An arrow with no braces, so it ends at the blank line after it.
      const modulesSource = selfSource("checker/nish-modules.ts")
      const termExportsAt = modulesSource.search(/^export const isTermExport\b/m)
      const termExportsDecl =
        termExportsAt < 0
          ? ""
          : modulesSource.slice(termExportsAt, modulesSource.indexOf("\n\n", termExportsAt))
      // `nish:unsafe`'s and `nish:term`'s exports are builtins through
      // `isUnsafeExport` and `isTermExport`, and `readCString` and `terminalSize`
      // among them allocate, so they are read from there too.
      // The path builtins are builtins through `isPathBuiltin`, an arrow with no
      // braces like `isTermExport`, and two of them (`readdirSync`,
      // `realpathSync`) allocate.
      const builtinsSource = selfSource("checker/builtins.ts")
      const pathBuiltinsDecl = declarationOf(builtinsSource, "isPathBuiltin")
      // The fd builtins are builtins the same way, through `isFdBuiltin`; none
      // of them allocates.
      const fdBuiltinsDecl = declarationOf(builtinsSource, "isFdBuiltin")
      check(
        "src/checker/builtins.ts declares isPathBuiltin and isFdBuiltin as tests against literal lists of names",
        namesTestedIn(pathBuiltinsDecl).length > 0 && namesTestedIn(fdBuiltinsDecl).length > 0,
        "a declaration moved or changed shape; this check reads it by name, so point it at the new one"
      )
      const builtins = [
        ...namesTestedIn(builtinsDecl),
        ...namesTestedIn(pathBuiltinsDecl),
        ...namesTestedIn(fdBuiltinsDecl),
        ...namesTestedIn(declarationOf(selfSource("checker/nish-modules.ts"), "isUnsafeExport")),
        ...namesTestedIn(termExportsDecl),
      ]
      const emitBuiltins = selfSource("codegen/builtins.ts")
      const calleesDecl = declarationOf(emitBuiltins, "identifierBuiltinCalleesNamed")
      /** The module's string constants, so `out.push(PARSE_RUNTIME)` reads as the symbol it names. */
      const constants = new Map(
        [...emitBuiltins.matchAll(/^const ([A-Z][A-Z0-9_]*): string = "([^"]*)";?$/gm)].map((m) => [
          m[1],
          m[2],
        ])
      )
      /** builtin -> the runtime symbols its lowering says it calls. */
      const calleesOf = new Map()
      for (const branch of (calleesDecl ?? "").matchAll(
        /if \(((?:name === "[^"]+"(?: \|\| )?)+)\) \{([\s\S]*?)return out\b/g
      )) {
        const symbols = [...branch[2].matchAll(/out\.push\((?:"([^"]+)"|([A-Z][A-Z0-9_]*))\)/g)].map(
          (m) => m[1] ?? constants.get(m[2]) ?? `<unknown constant ${m[2]}>`
        )
        for (const name of namesTestedIn(branch[1])) {
          calleesOf.set(name, symbols)
        }
      }
      // Every builtin is read as having a branch in the callee table, the ones that call
      // nothing included: they have an empty branch of their own, so the table is where
      // that fact is declared. A builtin with no branch would read as "calls nothing, so
      // allocates nothing" -- the silent miss this guard exists to prevent -- so a branch
      // this scan cannot see is a failure naming the builtin, not a pass.
      const unread = builtins.filter((b) => !calleesOf.has(b))
      check(
        "src/checker/builtins.ts and src/codegen/builtins.ts still read as a builtin list and a callee table " +
          `(${builtins.length} builtins, ${calleesOf.size} with callees)`,
        builtins.length > 0 && calleesOf.size > 0 && unread.length === 0,
        unread.length > 0
          ? `no branch of identifierBuiltinCalleesNamed was read for ${unread.join(", ")}: teach this scan its ` +
              "shape, or give a builtin that calls no runtime symbol an empty branch of its own"
          : "`isBuiltinFunction` or `identifierBuiltinCalleesNamed` moved or changed shape; this check reads both " +
              "by name, so point it at the new one"
      )

      // The runtime table, as the compiler under test declares it: every `declare`
      // `--runtime-decls` writes, by symbol.
      const declsLl = path.join(buildDir, "alloc_runtime_decls.ll")
      const decls = spawnNish([path.join(casesDir, "string_params.ts"), "--runtime-decls", "-o", declsLl], {
        cwd: root,
        encoding: "utf8",
      })
      const runtimeByName = new Map(
        decls.status === 0
          ? [...fs.readFileSync(declsLl, "utf8").matchAll(/^(declare .*?@([\w.]+)\(.*\))(?: #\d+)?$/gm)].map(
              (m) => [m[2], { name: m[2], signature: m[1] }]
            )
          : []
      )
      // `nish_alloc_struct` is not declared but defined, `internal`, in each module
      // that calls it (`src/codegen/runtime.ts` writes it from a template), so
      // `--runtime-decls` has no line for it; its `define` line in a module that
      // allocates a class is its table entry, read the same way.
      const allocLl = path.join(buildDir, "alloc_runtime_define.ll")
      const allocIr = spawnNish([path.join(casesDir, "acc_method.ts"), "-o", allocLl], {
        cwd: root,
        encoding: "utf8",
      })
      if (allocIr.status === 0) {
        for (const m of fs
          .readFileSync(allocLl, "utf8")
          .matchAll(/^define internal (.*?@(nish_alloc_struct)\()/gm)) {
          runtimeByName.set(m[2], { name: m[2], signature: `declare ${m[1]}` })
        }
      }
      check(
        `--runtime-decls prints the runtime table (${runtimeByName.size} declarations)`,
        decls.status === 0 && runtimeByName.size > 0,
        decls.stderr
      )

      /** The `declare` line's return part: the attributes and the type, before the `@name(`. */
      const returnPart = (fn) =>
        fn.signature.slice("declare ".length, fn.signature.indexOf(`@${fn.name}(`)).trim()

      /**
       * A fresh allocation per call: `noalias` on a pointer return, as the runtime
       * table uses it, or a string or array stored through a `writeonly` out-pointer, as
       * `nish_read_file` hands back the text of `readFileSync`'s `Ok` and
       * `nish_read_bytes` the array of `readBytesSync`'s.
       */
      const allocatesFreshMemory = (fn) => {
        const ret = returnPart(fn)
        return (
          (/\bnoalias\b/.test(ret) && /(?:i8\*|%struct\.nish_array\*)$/.test(ret)) ||
          /(?:i8\*\*|%struct\.nish_array\*\*) noundef nonnull nocapture writeonly\)$/.test(fn.signature)
        )
      }

      /** builtin -> the first runtime symbol whose entry says the lowering allocates. */
      const allocating = new Map()
      const unknownSymbols = []
      for (const builtin of builtins) {
        for (const symbol of calleesOf.get(builtin) ?? []) {
          // An LLVM intrinsic is an instruction, not a runtime call, and allocates nothing.
          if (symbol.startsWith("llvm.")) {
            continue
          }
          const fn = runtimeByName.get(symbol)
          // A name the table does not know would read as "does not allocate", so the
          // signal is only as complete as this agreement.
          if (!fn) {
            unknownSymbols.push(`${builtin} -> ${symbol}`)
          } else if (allocatesFreshMemory(fn) && !allocating.has(builtin)) {
            allocating.set(builtin, symbol)
          }
        }
      }
      check(
        `every identifier builtin declares runtime callees the table knows (${builtins.length} builtins)`,
        unknownSymbols.length === 0,
        unknownSymbols.map((u) => `${u} is not in the runtime table (src/codegen/runtime.ts)`).join("\n")
      )

      // The set is read out of the source because it is private to escape.ts, which is
      // where it belongs: nothing but the escape analysis has any business consulting it.
      const declared = new Set(
        namesTestedIn(declarationOf(selfSource("analysis/escape.ts"), "isAllocatingBuiltin"))
      )
      check(
        "src/analysis/escape.ts declares isAllocatingBuiltin as a test against a literal list of names",
        declared.size > 0,
        "the declaration moved or changed shape; this check reads it by name, so point it at the new one"
      )

      const missing = [...allocating].filter(([builtin]) => !declared.has(builtin))
      const stale = [...declared].filter((builtin) => !allocating.has(builtin))
      check(
        `isAllocatingBuiltin names every allocating builtin and nothing else (${[...allocating.keys()].join(", ")})`,
        missing.length === 0 && stale.length === 0,
        [
          ...missing.map(
            ([builtin, symbol]) =>
              `${builtin} allocates -- its lowering calls @${symbol}, whose declaration is a noalias pointer ` +
              "return, which in the runtime table means a fresh allocation per call -- but it is not in " +
              `isAllocatingBuiltin in src/analysis/escape.ts. Add it there, or a function returning ${builtin}(...) ` +
              "gets an arena scope that releases the result before the ret. Add a tests/cases/mem_*_scope case for it " +
              "beside the others while you are there."
          ),
          ...stale.map(
            (builtin) =>
              `${builtin} is in isAllocatingBuiltin but nothing its lowering calls is a noalias pointer-returning ` +
              "runtime symbol: either the lowering changed or the entry is stale."
          ),
        ].join("\n")
      )

      // Half two: the consequence, for each builtin the signal named. The probe is
      // generated from the runtime signature -- one string argument per `i8*` parameter,
      // and a return type from the pointer kind and whether the entry is `nonnull` -- so
      // there is no per-builtin fixture to keep in step. A shape the generator cannot
      // express is a counted skip rather than a failure: half one is what proves
      // completeness, and this half is about what membership does.
      // The Nish return types a probe may declare, in the order they are tried.
      const nishReturnTypes = (fn) => {
        const ret = returnPart(fn)
        const orNull = /\bnonnull\b/.test(ret) ? "" : " | null"
        if (/i8\*$/.test(ret)) {
          return [`string${orNull}`]
        }
        // The element type of an array is not in `%struct.nish_array*`, so each element
        // type an array-answering builtin answers is tried in turn: `string[]` for the
        // listings, `u8[]` for a byte answer. A probe that typechecks as
        // none of them skips itself below rather than claiming anything.
        if (/%struct\.nish_array\*$/.test(ret)) {
          return [`string[]${orNull}`, `u8[]${orNull}`]
        }
        return []
      }
      const stringArity = (fn) => {
        const params = fn.signature.slice(fn.signature.indexOf("(") + 1, fn.signature.lastIndexOf(")"))
        const parts = params
          .split(",")
          .map((p) => p.trim())
          .filter(Boolean)
        return parts.every((p) => p.startsWith("i8*")) ? parts.length : undefined
      }
      for (const [builtin, symbol] of allocating) {
        // `readCString` takes a `CPtr`, which only a foreign call answers, and its
        // allocator call is inside `@nish.ffi.str`, so its probe is written out.
        if (builtin === "readCString") {
          const probeSrc = [
            'import { readCString } from "nish:unsafe";',
            "declare function getcwd(buf: CPtr | null, size: u64): CPtr | null;",
            "export const probe = (arg0: string): string => {",
            // biome-ignore lint/suspicious/noTemplateCurlyInString: Nish source text; the template is the program's
            "  const label = `probe ${arg0}`;",
            "  console.log(label);",
            "  const p = getcwd(null, 0);",
            '  return p === null ? "" : readCString(p);',
            "};",
            "",
          ].join("\n")
          const probeTs = path.join(buildDir, "alloc_probe_readCString.ts")
          const probeLl = path.join(buildDir, "alloc_probe_readCString.ll")
          fs.writeFileSync(probeTs, probeSrc)
          const r = spawnNish([probeTs, "-o", probeLl], { cwd: root, encoding: "utf8" })
          const ir = r.status === 0 ? fs.readFileSync(probeLl, "utf8") : r.stderr
          const body = ir.match(/^define [^\n]*@probe\([^\n]*\{\n([\s\S]*?)^\}/m)?.[1] ?? ""
          check(
            "readCString: a function returning its result keeps the arena (no nish_arena_release before the ret)",
            r.status === 0 &&
              body.includes("@nish.ffi.str(") &&
              body.includes("@nish_str_concat(") &&
              !body.includes("nish_arena_release"),
            `${probeSrc}\n${ir}`
          )
          continue
        }
        // `readStruct` takes a `CPtr` and answers the `declare class` its context
        // names, which an exported function may not return, so its probe is an
        // internal function that `main` calls, written out.
        if (builtin === "readStruct") {
          const probeSrc = [
            'import { readStruct } from "nish:unsafe";',
            "declare class Lconv {",
            "  decimalPoint: CPtr",
            "  thousandsSep: CPtr",
            "}",
            "declare function localeconv(): CPtr;",
            "const probe = (arg0: string): Lconv => {",
            // biome-ignore lint/suspicious/noTemplateCurlyInString: Nish source text; the template is the program's
            "  const label = `probe ${arg0}`;",
            "  console.log(label);",
            "  return readStruct(localeconv());",
            "};",
            "export const main = (): i32 => {",
            '  const lc = probe("x");',
            "  return lc.decimalPoint === lc.thousandsSep ? 1 : 0;",
            "};",
            "",
          ].join("\n")
          const probeTs = path.join(buildDir, "alloc_probe_readStruct.ts")
          const probeLl = path.join(buildDir, "alloc_probe_readStruct.ll")
          fs.writeFileSync(probeTs, probeSrc)
          const r = spawnNish([probeTs, "-o", probeLl], { cwd: root, encoding: "utf8" })
          const ir = r.status === 0 ? fs.readFileSync(probeLl, "utf8") : r.stderr
          const body = ir.match(/^define [^\n]*@probe\([^\n]*\{\n([\s\S]*?)^\}/m)?.[1] ?? ""
          check(
            "readStruct: a function returning its result keeps the arena (no nish_arena_release before the ret)",
            r.status === 0 &&
              body.includes("@nish_alloc_struct(") &&
              body.includes("@llvm.memcpy.") &&
              !body.includes("nish_arena_release"),
            `${probeSrc}\n${ir}`
          )
          continue
        }
        // `readCBytes` takes a `CPtr` as `readCString` does, and the literal count
        // leaves the copy's own allocation as the one the probe has to keep. No other
        // return allocates: a `[]` arm would keep the arena without `readCBytes`.
        if (builtin === "readCBytes") {
          const probeSrc = [
            'import { readCBytes } from "nish:unsafe";',
            "declare function slab(): CPtr;",
            "export const probe = (arg0: string): u8[] => {",
            // biome-ignore lint/suspicious/noTemplateCurlyInString: Nish source text; the template is the program's
            "  const label = `probe ${arg0}`;",
            "  console.log(label);",
            "  return readCBytes(slab(), 4);",
            "};",
            "",
          ].join("\n")
          const probeTs = path.join(buildDir, "alloc_probe_readCBytes.ts")
          const probeLl = path.join(buildDir, "alloc_probe_readCBytes.ll")
          fs.writeFileSync(probeTs, probeSrc)
          const r = spawnNish([probeTs, "-o", probeLl], { cwd: root, encoding: "utf8" })
          const ir = r.status === 0 ? fs.readFileSync(probeLl, "utf8") : r.stderr
          const body = ir.match(/^define [^\n]*@probe\([^\n]*\{\n([\s\S]*?)^\}/m)?.[1] ?? ""
          check(
            "readCBytes: a function returning its result keeps the arena (no nish_arena_release before the ret)",
            r.status === 0 &&
              body.includes("@llvm.memcpy.") &&
              body.includes("@nish_str_concat(") &&
              !body.includes("nish_arena_release"),
            `${probeSrc}\n${ir}`
          )
          continue
        }
        // `terminalSize` takes nothing and answers an `i32[]`, a shape the generator
        // below does not write, so its probe is written out too.
        if (builtin === "terminalSize") {
          const probeSrc = [
            "export const probe = (arg0: string): i32[] => {",
            // biome-ignore lint/suspicious/noTemplateCurlyInString: Nish source text; the template is the program's
            "  const label = `probe ${arg0}`;",
            "  console.log(label);",
            "  return terminalSize();",
            "};",
            "",
          ].join("\n")
          const probeTs = path.join(buildDir, "alloc_probe_terminalSize.ts")
          const probeLl = path.join(buildDir, "alloc_probe_terminalSize.ll")
          fs.writeFileSync(probeTs, probeSrc)
          const r = spawnNish([probeTs, "-o", probeLl], { cwd: root, encoding: "utf8" })
          const ir = r.status === 0 ? fs.readFileSync(probeLl, "utf8") : r.stderr
          const body = ir.match(/^define [^\n]*@probe\([^\n]*\{\n([\s\S]*?)^\}/m)?.[1] ?? ""
          check(
            "terminalSize: a function returning its result keeps the arena (no nish_arena_release before the ret)",
            r.status === 0 &&
              body.includes("@nish_terminal_size(") &&
              body.includes("@nish_str_concat(") &&
              !body.includes("nish_arena_release"),
            `${probeSrc}\n${ir}`
          )
          continue
        }
        // `readFileSync` and `readBytesSync` answer a `Result<string, i32>` and a
        // `Result<u8[], i32>`, through an out-parameter `@nish_read_file` (`i8**`)
        // or `@nish_read_bytes` (`%struct.nish_array**`) fills, a shape the
        // generator below does not write, so their probe is written out: the
        // `Result` it returns holds the string or array the arena must keep. The
        // path builtins `readdirSync` and `realpathSync` answer the same shape
        // through `@nish_readdir_list` and `@nish_realpath_into` (#2981).
        const resultReads = {
          readFileSync: "string",
          readBytesSync: "u8[]",
          readdirSync: "string[]",
          realpathSync: "string",
        }
        if (builtin in resultReads) {
          const probeSrc = [
            `export const probe = (arg0: string): Result<${resultReads[builtin]}, i32> => {`,
            // biome-ignore lint/suspicious/noTemplateCurlyInString: Nish source text; the template is the program's
            "  const label = `probe ${arg0}`;",
            "  console.log(label);",
            `  return ${builtin}(arg0);`,
            "};",
            "",
          ].join("\n")
          const probeTs = path.join(buildDir, `alloc_probe_${builtin}.ts`)
          const probeLl = path.join(buildDir, `alloc_probe_${builtin}.ll`)
          fs.writeFileSync(probeTs, probeSrc)
          const r = spawnNish([probeTs, "-o", probeLl], { cwd: root, encoding: "utf8" })
          const ir = r.status === 0 ? fs.readFileSync(probeLl, "utf8") : r.stderr
          const body = ir.match(/^define [^\n]*@probe\([^\n]*\{\n([\s\S]*?)^\}/m)?.[1] ?? ""
          check(
            `${builtin}: a function returning its result keeps the arena (no nish_arena_release before the ret)`,
            r.status === 0 &&
              body.includes(`@${symbol}(`) &&
              body.includes("@nish_str_concat(") &&
              !body.includes("nish_arena_release"),
            `${probeSrc}\n${ir}`
          )
          continue
        }
        const fn = runtimeByName.get(symbol)
        const returnTypes = nishReturnTypes(fn)
        const arity = stringArity(fn)
        if (returnTypes.length === 0 || arity === undefined || arity === 0) {
          skip(
            `${builtin}: no arena-scope probe (@${symbol} takes or answers a shape the generator cannot write)`
          )
          continue
        }
        const params = Array.from({ length: arity }, (_, i) => `arg${i}: string`).join(", ")
        const args = Array.from({ length: arity }, (_, i) => `arg${i}`).join(", ")
        // The template literal is the local allocation that gives the function something
        // to release, which is what made the missing sites visible in the first place.
        const sourceFor = (returnType) =>
          [
            `export const probe = (${params}): ${returnType} => {`,
            // biome-ignore lint/suspicious/noTemplateCurlyInString: Nish source text; the template is the program's
            "  const label = `probe ${arg0}`;",
            "  console.log(label);",
            `  return ${builtin}(${args});`,
            "};",
            "",
          ].join("\n")
        const probeTs = path.join(buildDir, `alloc_probe_${builtin}.ts`)
        const probeLl = path.join(buildDir, `alloc_probe_${builtin}.ll`)
        let probeSrc = ""
        let r = null
        for (const returnType of returnTypes) {
          probeSrc = sourceFor(returnType)
          fs.writeFileSync(probeTs, probeSrc)
          r = spawnNish([probeTs, "-o", probeLl], { cwd: root })
          if (r.status === 0) {
            break
          }
        }
        if (r.status !== 0) {
          skip(
            `${builtin}: no arena-scope probe (the generated program did not compile: ${String(r.stderr).trim().split("\n")[0]})`
          )
          continue
        }
        const ir = fs.readFileSync(probeLl, "utf8")
        const body = ir.match(/^define [^\n]*@probe\([^\n]*\{\n([\s\S]*?)^\}/m)?.[1] ?? ""
        // The `@nish_str_concat` is the template literal's own allocation: it is what there
        // would be to release, so a probe missing it would pass for the wrong reason.
        check(
          `${builtin}: a function returning its result keeps the arena (no nish_arena_release before the ret)`,
          body.includes(`@${symbol}(`) &&
            body.includes("@nish_str_concat(") &&
            !body.includes("nish_arena_release"),
          `${probeSrc}\n${ir}`
        )
      }
    }

    // ---- WP2: layout -------------------------------------------------------------------
    // tests/layout/structs.ts declares fifteen classes, three of which `implements` an
    // interface (WP25, whose layout is the interface's fields followed by their own),
    // plus the WP15 §2a record `P`, whose *array* is contiguous storage: the C twin
    // walks `data` as a `struct P *` and checks the stride and every field of every
    // element, which is the half of the ABI a golden `.ll` cannot express.
    // tests/layout/structs.c declares
    // the same C structs (flattened) with `_Static_assert(sizeof(struct X) == N)`. The
    // compiler's size for each class is read from the `nish_alloc_struct(i64 N)` in its
    // `make<X>` function and must equal the C file's N; then the C program (built with
    // -std=c11 -Wall -Wextra -Werror, which validates the asserts against clang's own
    // layout) fills every struct through the C definition and reads each field back
    // through the compiled getters, so every offset is verified at run time as well.
    // The generated `--emit-header` must list the same structs with the same sizes and
    // compile cleanly. Class modules must also pass `opt -passes=verify`.
    if (!only || "layout".includes(only)) {
      const layoutTs = path.join(root, "tests", "layout", "structs.ts")
      const layoutC = path.join(root, "tests", "layout", "structs.c")
      const layoutLl = path.join(buildDir, "layout_structs.ll")
      const layoutH = path.join(buildDir, "layout_structs.h")
      const r = spawnNish([layoutTs, "-o", layoutLl, "--emit-header", layoutH], { cwd: root })
      check("layout: tests/layout/structs.ts compiles", r.status === 0, String(r.stderr))
      if (r.status === 0) {
        const ir = fs.readFileSync(layoutLl, "utf8")
        const fromIr = new Map()
        for (const m of ir.matchAll(/^define [^\n]*@make(\w+)\([^\n]*\{\n([\s\S]*?)^\}/gm)) {
          const alloc = m[2].match(/@nish_alloc_struct\(i64 (\d+)\)/)
          if (alloc) {
            fromIr.set(m[1], Number(alloc[1]))
          }
        }
        const fromC = new Map()
        for (const m of fs
          .readFileSync(layoutC, "utf8")
          .matchAll(/_Static_assert\(sizeof\(struct (\w+)\) == (\d+)/g)) {
          fromC.set(m[1], Number(m[2]))
        }
        const diffs = []
        // The fixture names its maker after the *LLVM* struct (`makeQ_i32` for
        // `Q$i32`), and the C twin after the C one, which for an instantiated
        // generic carries the reserved `nish_gen_` prefix `cStructName` gives it so
        // that `Q<i32>` cannot collide with a class called `Q_i32`.
        for (const [name, size] of fromC) {
          const inIr = fromIr.get(name.replace(/^nish_gen_/, ""))
          if (inIr !== size) {
            diffs.push(`${name}: C ${size}, IR ${inIr}`)
          }
        }
        check(
          `layout: compiler sizes match structs.c for ${fromC.size} structs (${[...fromC].map(([n, s]) => `${n}=${s}`).join(" ")})`,
          fromC.size === 18 && fromIr.size === 18 && diffs.length === 0,
          diffs.join("\n") || `IR sizes: ${JSON.stringify([...fromIr])}`
        )
        // WP25: the C header lists every class with its flattened fields; one that
        // `implements` an interface must therefore have the size the compiler (and
        // structs.c) computed.
        const headerCheck = path.join(buildDir, "layout_header_check.c")
        fs.writeFileSync(
          headerCheck,
          [
            '#include "layout_structs.h"',
            ...[...fromC].map(([n, s]) => `_Static_assert(sizeof(struct ${n}) == ${s}, "${n}");`),
            "int main(void) { return 0; }",
            "",
          ].join("\n")
        )
        const hc = spawnSync(
          "clang",
          [
            "-std=c11",
            "-Wall",
            "-Wextra",
            "-Werror",
            "-fsyntax-only",
            `-I${buildDir}`,
            "-Iruntime",
            headerCheck,
          ],
          { cwd: root }
        )
        check(
          `layout: --emit-header declares the ${fromC.size} structs (flattened) with the sizes structs.c asserts, under -Wall -Wextra -Werror`,
          hc.status === 0 && fs.readFileSync(layoutH, "utf8").includes("struct M {"),
          String(hc.stderr)
        )
        const exe = path.join(buildDir, "layout_structs")
        // Named as sources rather than linked against the prebuilt objects, and
        // that is the point: `-Wall -Wextra -Werror` on this line covers the two
        // runtime translation units as well as `structs.c`. Swapping them for
        // objects to save a third of a second would take the warning flags off
        // the runtime, which is a check, not an overhead.
        const cc = spawnSync(
          "clang",
          [
            "-std=c11",
            "-Wall",
            "-Wextra",
            "-Werror",
            "-Wno-override-module",
            "-O2",
            layoutC,
            layoutLl,
            ...RUNTIME_C,
            "-o",
            exe,
          ],
          { cwd: root }
        )
        check(
          "layout: structs.c compiles with -std=c11 -Wall -Wextra -Werror (sizes agree with clang)",
          cc.status === 0,
          String(cc.stderr)
        )
        if (cc.status === 0) {
          const run = spawnSync(exe)
          check(
            "layout: every field offset agrees with clang at run time",
            run.status === 0 && String(run.stdout).trim() === "layout ok",
            `${run.stdout}${run.stderr}`
          )
        }
      }
      // Inline array fields: tests/layout/inline-array.ts, compiled without a
      // sidecar so `Rows` holds its arrays inside the object, against its C twin.
      // The twin mirrors each field as `struct { nish_array h; T slots[K]; }` from
      // nish.h, so the three places that state the header -- `ARRAY_TYPE` in
      // src/codegen/runtime.ts, `INLINE_HEADER_BYTES` in src/checker/structs.ts and nish.h's
      // `nish_array` -- are read here and held to one 24-byte layout, and the
      // object's size is the `nish_alloc_struct` the IR asks for.
      {
        const inlineTs = path.join(root, "tests", "layout", "inline-array.ts")
        const inlineC = path.join(root, "tests", "layout", "inline-array.c")
        const inlineLl = path.join(buildDir, "layout_inline_array.ll")
        const ic = spawnNish([inlineTs, "-o", inlineLl], { cwd: root })
        check("layout: tests/layout/inline-array.ts compiles", ic.status === 0, String(ic.stderr))
        const runtimeTs = fs.readFileSync(path.join(root, "src", "codegen/runtime.ts"), "utf8")
        const structsTs = fs.readFileSync(path.join(root, "src", "checker/structs.ts"), "utf8")
        const nishH = fs.readFileSync(path.join(root, "runtime", "nish.h"), "utf8")
        const arrayType = runtimeTs.match(/ARRAY_TYPE: string = "%struct\.nish_array = type \{ ([^}]*) \}"/)
        const headerBytes = structsTs.match(/INLINE_HEADER_BYTES: i32 = (\d+)/)
        const cHeader = nishH.match(/typedef struct nish_array \{ ([^}]*) \} nish_array;/)
        check(
          "layout: src/codegen/runtime.ts, src/checker/structs.ts and nish.h state one array header (i64 len, i64 cap, i8* data; 24 bytes)",
          arrayType !== null &&
            arrayType[1] === "i64, i64, i8*" &&
            headerBytes !== null &&
            headerBytes[1] === "24" &&
            cHeader !== null &&
            cHeader[1] === "uint64_t len; uint64_t cap; char *data;",
          `ARRAY_TYPE ${arrayType && arrayType[1]}, INLINE_HEADER_BYTES ${headerBytes && headerBytes[1]}, nish.h ${cHeader && cHeader[1]}`
        )
        if (ic.status === 0) {
          const ir = fs.readFileSync(inlineLl, "utf8")
          const alloc = ir.match(/@nish_alloc_struct\(i64 (\d+)\)/)
          const cSize = fs
            .readFileSync(inlineC, "utf8")
            .match(/_Static_assert\(sizeof\(struct Rows\) == (\d+)/)
          check(
            "layout: an inline array field is `{ %struct.nish_array, [K x T] }`, and the object is the size inline-array.c asserts",
            ir.includes("%struct.Rows = type { { %struct.nish_array, [3 x i1] }, i32,") &&
              alloc !== null &&
              cSize !== null &&
              alloc[1] === cSize[1],
            `IR allocates ${alloc && alloc[1]}, inline-array.c asserts ${cSize && cSize[1]}`
          )
          const exe = path.join(buildDir, "layout_inline_array")
          const cc = spawnSync(
            "clang",
            [
              "-std=c11",
              "-Wall",
              "-Wextra",
              "-Werror",
              "-Wno-override-module",
              "-O2",
              "-Iruntime",
              inlineC,
              inlineLl,
              ...RUNTIME_C,
              "-o",
              exe,
            ],
            { cwd: root }
          )
          check(
            "layout: inline-array.c compiles with -std=c11 -Wall -Wextra -Werror (offsets agree with clang)",
            cc.status === 0,
            String(cc.stderr)
          )
          if (cc.status === 0) {
            const run = spawnSync(exe)
            check(
              "layout: every inline header and slot agrees with clang at run time (data points at the slots)",
              run.status === 0 && String(run.stdout).trim() === "inline layout ok",
              `${run.stdout}${run.stderr}`
            )
          }
        }
        // `nish:simd` vectors: tests/layout/simd.ts against its C twin, whose
        // fields are clang's `vector_size(16)` types. The asserts pin a vector at
        // sixteen bytes aligned to sixteen and an array of them at a sixteen-byte
        // stride; the run reads every lane through the object `makeLanes` built
        // and the bytes a `store` wrote.
        {
          const simdTs = path.join(root, "tests", "layout", "simd.ts")
          const simdC = path.join(root, "tests", "layout", "simd.c")
          const simdLl = path.join(buildDir, "layout_simd.ll")
          const sc = spawnNish([simdTs, "-o", simdLl], { cwd: root })
          check("layout: tests/layout/simd.ts compiles", sc.status === 0, String(sc.stderr))
          if (sc.status === 0) {
            const ir = fs.readFileSync(simdLl, "utf8")
            const cText = fs.readFileSync(simdC, "utf8")
            /** What `make<Name>` allocates, and what simd.c asserts `sizeof(struct <Name>)` is. */
            const sizes = (name) => {
              const alloc = ir.match(
                new RegExp(
                  `define [^\\n]*@make${name}\\([^\\n]*\\{\\n[\\s\\S]*?@nish_alloc_struct\\(i64 (\\d+)\\)`
                )
              )
              const cSize = cText.match(new RegExp(`_Static_assert\\(sizeof\\(struct ${name}\\) == (\\d+)`))
              return { ir: alloc && alloc[1], c: cSize && cSize[1] }
            }
            const lanes = sizes("Lanes")
            check(
              "layout: a vector field is `<N x T>`, an array of them `[K x <N x T>]`, and the object is the size simd.c asserts",
              ir.includes(
                "%struct.Lanes = type { i32, <4 x i32>, double, <2 x double>, { %struct.nish_array, [3 x <4 x i32>] }, <16 x i8>, <8 x i16>, <4 x i32>, <4 x float> }"
              ) &&
                lanes.ir !== null &&
                lanes.ir === lanes.c,
              `IR allocates ${lanes.ir}, simd.c asserts ${lanes.c}`
            )
            // An inline array of vectors is aligned to sixteen, not to its header's
            // eight, so `Mid` and `Tail` (one after a lone i32, mid-object and last)
            // are allocated at the size LLVM and clang give them.
            const mid = sizes("Mid")
            const tail = sizes("Tail")
            check(
              "layout: an inline array of vectors after an i32, mid-object and as the last field, is allocated at the size simd.c asserts",
              mid.ir !== null && mid.ir === mid.c && tail.ir !== null && tail.ir === tail.c,
              `Mid: IR ${mid.ir}, simd.c ${mid.c}; Tail: IR ${tail.ir}, simd.c ${tail.c}`
            )
            const exe = path.join(buildDir, "layout_simd")
            const cc = spawnSync(
              "clang",
              [
                "-std=c11",
                "-Wall",
                "-Wextra",
                "-Werror",
                "-Wno-override-module",
                "-O2",
                "-Iruntime",
                simdC,
                simdLl,
                ...RUNTIME_C,
                "-o",
                exe,
              ],
              { cwd: root }
            )
            check(
              "layout: simd.c compiles with -std=c11 -Wall -Wextra -Werror (vector sizes, alignment and stride agree with clang)",
              cc.status === 0,
              String(cc.stderr)
            )
            if (cc.status === 0) {
              const run = spawnSync(exe)
              check(
                "layout: every vector lane agrees with clang at run time, and a store writes the sixteen bytes it names",
                run.status === 0 && String(run.stdout).trim() === "simd layout ok",
                `${run.stdout}${run.stderr}`
              )
            }
          }
        }
        // --emit-header describes every class, so a build that writes one keeps
        // the pointer layout, and the C struct it writes must be the IR's: a C host
        // reads the field through the header and the size matches the allocation.
        const hostTs = path.join(root, "tests", "cases", "cls_inline_array_header.ts")
        const hostLl = path.join(buildDir, "layout_inline_header.ll")
        const hostH = path.join(buildDir, "layout_inline_header.h")
        const hr = spawnNish([hostTs, "-o", hostLl, "--emit-header", hostH], { cwd: root })
        if (hr.status === 0) {
          const ir = fs.readFileSync(hostLl, "utf8")
          const alloc = ir.match(/define [^\n]*@makeTally\([^\n]*\{\n[\s\S]*?@nish_alloc_struct\(i64 (\d+)\)/)
          const hostC = path.join(buildDir, "layout_inline_header.c")
          fs.writeFileSync(
            hostC,
            [
              "#include <stdio.h>",
              '#include "layout_inline_header.h"',
              `_Static_assert(sizeof(struct Tally) == ${alloc ? alloc[1] : 0}, "struct Tally is the object the IR allocates");`,
              "int main(void) {",
              "  struct Tally *t = makeTally();",
              '  printf("%d %d\\n", (int)t->counts->len, ((int32_t *)t->counts->data)[2]);',
              "  return 0;",
              "}",
              "",
            ].join("\n")
          )
          const exe = path.join(buildDir, "layout_inline_header")
          const cc = spawnSync(
            "clang",
            [
              "-std=c11",
              "-Wall",
              "-Wextra",
              "-Werror",
              "-Wno-override-module",
              `-I${buildDir}`,
              "-Iruntime",
              hostC,
              hostLl,
              ...RUNTIME_C,
              "-o",
              exe,
            ],
            { cwd: root }
          )
          const run = cc.status === 0 ? spawnSync(exe) : null
          check(
            "layout: under --emit-header an array field keeps `nish_array *`, and a C host reads it through the header's struct",
            ir.includes("%struct.Tally = type { %struct.nish_array* }") &&
              alloc !== null &&
              run !== null &&
              String(run.stdout).trim() === "4 5",
            `${cc.stderr}${run === null ? "" : `${run.stdout}${run.stderr}`}`
          )
        } else {
          check("layout: cls_inline_array_header.ts compiles with --emit-header", false, String(hr.stderr))
        }
      }
      if (HAS_OPT) {
        for (const name of cases.filter((c) => c.startsWith("cls_") && (!only || c.includes(only)))) {
          const ll = caseLl(name)
          if (!fs.existsSync(ll)) {
            continue
          }
          const v = spawnSync("opt", ["-passes=verify", "-disable-output", ll])
          check(`${name}: opt -passes=verify accepts IR`, v.status === 0, String(v.stderr))
        }
      }
    }

    // ---- Checked integer division ---------------------------------------------------
    // `/` and `%` on integers panic (exit 1) on a zero divisor or MIN / -1 instead of
    // executing an sdiv/srem with a poison result. Both programs must print nothing after
    // the offending line and name the failure on stderr.
    if (!only || "division".includes(only) || only.startsWith("div") || only.startsWith("u_")) {
      for (const [name, needle, expectedOut] of [
        ["div_zero_panic", "attempt to divide by zero", "before"],
        ["div_overflow_panic", "attempt to divide with overflow", ""],
        // WP15: the cheaper one-compare unsigned check still catches a zero divisor.
        ["u_div_zero_panic", "attempt to divide by zero", "before"],
      ]) {
        const ll = caseLl(name)
        if (!fs.existsSync(ll)) {
          continue
        }
        const exe = path.join(buildDir, name)
        const cc = linkNative(exe, ll, { libm: true })
        const run = cc.status === 0 ? spawnSync(exe) : null
        check(
          `${name}: exits 1 with "${needle}" on stderr`,
          run !== null &&
            run.status === 1 &&
            String(run.stderr).includes(needle) &&
            String(run.stdout).trim() === expectedOut,
          run ? `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}` : String(cc.stderr)
        )
      }
    }

    // ---- A sort comparator's overflow ---------------------------------------------
    // `xs.sort(cmp)` calls the comparator directly, so its `a - b` is checked like any
    // other: [2147483647, -2] panics before the second line prints, and the
    // overflow-free comparator the docs give sorts the full range first.
    if (!only || "sort".includes(only) || "arr_sort_overflow".includes(only)) {
      const name = "arr_sort_overflow"
      const ll = caseLl(name)
      if (fs.existsSync(ll)) {
        const exe = path.join(buildDir, name)
        const cc = linkNative(exe, ll, { libm: true })
        const run = cc.status === 0 ? spawnSync(exe) : null
        const needle = "attempt to subtract with overflow"
        check(
          `${name}: the overflow-free comparator sorts, then \`a - b\` exits 1 with "${needle}"`,
          run !== null &&
            run.status === 1 &&
            String(run.stderr).includes(needle) &&
            String(run.stdout).trim() === "-2147483648,-1,0,2147483647",
          run ? `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}` : String(cc.stderr)
        )
      }
    }

    // ---- The array methods: one instantiation, and slice's range ---------------------
    // `xs.map(double)` is checked as a call of `std/array`'s `map` template, so it
    // and `map(xs, double)` written by hand are one instantiation, defined once,
    // whose loop calls `double` directly: there is no call through a pointer. An
    // array `slice` outside `0 <= start <= end <= length` panics with string
    // `slice`'s words where JavaScript would clamp, after the line before it.
    if (!only || "arr_map_template".includes(only)) {
      const ll = caseLl("arr_map_template")
      // The filter that runs this check also compiles the case, so a missing
      // `.ll` is a failure, not a skip.
      if (!fs.existsSync(ll)) {
        check("arr_map_template: compiled to build/arr_map_template.ll", false, `missing ${ll}`)
      } else {
        const ir = fs.readFileSync(ll, "utf8")
        const instance = "@nish.map$i32$i32$fn.6.double"
        const defines = ir.split("\n").filter((l) => l.startsWith("define ") && l.includes(`${instance}(`))
        const calls = ir.split(`call %struct.nish_array* ${instance}(`).length - 1
        const indirect = /call [^@\n]*%[\w.$]+\(/.test(ir)
        check(
          "arr_map_template: `xs.map(double)` and `map(xs, double)` call one instance, which calls `double` directly",
          defines.length === 1 && calls === 2 && !indirect && ir.includes("call i32 @double$("),
          `defines ${defines.length}, calls ${calls}, indirect ${indirect}`
        )
      }
    }
    if (!only || "arr_slice_bounds".includes(only)) {
      const name = "arr_slice_bounds"
      const ll = caseLl(name)
      if (!fs.existsSync(ll)) {
        check(`${name}: compiled to build/${name}.ll`, false, `missing ${ll}`)
      } else {
        const exe = path.join(buildDir, name)
        const cc = linkNative(exe, ll, { libm: true })
        const run = cc.status === 0 ? spawnSync(exe) : null
        const needle = "slice out of range: [2, 5) of length 3"
        check(
          `${name}: an in-range slice prints, then \`xs.slice(2, 5)\` of 3 exits 1 with "${needle}"`,
          run !== null &&
            run.status === 1 &&
            String(run.stderr).includes(needle) &&
            String(run.stdout).trim() === "1,2",
          run ? `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}` : String(cc.stderr)
        )
      }
    }
    if (!only || "arr_slice_saturate".includes(only)) {
      const name = "arr_slice_saturate"
      const ll = caseLl(name)
      if (!fs.existsSync(ll)) {
        check(`${name}: compiled to build/${name}.ll`, false, `missing ${ll}`)
      } else {
        const exe = path.join(buildDir, name)
        const cc = linkNative(exe, ll, { libm: true })
        const run = cc.status === 0 ? spawnSync(exe) : null
        const needle = "slice out of range: [-9223372036854775808, 9223372036854775807) of length 3"
        check(
          `${name}: \`xs.slice(-Infinity, 2^63)\` saturates both bounds and exits 1 with "${needle}"`,
          run !== null &&
            run.status === 1 &&
            String(run.stderr).includes(needle) &&
            String(run.stdout) === "",
          run ? `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}` : String(cc.stderr)
        )
      }
    }

    // ---- Checked signed arithmetic ---------------------------------------------------
    // A signed `+ - *`, negation or step that leaves its type panics (exit 1) with Rust's
    // words instead of wrapping or being undefined. ovf_matrix pushes one operation over
    // per run — every operator at i32 and i64, on locals, elements and fields — and must
    // stop before its "after" line; ovf_repro is the program that showed the old default
    // folding `x + 1 > x` to true, built at `--profile speed`, where the fold happened.
    if (!only || "overflow".includes(only) || only.startsWith("ovf")) {
      const matrixLl = caseLl("ovf_matrix")
      const matrixExe = path.join(buildDir, "ovf_matrix")
      const matrix = fs.existsSync(matrixLl) ? linkNative(matrixExe, matrixLl) : null
      if (matrix !== null && matrix.status === 0) {
        const words = [
          "add",
          "add",
          "add",
          "subtract",
          "subtract",
          "subtract",
          "multiply",
          "multiply",
          "multiply",
        ]
        words.push("negate", "negate", "negate", "add", "subtract", "add", "add", "add", "subtract")
        words.push("subtract", "subtract", "multiply", "multiply", "multiply")
        const failed = []
        for (let k = 0; k < 2 * words.length; k++) {
          const needle = `attempt to ${words[k % words.length]} with overflow`
          const run = spawnSync(matrixExe, [String(k)], { encoding: "utf8" })
          if (run.status !== 1 || !run.stderr.includes(needle) || run.stdout !== "") {
            failed.push(`case ${k}: want "${needle}", got ${shown(run)}`)
          }
        }
        check(
          `ovf_matrix: each of the ${2 * words.length} operations exits 1 with its own "attempt to ... with overflow" and prints nothing`,
          failed.length === 0,
          failed.join("\n")
        )
      } else if (matrix !== null) {
        check("ovf_matrix: links", false, String(matrix.stderr))
      }
      // i8_i16_overflow is the same at the two narrow widths, and a recursive i8 sum.
      const narrowLl = caseLl("i8_i16_overflow")
      const narrowExe = path.join(buildDir, "i8_i16_overflow")
      const narrow = fs.existsSync(narrowLl) ? linkNative(narrowExe, narrowLl) : null
      if (narrow !== null && narrow.status === 0) {
        const words = [
          "add",
          "subtract",
          "multiply",
          "negate",
          "add",
          "add",
          "subtract",
          "multiply",
          "subtract",
          "add",
        ]
        const failed = []
        for (let k = 0; k < words.length; k++) {
          const needle = `attempt to ${words[k]} with overflow`
          const run = spawnSync(narrowExe, [String(k)], { encoding: "utf8" })
          if (run.status !== 1 || !run.stderr.includes(needle) || run.stdout !== "") {
            failed.push(`case ${k}: want "${needle}", got ${shown(run)}`)
          }
        }
        check(
          `i8_i16_overflow: each of the ${words.length} operations exits 1 with its own "attempt to ... with overflow" and prints nothing`,
          failed.length === 0,
          failed.join("\n")
        )
      } else if (narrow !== null) {
        check("i8_i16_overflow: links", false, String(narrow.stderr))
      }
      const repro = path.join(buildDir, "ovf_repro_speed")
      const built = spawnNish(
        [path.join(casesDir, "ovf_repro.ts"), "-o", `${repro}.ll`, "--link", repro, "--profile", "speed"],
        { cwd: root, encoding: "utf8" }
      )
      const ran = built.status === 0 ? spawnSync(repro, [], { encoding: "utf8" }) : null
      check(
        'ovf_repro: at --profile speed `x + 1` on INT_MAX exits 1 with "attempt to add with overflow" and prints nothing',
        ran !== null &&
          ran.status === 1 &&
          ran.stderr.includes("attempt to add with overflow") &&
          ran.stdout === "",
        ran === null ? built.stderr : shown(ran)
      )
      // ovf_loop_guard's `x + i` additions test for overflow once before their loop
      // (src/codegen/arrays.ts, emitAddGuards); a loop that may overflow keeps the checked
      // add, so each case prints every value up to the overflow and then panics there.
      const guardLl = caseLl("ovf_loop_guard")
      const guardExe = path.join(buildDir, "ovf_loop_guard")
      const guard = fs.existsSync(guardLl) ? linkNative(guardExe, guardLl) : null
      if (guard !== null && guard.status === 0) {
        const wants = [
          "2147483645\n2147483646\n2147483647\n",
          "9223372036854775806\n9223372036854775807\n",
          "",
        ]
        const failed = []
        for (let k = 0; k < wants.length; k++) {
          const run = spawnSync(guardExe, [String(k)], { encoding: "utf8" })
          if (
            run.status !== 1 ||
            !run.stderr.includes("attempt to add with overflow") ||
            run.stdout !== wants[k]
          ) {
            failed.push(`case ${k}: want ${JSON.stringify(wants[k])}, got ${shown(run)}`)
          }
        }
        check(
          'ovf_loop_guard: cases 0-2 print each value up to the overflowing `x + i`, then exit 1 with "attempt to add with overflow"',
          failed.length === 0,
          failed.join("\n")
        )
      } else if (guard !== null) {
        check("ovf_loop_guard: links", false, String(guard.stderr))
      }
    }

    // ---- Self-recursive checked sums ------------------------------------------------
    // A function whose recursive returns are `X + self(...)` is one loop whose overflow
    // check panics where the recursion would (src/features/accumulate/emit.ts). acc_overflow's cases 0-3
    // each overflow one add of the recursion, and the loop must panic as the recursion
    // did; acc_soundness' two divide-by-zero cases must panic as theirs do, though an
    // overflow is pending; acc_ineligible's sums must stay recursion.
    if (!only || "acc_".includes(only) || only.startsWith("acc")) {
      const accLl = caseLl("acc_overflow")
      const accExe = path.join(buildDir, "acc_overflow")
      const linked = fs.existsSync(accLl) ? linkNative(accExe, accLl) : null
      if (linked !== null && linked.status === 0) {
        const failed = []
        for (let k = 0; k < 4; k++) {
          const run = spawnSync(accExe, [String(k)], { encoding: "utf8" })
          if (run.status !== 1 || !run.stderr.includes("attempt to add with overflow") || run.stdout !== "") {
            failed.push(`case ${k}: ${shown(run)}`)
          }
        }
        check(
          'acc_overflow: cases 0-3 each exit 1 with "attempt to add with overflow" and print nothing',
          failed.length === 0,
          failed.join("\n")
        )
      } else if (linked !== null) {
        check("acc_overflow: links", false, String(linked.stderr))
      }
      // acc_effects' `noisy` calls before its first test, so the loop tests each step
      // ahead of that call: the panicking run prints every line once, in order.
      const effectsLl = caseLl("acc_effects")
      const effectsExe = path.join(buildDir, "acc_effects")
      const effectsLinked = fs.existsSync(effectsLl) ? linkNative(effectsExe, effectsLl) : null
      if (effectsLinked !== null && effectsLinked.status === 0) {
        const run = spawnSync(effectsExe, ["1"], { encoding: "utf8" })
        check(
          'acc_effects: noisy(3, 1000000000) prints "at 3" to "at 0" once each, then exits 1 with "attempt to add with overflow"',
          run.status === 1 &&
            run.stderr.includes("attempt to add with overflow") &&
            run.stdout === "at 3\nat 2\nat 1\nat 0\n",
          shown(run)
        )
      } else if (effectsLinked !== null) {
        check("acc_effects: links", false, String(effectsLinked.stderr))
      }
      // acc_soundness' cases 0 and 1 divide by zero after steps whose sum has passed MAX.
      const soundLl = caseLl("acc_soundness")
      const soundExe = path.join(buildDir, "acc_soundness")
      const soundLinked = fs.existsSync(soundLl) ? linkNative(soundExe, soundLl) : null
      if (soundLinked !== null && soundLinked.status === 0) {
        const failed = []
        for (let k = 0; k < 2; k++) {
          const run = spawnSync(soundExe, [String(k)], { encoding: "utf8" })
          if (run.status !== 1 || !run.stderr.includes("attempt to divide by zero") || run.stdout !== "") {
            failed.push(`case ${k}: ${shown(run)}`)
          }
        }
        check(
          'acc_soundness: cases 0 and 1 each exit 1 with "attempt to divide by zero" and print nothing',
          failed.length === 0,
          failed.join("\n")
        )
      } else if (soundLinked !== null) {
        check("acc_soundness: links", false, String(soundLinked.stderr))
      }
      const looped = (name) => {
        const ll = path.join(casesDir, `${name}.ll`)
        return fs.existsSync(ll) ? fs.readFileSync(ll, "utf8").split("\nrec.head:").length - 1 : -1
      }
      check(
        "acc_: fib, the tree sum, the shapes and the overflow chain are each one loop",
        ["acc_fib", "acc_tree", "acc_shapes", "acc_overflow"].every((name) => looped(name) === 1),
        ["acc_fib", "acc_tree", "acc_shapes", "acc_overflow"]
          .map((name) => `${name}: ${looped(name)}`)
          .join(", ")
      )
      const effects = path.join(casesDir, "acc_effects.ll")
      const effectsText = fs.existsSync(effects) ? fs.readFileSync(effects, "utf8") : ""
      // Each loop's header holds only its phis, the sum's `sub` and the test: it
      // branches on `%rec.cold`, which each step sets to the borrow of a `usub`
      // taking its addend from the room, before `rec.body` runs the body. Only
      // `swing`, whose body opens with its test, is written rotated: `entry`
      // tests `n.in` and jumps to the step or the base, so its header takes
      // only the latch's values (`%rec.cold = phi i1 [ %c, %latch ]`, no
      // `false` from `entry`) and the step reads the room from `%rec.room.loop`.
      const rotatedFns = []
      const testedLoops = effectsText.split("\ndefine ").filter((fnText) => {
        const head = fnText.split("\nrec.head:\n")[1]?.split("\n\n")[0] ?? ""
        const lines = head.split("\n").map((line) => line.trim())
        const coldLine = lines.find((line) => line.startsWith("%rec.cold = ")) ?? ""
        const plain = /^%rec\.cold = phi i1 \[ false, %entry \], \[ (%\d+), %[\w.]+ \]$/.exec(coldLine)
        const turned = /^%rec\.cold = phi i1 \[ (%\d+), %[\w.]+ \]$/.exec(coldLine)
        const cold = plain ?? turned
        const pair =
          cold === null
            ? null
            : new RegExp(`\\n {2}${cold[1]} = extractvalue \\{ i32, i1 \\} (%\\d+), 1\\n`).exec(fnText)
        const room = turned === null ? "%rec.room" : "%rec.room.loop"
        const entry = fnText.split("\nentry:\n")[1]?.split("\n\n")[0] ?? ""
        const guarded =
          entry.startsWith("  %rec.guard.0 = icmp ") &&
          entry.endsWith("\n  br i1 %rec.guard.0, label %if.then.enter, label %if.end") &&
          fnText.includes("\nif.end:\n  %n.loop = phi i32 [ %n.in, %entry ], [ %n, %rec.body ]\n")
        const tested =
          pair !== null &&
          fnText.includes(`\n  ${pair[1]} = call { i32, i1 } @llvm.usub.with.overflow.i32(i32 ${room}, `) &&
          lines[lines.length - 1] === "br i1 %rec.cold, label %rec.call, label %rec.body" &&
          lines
            .slice(0, -1)
            .every(
              (line) => line.includes(" = phi ") || line === "%rec.sum = sub i32 2147483647, %rec.room"
            ) &&
          fnText.includes("\nrec.body:\n") &&
          (turned === null
            ? entry.endsWith("  br label %rec.head") && !entry.includes("%rec.guard")
            : guarded)
        if (tested && turned !== null) {
          rotatedFns.push(fnText.split("(")[0].split(" ").pop())
        }
        return tested
      }).length
      check(
        "acc_effects: three loops, each testing a step's usub borrow in its header ahead of the body's call (rec.body), none folding it (rec.exit), and only @swing's written rotated with its guard in entry",
        effectsText.split("\nrec.head:").length === 4 &&
          testedLoops === 3 &&
          !effectsText.includes("\nrec.exit:") &&
          rotatedFns.join(" ") === "@swing",
        `loops tested in the header: ${testedLoops}; rotated: ${rotatedFns.join(" ")}`
      )
      check(
        "acc_soundness: each of its six sums is a loop",
        looped("acc_soundness") === 6,
        String(looped("acc_soundness"))
      )

      // The overflow differential: every run a `tests/cases/acc_*.panics` lists
      // (one argv per line; blank lines and `#` comments ignored) prints the same
      // stdout and stderr, byte for byte, and ends the same way from the loop as
      // from the recursion `--no-elision` keeps. The hand-pinned checks above say
      // what the panic is; this says the loop changed nothing a run shows. Later
      // stages add a case by adding its `.panics`, never a line here.
      const diffDir = path.join(buildDir, "acc-diff")
      fs.mkdirSync(diffDir, { recursive: true })
      const accPanicRuns = (text) =>
        text
          .split("\n")
          .map((line) => line.replace(/#.*/, "").trim())
          .filter(Boolean)
          .map((line) => line.split(/\s+/))
      // Builds `src` as is and `refSrc` with `refFlags` (`src` and `--no-elision`
      // but for the negatives below), and runs each of `runs` under both.
      // `refused` is why nothing was compared: `"no-run"` (none listed),
      // `"build"` (a side did not compile or link), `"no-loop"` (the default
      // build has no `rec.head`, so no loop is under test) or `"reference-loop"`
      // (the reference has one, so it is no recursion to compare against).
      // Otherwise each run answers whether both sides showed the same and
      // whether they panicked.
      const accDiff = (label, src, runs, refSrc = src, refFlags = ["--no-elision"]) => {
        if (runs.length === 0) {
          return { refused: "no-run", detail: "its .panics names no run", runs: [] }
        }
        const exes = []
        for (const [side, from, extra] of [
          ["default", src, []],
          ["reference", refSrc, refFlags],
        ]) {
          const base = path.join(diffDir, `${label}${side === "reference" ? "-reference" : ""}`)
          const built = spawnNish([from, "-o", `${base}.ll`, ...extra], { cwd: root, encoding: "utf8" })
          if (built.status !== 0) {
            return { refused: "build", detail: `${side} build: ${built.stderr}`, runs: [] }
          }
          const hasLoop = fs.readFileSync(`${base}.ll`, "utf8").includes("\nrec.head:")
          if (side === "default" && !hasLoop) {
            return { refused: "no-loop", detail: "the default build has no rec.head loop", runs: [] }
          }
          if (side === "reference" && hasLoop) {
            return { refused: "reference-loop", detail: "the reference build has a rec.head loop", runs: [] }
          }
          const nativeLink = linkNative(base, `${base}.ll`)
          if (nativeLink.status !== 0) {
            return { refused: "build", detail: `${side} link: ${nativeLink.stderr}`, runs: [] }
          }
          exes.push(base)
        }
        const text = (r) => `exit ${r.status} ${r.signal ?? ""}\nstdout: ${r.stdout}\nstderr: ${r.stderr}`
        return {
          refused: null,
          detail: "",
          runs: runs.map((argv) => {
            const [loop, recursion] = exes.map((exe) => spawnSync(exe, argv, { timeout: 60000 }))
            const same =
              loop.status === recursion.status &&
              loop.signal === recursion.signal &&
              loop.stdout.equals(recursion.stdout) &&
              loop.stderr.equals(recursion.stderr)
            return {
              argv,
              same,
              // A panic is an exit status; a timeout or a signal is not one.
              panicked: typeof loop.status === "number" && loop.status !== 0,
              detail: `--- loop\n${text(loop)}\n--- --no-elision\n${text(recursion)}`,
            }
          }),
        }
      }
      for (const file of fs
        .readdirSync(casesDir)
        .filter((f) => f.endsWith(".panics") && panicsListsRuns(f))) {
        const name = file.slice(0, -".panics".length)
        const runs = accPanicRuns(fs.readFileSync(path.join(casesDir, file), "utf8"))
        const diff = accDiff(name, path.join(casesDir, `${name}.ts`), runs)
        check(
          `${name}: the overflow differential compares its .panics runs`,
          diff.refused === null,
          diff.detail
        )
        for (const run of diff.runs) {
          check(
            `${name} ${run.argv.join(" ")}: panics the same as its --no-elision build, byte for byte`,
            run.same && run.panicked,
            run.detail
          )
        }
      }
      // The differential can fail. A reference built from acc_soundness, whose
      // case 0 divides by zero where acc_overflow's adds past MAX, gives a pair
      // that exits 1 both ways and differs on stderr; a run that exits 0, a
      // build with no loop, a reference built without `--no-elision` (a loop on
      // both sides) and a `.panics` of comments alone are each failed or
      // refused. Judged by the verdict, not its text.
      const overflowSrc = path.join(casesDir, "acc_overflow.ts")
      const divergent = accDiff("divergent", overflowSrc, [["0"]], path.join(casesDir, "acc_soundness.ts"))
      const exitsZero = accDiff("exits-zero", overflowSrc, [[]])
      const noLoop = accDiff("no-loop", path.join(casesDir, "acc_ineligible.ts"), [["0"]])
      const noRun = accDiff("no-run", overflowSrc, accPanicRuns("# none\n\n  # still none\n"))
      const refLoop = accDiff("reference-loop", overflowSrc, [["0"]], overflowSrc, [])
      for (const [what, ok, detail] of [
        [
          "a pair that panics differently is a difference",
          divergent.refused === null &&
            divergent.runs.length === 1 &&
            !divergent.runs[0].same &&
            divergent.runs[0].panicked,
          divergent.detail + divergent.runs.map((r) => r.detail).join("\n"),
        ],
        [
          "a run that exits 0 fails",
          exitsZero.refused === null &&
            exitsZero.runs.length === 1 &&
            exitsZero.runs[0].same &&
            !exitsZero.runs[0].panicked,
          exitsZero.detail + exitsZero.runs.map((r) => r.detail).join("\n"),
        ],
        ["a default build with no rec.head is refused", noLoop.refused === "no-loop", noLoop.detail],
        [
          "a reference build with a rec.head is refused",
          refLoop.refused === "reference-loop",
          refLoop.detail,
        ],
        ["a .panics of comments and blank lines alone is refused", noRun.refused === "no-run", noRun.detail],
      ]) {
        check(`acc_ overflow differential: ${what}`, ok, detail)
      }
      check(
        "acc_ineligible: no sum it holds, in either number mode, becomes a loop",
        looped("acc_ineligible") === 0 && looped("acc_ineligible_f64") === 0
      )
    }

    // ---- Ranged integers (WP31) ------------------------------------------------------
    // A value that leaves `integer<Lo, Hi>` at an entry panics (exit 1) with the range
    // on stderr, before the line after it prints. The f64 twin is the one the
    // unmodified Node runner compares, where the same program runs to the end.
    if (!only || only.startsWith("rng")) {
      for (const [name, needle, expectedOut] of [
        ["rng_entry_panic", "value out of range: expected integer<0, 255>", ""],
        ["rng_entry_panic_f64", "value out of range: expected integer<0, 255>", ""],
        // A range entering another it does not fit in, and `push` through a field.
        ["rng_entry_range_panic", "value out of range: expected integer<0, 9>", "4"],
        ["rng_entry_push_panic", "value out of range: expected integer<0, 9>", "3"],
        ["rng_entry_bitwise_panic", "value out of range: expected integer<0, 15>", "7"],
      ]) {
        const ll = caseLl(name)
        if (!fs.existsSync(ll)) {
          continue
        }
        const exe = path.join(buildDir, name)
        const cc = linkNative(exe, ll)
        const run = cc.status === 0 ? spawnSync(exe) : null
        check(
          `${name}: exits 1 with "${needle}" on stderr`,
          run !== null &&
            run.status === 1 &&
            String(run.stderr).includes(needle) &&
            String(run.stdout).trim() === expectedOut,
          run ? `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}` : String(cc.stderr)
        )
      }
    }

    // ---- Ranged integers, proved (WP31 §8) -------------------------------------------
    // An entry the bounds proof places inside its range costs nothing and is not
    // reported; one it cannot, inside a loop, warns with NL9013 and names the
    // rewrite. `perf_rng_counter` is §7's trap: the warning, then the panic.
    if (!only || "performance".includes(only) || only.startsWith("perf_rng")) {
      const compileRng = (name, out) =>
        spawnNish([path.join(casesDir, `${name}.ts`), "-o", path.join(buildDir, out)], {
          cwd: root,
          encoding: "utf8",
        })
      const warned = (text) => text.split("\n").filter((l) => /:\d+:\d+: performance: /.test(l))
      const at = (lines) => lines.map((l) => /:(\d+):(\d+): /.exec(l).slice(1, 3).join(":")).join(",")

      // Four shapes: a local, which is named with its guard; a computed value; a
      // range with no lower end, whose guard is the upper test alone; and a store
      // back into a field. The fifth entry starts above zero, where no guard
      // proves anything, and is checked without a word.
      const loop = compileRng("perf_rng_loop", "perf_rng_loop_report.ll")
      const loopLines = warned(loop.stderr)
      check(
        "performance: a range entry the proof could not place, inside a loop, warns once, naming its rewrite",
        loop.status === 0 &&
          loopLines.length === 4 &&
          at(loopLines) === "14:31,16:31,18:43,20:5" &&
          loopLines.every((l) =>
            l.includes("so entering the range keeps its check on every iteration of this loop")
          ) &&
          loopLines[0].includes("`k` is not proven to lie in integer<0, 99> here") &&
          loopLines[0].includes("`if (k >= 0 && k <= 99)` proves it") &&
          loopLines[1].includes("this value is not proven to lie in integer<0, 99>") &&
          loopLines[1].includes("bind it to an `i32` local and guard that local") &&
          loopLines[2].includes("`if (k <= 99)` proves it") &&
          loopLines[3].includes("this value is not proven to lie in integer<0, 1000>"),
        loop.stderr
      )
      const loopJson = spawnNish(
        [
          path.join(casesDir, "perf_rng_loop.ts"),
          "-o",
          path.join(buildDir, "perf_rng_loop_json.ll"),
          "--json",
        ],
        { cwd: root, encoding: "utf8" }
      )
      check(
        "performance: each surviving range entry in a loop is NL9013 in --json",
        loopJson.status === 0 && (loopJson.stdout.match(/"code":"NL9013"/g) ?? []).length === 4,
        loopJson.stdout
      )

      // WP31 §10 step 3: §12's program with `i: integer<0, 255>`. Each of its
      // three functions reaches the attributes `sumInline` had before the range,
      // because none keeps a bounds check or a range check.
      const getByte = compileRng("perf_rng_getbyte", "perf_rng_getbyte_report.ll")
      const getByteIr =
        getByte.status === 0 ? fs.readFileSync(path.join(buildDir, "perf_rng_getbyte_report.ll"), "utf8") : ""
      // Every native group also carries the stack-clash probe, which says nothing
      // about what the function reads, so the comparison sets it aside.
      const groupOf = (fn) => {
        const define = new RegExp(`^define [^\\n]*@${fn}\\([^\\n]*\\) (#\\d+) \\{$`, "m").exec(getByteIr)
        const group =
          define === null ? null : new RegExp(`^attributes ${define[1]} = (.*)$`, "m").exec(getByteIr)
        return group === null ? "" : group[1].replace(' "probe-stack"="inline-asm"', "")
      }
      check(
        "performance: wp31 §12's getByte, sumCalled and sumInline are all { nounwind willreturn readonly }, with no check left",
        getByte.status === 0 &&
          warned(getByte.stderr).length === 0 &&
          ["getByte", "sumCalled", "sumInline"].every(
            (fn) => groupOf(fn) === "{ nounwind willreturn readonly }"
          ) &&
          !/nish_panic_index|rng\.fail/.test(getByteIr),
        getByte.stderr + getByteIr
      )

      const quiet = compileRng("perf_rng_quiet", "perf_rng_quiet_report.ll")
      const quietIr =
        quiet.status === 0 ? fs.readFileSync(path.join(buildDir, "perf_rng_quiet_report.ll"), "utf8") : ""
      check(
        "performance: perf_rng_quiet proves every entry in its loops, so one check is left, outside them, and nothing is reported",
        quiet.status === 0 &&
          warned(quiet.stderr).length === 0 &&
          (quietIr.match(/^rng\.fail[.\d]*:/gm) ?? []).length === 1,
        quiet.stderr
      )

      const counter = compileRng("perf_rng_counter", "perf_rng_counter_report.ll")
      const counterLines = warned(counter.stderr)
      check(
        "performance: a ranged loop counter warns at its advance (WP31 §7's trap)",
        counter.status === 0 &&
          counterLines.length === 1 &&
          at(counterLines) === "10:45" &&
          counterLines[0].includes("the value written to `i` is not proven to lie in integer<0, 255>"),
        counter.stderr
      )
      if (counter.status === 0) {
        const exe = path.join(buildDir, "perf_rng_counter")
        const cc = linkNative(exe, path.join(buildDir, "perf_rng_counter_report.ll"))
        const run = cc.status === 0 ? spawnSync(exe) : null
        check(
          "perf_rng_counter: the last advance leaves the range, and the program exits 1 after its first line",
          run !== null &&
            run.status === 1 &&
            String(run.stderr).includes("value out of range: expected integer<0, 255>") &&
            String(run.stdout).trim() === "counting",
          run ? `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}` : String(cc.stderr)
        )
      }
    }
  }

  if (dealtHere("runtimeChecks")) {
    // ---- The executor is linked only into async programs (WP49 stage 5) ------------------
    // docs/security/async.md, "Properties verified": scripts/build.sh links
    // runtime-async.c only when the IR declares a `@nish_async_` function, so a
    // program without `async` carries no `nish_async` symbol, while one that
    // spawns a task carries the executor.
    if (!only || "async".includes(only)) {
      const nm = ["llvm-nm", "llvm-nm-18"].find(has)
      if (nm === undefined) {
        skip("async: no llvm-nm on PATH, so the symbols of a linked binary are not read")
      } else {
        const asyncDir = path.join(buildDir, "async-symbols")
        fs.mkdirSync(asyncDir, { recursive: true })
        const asyncSymbols = (source) => {
          const exe = path.join(asyncDir, path.basename(source, ".ts"))
          // -g keeps the symbol table a plain link strips.
          const r = spawnNish(["-g", source, "-o", `${asyncDir}${path.sep}`, "--link", exe], {
            cwd: root,
            encoding: "utf8",
          })
          if (r.status !== 0) {
            return { ok: false, detail: r.stderr, names: [] }
          }
          const listed = spawnSync(nm, [exe], { encoding: "utf8" })
          const lines = listed.stdout.split("\n")
          const names = lines.filter((line) => line.includes("nish_async"))
          // A binary with no symbols at all would pass the negative check vacuously.
          const read = listed.status === 0 && lines.some((line) => line.endsWith(" main"))
          return { ok: read, detail: listed.stderr + (read ? "" : listed.stdout), names }
        }
        const plain = asyncSymbols("examples/hello.ts")
        check(
          "async: a program without `async` links no `nish_async` symbol",
          plain.ok && plain.names.length === 0,
          plain.detail + plain.names.join("\n")
        )
        const spawned = asyncSymbols("tests/cases/async_spawn_shared.ts")
        check(
          "async: a program that spawns a task links the executor (`nish_async_start`)",
          spawned.ok && spawned.names.some((line) => line.endsWith(" nish_async_start")),
          spawned.detail + spawned.names.join("\n")
        )
      }

      // ---- A task started in place (WP49 stage 6) -------------------------------------
      // docs/security/async.md, ASYNC-8, ASYNC-20 and ASYNC-24: `nish_async_start`
      // runs a spawned task inline and `nish_async_settle` links it to the
      // executor only if it suspends. The program compiles through both and reads
      // the executor's counters through a shim (a Nish program may not name
      // `nish_async_stat`). It pins: 20,000 tasks that finish inline reuse four
      // nodes and count as no live task (settle's recycle with the region
      // entered); a nested start gives the outer task back to itself; a task
      // that suspends counts as live and leaves its region (settle's `live++`
      // and leave); a deadline set before the first suspend is armed on its own
      // task only, through a nested start (the inline stack); a deadline taken
      // out before the first suspend arms nothing (disarm's inline branch); and
      // every count is back to zero at the end. Each of those guards, removed,
      // changes a line here. Settle's "not cancelled" test is not one of them:
      // `cancel` already clears the inline deadline through disarm.
      if (!HAS_CLANG) {
        skip("async: the in-place start check needs clang to link its shim")
      } else {
        const inlineDir = path.join(buildDir, "async-inline")
        fs.mkdirSync(inlineDir, { recursive: true })
        const inlineTs = path.join(inlineDir, "async_inline.ts")
        const inlineShim = path.join(inlineDir, "shim.c")
        const inlineLl = path.join(inlineDir, "async_inline.ll")
        const inlineExe = path.join(inlineDir, "async_inline")
        fs.writeFileSync(
          inlineTs,
          [
            'import { cancel, cancelAfter, cancelled, sleep, spawn, taskId } from "nish:async"',
            "",
            "declare function inline_stat(which: i32): i32",
            "",
            "const quick = async (ms: i32): Promise<void> => {",
            "  const s = `task ${ms}`",
            "  if (ms > 0) await sleep(ms)",
            '  if (s.length === 0) console.log("empty")',
            "};",
            "",
            "const outer = async (i: i32): Promise<void> => {",
            "  const before = taskId()",
            "  spawn(quick(0))",
            "  spawn(quick(0))",
            "  if (i === 0) console.log(`nested: the outer task runs again after its inner ones: ${taskId() === before && before !== 0}`)",
            "  if (i < 0) await sleep(1)",
            "};",
            "",
            "const waits = async (ms: i32): Promise<void> => {",
            "  const s = `waits ${ms}`",
            "  await sleep(ms)",
            '  if (s.length === 0) console.log("empty")',
            "};",
            "",
            "const nestedWaits = async (ms: i32): Promise<void> => {",
            "  spawn(waits(ms))",
            "  spawn(quick(0))",
            "  await sleep(ms)",
            "};",
            "",
            "const armedOuter = async (ms: i32): Promise<void> => {",
            "  cancelAfter(taskId(), 1000)",
            "  spawn(quick(0))",
            "  spawn(waits(ms))",
            "  await sleep(ms)",
            "};",
            "",
            "const unarmed = async (): Promise<void> => {",
            "  cancelAfter(taskId(), 5)",
            "  cancelAfter(taskId(), -1)",
            "  const slept = await sleep(30)",
            "  console.log(`unarmed: slept ${slept}, cancelled ${cancelled()}`)",
            "};",
            "",
            "const selfCancelled = async (): Promise<void> => {",
            "  cancelAfter(taskId(), 1000)",
            "  cancel(taskId())",
            "  const slept = await sleep(1000)",
            "  console.log(`self-cancelled: slept ${slept}`)",
            "};",
            "",
            "export const main = async (): Promise<i32> => {",
            "  for (let i = 0; i < 20000; i++) spawn(quick(0))",
            "  console.log(`inline: allocated ${inline_stat(0)}, live ${inline_stat(2)}, timers ${inline_stat(3)}`)",
            "  for (let i = 0; i < 20000; i++) spawn(outer(i))",
            "  console.log(`nested: allocated ${inline_stat(0)}, live ${inline_stat(2)}, timers ${inline_stat(3)}`)",
            "  for (let i = 0; i < 8; i++) spawn(waits(1))",
            "  for (let i = 0; i < 4; i++) spawn(nestedWaits(1))",
            "  console.log(`suspended: live ${inline_stat(2)}, timers ${inline_stat(3)}`)",
            "  await sleep(10)",
            "  console.log(`woken: live ${inline_stat(2)}, timers ${inline_stat(3)}`)",
            "  spawn(armedOuter(1))",
            "  console.log(`armed through a nested start: live ${inline_stat(2)}, timers ${inline_stat(3)}`)",
            "  await sleep(10)",
            "  spawn(unarmed())",
            "  console.log(`disarmed: live ${inline_stat(2)}, timers ${inline_stat(3)}`)",
            "  spawn(selfCancelled())",
            "  console.log(`cancelled before suspending: live ${inline_stat(2)}, timers ${inline_stat(3)}`)",
            "  await sleep(60)",
            "  console.log(`done: allocated ${inline_stat(0)}, live ${inline_stat(2)}, timers ${inline_stat(3)}, late ${inline_stat(1)}`)",
            "  return 0",
            "};",
          ].join("\n") + "\n"
        )
        fs.writeFileSync(
          inlineShim,
          "#include <stdint.h>\nint32_t nish_async_stat(int32_t which);\n" +
            "int32_t inline_stat(int32_t which) { return nish_async_stat(which); }\n"
        )
        const compiled = spawnNish([inlineTs, "-o", inlineLl], {
          cwd: root,
          encoding: "utf8",
          timeout: 120000,
        })
        const linked =
          compiled.status === 0
            ? linkNative(inlineExe, inlineLl, { driver: inlineShim, libm: true })
            : compiled
        const ran =
          linked.status === 0 ? spawnSync(inlineExe, [], { encoding: "utf8", timeout: 60000 }) : null
        const expected = [
          "inline: allocated 4, live 0, timers 0",
          "nested: the outer task runs again after its inner ones: true",
          "nested: allocated 8, live 0, timers 0",
          "suspended: live 16, timers 16",
          "woken: live 0, timers 0",
          "armed through a nested start: live 2, timers 3",
          "disarmed: live 1, timers 1",
          "self-cancelled: slept false",
          "cancelled before suspending: live 1, timers 1",
          "unarmed: slept true, cancelled false",
          "done: allocated 36, live 0, timers 0, late 0",
        ].join("\n")
        check(
          "async: tasks started in place reuse their nodes, count as live only once they suspend, and arm only their own deadlines",
          ran !== null && ran.status === 0 && ran.stdout.trim() === expected,
          ran === null ? shown(linked) : shown(ran)
        )
      }
    }

    // ---- Regions (WP46 stage 1): runtime-region.c from C ---------------------------------
    // tests/runtime/region-test.c, linked with the whole runtime in the default
    // build and with -DNISH_THREADS: with no argument it runs the positive checks
    // (chunk sizes and their 1 MiB ceiling, nesting, the root, a hundred thousand regions freed ten times
    // with the resident set flat, an awaitAll lane's region over its member's bytes); with a mode it misuses a handle, and each mode
    // must exit 1 with its panic. Then `scripts/build.sh --profile wasm` must refuse
    // IR that names a region function, pointing at `--profile wasi`.
    if (!only || "region".includes(only)) {
      const regionBuild = (name, flags) => {
        const exe = path.join(buildDir, name)
        const cc = spawnSync(
          "clang",
          [
            "-std=c11",
            "-Wall",
            "-Wextra",
            "-Werror",
            "-O2",
            ...flags,
            ...RUNTIME_C,
            "tests/runtime/region-test.c",
            "-lm",
            "-o",
            exe,
          ],
          { cwd: root, encoding: "utf8" }
        )
        return { exe, ok: cc.status === 0, stderr: cc.stderr }
      }
      const zero = "nish: a zero region handle: no region was made for it"
      const stale = "nish: a stale region handle: the region was freed"
      const entered = "nish: enter of a region that is already entered"
      const notLast = "nish: leave of a region that is not the one entered last"
      const panics = [
        ["zero-enter", zero],
        ["zero-free", zero],
        ["zero-leave", zero],
        ["stale-enter", stale],
        ["double-free", stale],
        ["forged", stale],
        ["free-entered", "nish: free of a region that is entered"],
        ["reenter", entered],
        ["reenter-nested", entered],
        ["leave-outer", notLast],
        ["leave-unentered", notLast],
        ["child-no-parent", "nish: a child region made with no region entered"],
        ["child-stale", stale],
        ["grandchild-stale", stale],
        ["free-child-entered", "nish: free of a region that is entered"],
        ["adopt-child", "nish: adopt of a region with a parent or children"],
        ["adopt-parent", "nish: adopt of a region with a parent or children"],
      ]
      for (const [name, flags, extra] of [
        ["region_test", [], []],
        [
          "region_test_threads",
          ["-DNISH_THREADS=1", "-pthread"],
          [
            ["thread", "nish: a region handle made on another thread"],
            // RT-46: new's out-of-memory panic lets go of the lock, so an atexit
            // free finishes and the exit is 1, not SIGALRM. Linux caps the
            // address space; macOS does not enforce RLIMIT_AS.
            ...(process.platform === "linux" ? [["oom-unlocks", "nish: out of memory"]] : []),
          ],
        ],
      ]) {
        const built = regionBuild(name, flags)
        const label = flags.length > 0 ? "runtime-region.c -DNISH_THREADS" : "runtime-region.c"
        const run = built.ok ? spawnSync(built.exe, [], { encoding: "utf8" }) : null
        check(
          `${label}: chunks start at the first allocation and double up to 1 MiB, regions nest, 100,000 freed ten times leave the resident set flat, and a lane's region takes its member's bytes`,
          run !== null && run.status === 0,
          built.stderr + (run ? `exit ${run.status} ${run.signal ?? ""}\n${run.stdout}${run.stderr}` : "")
        )
        for (const [mode, message] of [...panics, ...extra]) {
          const bad = built.ok ? spawnSync(built.exe, [mode], { encoding: "utf8" }) : null
          check(
            `${label}: ${mode} panics with "${message}"`,
            bad !== null && bad.status === 1 && bad.stderr === `${message}\n`,
            built.stderr + (bad ? `exit ${bad.status} ${bad.signal ?? ""}\n${bad.stdout}${bad.stderr}` : "")
          )
        }
      }
      const ll = path.join(buildDir, "region_wasm.ll")
      fs.writeFileSync(
        ll,
        "declare i64 @nish_region_new()\ndefine i32 @main() {\n  %r = call i64 @nish_region_new()\n  ret i32 0\n}\n"
      )
      const wasm = spawnSync(
        "bash",
        ["scripts/build.sh", ll, "-o", path.join(buildDir, "region.wasm"), "--profile", "wasm"],
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      check(
        "scripts/build.sh --profile wasm refuses IR that names @nish_region_ with exit 2, naming --profile wasi",
        wasm.status === 2 && wasm.stderr.includes("uses regions") && wasm.stderr.includes("--profile wasi"),
        `exit ${wasm.status}\n${wasm.stderr}`
      )
    }

    // ---- The compact-class range (WP48 stage 1): runtime.c -DNISH_ARENA_RANGE -------------
    // tests/runtime/range-test.c, linked with the whole runtime and the range in
    // the default build and with -DNISH_THREADS: with no argument it checks the
    // classes, reuse, the 64-byte hole, chunks past 2 MiB outside the range,
    // regions, keep, the cross copies and a worker's chunks, and prints "range
    // ok". `exhaust`, built with a 1 MiB range, must exit 1 before it prints
    // "reached"; `busy` maps the fixed address first and must exit 1 before main
    // prints anything. The verdicts are exit statuses and stdout, never the
    // panic's words. Then programs from tests/link built through
    // `scripts/build.sh --arena-range` print what the default build prints, the
    // debug arena with the range still faults on a stale reference, and a module
    // that names @nish_arena_range_abi links against the range runtime and not
    // the default one. The sanitizer and NISH_ASAN builds are runtime_sanitize's.
    if (!only || "arena-range".includes(only)) {
      const rangeBuild = (name, flags) => {
        const exe = path.join(buildDir, name)
        const cc = spawnSync(
          "clang",
          [
            "-std=c11",
            "-Wall",
            "-Wextra",
            "-Werror",
            "-O2",
            "-DNISH_ARENA_RANGE=1",
            ...flags,
            ...RUNTIME_C,
            "tests/runtime/range-test.c",
            "-lm",
            "-o",
            exe,
          ],
          { cwd: root, encoding: "utf8" }
        )
        return { exe, ok: cc.status === 0, stderr: cc.stderr }
      }
      const bothShown = (built, run) =>
        built.stderr + (run ? `exit ${run.status} ${run.signal ?? ""}\n${run.stdout}${run.stderr}` : "")
      for (const [name, flags] of [
        ["range_test", []],
        ["range_test_threads", ["-DNISH_THREADS=1", "-pthread"]],
      ]) {
        const built = rangeBuild(name, flags)
        const label = flags.length > 0 ? "the compact-class range, -DNISH_THREADS" : "the compact-class range"
        const run = built.ok ? spawnSync(built.exe, [], { encoding: "utf8" }) : null
        check(
          `${label}: chunks of 2 MiB or less are power-of-two classes in the range past its first 64 bytes, a freed chunk is reused, larger ones are malloc's, and regions, keep and the cross copies work, and an array past 64 KB grows without reallocating a range chunk`,
          run !== null && run.status === 0 && run.stdout === "range ok\n",
          bothShown(built, run)
        )
        const skewed = built.ok ? spawnSync(built.exe, ["misaligned"], { encoding: "utf8" }) : null
        check(
          `${label}: from an offset 4 past an 8-byte boundary, the struct and text bumps, an array grow in place and by a copy, nish_cross_in, keep and region adopt each hand out an 8-aligned block`,
          skewed !== null && skewed.status === 0 && skewed.stdout === "misaligned ok\n",
          bothShown(built, skewed)
        )
        if (process.platform === "linux") {
          const busy = built.ok
            ? spawnSync(built.exe, ["busy"], {
                encoding: "utf8",
                env: { ...process.env, NISH_RANGE_TEST_BUSY: "1" },
              })
            : null
          check(
            `${label}: a busy fixed address exits 1 before main runs`,
            busy !== null && busy.status === 1 && busy.stdout === "",
            bothShown(built, busy)
          )
          const free = built.ok ? spawnSync(built.exe, ["busy"], { encoding: "utf8" }) : null
          check(
            `${label}: without the address taken first, the same mode reaches main`,
            free !== null && free.status === 0 && free.stdout === "reached\n",
            bothShown(built, free)
          )
        }
      }
      const small = rangeBuild("range_test_exhaust", ["-DNISH_RANGE_TEST_SIZE=1048576"])
      const exhausted = small.ok ? spawnSync(small.exe, ["exhaust"], { encoding: "utf8" }) : null
      check(
        "the compact-class range: a used-up range exits 1 rather than handing out a chunk past its end",
        exhausted !== null && exhausted.status === 1 && !exhausted.stdout.includes("reached"),
        bothShown(small, exhausted)
      )
      const smallDebug = rangeBuild("range_test_exhaust_debug", [
        "-DNISH_RANGE_TEST_SIZE=1048576",
        "-DNISH_ARENA_DEBUG=1",
      ])
      const exhaustedDebug = smallDebug.ok
        ? spawnSync(smallDebug.exe, ["exhaust"], { encoding: "utf8" })
        : null
      check(
        "the debug arena with the compact-class range: a used-up range exits 1 rather than handing out a chunk past its end",
        exhaustedDebug !== null && exhaustedDebug.status === 1 && !exhaustedDebug.stdout.includes("reached"),
        bothShown(smallDebug, exhaustedDebug)
      )

      const rangeDir = path.join(buildDir, "arena-range")
      fs.mkdirSync(rangeDir, { recursive: true })
      const abiLl = path.join(rangeDir, "abi.ll")
      fs.writeFileSync(
        abiLl,
        "@nish_arena_range_abi = external constant i32\n" +
          "define i32 @main() {\n" +
          "  %v = load i32, ptr @nish_arena_range_abi\n" +
          "  %r = sub i32 %v, 1\n" +
          "  ret i32 %r\n" +
          "}\n"
      )
      const buildSh = (args) =>
        spawnSync("bash", ["scripts/build.sh", ...args], { cwd: root, encoding: "utf8" })
      for (const [label, extra] of [
        ["--arena-range", ["--arena-range"]],
        ["--arena-range --debug-arena", ["--arena-range", "--debug-arena"]],
        ["--arena-range --threads", ["--arena-range", "--threads"]],
      ]) {
        const exe = path.join(rangeDir, `abi${extra.join("")}`)
        const linked = buildSh([abiLl, "runtime/runtime.c", "-o", exe, "--profile", "debug", ...extra])
        const run = linked.status === 0 ? spawnSync(exe, [], { encoding: "utf8" }) : null
        check(
          `scripts/build.sh ${label}: a module naming @nish_arena_range_abi links and reads 1`,
          run !== null && run.status === 0,
          `exit ${linked.status}\n${linked.stderr}` +
            (run ? `run: exit ${run.status} ${run.signal ?? ""}` : "")
        )
      }
      const unlinked = buildSh([
        abiLl,
        "runtime/runtime.c",
        "-o",
        path.join(rangeDir, "abi_default"),
        "--profile",
        "debug",
      ])
      // The same link with only @nish_arena_range_abi supplied succeeds, so that
      // symbol is the one the default runtime lacks.
      const stubLl = path.join(rangeDir, "abi_stub.ll")
      fs.writeFileSync(stubLl, "@nish_arena_range_abi = constant i32 1\n")
      const stubbed = buildSh([
        abiLl,
        stubLl,
        "runtime/runtime.c",
        "-o",
        path.join(rangeDir, "abi_stubbed"),
        "--profile",
        "debug",
      ])
      const stubRun =
        stubbed.status === 0 ? spawnSync(path.join(rangeDir, "abi_stubbed"), [], { encoding: "utf8" }) : null
      check(
        "scripts/build.sh without --arena-range: the same module does not link against the default runtime, and links once @nish_arena_range_abi alone is supplied",
        unlinked.status !== 0 && unlinked.status !== null && stubRun !== null && stubRun.status === 0,
        `exit ${unlinked.status}\n${unlinked.stderr}\nstubbed: exit ${stubbed.status}\n${stubbed.stderr}`
      )
      const refused = buildSh([
        abiLl,
        "-o",
        path.join(rangeDir, "abi.wasm"),
        "--profile",
        "wasm",
        "--arena-range",
      ])
      check(
        "scripts/build.sh --arena-range --profile wasm: refused with exit 2",
        refused.status === 2,
        `exit ${refused.status}\n${refused.stderr}`
      )

      // A threaded program whose sessions each live in a region, and a parallel
      // map that reclaims its workers' arenas: the range build prints the same.
      for (const program of ["region_sessions_soak", "par_map_reclaim"]) {
        const dir = path.join(rangeDir, program)
        fs.mkdirSync(dir, { recursive: true })
        const compiled = spawnNish(
          [path.join("tests", "link", program, "main.ts"), "--threads", "-o", `${dir}${path.sep}`],
          {
            cwd: root,
            encoding: "utf8",
          }
        )
        const lls =
          compiled.status === 0
            ? fs
                .readdirSync(dir)
                .filter((f) => f.endsWith(".ll"))
                .map((f) => path.join(dir, f))
            : []
        const outs = []
        for (const extra of [[], ["--arena-range"]]) {
          const exe = path.join(dir, extra.length > 0 ? "range" : "plain")
          const b =
            compiled.status === 0
              ? buildSh([...lls, "runtime/runtime.c", "-pthread", "-o", exe, "--threads", ...extra])
              : null
          const run = b?.status === 0 ? spawnSync(exe, [], { encoding: "utf8", timeout: 120_000 }) : null
          outs.push({ b, run })
        }
        const expected = fs.readFileSync(path.join("tests", "link", program, "expected.out"), "utf8")
        const [plain, range] = outs
        check(
          `scripts/build.sh --threads --arena-range: tests/link/${program} prints what the default build prints`,
          plain.run?.status === 0 &&
            range.run?.status === 0 &&
            range.run.stdout === plain.run.stdout &&
            plain.run.stdout === expected,
          compiled.stderr +
            outs
              .map(
                ({ b, run }) =>
                  (b ? b.stderr : "") + (run ? `exit ${run.status} ${run.signal ?? ""}\n${run.stdout}` : "")
              )
              .join("\n---\n")
        )
      }

      // The debug arena's reservation is the range when both are on: a pointer
      // kept across a release still faults at the read.
      for (const [suffix, flags] of [
        ["", []],
        [", -DNISH_THREADS", ["-DNISH_THREADS=1", "-pthread"]],
      ]) {
        const debugExe = path.join(rangeDir, `debug_arena_range${flags.length > 0 ? "_threads" : ""}`)
        const debugCc = spawnSync(
          "clang",
          [
            "-std=c11",
            "-Wall",
            "-Wextra",
            "-Werror",
            "-O2",
            "-DNISH_ARENA_DEBUG=1",
            "-DNISH_ARENA_RANGE=1",
            ...flags,
            ...RUNTIME_C,
            "tests/runtime/debug-arena-test.c",
            "-lm",
            "-o",
            debugExe,
          ],
          { cwd: root, encoding: "utf8" }
        )
        const debugRun = debugCc.status === 0 ? spawnFaulting(debugExe, [], { encoding: "utf8" }) : null
        check(
          `debug arena with the compact-class range${suffix}: a pointer kept across a release dies of SIGSEGV at the read`,
          debugRun !== null && debugRun.signal === "SIGSEGV" && debugRun.stdout === "kept 1, next 7\n",
          debugCc.stderr +
            (debugRun
              ? `exit ${debugRun.status} ${debugRun.signal ?? ""}\n${debugRun.stdout}${debugRun.stderr}`
              : "")
        )
      }
    }

    // ---- A compact class in a host page module (WP48 stage 2a) ----------------------------
    // An `--emit-dts` compile for the host is a page module: it runs on the wasm
    // runtime, whose root trace reads each link as a pointer and which reserves
    // no range. tests/cases/compact_root_page built that way keeps its links as
    // pointers and names no `@nish_arena_range_abi`.
    if (!only || "compact page module".includes(only)) {
      const dir = path.join(buildDir, "compact-page-host")
      fs.rmSync(dir, { recursive: true, force: true })
      const c = spawnNish(
        [
          path.join(casesDir, "compact_root_page.ts"),
          "-o",
          `${dir}${path.sep}`,
          "--emit-dts",
          path.join(dir, "main.d.ts"),
        ],
        { cwd: root, encoding: "utf8" }
      )
      const ll = c.status === 0 ? fs.readFileSync(path.join(dir, "compact_root_page.ll"), "utf8") : ""
      check(
        "compact: a host `--emit-dts` page module keeps a compact class's links as pointers and reserves no range",
        c.status === 0 &&
          ll.includes("%struct.Node = type { i32, %struct.Node* }") &&
          !ll.includes("nish_arena_range_abi"),
        c.status !== 0
          ? shown(c)
          : ll
              .split("\n")
              .filter((line) => line.startsWith("%struct.Node"))
              .join("\n")
      )
    }

    // ---- A compact class behind --emit-header (WP48 stage 2c) ---------------------------
    // A C host is a process Nish starts, so the range runtime reserves the range
    // there as it does for `nish build`. The header keeps every class holding a
    // link opaque -- the compact class and an instantiation that holds one -- and
    // the host only holds the handle an export returns and passes it back. The
    // same link against the default runtime fails: the module names
    // `nish_arena_range_abi`, which only the range runtime defines.
    if (!only || "compact header".includes(only)) {
      const dir = path.join(buildDir, "compact-header")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const ts = path.join(dir, "cells.ts")
      fs.writeFileSync(
        ts,
        [
          'import { Compact } from "nish:compact"',
          "",
          "export class Cell implements Compact {",
          "  value: i32",
          "  next: Cell | null",
          "  constructor(value: i32, next: Cell | null) {",
          "    this.value = value",
          "    this.next = next",
          "  }",
          "}",
          "",
          "class Box<T> {",
          "  item: T",
          "  constructor(item: T) {",
          "    this.item = item",
          "  }",
          "}",
          "",
          "export const push = (value: i32, head: Cell | null): Cell => new Cell(value, head)",
          "",
          "export const total = (head: Cell | null): i32 => {",
          "  let sum = 0",
          "  let at = head",
          "  while (at !== null) {",
          "    sum = sum + at.value",
          "    at = at.next",
          "  }",
          "  return sum",
          "}",
          "",
          "export const boxed = (head: Cell): i32 => total(new Box<Cell>(head).item)",
          "",
          "export interface Holder {",
          "  cell: Cell",
          "}",
          "",
          "export const hold = (head: Cell): Holder => ({ cell: head })",
          "",
          "export const many = (head: Cell): Cell[] => [head, head]",
          "",
          "export const holders = (head: Cell): Holder[] => [{ cell: head }]",
          "",
        ].join("\n")
      )
      const ll = path.join(dir, "cells.ll")
      const h = path.join(dir, "cells.h")
      const c = spawnNish([ts, "-o", ll, "--emit-header", h], { cwd: root, encoding: "utf8" })
      const ir = c.status === 0 ? fs.readFileSync(ll, "utf8") : ""
      const header = c.status === 0 ? fs.readFileSync(h, "utf8") : ""
      check(
        "compact header: --emit-header narrows the links to i32 and keeps every class holding one opaque",
        c.status === 0 &&
          ir.includes("%struct.Cell = type { i32, i32 }") &&
          ir.includes("%struct.Box$$Cell = type { i32 }") &&
          header.includes("typedef struct Cell Cell;") &&
          header.includes("typedef struct nish_gen_Box__Cell nish_gen_Box__Cell;") &&
          !header.includes("struct Cell {") &&
          header.includes("struct Cell *push(int32_t value, struct Cell *head);") &&
          // A record holding a link is opaque, and so are its array's elements.
          ir.includes("%struct.Holder = type { i32 }") &&
          header.includes("typedef struct Holder Holder;") &&
          !header.includes("struct Holder {") &&
          header.includes("struct Holder *hold(struct Cell *head);") &&
          header.includes("-- returns struct Cell * elements") &&
          header.includes("nish_array *many(struct Cell *head);") &&
          header.includes("struct Holder elements, inline, opaque: each holds a compact link") &&
          header.includes("-DNISH_ARENA_RANGE=1"),
        c.status !== 0 ? shown(c) : header
      )
      const hostC = path.join(dir, "host.c")
      fs.writeFileSync(
        hostC,
        [
          "#include <stdio.h>",
          '#include "cells.h"',
          "int main(void) {",
          "  Cell *head = NULL;",
          "  for (int32_t i = 1; i <= 4; i++) {",
          "    head = push(i, head);",
          "  }",
          '  printf("%d %d\\n", total(head), boxed(head));',
          "  return 0;",
          "}",
          "",
        ].join("\n")
      )
      // Defines only the symbol the range runtime adds, as `runtime/runtime.c`
      // spells it, so a default link with it beside the objects isolates that
      // symbol without reading the linker's message.
      const abiStub = path.join(dir, "range-abi-stub.c")
      fs.writeFileSync(abiStub, "const int nish_arena_range_abi = 1;\n")
      const link = (defines, exe, host = hostC, module = ll) =>
        spawnSync(
          "clang",
          [
            "-std=c11",
            "-Wall",
            "-Wextra",
            "-Werror",
            "-Wno-override-module",
            ...defines,
            `-I${dir}`,
            "-Iruntime",
            host,
            module,
            ...RUNTIME_C,
            "-o",
            exe,
          ],
          { cwd: root, encoding: "utf8" }
        )
      if (c.status === 0) {
        const exe = path.join(dir, "host")
        const built = link(["-DNISH_ARENA_RANGE=1"], exe)
        const run = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8" }) : null
        check(
          "compact header: a C host holds a compact instance as a handle and passes it back through the exports",
          run !== null && run.status === 0 && run.stdout === "10 10\n",
          run === null ? shown(built) : shown(run)
        )
        // The default link fails, and the same link plus a stub defining only
        // `nish_arena_range_abi` passes: that one symbol is the whole difference.
        const plain = link([], path.join(dir, "host-default"))
        const stubbed = link([abiStub], path.join(dir, "host-stubbed"))
        check(
          "compact header: the same host linked against the default runtime fails to link, on the range ABI symbol alone",
          plain.status !== 0 && plain.status !== null && stubbed.status === 0,
          `${shown(plain)}\n${shown(stubbed)}`
        )
      }
      // An 8-aligned compact class (an `f64` beside its link) comes from
      // `nish_alloc_struct`, not `nish_alloc_ref`; its module names the ABI
      // symbol all the same, so it too fails to link without the range runtime.
      const wideTs = path.join(dir, "spans.ts")
      fs.writeFileSync(
        wideTs,
        [
          'import { Compact } from "nish:compact"',
          "",
          "export class Span implements Compact {",
          "  weight: f64",
          "  count: i32",
          "  next: Span | null",
          "  constructor(weight: f64, count: i32, next: Span | null) {",
          "    this.weight = weight",
          "    this.count = count",
          "    this.next = next",
          "  }",
          "}",
          "",
          "export const grow = (count: i32, head: Span | null): Span => new Span(0.5, count, head)",
          "",
          "export const counted = (head: Span | null): i32 => {",
          "  let sum = 0",
          "  let at = head",
          "  while (at !== null) {",
          "    sum = sum + at.count",
          "    at = at.next",
          "  }",
          "  return sum",
          "}",
          "",
        ].join("\n")
      )
      const wideLl = path.join(dir, "spans.ll")
      const wideH = path.join(dir, "spans.h")
      const w = spawnNish([wideTs, "-o", wideLl, "--emit-header", wideH], { cwd: root, encoding: "utf8" })
      const wideIr = w.status === 0 ? fs.readFileSync(wideLl, "utf8") : ""
      const wideHeader = w.status === 0 ? fs.readFileSync(wideH, "utf8") : ""
      check(
        "compact header: an 8-aligned compact class narrows its link, stays opaque and names nish_arena_range_abi without nish_alloc_ref",
        w.status === 0 &&
          wideIr.includes("%struct.Span = type { double, i32, i32 }") &&
          !wideIr.includes("@nish_alloc_ref") &&
          wideIr.includes("load volatile i32, i32* @nish_arena_range_abi") &&
          wideHeader.includes("typedef struct Span Span;") &&
          !wideHeader.includes("struct Span {"),
        w.status !== 0 ? shown(w) : wideHeader
      )
      if (w.status === 0) {
        const wideHost = path.join(dir, "spans-host.c")
        fs.writeFileSync(
          wideHost,
          [
            "#include <stdio.h>",
            '#include "spans.h"',
            "int main(void) {",
            "  Span *head = NULL;",
            "  for (int32_t i = 1; i <= 4; i++) {",
            "    head = grow(i, head);",
            "  }",
            '  printf("%d\\n", counted(head));',
            "  return 0;",
            "}",
            "",
          ].join("\n")
        )
        const exe = path.join(dir, "spans-host")
        const built = link(["-DNISH_ARENA_RANGE=1"], exe, wideHost, wideLl)
        const run = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8" }) : null
        check(
          "compact header: a C host round-trips an 8-aligned compact instance as a handle",
          run !== null && run.status === 0 && run.stdout === "10\n",
          run === null ? shown(built) : shown(run)
        )
        const plain = link([], path.join(dir, "spans-host-default"), wideHost, wideLl)
        const stubbed = link([abiStub], path.join(dir, "spans-host-stubbed"), wideHost, wideLl)
        check(
          "compact header: the 8-aligned module linked against the default runtime fails to link, on the range ABI symbol alone",
          plain.status !== 0 && plain.status !== null && stubbed.status === 0,
          `${shown(plain)}\n${shown(stubbed)}`
        )
      }
    }

    // ---- A compact class's debug info (WP48 stage 2a) ------------------------------------
    // A link is a 32-bit offset in the struct, so `-g` describes the member as
    // a 32-bit unsigned integer at its real offset, not as a 64-bit pointer a
    // debugger would read past the field. Its type is a typedef of `unsigned
    // int` named `ref32 <Class>` (stage 2b), which is what `tools/gdb` and
    // `tools/lldb` key their printers on; the IR verifies.
    if (!only || "compact debug".includes(only)) {
      const dir = path.join(buildDir, "compact-debug")
      fs.rmSync(dir, { recursive: true, force: true })
      const c = spawnNish([path.join(casesDir, "compact_list.ts"), "-g", "-o", `${dir}${path.sep}`], {
        cwd: root,
        encoding: "utf8",
      })
      const ll = c.status === 0 ? fs.readFileSync(path.join(dir, "compact_list.ll"), "utf8") : ""
      const member =
        /^(![0-9]+) = !DIDerivedType\(tag: DW_TAG_member, name: "next", [^\n]*baseType: (![0-9]+), size: ([0-9]+), offset: ([0-9]+)\)$/m.exec(
          ll
        )
      const base = member === null ? null : new RegExp(`^${member[2]} = (.*)$`, "m").exec(ll)
      check(
        "compact: -g describes Cell.next, a link, as a 32-bit `ref32 Cell` typedef member at offset 32",
        member !== null &&
          member[3] === "32" &&
          member[4] === "32" &&
          base !== null &&
          /^!DIDerivedType\(tag: DW_TAG_typedef, name: "ref32 Cell", file: ![0-9]+, baseType: ![0-9]+\)$/.test(
            base[1]
          ),
        c.status !== 0 ? shown(c) : `${member?.[0] ?? "no member named next"}\n${base?.[0] ?? ""}`
      )
      if (has("opt") && c.status === 0) {
        const v = spawnSync("opt", ["-passes=verify", "-disable-output", path.join(dir, "compact_list.ll")])
        check(
          "compact: opt -passes=verify accepts the -g IR of a compact class",
          v.status === 0,
          String(v.stderr)
        )
      }
    }

    // ---- A compact link's TBAA node (WP48 stage 2b) ---------------------------------------
    // Two tags that both name a class decide alias by the class path, whatever
    // their scalars, so the `ref32` node shows only on a merged tag. In
    // tests/cases/compact_tbaa, `simplifycfg<sink-common-insts>` sinks
    // `p.next = c` (a `Cell`) and `q.next = c` (a `Node`) into one store tagged
    // with the bare scalar, and `gvn` then forwards `h.count = 1` (`i32`) and
    // `h.held = t` (`ptr`) past it. The pipeline is spelled out because `-O2`
    // forwards before it sinks. Renaming the node to `i32` or to `ptr` makes it
    // the same node as that scalar (LLVM uniques equal nodes), and each rename
    // must keep its reload: that is what shows the scalar decides, not the path.
    // Under `--plain` nothing is tagged and both reloads stay.
    if (!only || "compact tbaa".includes(only)) {
      if (has("opt")) {
        const dir = path.join(buildDir, "compact-tbaa")
        fs.rmSync(dir, { recursive: true, force: true })
        const pipeline = "function(sroa,instcombine,simplifycfg<sink-common-insts>,gvn)"
        /** The IR of compact_tbaa under `flags`, or the failure that stopped it. */
        const compiled = (flags, sub) => {
          const out = path.join(dir, sub) + path.sep
          const c = spawnNish([path.join(casesDir, "compact_tbaa.ts"), ...flags, "-o", out], {
            cwd: root,
            encoding: "utf8",
          })
          return c.status === 0
            ? { ok: true, text: fs.readFileSync(path.join(out, "compact_tbaa.ll"), "utf8") }
            : { ok: false, text: shown(c) }
        }
        /** `name`'s body after `pipeline`, or the failure that stopped it. */
        const optimised = (ir, name) => {
          if (!ir.ok) {
            return ir
          }
          const o = spawnSync("opt", [`-passes=${pipeline}`, "-S"], {
            input: ir.text,
            encoding: "utf8",
            maxBuffer: 1 << 26,
          })
          if (o.status !== 0) {
            return { ok: false, text: shown(o) }
          }
          const body = new RegExp(`^define [^\\n]*@${name}\\([^\\n]*\\{\\n(?:[^\\n]*\\n)*?\\}$`, "m").exec(
            o.stdout
          )
          return { ok: body !== null, text: body === null ? `no ${name} define` : body[0] }
        }
        const tagged = compiled([], "tagged")
        const renamed = (scalar) => ({
          ok: tagged.ok,
          text: tagged.text.split('!"ref32"').join(`!"${scalar}"`),
        })
        check(
          "compact: the link stores of compact_tbaa hang off a ref32 node",
          tagged.ok && tagged.text.includes('!"ref32"'),
          tagged.text
        )
        const count = optimised(tagged, "relinkCount")
        check(
          "compact: a merged ref32 link store does not clobber an i32 field",
          count.ok && !/= load i32,/.test(count.text) && /\bret i32 1\b/.test(count.text),
          count.text
        )
        const held = optimised(tagged, "relinkHeld")
        check(
          "compact: a merged ref32 link store does not clobber a pointer field",
          held.ok && !/= load ptr,/.test(held.text) && /\bret ptr %t\b/.test(held.text),
          held.text
        )
        const asI32 = optimised(renamed("i32"), "relinkCount")
        check(
          "compact: with the link scalar renamed i32 the i32 field is reloaded",
          asI32.ok && /= load i32,/.test(asI32.text),
          asI32.text
        )
        const asPtr = optimised(renamed("ptr"), "relinkHeld")
        check(
          "compact: with the link scalar renamed ptr the pointer field is reloaded",
          asPtr.ok && /= load ptr,/.test(asPtr.text),
          asPtr.text
        )
        const plain = compiled(["--plain"], "untagged")
        const plainCount = optimised(plain, "relinkCount")
        const plainHeld = optimised(plain, "relinkHeld")
        check(
          "compact: without TBAA both fields are reloaded after the link store",
          plainCount.ok &&
            /= load i32,/.test(plainCount.text) &&
            plainHeld.ok &&
            /= load ptr,/.test(plainHeld.text),
          `${plainCount.text}\n${plainHeld.text}`
        )
      } else {
        skip("compact tbaa: opt is not installed")
      }
    }

    // ---- A compact link in gdb and lldb (WP48 stage 2b) ----------------------------------
    // tools/gdb/ref32.py and tools/lldb/ref32.py show a `ref32 <Class>` link as
    // the object it names. At tests/cases/compact_list.ts:56 `head` is the
    // five-cell list 4, 3, 2, 1, 0, so following `next` four times from it
    // through the decoded pointers must read exactly those values and end in a
    // link the printer calls `null`. The scripts below decide that inside the
    // debugger and exit with its status (`quit 1` in gdb, `os._exit` in lldb):
    // the verdict is the exit status, never the debugger's text. This build is
    // `*-linux-gnu`, so it proves the zero-based decode only.
    if (!only || "compact debugger".includes(only)) {
      const dir = path.join(buildDir, "compact-debugger")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const exe = path.join(dir, "compact_list")
      const linked = spawnNish(
        [path.join(casesDir, "compact_list.ts"), "-g", "--profile", "debug", "--link", exe],
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      check("compact: the -g debug build of compact_list links", linked.status === 0, shown(linked))
      if (linked.status === 0 && has("gdb")) {
        const script = path.join(dir, "check-gdb.py")
        fs.writeFileSync(
          script,
          [
            "import gdb",
            'gdb.execute("break compact_list.ts:56")',
            'gdb.execute("run")',
            "ok = True",
            'path = "head"',
            "cell = gdb.parse_and_eval(path)",
            "for want in (4, 3, 2, 1, 0):",
            '    ok = ok and int(cell["value"]) == want',
            '    shown = str(cell["next"])',
            '    print("value %d next %s" % (int(cell["value"]), shown))',
            "    if want == 0:",
            '        ok = ok and shown == "null"',
            "    else:",
            '        path = "$ref32(%s->next)" % path',
            "        cell = gdb.parse_and_eval(path)",
            '        ok = ok and shown == "(struct Cell *) 0x%x" % int(cell)',
            'gdb.execute("kill")',
            'gdb.execute("quit %d" % (0 if ok else 1))',
            "",
          ].join("\n")
        )
        // `check` ends in `quit 0` or `quit 1`; the `quit 3` after it is reached
        // only when it stopped short of its verdict, so that fails the check too.
        /** gdb on `exe` with the printers loaded, then `check`. */
        const gdb = (checkName) =>
          spawnSync(
            "gdb",
            [
              "-batch",
              "-nx",
              "-x",
              path.join(root, "tools", "gdb", "ref32.py"),
              "-x",
              checkName,
              "-ex",
              "quit 3",
              exe,
            ],
            {
              encoding: "utf8",
              timeout: 60000,
            }
          )
        const g = gdb(script)
        check("compact: gdb with tools/gdb/ref32.py follows a link chain to null", g.status === 0, shown(g))
        // A script that raises before its verdict must not read as a pass.
        const broken = path.join(dir, "check-gdb-broken.py")
        fs.writeFileSync(broken, 'raise RuntimeError("no verdict")\n')
        const gb = gdb(broken)
        check(
          "compact: a gdb check script that raises exits non-zero",
          gb.status !== 0 && gb.error === undefined,
          shown(gb)
        )
      } else if (linked.status === 0) {
        skip("compact debugger: gdb is not installed")
      }
      if (linked.status === 0 && has("lldb")) {
        const script = path.join(dir, "check_lldb.py")
        fs.writeFileSync(
          script,
          [
            "import os",
            "import sys",
            "import traceback",
            "",
            "def __lldb_init_module(debugger, _internal):",
            "    # lldb --batch exits 0 when this raises, so every path ends in os._exit.",
            "    try:",
            "        ok = verdict(debugger)",
            "    except BaseException:",
            "        traceback.print_exc()",
            "        ok = False",
            "    sys.stdout.flush()",
            "    sys.stderr.flush()",
            "    os._exit(0 if ok else 1)",
            "",
            "def verdict(debugger):",
            "    import lldb",
            "    import ref32",
            "    target = debugger.GetSelectedTarget()",
            '    target.BreakpointCreateByLocation("compact_list.ts", 56)',
            "    process = target.LaunchSimple(None, None, os.getcwd())",
            "    ok = process.GetState() == lldb.eStateStopped",
            '    cell = process.GetSelectedThread().GetFrameAtIndex(0).FindVariable("head")',
            "    for want in (4, 3, 2, 1, 0):",
            "        cell = cell.Dereference() if cell is not None else None",
            "        if cell is None:",
            "            ok = False",
            "            break",
            '        ok = ok and cell.GetChildMemberWithName("value").GetValueAsSigned(-1) == want',
            '        link = cell.GetChildMemberWithName("next")',
            "        shown = link.GetSummary() or ''",
            '        print("value %d next %s" % (want, shown))',
            "        if want == 0:",
            '            ok = ok and shown == "null"',
            "        else:",
            '            ok = ok and shown.startswith("(Cell *) 0x")',
            "            # The synthetic children (LinkChildren) are the linked cell's fields.",
            '            ok = ok and link.GetChildMemberWithName("value").GetValueAsSigned(-1) == want - 1',
            "            cell = ref32.pointer(link.GetNonSyntheticValue())",
            "    process.Kill()",
            "    return ok",
            "",
          ].join("\n")
        )
        // The last command exits 3, so a script that never reaches its verdict
        // (an import that fails, a module that raises) fails the check too.
        /** lldb on `exe` with the printers loaded, then `check`. */
        const lldb = (checkName) =>
          spawnSync(
            "lldb",
            [
              "--batch",
              "--no-lldbinit",
              "-o",
              `command script import ${path.join(root, "tools", "lldb", "ref32.py")}`,
              "-o",
              `command script import ${checkName}`,
              "-o",
              "script import os; os._exit(3)",
              exe,
            ],
            { cwd: dir, encoding: "utf8", timeout: 60000 }
          )
        const l = lldb(script)
        check("compact: lldb with tools/lldb/ref32.py follows a link chain to null", l.status === 0, shown(l))
        const broken = path.join(dir, "check_lldb_broken.py")
        // lldb-18 --batch exits 0 when `__lldb_init_module` raises: this one did pass before the `os._exit(3)`.
        fs.writeFileSync(
          broken,
          ["def __lldb_init_module(debugger, _internal):", '    raise RuntimeError("no verdict")', ""].join(
            "\n"
          )
        )
        const lb = lldb(broken)
        check(
          "compact: an lldb check script that raises exits non-zero",
          lb.status !== 0 && lb.error === undefined,
          shown(lb)
        )
      } else if (linked.status === 0) {
        skip("compact debugger: lldb is not installed")
      }
    }

    // ---- A payload a callee hands out of its `Result` parameter (CG-21, #2895) -------------
    // The cases print what they read after later allocations, which shows a
    // released payload only when something wrote over it. Under the ASAN runtime
    // a released block is freed, so any read of one is a report.
    // `mem_scope_store_*` are the same question of what a function allocated
    // itself and stored into something older: one program per place it can be
    // stored, generated over `number`, so each runs in both number modes. They
    // pin the escape walk that `settleScope` in `src/analysis/attributes.ts`
    // rests on.
    if (!only || "result payload asan".includes(only)) {
      const dir = path.join(buildDir, "result-payload-asan")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const asan = await import("../differential/asan.js")
      if (!asan.hasAsanRuntime()) {
        skip("result payload asan: clang has no AddressSanitizer runtime here")
      } else {
        const programs = [
          ...fs
            .readdirSync(casesDir)
            .filter((f) => f.startsWith("mem_result_payload_") && f.endsWith(".ts"))
            .map((f) => ({
              name: f.slice(0, -3),
              src: path.join(casesDir, f),
              out: path.join(casesDir, `${f.slice(0, -3)}.out`),
            })),
          ...fs
            .readdirSync(linkDir)
            .filter((d) => d.startsWith("mem_result_payload_"))
            .map((d) => ({
              name: `link ${d}`,
              src: path.join(linkDir, d, "main.ts"),
              out: path.join(linkDir, d, "expected.out"),
            })),
          ...fs
            .readdirSync(casesDir)
            .filter((f) => f.startsWith("mem_scope_store_") && f.endsWith(".ts"))
            .flatMap((f) =>
              ["i32", "f64"].map((numberMode) => ({
                name: `${f.slice(0, -3)} ${numberMode}`,
                src: path.join(casesDir, f),
                out: path.join(casesDir, `${f.slice(0, -3)}.out`),
                numberMode,
              }))
            ),
        ]
        for (const { name, src, out, numberMode } of programs) {
          const res = asan.runUnderAsan(src, {
            compiler: { label: NISH, cmd: NISH, prefix: [] },
            threads: name.endsWith("_parallel"),
            numberMode,
            exe: path.join(dir, name.replace(" ", "-")),
          })
          check(
            `result payload: ${name} reads no released memory under ASan`,
            res.kind === "clean" && res.stdout === fs.readFileSync(out, "utf8"),
            JSON.stringify({ kind: res.kind, detail: res.detail, error: res.error, stdout: res.stdout })
          )
        }
      }
    }

    // ---- What a holder's payload costs: memory, and compile time ---------------------------
    // Each shape reads a megabyte a pass and answers a number. Released, two
    // hundred passes peak where four do; kept, they peak near 200 MB above it.
    // Each of these was kept at some point because one function in the chain
    // opened no arena scope.
    if (!only || "result payload held".includes(only)) {
      const dir = path.join(buildDir, "result-payload-held")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const build = (name, source, flags, timeout) => {
        const src = path.join(dir, `${name}.ts`)
        fs.writeFileSync(src, source)
        return spawnNish([src, "-o", dir + path.sep, ...flags], { cwd: root, encoding: "utf8", timeout })
      }

      if (process.platform !== "linux") {
        skip("result payload held: bench/rss.c reads the peak in kB, as Linux counts it")
      } else {
        const rssExe = path.join(dir, "rss")
        const rssBuilt = spawnSync("clang", ["-O2", path.join(root, "bench", "rss.c"), "-o", rssExe], {
          encoding: "utf8",
        })
        fs.writeFileSync(path.join(dir, "big.txt"), "x".repeat(1_000_000))
        const job = `class Job {
  text: string
  constructor(text: string) {
    this.text = text
  }
  size(): i32 {
    return this.text.length
  }
}
const handle = (r: Result<string, i32>): i32 => {
  if (r.isErr()) {
    return 0
  }
  const j = new Job(r.value)
  return j.size()
}
`
        const shapes = {
          "in a function that reads and answers a number": `${job}const pass = (_: string): i32 => handle(readFileSync("big.txt"))
`,
          "read by a path parameter": `${job}const pass = (path: string): i32 => handle(readFileSync(path))
`,
          "with no Result, in a local a loop assigns": `const pass = (path: string): i32 => {
  const names: string[] = [\`\${readFileSync(path).unwrapOr("")}x\`, "b"]
  let last = ""
  for (let at = 0; at < 1; at++) {
    last = names[at]
  }
  return last.length
}
`,
        }
        // The text before `main` of three cases, run by a loop that stores a
        // string into an older array now and then, so that no pass gives
        // anything back for the functions it calls. A function that kept what
        // it allocates would add at least 16 MB over a million passes.
        const functionsOf = (name) => {
          const text = fs.readFileSync(path.join(casesDir, `${name}.ts`), "utf8")
          return text.slice(0, text.indexOf("export const main"))
        }
        const loops = [
          ["perf_kept_memory", "", "total = (total + relabel(i) + choose(i) + parts(i)) % 1000003"],
          [
            "perf_kept_memory_direct",
            "const s = new State()\n  const o = new Once()",
            `s.busy = false
    s.ready = true
    s.done = false
    s.count = 0
    total = (total + guarded(s) + whenReady(s) + untilDone(s) + capped(s)) % 1000003
${["mark", "stamp", "prep", "prepNext", "prepG", "prepAlias"]
  .map((fn) => `    s.seen = false\n    total = total + ${fn}(s)\n`)
  .join("")}    s.armed = false
    s.loaded = false
    s.opened = false
    s.gated = false
    o.done = false
    total = total + armedWork(s) + loadedWork(s) + early(s) + gated(s) + warmOnce(o)`,
          ],
          ["deny_retention_released", "", "total = (total + relabel(i)) % 1000003"],
        ]
        for (const [name, before, pass] of loops) {
          const peakOf = (passes) => {
            const exe = path.join(dir, `${name}-${passes}`)
            const built = build(
              `${name}-${passes}`,
              `${functionsOf(name)}export const main = (): i32 => {
  const seen: string[] = []
  let total = 0
  ${before}
  for (let i = 0; i < ${passes}; i++) {
    if (i % 100000 === 0) {
      seen.push(\`\${i}\`)
    }
    ${pass}
  }
  return total >= 0 && seen.length > 0 ? 0 : 1
}
`,
              ["--link", exe],
              120_000
            )
            const ran =
              built.status === 0
                ? spawnSync(rssExe, [exe], { cwd: dir, encoding: "utf8", timeout: 120_000 })
                : null
            return {
              kb: ran?.status === 0 ? Number(ran.stdout.trim()) : 0,
              detail: `${built.stderr.slice(-1000)} ${ran ? `exit ${ran.status}` : ""}`,
            }
          }
          const few = peakOf(1000)
          const many = peakOf(1_000_000)
          check(
            `result payload held: what each function of ${name} allocates is released when it returns`,
            few.kb > 0 && many.kb > 0 && many.kb - few.kb < 8192,
            JSON.stringify({ few, many })
          )
        }
        for (const [name, source] of Object.entries(shapes)) {
          const peakOf = (passes) => {
            const at = `${name.replace(/\W+/g, "-")}-${passes}`
            const exe = path.join(dir, at)
            const built = build(
              at,
              `import { readFileSync } from "nish:fs"
${source}export const main = (): i32 => {
  let total = 0
  for (let i = 0; i < ${passes}; i++) {
    total = total + pass("big.txt")
  }
  return total >= ${passes} * 1000000 ? 0 : 1
}
`,
              ["--link", exe],
              120_000
            )
            const ran =
              built.status === 0
                ? spawnSync(rssExe, [exe], { cwd: dir, encoding: "utf8", timeout: 120_000 })
                : null
            return {
              kb: ran?.status === 0 ? Number(ran.stdout.trim()) : 0,
              detail: `${rssBuilt.stderr} ${built.stderr.slice(-1000)} ${ran ? `exit ${ran.status}` : ""}`,
            }
          }
          const few = peakOf(4)
          const many = peakOf(200)
          check(
            `result payload held: a file ${name} is released each pass`,
            few.kb > 0 && many.kb > 0 && many.kb - few.kb < 8192,
            JSON.stringify({ few, many })
          )
        }
      }

      // Three holders filled from each other 160 times each: asked about again at
      // every reference, this took over a minute to compile; asked once a local,
      // well under a second.
      const levels = ["a", "b", "c"]
      const pushes = `class Kept {
  s: string = ""
}
const held = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return k.s.length
  }
${levels.map((name) => `  const ${name}: string[] = []\n`).join("")}${levels
  .map((name, at) => `  ${name}.push(${at === 0 ? "r.value" : `${levels[at - 1]}[0]`})\n`.repeat(160))
  .join("")}  return c.length
}
export const main = (): i32 => held(readFileSync("big.txt"), new Kept())
`
      const quick = build("pushes", `import { readFileSync } from "nish:fs"\n${pushes}`, [], 20_000)
      check(
        "result payload held: 480 pushes through three holders compile within 20 seconds",
        quick.status === 0,
        `${quick.error ?? ""} ${quick.stderr.slice(-1000)}`
      )

      // The walk follows at most 1,000 locals and then answers "kept".
      const chainOf = (length) => {
        const locals = Array.from({ length }, (_, at) => at)
        return `import { readFileSync } from "nish:fs"
class Kept {
  s: string = ""
}
const held = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return k.s.length
  }
${locals.map((at) => `  const a${at}: string[] = []\n`).join("")}${locals
  .map((at) => `  a${at}.push(${at === 0 ? "r.value" : `a${at - 1}[0]`})\n`)
  .join("")}  return a${length - 1}.length
}
const read = (k: Kept): i32 => held(readFileSync("big.txt"), k)
export const main = (): i32 => read(new Kept())
`
      }
      const placed = (length) => {
        const report = path.join(dir, `chain-${length}.json`)
        const built = build(`chain-${length}`, chainOf(length), ["--emit-arena", report], 60_000)
        if (built.status !== 0) {
          return `exit ${built.status} ${built.stderr.slice(-1000)}`
        }
        const { functions } = JSON.parse(fs.readFileSync(report, "utf8"))
        return functions
          .filter((fn) => fn.name === "read")
          .flatMap((fn) => fn.sites.map((site) => site.placement))
          .join(" ")
      }
      const within = placed(900)
      const past = placed(1100)
      check(
        "result payload held: a chain of 900 holders is followed to its end",
        within === "function",
        within
      )
      check("result payload held: a chain of 1,100 holders is kept", past === "kept", past)

      // Each call is handed what the one before it answered, twice: asked about
      // again at every mention, its age doubled the work at each link, and 24
      // links took seconds. Asked once, 200 take well under one. The string is
      // there to be released: the walk runs for a pass that allocates.
      const links = Array.from({ length: 200 }, (_, at) => at + 1)
      const aged = `class Box {
  x: i32
  constructor(x: i32) {
    this.x = x
  }
}
const older = (a: Box, b: Box): Result<Box, i32> => (a.x > b.x ? Ok(a) : Ok(b))
const run = (n: i32): i32 => {
  const old = new Box(3)
  let keep = old
  for (let i = 0; i < n; i++) {
    const s = \`i\${i}\`
    if (s.length > 90) {
      return 2
    }
    const r0 = older(old, old)
    if (r0.isErr()) {
      return 1
    }
${links
  .map(
    (at) =>
      `    const r${at} = older(r${at - 1}.value, r${at - 1}.value)\n    if (r${at}.isErr()) {\n      return 1\n    }\n`
  )
  .join("")}    keep = r${links.length}.value
  }
  return keep.x
}
export const main = (): i32 => run(3)
`
      const agedReport = path.join(dir, "aged.json")
      const agedBuilt = build("aged", aged, ["--emit-arena", agedReport], 20_000)
      const agedSites =
        agedBuilt.status === 0
          ? JSON.parse(fs.readFileSync(agedReport, "utf8"))
              .functions.filter((fn) => fn.name === "run")
              .flatMap((fn) => fn.sites.filter((site) => site.kind === "string"))
              .map((site) => site.placement)
              .join(" ")
          : `${agedBuilt.error ?? ""} ${agedBuilt.stderr.slice(-1000)}`
      check(
        "result payload held: the age of a payload handed through 200 calls is settled within 20 seconds",
        agedSites === "pass",
        agedSites
      )
    }

    // ---- A compact class under AddressSanitizer (WP48 stage 2a) ----------------------------
    // The ASAN runtime (-DNISH_ASAN) mallocs every block and reserves no range,
    // so an offset could not name one. tests/differential/asan.js runs the
    // compiler with NISH_ASAN set: tests/cases/compact_list built that way keeps
    // its links as pointers, and where the toolchain has the sanitizer runtimes
    // the program runs clean under ASan and prints what it prints elsewhere.
    if (!only || "compact asan".includes(only)) {
      const dir = path.join(buildDir, "compact-asan")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const src = path.join(casesDir, "compact_list.ts")
      const want = fs.readFileSync(path.join(casesDir, "compact_list.out"), "utf8")
      const c = spawnNish([src, "-o", `${dir}${path.sep}`], {
        cwd: root,
        encoding: "utf8",
        env: { ...process.env, NISH_ASAN: "1" },
      })
      const ll = c.status === 0 ? fs.readFileSync(path.join(dir, "compact_list.ll"), "utf8") : ""
      const bodies = ll.split("\n").filter((line) => /^%struct\.(Cell|Tree) = /.test(line))
      check(
        "compact: with NISH_ASAN set, a compact class's links stay pointers and reserve no range",
        c.status === 0 &&
          bodies.includes("%struct.Cell = type { i32, %struct.Cell* }") &&
          bodies.some((line) => line.startsWith("%struct.Tree = ") && !line.includes("i32, i32")) &&
          !ll.includes("nish_arena_range_abi"),
        c.status !== 0 ? shown(c) : bodies.join("\n")
      )
      const asan = await import("../differential/asan.js")
      if (!asan.hasAsanRuntime()) {
        skip("compact asan: clang has no AddressSanitizer runtime here")
      } else {
        const res = asan.runUnderAsan(src, {
          compiler: { label: NISH, cmd: NISH, prefix: [] },
          exe: path.join(dir, "asan"),
        })
        const ll2 = fs.existsSync(path.join(dir, "asan.modules", "compact_list.ll"))
          ? fs.readFileSync(path.join(dir, "asan.modules", "compact_list.ll"), "utf8")
          : ""
        check(
          "compact: tests/differential/asan.js builds a compact class with pointer links, and it runs clean under ASan",
          res.kind === "clean" &&
            res.stdout === want &&
            ll2.includes("%struct.Cell = type { i32, %struct.Cell* }"),
          JSON.stringify({
            kind: res.kind,
            detail: res.detail,
            error: res.error,
            stderr: res.stderr,
            stdout: res.stdout,
          })
        )
      }
    }

    // ---- The io_uring ring layer (WP63 S1): runtime-uring.c from C -------------------------
    // tests/runtime/uring-test.c includes the layer and runs one mode a check:
    // an echo server forked over a listener holds the parent's clients in a set
    // of rings and answers by exit status (0 a pass, 77 a skip with its reason on
    // stdout). `fallback` refuses io_uring with a seccomp filter or the layer's
    // UR_SYS_SETUP/UR_SYS_REGISTER hooks, and its refused-setup cases run on any
    // Linux; the others need io_uring and skip where the probe says it is
    // refused. docs/security/net-uring.md lists what each one proves.
    if (!only || "uring".includes(only)) {
      if (process.platform !== "linux") {
        skip("uring: runtime-uring.c's rings are Linux-only")
      } else {
        const exe = path.join(buildDir, "uring-test")
        const cc = spawnSync(
          "clang",
          [
            "-std=c11",
            "-Wall",
            "-Wextra",
            "-Werror",
            "-O2",
            "tests/runtime/uring-test.c",
            "runtime/runtime-net.c",
            "-Iruntime",
            "-o",
            exe,
          ],
          { cwd: root, encoding: "utf8" }
        )
        check(
          "uring: tests/runtime/uring-test.c compiles with runtime-uring.c and runtime-net.c under -Werror",
          cc.status === 0,
          cc.stderr
        )
        const modes = [
          [
            "huge",
            "nish_huge_alloc gives a table under 2 MiB from calloc, and a larger one as its own mapping aligned to 2 MiB, rounded up to whole 2 MiB pages and zeroed, committed whole before it is advised MADV_HUGEPAGE so no commit finds a page missing in an advised range, and never advised when its commit is refused; a now table and NISH_HUGE_PAGES=eager advise first and commit after, on huge pages at once where THP is on, and NISH_HUGE_PAGES=0 makes every table calloc's; with every advice refused or THP off for the process the table is the same and usable, a free leaves nothing mapped, an overflowing size is refused, and a wide ring's receive buffers are one aligned 2 MiB page and its slot records four, committed before they are advised",
          ],
          [
            "fallback",
            "a refused setup or register (EPERM, ENOSYS, EINVAL on both tries) or a missing feature or opcode answers what sends a caller to epoll, with no descriptor left, and a provided-buffer ring refused for zero reserved words (Ubuntu 6.8.0-136+) is retried with resv[0] set",
          ],
          [
            "beyond",
            "3,000 connections held at once under RLIMIT_NOFILE 1,024, in three rings, fewer than 64 descriptors",
          ],
          [
            "move",
            "an accept or a close that moves the accepting job to a ring the wait passed leaves nothing queued in user space when the wait returns",
          ],
          [
            "nowake",
            "a client that connects while a wait of -1 sleeps on a ring whose eventfd is gone is accepted by the sleep's bound (NURING-8)",
          ],
          [
            "stale",
            "an idle set whose IORING_SQ_TASKRUN stays up with no task work enters at most once per UR_SLEEP_MAX_MS, not once per wait, and with its eventfd gone still accepts a client within a second (NURING-65)",
          ],
          [
            "hupheld",
            "a slot whose recv a reset ended, held and let go, arms nothing and reports no second hangup (NURING-27)",
          ],
          [
            "direct",
            "a direct wait on the ring (IORING_ENTER_EXT_ARG) sleeps its bound idle, ends early on its minimum, waits the bound out short of it, ends at a bound of 300 microseconds, sleeps a caller's longer bound past UR_SLEEP_MAX_MS in one enter, answers a watched pipe by POLL_ADD, does not sleep while that answer is untaken, keeps UR_SLEEP_MAX_MS while it watches one, and a ring without EXT_ARG is refused it (NURING-45)",
          ],
          [
            "direct_rings",
            "a set of several rings takes the direct wait only while busy, sleeps in its first ring for at most the busy bound, goes back to its descriptor once a sleep finds nothing, and still takes a byte that arrives on its second ring alone (NURING-55)",
          ],
          [
            "reserve",
            "a reserve makes the rings for its connections up front with their buffers and slot records resident, refuses a count past rings_max with nothing made, takes a prefault's EINVAL as done, answers a prefault's ENOMEM after it made a second ring with that ring kept, and takes the one ring of a --sandbox pool and answers -ENOSPC with that ring kept, keeps the direct wait of a set with one ring in use, and a burst fills the reserved rings in order and makes none (NURING-62)",
          ],
          [
            "netreserve",
            "runtime-net.c's reserve of 8,193 connections answers -24 with the ring it made kept when two descriptors are left, -12 with the two rings it made kept when a ring's slot records cannot be had, then makes three rings of 4,096 slots with buffers, slot records (128-aligned from a calloc answer that is not, nish_uring_users answering slot 0's user area at a stride of 128), parked and send lists resident, and allocates nothing again for rings it has (NURING-62)",
          ],
          [
            "shutclose",
            "a close waits for its slot's shutdown, which io-wq resolves late, so the slot's next connection reads no end of the stream (NURING-39)",
          ],
          [
            "closesend",
            "a close cancels its slot's send in flight by the send's tag, not the slot's descriptor, so a peer that stopped reading still reaches the end of the stream",
          ],
          [
            "listeners",
            "a set given a second listener keeps accepts in flight on both and takes clients waiting on either, and holds at most eight (NURING-57)",
          ],
          [
            "nomem",
            "an accept that answers -ENOMEM pauses accepting and backs off, and the set accepts again after it (NURING-28)",
          ],
          ["bound", "a full one-ring set of 8 slots serves 50 clients and drops none (the accept bound)"],
          [
            "taskrun",
            "a burst of 100 queued on one ring is taken by one wait, entering again while IORING_SQ_TASKRUN is up",
          ],
          [
            "taskrun1",
            "the same burst with taskrun_worth 1, entering again while any entry reaps a completion, is taken by one wait too",
          ],
          ["overflow", "a CQ of 8 under 256 clients overflows and is drained"],
          [
            "enters",
            "with a CQ of 8 under 256 clients, the enters by cause sum to the enters, the taskrun enters are the TASKRUN re-entries, the overflow enters are the drains that found TASKRUN down and at least one, the epoll sleeps enter as wakes and none as waits, and a flush enters as a submit (#3189)",
          ],
          ["nobufs", "a recv that runs out of provided buffers is parked and woken again, not closed"],
          [
            "parked",
            "a recv out of buffers is parked on a FIFO, each wait wakes at most as many as the ring has buffers free, oldest first, with each connection's bytes in order, and a slot closed and reused while parked stays on it once (NURING-61)",
          ],
          ["short", "an 8 MiB send the kernel takes short arrives whole and in order"],
          ["reset", "a send the peer resets fails once as SEND_FAILED, and its record is freed once"],
          [
            "coalesce",
            "a head+body response and three back-to-back writes each leave as one SEND (NURING-40)",
          ],
          [
            "inflight",
            "writes behind a SEND in flight join one record and arrive in order across short sends (NURING-40)",
          ],
          [
            "pool",
            "a burst leaves no buffer on an idle slot and one cached a live connection, 64, and steady responses allocate none (NURING-41)",
          ],
          [
            "shutpool",
            "1,000 one-byte writes, each behind a repeated shutdown, hold at most five pool buffers (NURING-43)",
          ],
          [
            "bigsend",
            "steady 64 KiB responses leave as one SEND per chained pool buffer and allocate nothing after a warm-up, a shutdown's included (NURING-51)",
          ],
          [
            "netwrite",
            "netWrite2 through runtime-net.c's ring slots, and three back-to-back netWrites, each leave as one SEND (NURING-40)",
          ],
          [
            "keep",
            "a ring refuses a keep of a place its wait did not lend, keeps at most half its buffers out past later waits, their bytes intact, and receives into all again once they are given back (NURING-63)",
          ],
          [
            "netviews",
            "runtime-net.c reads receives of 256 bytes or more in place, in order across 7-byte reads and behind a short receive, and a pollWait, a close, a listener's close and a 4 MiB stream leave no buffer kept past its due (NURING-63)",
          ],
          [
            "batchnoext",
            "pollWaitBatch on a ring listener whose ring has no EXT_ARG waits in poll(2) slices: a wait for 4 answers 4 well inside its window, and an unfilled one answers at its maxWaitMs (NURING-45)",
          ],
          [
            "batchcap",
            "pollWaitBatch fills one batch from at most 256 events (NISH_POLL_CHUNK): a wait for 320 with 300 ready and room for 350 answers 256 at once, not 300 at its maxWaitMs (NURING-67)",
          ],
          [
            "idlesleep",
            "a pollWait whose pump took bytes with nish_uring_poll, which reads no eventfd, and that then sleeps 300 ms idle in epoll, a pipe beside its slots, sleeps on little CPU and leaves nish_uring_fd unreadable after (NURING-54)",
          ],
          [
            "arena_extend",
            "a 96-byte head and a 200-byte body make one arena record and one SEND, extended in place at its page's tip, and a write that would carry the record past its page's end moves it to a fresh page (NURING-70)",
          ],
          [
            "arena_relocate",
            "a write behind an arena record another slot's record followed moves both into one new arena record and takes no pool buffer (NURING-70)",
          ],
          [
            "arena_chunks",
            "a write that would carry an arena record past UR_ARENA_REC_MAX moves it and the write into pool buffers and releases the record (NURING-51, NURING-70)",
          ],
          [
            "arena_evacuate",
            "an arena record sent short or answered -EAGAIN moves its rest into a pool buffer at the queue's head and releases its page; the rest arrives in order (NURING-70)",
          ],
          [
            "arena_evacnomem",
            "with pool buffers refused, an arena record sent short stays at the head with its offset moved, and its rest still arrives in order (NURING-70)",
          ],
          [
            "arena_cap",
            "a ring pins at most UR_ARENA_PINNED_MAX full pages: a burst past nine pages takes pool buffers and counts as capped, and a second burst reuses the freed pages and allocates none (NURING-70)",
          ],
          [
            "arena_recycle",
            "2,000 steady head+body responses after a warm-up allocate nothing and reuse one page, its tip back at its start after each is sent (NURING-70)",
          ],
          [
            "arena_closed",
            "a slot closed with its arena record's SEND submitted keeps the record until that SEND completes, then recycles its page, twice with no page made after the first (NURING-70)",
          ],
          [
            "arena_free",
            "a ring's arena pages, its current one, one pinned and two on the free list, are freed by its destroy and none before it (NURING-70)",
          ],
          [
            "smallviews",
            "runtime-net.c reads a receive in place exactly when it brings NR_VIEW_MIN (256) bytes or more and copies one below it, and holds receives of 256, 300 and 1,000 bytes as views at once, read back in order across 3-byte reads (NURING-63)",
          ],
          [
            "viewsnobufs",
            "a set of 8 provided buffers holding 4 as views copies the receives of 8 more connections that run the ring dry, wakes their parked recvs with every byte in order, and keeps the views held until their bytes are read (NURING-63, NURING-61)",
          ],
          [
            "viewshup",
            "receives of 1,000 and 300 bytes before a peer's close are held as views and read back in order before the read that answers 0, which every later read repeats, with no buffer left kept (NURING-63)",
          ],
        ]
        for (const [mode, what] of cc.status === 0 ? modes : []) {
          const run = spawnSync(exe, [mode], { encoding: "utf8", timeout: 180_000 })
          if (run.status === 77) {
            skip(`uring: runtime-uring.c ${mode}: ${run.stdout.trim()}`)
            continue
          }
          check(
            `uring: runtime-uring.c ${mode}: ${what}`,
            run.status === 0,
            `exit ${run.status} ${run.signal ?? ""}\n${run.stdout}${run.stderr}`
          )
        }
        // NURING-63's view cap: the same harness and runtime-net.c built with
        // NR_VIEWS 4, so a few receives fill a set's views and the next must be
        // copied (uring-test.c, `viewcap`).
        {
          const capExe = path.join(buildDir, "uring-test-viewcap")
          const capCc = spawnSync(
            "clang",
            [
              "-std=c11",
              "-Wall",
              "-Wextra",
              "-Werror",
              "-O2",
              "-DNR_VIEWS=4",
              "tests/runtime/uring-test.c",
              "runtime/runtime-net.c",
              "-Iruntime",
              "-o",
              capExe,
            ],
            { cwd: root, encoding: "utf8" }
          )
          check(
            "uring: tests/runtime/uring-test.c and runtime-net.c compile with NR_VIEWS 4 under -Werror",
            capCc.status === 0,
            capCc.stderr
          )
          const run =
            capCc.status === 0 ? spawnSync(capExe, ["viewcap"], { encoding: "utf8", timeout: 120_000 }) : null
          if (run && run.status === 77) {
            skip(`uring: runtime-net.c viewcap: ${run.stdout.trim()}`)
          } else if (run) {
            check(
              "uring: runtime-net.c viewcap: a set built with NR_VIEWS 4 fills its four views, copies the receives after them, never keeps more than four buffers, and reads every byte in order (NURING-63)",
              run.status === 0,
              `exit ${run.status} ${run.signal ?? ""}\n${run.stdout}${run.stderr}`
            )
          }
          // NURING-63's cap across connections: six connections each send
          // 1,000 bytes before one pump (`viewsover`).
          const over =
            capCc.status === 0
              ? spawnSync(capExe, ["viewsover"], { encoding: "utf8", timeout: 120_000 })
              : null
          if (over && over.status === 77) {
            skip(`uring: runtime-net.c viewsover: ${over.stdout.trim()}`)
          } else if (over) {
            check(
              "uring: runtime-net.c viewsover: six connections' receives of 1,000 bytes on a set built with NR_VIEWS 4 take its four views, the two past them are copied, no more than four buffers are kept, and every connection's bytes read back in order (NURING-63)",
              over.status === 0,
              `exit ${over.status} ${over.signal ?? ""}\n${over.stdout}${over.stderr}`
            )
          }
        }
        // NURING-63 with the floor at 1 byte: runtime-net.c and the harness
        // built with -DNR_VIEW_MIN=1 read every receive in place
        // (uring-test.c, `smallviews`).
        {
          const minExe = path.join(buildDir, "uring-test-viewmin")
          const minCc = spawnSync(
            "clang",
            [
              "-std=c11",
              "-Wall",
              "-Wextra",
              "-Werror",
              "-O2",
              "-DNR_VIEW_MIN=1",
              "tests/runtime/uring-test.c",
              "runtime/runtime-net.c",
              "-Iruntime",
              "-o",
              minExe,
            ],
            { cwd: root, encoding: "utf8", timeout: 120_000 }
          )
          check(
            "uring: tests/runtime/uring-test.c and runtime-net.c compile with NR_VIEW_MIN 1 under -Werror",
            minCc.status === 0,
            minCc.stderr
          )
          const run =
            minCc.status === 0
              ? spawnSync(minExe, ["smallviews"], { encoding: "utf8", timeout: 120_000 })
              : null
          if (run && run.status === 77) {
            skip(`uring: runtime-net.c smallviews at NR_VIEW_MIN 1: ${run.stdout.trim()}`)
          } else if (run) {
            check(
              "uring: runtime-net.c smallviews: built with NR_VIEW_MIN 1, receives of 1 to 1,000 bytes are each read in place and come back in order (NURING-63)",
              run.status === 0,
              `exit ${run.status} ${run.signal ?? ""}\n${run.stdout}${run.stderr}`
            )
          }
        }
        // The slot handle layout (runtime-net.c, "Slot handles"; NURING-54):
        // a harness written here includes runtime-net.c and decodes handles of
        // a set it lays out by hand, with no kernel. Each ring's records are
        // 1,024 wide whatever the set's `slots`, so a slot field past `slots`
        // reads a live entry of the harness's own and only nr_decode's
        // `sl >= slots` refusal answers it NULL. The records are laid out as
        // runtime-uring.c's are, 128 bytes apart with the connection 24 bytes
        // in, so a decode that strides the records otherwise answers another
        // address.
        {
          const src = path.join(buildDir, "ring-decode-test.c")
          fs.writeFileSync(
            src,
            String.raw`#include "runtime-net.c"
#define FAIL(...) do { printf(__VA_ARGS__); printf("\n"); return 1; } while (0)
int32_t nish_signal_fd_made(void) { return -1; }
void nish_signal_fd_closing(int32_t fd) { (void)fd; }
/* A ring's slot records as runtime-uring.c lays them out: 128 bytes apart,
   each connection after the slot entry's 24 bytes. W(i) is slot i's,
   written out rather than read through nr_at, so a stride or head nr_at
   gets wrong fails here. */
static _Alignas(128) uint8_t recs[1024 * 128];
#define W(i) (*(struct nr_conn *)(void *)(recs + 24 + (size_t)(i) * 128))
int main(void) {
  static struct nr_set S;
  nr_layout(&S, 1000);
  if (S.sbits != 10 || S.rbits != 20 || S.gmask != 1023) FAIL("1000 slots: S %d, B %d, G-1 %u", S.sbits, S.rbits, S.gmask);
  S.conns[3] = recs + 24;
  nr_sets[0] = &S;
  nr_nsets = 1;
  for (int i = 0; i < 1024; i++) { W(i).open = 1; W(i).gen = 7; }
  struct nr_set *s; int32_t ring, slot;
  int32_t last = nr_encode(&S, 0, 3, 999);
  if (nr_decode(last, &s, &ring, &slot) != &W(999) || ring != 3 || slot != 999) FAIL("the last slot, 999 of 1000, does not round-trip");
  for (uint32_t sl = 1000; sl < 1024; sl++) {
    int32_t forged = NR_BASE + (3 << 20) + (int32_t)(sl | 7u << 10);
    if (nr_decode(forged, &s, &ring, &slot)) FAIL("slot field %u of a 1000-slot ring decodes", sl);
  }
  if (nr_decode(NR_BASE + (4 << 20) + (int32_t)(999 | 7u << 10), &s, &ring, &slot)) FAIL("a handle naming ring 4, which has no table, decodes");
  W(999).gen = 8;
  if (nr_decode(last, &s, &ring, &slot)) FAIL("a handle of the slot's last generation decodes");
  W(999).gen = 7 + 1024;
  if (nr_decode(last, &s, &ring, &slot) != &W(999)) FAIL("the generation does not cycle at G = 1024");
  if (nr_decode(last, &s, &ring, &slot) != &W(999) || ring != 3 || slot != 999) FAIL("a handle does not decode twice");
  W(999).gen++;
  if (nr_decode(last, &s, &ring, &slot)) FAIL("a handle decodes after its slot was reused");
  W(999).gen--;
  W(999).open = 0;
  if (nr_decode(last, &s, &ring, &slot)) FAIL("a handle decodes after its slot closed");
  W(999).open = 1;
  W(999).lingering = 1;
  if (nr_decode(last, &s, &ring, &slot)) FAIL("a handle decodes while its slot lingers");
  W(999).lingering = 0;
  S.dead = 1;
  if (nr_decode(last, &s, &ring, &slot)) FAIL("a handle decodes after its set died");
  S.dead = 0;
  if (nr_decode(last, &s, &ring, &slot) != &W(999)) FAIL("a handle is lost to a refused decode");
  for (uint32_t g = 0; g < 4096; g += 333) {
    W(5).gen = g;
    if (nr_encode(&S, 0, 3, 5) != NR_BASE + (3 << 20) + (int32_t)(5 | (g % 1024) << 10)) FAIL("1000 slots: gen %u encodes off the layout", g);
  }
  static struct nr_set W;
  nr_layout(&W, 20000);
  if (W.sbits != 15 || W.rbits != 21 || W.gmask != 63) FAIL("20000 slots: S %d, B %d, G-1 %u", W.sbits, W.rbits, W.gmask);
  static struct nr_set P;
  nr_layout(&P, 1024);
  if (P.sbits != 10 || P.rbits != 20 || P.gmask != 1023) FAIL("1024 slots: S %d, B %d, G-1 %u", P.sbits, P.rbits, P.gmask);
  nr_layout(&P, 65536);
  if (P.sbits != 16 || P.rbits != 22 || P.gmask != 63) FAIL("65536 slots: S %d, B %d, G-1 %u", P.sbits, P.rbits, P.gmask);
  nr_layout(&P, 1);
  if (P.sbits != 0 || P.rbits != 20 || P.gmask != (1u << 20) - 1) FAIL("1 slot: S %d, B %d, G-1 %u", P.sbits, P.rbits, P.gmask);
  printf("ok\n");
  return 0;
}
`
          )
          const decodeExe = path.join(buildDir, "ring-decode-test")
          const built = spawnSync(
            "clang",
            [
              "-std=c11",
              "-Wall",
              "-Wextra",
              "-Werror",
              "-O2",
              "-Wno-unused-function",
              src,
              "runtime/runtime-uring.c",
              "-Iruntime",
              "-o",
              decodeExe,
            ],
            { cwd: root, encoding: "utf8" }
          )
          const run = built.status === 0 ? spawnSync(decodeExe, [], { encoding: "utf8" }) : null
          check(
            "uring: a ring of 1,000 slots lays its handles out by shift and mask: slot 999 round-trips, a slot field of 1,000 to 1,023 is refused, a handle naming a ring with no table is refused, a stale generation is refused, a handle is refused once its slot is reused, closed or lingering or its set dies, and G is 1,024 (64 at 20,000 and 65,536 slots)",
            run !== null && run.status === 0 && run.stdout === "ok\n",
            built.stderr + (run ? `exit ${run.status} ${run.signal ?? ""}\n${run.stdout}${run.stderr}` : "")
          )
        }
        // nish_huge_alloc under ASan and UBSan: tables under and over 2 MiB,
        // made on demand and `now`, written whole and freed, and a wide ring (65,536 slots, so its
        // buffers and slot records are huge-page mappings) and a ring of 1,000
        // (calloc'd records) made, written through every slot record and its
        // user area, and freed; and slot records of 1 to 3 slots, which ASan's
        // calloc answers off a 128-byte boundary, aligned by ur_records and
        // written whole, so a record too few is an overflow. A report is a
        // finding.
        {
          const probe = sanitizerProbe(["-fsanitize=address,undefined"])
          if (probe !== null) {
            probe.skip
              ? skip(`uring: nish_huge_alloc under ASan: ${probe.skip}`)
              : check("uring: nish_huge_alloc under ASan: the sanitizer probe links", false, probe.error)
          } else {
            const src = path.join(buildDir, "huge-asan-test.c")
            fs.writeFileSync(
              src,
              String.raw`#define _GNU_SOURCE
#include "runtime-uring.c"
#include <stdio.h>
#include <string.h>
#include <sys/resource.h>
int main(void) {
  static const size_t ns[] = {1, 4096, 16384, 23831, 65536, 200000};
  for (size_t i = 0; i < 2 * sizeof ns / sizeof ns[0]; i++) {
    size_t map;
    uint8_t *p = nish_huge_alloc(ns[i / 2], 88, &map, (int)(i & 1));
    if (!p) { printf("no table of %zu\n", ns[i / 2]); return 1; }
    for (size_t k = 0; k < ns[i / 2] * 88; k++) if (p[k]) { printf("not zero\n"); return 1; }
    memset(p, 0x5a, ns[i / 2] * 88);
    nish_huge_free(p, map);
  }
  /* Slot records of 1 to 3 slots, which ASan's calloc answers 64 bytes off a
     128-byte boundary, and 1,000: each 128-aligned, so ur_records aligned
     some by hand and needed its record more, and written whole. */
  int aligned = 0;
  for (uint32_t n = 1; n <= 1000; n = n < 3 ? n + 1 : 1000) {
    size_t map;
    void *base;
    struct ur_slot *sl = ur_records(n, &map, &base, 0);
    if (!sl || (uintptr_t)sl % UR_REC_BYTES) { printf("records of %u not aligned\n", n); return 1; }
    if ((void *)sl != base) aligned++;
    memset(sl, 0x5a, (size_t)n * sizeof *sl);
    nish_huge_free(base, map);
    if (n == 1000) break;
  }
  if (!aligned) { printf("no calloc answer needed aligning\n"); return 1; }
  struct rlimit rl;
  if (getrlimit(RLIMIT_NOFILE, &rl) == 0 && rl.rlim_cur < 65536 && (rl.rlim_max == RLIM_INFINITY || rl.rlim_max >= 65536)) {
    rl.rlim_cur = 65536;
    (void)setrlimit(RLIMIT_NOFILE, &rl);
  }
  if (nish_uring_probe() > 0) {
    /* 65,536 slots, whose records are a huge-page mapping, and 1,000, whose
       are calloc's. */
    static const uint32_t widths[] = {65536, 1000};
    for (int w = 0; w < 2; w++) {
      struct ur_sizes z = {widths[w], UR_BUF_COUNT_DEFAULT, UR_BUF_SIZE_DEFAULT, UR_SQ_DEFAULT, UR_CQ_DEFAULT};
      struct ur_ring *r;
      if (ur_make_ring(&z, 0, 0, &r) != 0) continue;
      if ((uintptr_t)r->sl % UR_REC_BYTES) { printf("records of %u slots not aligned\n", z.slots); return 1; }
      for (uint32_t sl = 0; sl < z.slots; sl++) {
        r->sl[sl].qbytes = sl; r->parked[sl] = sl; r->mlist[sl] = sl;
        memset(r->sl[sl].user, 0x5a, sizeof r->sl[sl].user);
      }
      memset(r->bufs, 0x5a, (size_t)z.buf_count * z.buf_size);
      ur_free_ring(r);
    }
  }
  printf("ok\n");
  return 0;
}
`
            )
            const hugeExe = path.join(buildDir, "huge-asan-test")
            const built = spawnSync(
              "clang",
              [
                "-std=c11",
                "-Wall",
                "-Wextra",
                "-Werror",
                "-O1",
                "-g",
                "-Wno-unused-function",
                "-fsanitize=address,undefined",
                "-fno-sanitize-recover=undefined",
                src,
                "-Iruntime",
                "-o",
                hugeExe,
              ],
              { cwd: root, encoding: "utf8", timeout: 120_000 }
            )
            const run =
              built.status === 0 ? spawnSync(hugeExe, [], { encoding: "utf8", timeout: 60_000 }) : null
            check(
              "uring: nish_huge_alloc's tables under and over 2 MiB, and a wide ring's buffers and slot records and a 1,000-slot ring's calloc'd records, and records of 1 to 3 slots aligned by hand, all 128-aligned, are written whole and freed clean under ASan and UBSan",
              run !== null && run.status === 0 && run.stdout === "ok\n",
              built.stderr + (run ? `exit ${run.status} ${run.signal ?? ""}\n${run.stdout}${run.stderr}` : "")
            )
          }
        }
        // An empty ring is not serviced (runtime-uring.c, `ur_has_work`;
        // NURING-54): a harness that includes runtime-uring.c, built with
        // -finstrument-functions, counts entries to `ur_service`. 100 waits of
        // timeout 0 on an idle set must service no ring and leave the set's
        // descriptor unreadable, and a byte a client sends must still arrive
        // through waits of timeout 0 alone.
        {
          const src = path.join(buildDir, "ring-idle-test.c")
          fs.writeFileSync(
            src,
            String.raw`#define _GNU_SOURCE
#include "runtime-uring.c"
#include <arpa/inet.h>
#include <netinet/in.h>
#include <poll.h>
#include <stdio.h>
static int cq_services;
__attribute__((no_instrument_function)) void __cyg_profile_func_enter(void *fn, void *site) {
  (void)site;
  if (fn == (void *)ur_service) cq_services++;
}
__attribute__((no_instrument_function)) void __cyg_profile_func_exit(void *fn, void *site) { (void)fn; (void)site; }
#define FAIL(...) do { printf(__VA_ARGS__); printf("\n"); return 1; } while (0)
int main(void) {
  int l = socket(AF_INET, SOCK_STREAM, 0);
  struct sockaddr_in a = {0};
  a.sin_family = AF_INET;
  a.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
  socklen_t al = sizeof a;
  if (l < 0 || bind(l, (struct sockaddr *)&a, sizeof a) != 0 || listen(l, 8) != 0 || getsockname(l, (struct sockaddr *)&a, &al) != 0) FAIL("listener");
  struct nish_uring_set *s;
  struct nish_uring_opts o = {8, 1, 0, 0, 0, 0, 0};
  int rc = nish_uring_open(&s, l, &o);
  if (rc < 0) { printf("skip: no ring (%d)\n", rc); return 0; }
  struct nish_uring_event ev[16];
  for (int i = 0; i < 4; i++) (void)nish_uring_wait(s, 0, ev, 16);
  int before = cq_services;
  for (int i = 0; i < 100; i++) if (nish_uring_wait(s, 0, ev, 16) != 0) FAIL("an idle set answers an event");
  int idle = cq_services - before;
  struct pollfd q = {nish_uring_fd(s), POLLIN, 0};
  if (poll(&q, 1, 0) != 0) FAIL("the set's descriptor is readable after 100 idle waits");
  int c = socket(AF_INET, SOCK_STREAM, 0);
  if (c < 0 || connect(c, (struct sockaddr *)&a, sizeof a) != 0 || write(c, "x", 1) != 1) FAIL("client");
  int accepted = 0, data = 0;
  for (int i = 0; i < 2000 && !data; i++) {
    int n = nish_uring_wait(s, 0, ev, 16);
    for (int k = 0; k < n; k++) {
      if (ev[k].kind == 1) accepted = 1;
      if (ev[k].kind == 2 && ev[k].res == 1 && ev[k].data[0] == 'x') data = 1;
    }
    if (!data) usleep(1000);
  }
  if (!accepted || !data) FAIL("a byte sent to a set polled only with timeout 0 is not taken (accepted %d)", accepted);
  if (cq_services == before + idle) FAIL("the client's ring was never serviced");
  if (idle != 0) FAIL("100 waits of timeout 0 on an idle set service a ring %d times", idle);
  printf("ok\n");
  return 0;
}
`
          )
          const idleExe = path.join(buildDir, "ring-idle-test")
          const built = spawnSync(
            "clang",
            [
              "-std=c11",
              "-Wall",
              "-Wextra",
              "-Werror",
              "-O2",
              "-Wno-unused-function",
              "-finstrument-functions",
              src,
              "-Iruntime",
              "-o",
              idleExe,
            ],
            { cwd: root, encoding: "utf8" }
          )
          const run = built.status === 0 ? spawnSync(idleExe, [], { encoding: "utf8", timeout: 60000 }) : null
          if (run && run.status === 0 && run.stdout.startsWith("skip:")) {
            skip(`uring: an idle set's wait of timeout 0: ${run.stdout.trim()}`)
          } else {
            check(
              "uring: 100 waits of timeout 0 on an idle set service no ring and leave its descriptor unreadable, and a byte a client sends is still taken by waits of timeout 0 alone",
              run !== null && run.status === 0 && run.stdout === "ok\n",
              built.stderr + (run ? `exit ${run.status} ${run.signal ?? ""}\n${run.stdout}${run.stderr}` : "")
            )
          }
        }
        // The send-record free list follows the ring's live connections
        // (runtime-uring.c, `ur_pool_cap`; NURING-41): one cached record a live
        // connection, never fewer than UR_SENDPOOL_MIN (32) nor more than
        // UR_SENDPOOL_MAX (128), and a close frees what the list holds past
        // the new cap. The harness reuses tests/runtime/uring-test.c's helpers:
        // 100 clients each take a record in one burst, all 100 come back to the
        // list, then closing 60 slots leaves 40 cached and closing 30 more
        // leaves the floor of 32.
        {
          const src = path.join(buildDir, "ring-poolcap-test.c")
          fs.writeFileSync(
            src,
            String.raw`#define main uring_test_main
#include "${path.join(root, "tests/runtime/uring-test.c")}"
#undef main
#define PC_CLIENTS 100
static int closes(struct nish_uring_set *s, const int *ring, const int *slot, int from, int to) {
  long long deadline = now_ms() + 10000;
  for (int c = from; c < to; c++) {
    int rc;
    while ((rc = nish_uring_close(s, ring[c], slot[c])) == -EAGAIN) {
      if (now_ms() > deadline) return fail("a close was refused");
      struct nish_uring_event ev[EVENTS_MAX];
      if (nish_uring_wait(s, 0, ev, EVENTS_MAX) < 0) return fail("wait");
    }
    if (rc != 0) return fail("a close answered an error");
  }
  return 0;
}
int main(void) {
  struct ur_ring fake;
  memset(&fake, 0, sizeof fake);
  uint32_t want[][2] = {{0, 32}, {10, 32}, {32, 32}, {33, 33}, {100, 100}, {128, 128}, {512, 128}, {1024, 128}, {5000, 128}};
  for (unsigned i = 0; i < sizeof want / sizeof want[0]; i++) {
    fake.live = want[i][0];
    if (ur_pool_cap(&fake) != want[i][1]) {
      printf("ur_pool_cap at %u live answers %u, not %u\n", want[i][0], ur_pool_cap(&fake), want[i][1]);
      return 1;
    }
  }
  int p = nish_uring_probe();
  if (p < 0) { printf("skip: no ring (%d)\n", p); return 0; }
  alarm(120);
  struct nish_uring_set *s;
  int l, fd[PC_CLIENTS], ring[PC_CLIENTS], slot[PC_CLIENTS];
  struct sockaddr_in a;
  if (inproc_open(PC_CLIENTS, &s, &l, &a) != 0) return 1;
  for (int c = 0; c < PC_CLIENTS; c++)
    if (move_accept(s, c, &a, &fd[c], &ring[c], &slot[c]) != 0) return 1;
  static uint8_t out[CO_HEAD + CO_BODY], in[CO_HEAD + CO_BODY];
  for (int c = 0; c < PC_CLIENTS; c++) {
    for (int i = 0; i < CO_HEAD + CO_BODY; i++) out[i] = pattern(c, i);
    if (nish_uring_send(s, ring[c], slot[c], out, CO_HEAD) != CO_HEAD ||
        nish_uring_send(s, ring[c], slot[c], out + CO_HEAD, CO_BODY) != CO_BODY)
      return fail("a burst send was refused");
  }
  for (int c = 0; c < PC_CLIENTS; c++) {
    if (drain_slot(s, ring[c], slot[c]) != 0) return 1;
    for (int i = 0; i < CO_HEAD + CO_BODY; i++) out[i] = pattern(c, i);
    if (read_all(fd[c], in, sizeof in) != 0 || memcmp(in, out, sizeof in) != 0) return fail("a burst response did not arrive in order");
  }
  struct nish_uring_stats st;
  nish_uring_stats(s, &st);
  if (st.pool_held != 0 || st.pool_cached != PC_CLIENTS) {
    printf("after a burst on 100 live connections: %ld held, %ld cached, not 0 and 100\n", (long)st.pool_held, (long)st.pool_cached);
    return 1;
  }
  if (closes(s, ring, slot, 0, 60) != 0) return 1;
  nish_uring_stats(s, &st);
  if (st.pool_cached != 40) { printf("closing 60 of 100 leaves %ld cached, not 40\n", (long)st.pool_cached); return 1; }
  if (closes(s, ring, slot, 60, 90) != 0) return 1;
  nish_uring_stats(s, &st);
  if (st.pool_cached != 32) { printf("closing 30 more leaves %ld cached, not 32\n", (long)st.pool_cached); return 1; }
  nish_uring_destroy(s);
  for (int c = 0; c < PC_CLIENTS; c++) close(fd[c]);
  close(l);
  printf("ok\n");
  return 0;
}
`
          )
          const poolExe = path.join(buildDir, "ring-poolcap-test")
          const built = spawnSync(
            "clang",
            [
              "-std=c11",
              "-Wall",
              "-Wextra",
              "-Werror",
              "-O2",
              "-Wno-unused-function",
              src,
              "runtime/runtime-net.c",
              "-Iruntime",
              "-o",
              poolExe,
            ],
            { cwd: root, encoding: "utf8" }
          )
          const run =
            built.status === 0 ? spawnSync(poolExe, [], { encoding: "utf8", timeout: 120000 }) : null
          if (run && run.status === 0 && run.stdout.startsWith("skip:")) {
            skip(`uring: the send-record free list's cap: ${run.stdout.trim()}`)
          } else {
            check(
              "uring: a ring's send-record free list keeps one record a live connection within 32 to 128: 100 after a burst on 100 connections, 40 once 60 close, 32 once 30 more close",
              run !== null && run.status === 0 && run.stdout === "ok\n",
              built.stderr + (run ? `exit ${run.status} ${run.signal ?? ""}\n${run.stdout}${run.stderr}` : "")
            )
          }
        }
        // A send the kernel still holds at close comes back later, through
        // ur_complete's stale branch into ur_release, after the close has
        // lowered the ring's live count (NURING-41). Four clients never read,
        // so each slot's head send waits on a full socket while most of 16 MiB
        // queues behind it; closing all four returns the queued records to a
        // list already at the floor of 32, and the four cancelled heads arrive
        // after that. ur_release's cap must free them: with its test replaced
        // by `if (1)` the list ends at 36.
        {
          const src = path.join(buildDir, "ring-poolcap-late-test.c")
          fs.writeFileSync(
            src,
            String.raw`#define main uring_test_main
#include "${path.join(root, "tests/runtime/uring-test.c")}"
#undef main
#define LT_CLIENTS 4
#define LT_BYTES (16 << 20)
int main(void) {
  int p = nish_uring_probe();
  if (p < 0) { printf("skip: no ring (%d)\n", p); return 0; }
  alarm(120);
  struct nish_uring_set *s;
  int l, fd[LT_CLIENTS], ring[LT_CLIENTS], slot[LT_CLIENTS];
  struct sockaddr_in a;
  if (inproc_open(LT_CLIENTS, &s, &l, &a) != 0) return 1;
  for (int c = 0; c < LT_CLIENTS; c++) {
    if (move_accept(s, c, &a, &fd[c], &ring[c], &slot[c]) != 0) return 1;
    int small = 4096;
    (void)setsockopt(fd[c], SOL_SOCKET, SO_RCVBUF, &small, sizeof small);
  }
  static uint8_t out[LT_BYTES];
  memset(out, 'x', sizeof out);
  for (int c = 0; c < LT_CLIENTS; c++)
    if (nish_uring_send(s, ring[c], slot[c], out, LT_BYTES) != LT_BYTES) return fail("a send was refused");
  /* Let the heads go to the kernel and the sockets fill. */
  for (int i = 0; i < 20; i++) {
    struct nish_uring_event ev[EVENTS_MAX];
    if (nish_uring_wait(s, 10, ev, EVENTS_MAX) < 0) return fail("wait");
  }
  for (int c = 0; c < LT_CLIENTS; c++)
    if (nish_uring_queued(s, ring[c], slot[c]) <= 0) {
      /* A host whose socket buffers take 16 MiB leaves nothing for the close to catch. */
      printf("skip: a slot's sends all went before the close\n");
      return 0;
    }
  long long deadline = now_ms() + 10000;
  for (int c = 0; c < LT_CLIENTS; c++) {
    int rc;
    while ((rc = nish_uring_close(s, ring[c], slot[c])) == -EAGAIN) {
      if (now_ms() > deadline) return fail("a close was refused");
      struct nish_uring_event ev[EVENTS_MAX];
      if (nish_uring_wait(s, 0, ev, EVENTS_MAX) < 0) return fail("wait");
    }
    if (rc != 0) return fail("a close answered an error");
  }
  struct nish_uring_stats st;
  nish_uring_stats(s, &st);
  if (st.pool_held != LT_CLIENTS) {
    printf("after the closes the kernel holds %ld records, not %d\n", (long)st.pool_held, LT_CLIENTS);
    return 1;
  }
  deadline = now_ms() + 10000;
  while (st.pool_held > 0) {
    if (now_ms() > deadline) { printf("%ld sends never came back\n", (long)st.pool_held); return 1; }
    struct nish_uring_event ev[EVENTS_MAX];
    if (nish_uring_wait(s, 10, ev, EVENTS_MAX) < 0) return fail("wait");
    nish_uring_stats(s, &st);
  }
  if (st.pool_cached != 32) {
    printf("the late completions leave %ld cached, not the floor of 32\n", (long)st.pool_cached);
    return 1;
  }
  nish_uring_destroy(s);
  for (int c = 0; c < LT_CLIENTS; c++) close(fd[c]);
  close(l);
  printf("ok\n");
  return 0;
}
`
          )
          const lateExe = path.join(buildDir, "ring-poolcap-late-test")
          const built = spawnSync(
            "clang",
            [
              "-std=c11",
              "-Wall",
              "-Wextra",
              "-Werror",
              "-O2",
              "-Wno-unused-function",
              src,
              "runtime/runtime-net.c",
              "-Iruntime",
              "-o",
              lateExe,
            ],
            { cwd: root, encoding: "utf8" }
          )
          const run =
            built.status === 0 ? spawnSync(lateExe, [], { encoding: "utf8", timeout: 120000 }) : null
          if (run && run.status === 0 && run.stdout.startsWith("skip:")) {
            skip(`uring: a send completing after its close: ${run.stdout.trim()}`)
          } else {
            check(
              "uring: four sends the kernel still holds at close complete afterwards and are freed past the cap, leaving the free list at its floor of 32, not 36",
              run !== null && run.status === 0 && run.stdout === "ok\n",
              built.stderr + (run ? `exit ${run.status} ${run.signal ?? ""}\n${run.stdout}${run.stderr}` : "")
            )
          }
        }
      }
    }

    // ---- The debug arena: a stale arena reference traps ----------------------------------
    // docs/security/runtime.md, "The debug arena". tests/runtime/debug-arena-test.c
    // keeps a pointer across `nish_arena_release` and reads it after the next
    // allocation: the normal runtime hands that allocation the same slot, so
    // the read answers its 7, and the -DNISH_ARENA_DEBUG runtime must fault
    // there, name the arena and die of SIGSEGV. Then the arena and region cases
    // run linked against that runtime and must still print their `.out`, one
    // goes through `--debug-arena` end to end, and the flag's refusals hold.
    if (!only || "debug-arena".includes(only)) {
      const staleBuild = (name, flags) => {
        const exe = path.join(buildDir, name)
        const cc = spawnSync(
          "clang",
          [
            "-std=c11",
            "-Wall",
            "-Wextra",
            "-Werror",
            "-O2",
            ...flags,
            ...RUNTIME_C,
            "tests/runtime/debug-arena-test.c",
            "-lm",
            "-o",
            exe,
          ],
          { cwd: root, encoding: "utf8" }
        )
        const run = cc.status === 0 ? spawnFaulting(exe, [], { encoding: "utf8" }) : null
        return {
          cc,
          run,
          shown:
            cc.stderr + (run ? `exit ${run.status} ${run.signal ?? ""}\n${run.stdout}${run.stderr}` : ""),
        }
      }
      const plain = staleBuild("debug_arena_plain", [])
      check(
        "debug arena: without it, a pointer kept across a release reads the next allocation's value",
        plain.run !== null && plain.run.status === 0 && plain.run.stdout === "kept 1, next 7\nstale 7\n",
        plain.shown
      )
      const trapped = staleBuild("debug_arena_trap", ["-DNISH_ARENA_DEBUG=1"])
      check(
        "debug arena: a pointer kept across a release faults at the read, names the arena and dies of SIGSEGV",
        trapped.run !== null &&
          trapped.run.signal === "SIGSEGV" &&
          trapped.run.stdout === "kept 1, next 7\n" &&
          /^nish: --debug-arena: stale arena reference at 0x[0-9a-f]{16}: the memory was released by the scope that allocated it\n$/.test(
            trapped.run.stderr
          ),
        trapped.shown
      )
      // tests/runtime/debug-arena-grow-test.c: a block that fills its own chunk
      // grows by a `realloc` of that chunk in a normal build, which aborted on
      // the debug arena's reserved, never-malloc'd chunks.
      const grown = (() => {
        const exe = path.join(buildDir, "debug_arena_grow")
        const cc = spawnSync(
          "clang",
          [
            "-std=c11",
            "-Wall",
            "-Wextra",
            "-Werror",
            "-O2",
            "-DNISH_ARENA_DEBUG=1",
            ...RUNTIME_C,
            "tests/runtime/debug-arena-grow-test.c",
            "-lm",
            "-o",
            exe,
          ],
          { cwd: root, encoding: "utf8" }
        )
        const run = cc.status === 0 ? spawnSync(exe, [], { encoding: "utf8" }) : null
        return {
          run,
          shown:
            cc.stderr + (run ? `exit ${run.status} ${run.signal ?? ""}\n${run.stdout}${run.stderr}` : ""),
        }
      })()
      check(
        "debug arena: an array grown past 64 KB takes the copy and keeps every element",
        grown.run !== null && grown.run.status === 0 && grown.run.stdout === "len 1048576, sum 66584576\n",
        grown.shown
      )

      // Every case that exercises the arena or a region, linked as section A
      // links it but against the debug objects. A case that measures the
      // arena's growth (`mem_loop_scope`) is left out: under the mode every
      // allocation grows it, by design.
      const debugDir = path.join(buildDir, "debug-arena")
      fs.mkdirSync(debugDir, { recursive: true })
      const debugCases = fs
        .readdirSync(casesDir)
        .filter((f) => f.endsWith(".out"))
        .map((f) => f.slice(0, -".out".length))
        .filter((name) => /^(arena_|region_)|_arena|_region/.test(name))
        .sort()
      const failed = []
      for (const name of debugCases) {
        const src = path.join(casesDir, `${name}.ts`)
        const args = caseArgs(name)
        const ll = path.join(debugDir, `${name}.ll`)
        const compiled = spawnNish([src, "-o", ll, ...args], { cwd: root, encoding: "utf8" })
        if (compiled.status !== 0) {
          failed.push(`${name}: does not compile\n${compiled.stderr}`)
          continue
        }
        const own = path.join(casesDir, `${name}.c`)
        const hasEntry = /\bexport\s+(?:(?:async\s+)?function\s+main\b|const\s+main\s*=)/.test(
          fs.readFileSync(src, "utf8")
        )
        const defines = ["-DNISH_ARENA_DEBUG=1", ...(args.includes("--threads") ? ["-DNISH_THREADS=1"] : [])]
        const exe = path.join(debugDir, name)
        const fallback = hasEntry ? null : DRIVER_C
        const linked = linkNative(exe, ll, {
          driver: fs.existsSync(own) ? own : fallback,
          defines,
          libm: true,
        })
        if (linked.status !== 0) {
          failed.push(`${name}: does not link\n${linked.stderr}`)
          continue
        }
        const ran = spawnSync(exe, [], {
          encoding: "utf8",
          timeout: 120_000,
          env: caseEnv(path.join(casesDir, `${name}.env`)),
        })
        const want = fs.readFileSync(path.join(casesDir, `${name}.out`), "utf8").trim()
        if (ran.status !== 0 || ran.stdout.trim() !== want) {
          failed.push(`${name}: exit ${ran.status} ${ran.signal ?? ""}\n${ran.stdout}${ran.stderr}`)
        }
      }
      check(
        `debug arena: the ${debugCases.length} arena and region cases print their .out with every released block unmapped`,
        debugCases.length >= 20 && failed.length === 0,
        failed.join("\n")
      )

      // The flag itself. The same program is linked without it and then with it,
      // so a run or runtime cache keyed without the flag would hand the second
      // link the first one's runtime; `-g` keeps the symbol table that tells
      // them apart (the fault handler, `nish_debug_on_fault`), and the debug
      // build must still print the `.out`.
      const nm = ["llvm-nm", "llvm-nm-18"].find(has)
      const flagLink = (exe, flags) => {
        const linked = spawnNish(
          [
            "-g",
            ...flags,
            "tests/cases/arena_placement.ts",
            "-o",
            path.join(debugDir, `${path.basename(exe)}.ll`),
            "--link",
            exe,
          ],
          { cwd: root, encoding: "utf8" }
        )
        const run = linked.status === 0 ? spawnSync(exe, [], { encoding: "utf8" }) : null
        const symbols =
          linked.status === 0 && nm !== undefined ? spawnSync(nm, [exe], { encoding: "utf8" }).stdout : ""
        return {
          printed:
            run !== null &&
            run.status === 0 &&
            run.stdout.trim() === fs.readFileSync("tests/cases/arena_placement.out", "utf8").trim(),
          trapping: / [tT] nish_debug_on_fault$/m.test(symbols),
          read: / T main$/m.test(symbols),
          shown: `${linked.stderr}${run ? `exit ${run.status} ${run.signal ?? ""}\n${run.stdout}${run.stderr}` : ""}`,
        }
      }
      if (nm === undefined) {
        skip("debug arena: no llvm-nm on PATH, so which runtime `--debug-arena --link` linked is not read")
      } else {
        const normal = flagLink(path.join(debugDir, "flag_plain"), [])
        const debugged = flagLink(path.join(debugDir, "flag_debug"), ["--debug-arena"])
        check(
          "debug arena: a plain `--link` links the normal runtime, and `--debug-arena --link` of the same program the debug one, which prints its .out",
          normal.printed &&
            normal.read &&
            !normal.trapping &&
            debugged.printed &&
            debugged.read &&
            debugged.trapping,
          `--- plain\n${normal.shown}\n--- --debug-arena\n${debugged.shown}`
        )
      }
      const refused = (what, argv, message) => {
        const r = spawnSync(argv[0], argv.slice(1), { cwd: root, encoding: "utf8" })
        check(
          `debug arena: ${what}`,
          r.status === 2 && r.stderr.includes(message),
          `exit ${r.status}\n${r.stderr}`
        )
      }
      refused(
        "without --link or `run` it is a usage error",
        [NISH, "--debug-arena", "tests/cases/arena_placement.ts", "-o", path.join(debugDir, "refused.ll")],
        "--debug-arena changes the runtime a binary links"
      )
      refused(
        "`--profile wasi` refuses it",
        [
          NISH,
          "--debug-arena",
          "--profile",
          "wasi",
          "tests/cases/arena_placement.ts",
          "-o",
          path.join(debugDir, "refused.ll"),
          "--link",
          path.join(debugDir, "refused.wasm"),
        ],
        "--debug-arena"
      )
      refused(
        "scripts/build.sh refuses it with the wasm profile",
        [
          "bash",
          "scripts/build.sh",
          path.join(debugDir, "arena_placement.ll"),
          "runtime/runtime-wasm.c",
          "-o",
          path.join(debugDir, "refused.wasm"),
          "--profile",
          "wasm",
          "--debug-arena",
        ],
        "--debug-arena maps pages and catches SIGSEGV, so the wasm profile does not take it"
      )
    }

    // ---- B. Pipeline checks -----------------------------------------------------------
    // The two runtime unit tests below name the runtime's sources rather than the
    // prebuilt objects, deliberately: what they assert *is* that the two
    // translation units "compile warning-free together", so compiling them is the
    // check and a cached object would skip it. Two links is what that costs.
    // They run under `node tests/run.js runtime_test` on their own, which is how
    // CI's `runtime-net` job runs runtime-net.c's Darwin branch.
    if (!only || "runtime_test".includes(only)) {
      const rt = spawnSync(
        "clang",
        [
          "-std=c11",
          "-Wall",
          "-Wextra",
          "-Werror",
          "-O2",
          ...RUNTIME_C,
          "tests/runtime-test.c",
          "-o",
          path.join(buildDir, "runtime_test"),
        ],
        { cwd: root }
      )
      const rtRun = rt.status === 0 ? spawnSync(path.join(buildDir, "runtime_test")) : null
      check(
        "runtime.c, runtime-os.c, runtime-text.c, runtime-parallel.c, runtime-cross.c, runtime-host.c, runtime-net.c, runtime-uring.c, runtime-simd.c, runtime-aes.c, runtime-sha256.c, runtime-chacha20.c, runtime-checksum.c, runtime-term.c, runtime-bytes.c, runtime-sandbox.c, runtime-shm.c and runtime-region.c compile warning-free together and pass the runtime unit test",
        rtRun !== null && rtRun.status === 0,
        String(rt.stderr) +
          (rtRun ? `exit ${rtRun.status} ${rtRun.signal ?? ""}\n${rtRun.stdout}${rtRun.stderr}` : "")
      )

      // WP20 T0: the same file again with -DNISH_THREADS, which is the build where
      // the arena and the RNG seed are `_Thread_local`. The extra section it turns
      // on runs a worker thread and asserts that its arena is its own -- empty at
      // entry, disjoint from the parent's storage, and released and freed without
      // the parent losing a byte.
      const rtThreads = buildRuntimeTestThreads()
      const rtThreadsRun =
        rtThreads.status === 0 ? spawnSync(rtThreads.exe, [], { env: envWithThreads(null) }) : null
      check(
        "runtime.c -DNISH_THREADS: every thread gets its own arena and RNG seed, and a parallel range divides",
        rtThreadsRun !== null && rtThreadsRun.status === 0,
        String(rtThreads.stderr) +
          (rtThreadsRun ? String(rtThreadsRun.stdout) + String(rtThreadsRun.stderr) : "")
      )
    }

    // The f64 formatter against Node: tests/f64-format-oracle.c prints
    // `nish_f64_format` for every edge class a shortest-digits algorithm gets wrong
    // (powers of two, subnormals, exact ties, the 1e21 and 1e-7 layout boundaries)
    // and two million seeded random bit patterns, and every line must be what
    // `String(x)` prints for the same bits. The first difference fails the check
    // and names the bits, which is all it takes to reproduce it. The program
    // itself exits 2 on a length outside 1..25 or a byte written past it, which
    // is runtime-test.c's buffer claim held over the whole stream.
    if (!only || "f64_format_oracle".includes(only)) {
      const exe = path.join(buildDir, "f64_format_oracle")
      const cc = spawnSync(
        "clang",
        [
          "-std=c11",
          "-Wall",
          "-Wextra",
          "-Werror",
          "-O2",
          "-Iruntime",
          ...RUNTIME_C,
          "tests/f64-format-oracle.c",
          "-o",
          exe,
          "-lm",
        ],
        { cwd: root }
      )
      const run =
        cc.status === 0 ? spawnSync(exe, [], { encoding: "latin1", maxBuffer: 512 * 1024 * 1024 }) : null
      let lines = 0
      let first = ""
      if (run !== null && run.status === 0) {
        const view = new DataView(new ArrayBuffer(8))
        const out = run.stdout
        for (let at = 0; at < out.length && first === ""; ) {
          const end = out.indexOf("\n", at)
          const hex = out.slice(at, at + 16)
          const got = out.slice(at + 17, end)
          view.setBigUint64(0, BigInt(`0x${hex}`))
          const want = String(view.getFloat64(0))
          if (got !== want) {
            first = `bits ${hex}: runtime prints ${got}, Node prints ${want}`
          }
          lines++
          at = end + 1
        }
      }
      check(
        "nish_f64_format prints what Node's String(x) prints, over every edge class and two million random doubles",
        run !== null && run.status === 0 && first === "" && lines > 2000000,
        String(cc.stderr) +
          (run ? `exit ${run.status} ${run.signal ?? ""} ${run.stderr}\n${lines} lines\n${first}` : "")
      )
      // The power-of-ten table is derived, not transcribed: the generator's output
      // must appear in runtime-text.c byte for byte.
      const gen = spawnSync("python3", ["-I", "scripts/gen-pow10-table.py"], { cwd: root, encoding: "utf8" })
      const runtimeC = fs.readFileSync(path.join(root, "runtime/runtime-text.c"), "utf8")
      check(
        "runtime-text.c's NISH_POW10_SIG is what scripts/gen-pow10-table.py prints",
        gen.status === 0 && gen.stdout.length > 0 && runtimeC.includes(gen.stdout),
        gen.status === 0
          ? "the generated block is not in runtime/runtime-text.c; paste it over NISH_POW10_SIG"
          : `${gen.error ?? ""} ${gen.stderr}`
      )
      // NISH_F64_MAX is stated three times, in three files no one compile sees
      // together; they must agree.
      const sizes = ["runtime/runtime-text.c", "runtime/nish.h", "tests/runtime-test.c"].map((f) => {
        const m = /^#define NISH_F64_MAX (\d+)$/m.exec(fs.readFileSync(path.join(root, f), "utf8"))
        return `${f}: ${m ? m[1] : "missing"}`
      })
      check(
        "runtime-text.c, nish.h and runtime-test.c state one NISH_F64_MAX",
        new Set(sizes.map((s) => s.split(": ")[1])).size === 1 && !sizes[0].endsWith("missing"),
        sizes.join("\n")
      )
    }

    if (!only) {
      // Emit the runtime prelude, append an IR test that uses the inline allocator, and
      // link it against runtime.c: proves the IR struct layout matches the C struct.
      const preludeLl = path.join(buildDir, "prelude.ll")
      execFileSync(
        NISH,
        withAllowPanics(NISH, ["tests/cases/string_params.ts", "--runtime-decls", "-o", preludeLl]),
        {
          cwd: root,
          stdio: "pipe",
        }
      )
      const smokeLl = path.join(buildDir, "alloc-smoke.ll")
      fs.writeFileSync(
        smokeLl,
        fs.readFileSync(preludeLl, "utf8") +
          fs.readFileSync(path.join(root, "tests/ir/alloc-smoke.ll"), "utf8")
      )
      const smokeExe = path.join(buildDir, "alloc_smoke")
      const b = spawnSync(
        "bash",
        [
          "scripts/build.sh",
          smokeLl,
          "runtime/runtime.c",
          "tests/ir/alloc-smoke-main.c",
          "-o",
          smokeExe,
          "--profile",
          "speed",
        ],
        { cwd: root }
      )
      check(
        "inline arena allocator links with runtime.c (speed profile, LTO)",
        b.status === 0,
        String(b.stderr)
      )
      if (b.status === 0) {
        const r = spawnSync(smokeExe)
        check("inline allocator bump matches C arena layout (delta 16)", r.status === 0, String(r.stdout))
      }

      // WP20 T0: the same smoke, with `--threads` on both halves. It is the layout
      // check the flag needs, because the flag changes the storage class of a
      // global the IR and the C both name: the IR declares `@nish_arena`
      // thread-local, `scripts/build.sh --threads` compiles runtime.c with
      // -DNISH_THREADS so the definition is too, and the driver then asks the
      // question the flag exists for -- does a second thread bump its own arena?
      // (`-pthread` is passed as an input so it reaches clang; build.sh forwards
      // anything it does not recognise, the way it already receives `-lm`.)
      const tlsPreludeLl = path.join(buildDir, "prelude_threads.ll")
      execFileSync(
        NISH,
        withAllowPanics(NISH, [
          "tests/cases/string_params.ts",
          "--runtime-decls",
          "--threads",
          "-o",
          tlsPreludeLl,
        ]),
        {
          cwd: root,
          stdio: "pipe",
        }
      )
      const tlsPrelude = fs.readFileSync(tlsPreludeLl, "utf8")
      check(
        "--threads declares @nish_arena thread-local and changes nothing else in the prelude",
        tlsPrelude.split("thread_local").length === 2 &&
          tlsPrelude.replace(" thread_local(initialexec)", "") === fs.readFileSync(preludeLl, "utf8"),
        "the --threads prelude differs from the ordinary one by more than the arena's storage class"
      )
      const tlsSmokeLl = path.join(buildDir, "alloc_smoke_threads.ll")
      fs.writeFileSync(
        tlsSmokeLl,
        tlsPrelude + fs.readFileSync(path.join(root, "tests/ir/alloc-smoke.ll"), "utf8")
      )
      const tlsSmokeExe = path.join(buildDir, "alloc_smoke_threads")
      const tb = spawnSync(
        "bash",
        [
          "scripts/build.sh",
          tlsSmokeLl,
          "runtime/runtime.c",
          "tests/ir/alloc-smoke-threads-main.c",
          "-pthread",
          "-o",
          tlsSmokeExe,
          "--profile",
          "speed",
          "--threads",
        ],
        { cwd: root }
      )
      check(
        "--threads: the thread-local allocator links with runtime.c -DNISH_THREADS (speed profile, LTO)",
        tb.status === 0,
        String(tb.stderr)
      )
      if (tb.status === 0) {
        const r = spawnSync(tlsSmokeExe)
        check(
          "--threads: two threads bump two arenas (16 apart, 32 used, each)",
          r.status === 0,
          String(r.stdout) + String(r.stderr)
        )
      }

      // The negative half, and the reason the two flags never have to be kept in
      // step by hand: thread-local IR linked against a runtime built without
      // -DNISH_THREADS must never be a program that *looks* like it works. A silent
      // mismatch -- the compiled code bumping one arena, the runtime owning
      // another, exit 0 and a plausible number -- is the one failure mode this
      // design could have had, so it is pinned rather than assumed.
      //
      // That property holds on both object formats and the *mechanism* is the
      // platform's. Both were measured rather than reasoned about, on
      // `macos-latest`, 2026-09-21:
      //
      //   ELF     `ld` refuses the link -- "TLS reference ... mismatches non-TLS
      //           definition" -- so there is no binary to run. This is the safety
      //           net scripts/build.sh's header describes.
      //   Mach-O  ld64 links it and clang exits 0, so the net build.sh describes
      //           is not there. It is not silent either: a thread-local read on
      //           Darwin goes through a TLV descriptor carrying the symbol's name,
      //           and `nm -m` on the result shows `_nish_arena` as
      //           `(__DATA,__common) external` -- a plain struct where the
      //           descriptor should be. The first allocation therefore calls the
      //           arena's own `buf` field as if it were the descriptor's thunk and
      //           the process dies: `Segmentation fault: 11`, exit 139. Linking
      //           the same two inputs with the macro on *both* sides prints
      //           `alloc_smoke delta = 16` and exits 0, which is what makes the
      //           crash the mismatch's rather than the fixture's.
      //
      // So what differs between the platforms is only how late the mismatch is
      // caught, and the check's name says which of the two caught it here. The
      // assertion accepts either, because a toolchain that started refusing the
      // link would be strengthening the net rather than breaking this claim.
      const mismatchExe = path.join(buildDir, "alloc_smoke_mismatch")
      const mismatch = spawnSync(
        "clang",
        [
          "-Wno-override-module",
          "-O2",
          tlsSmokeLl,
          "runtime/runtime.c",
          "runtime/runtime-text.c",
          "tests/ir/alloc-smoke-main.c",
          "-lm",
          "-o",
          mismatchExe,
        ],
        { cwd: root }
      )
      const refusedAtLink = mismatch.status !== 0 && /TLS|thread.local/i.test(String(mismatch.stderr))
      // Only reachable where the linker let it through; on ELF there is no file here.
      const ranMismatch = mismatch.status === 0 ? spawnSync(mismatchExe, [], { encoding: "utf8" }) : null
      check(
        IS_MACHO
          ? "--threads IR against a runtime built without -DNISH_THREADS is never a working program (ld64 links it; the binary dies on its first allocation)"
          : "--threads IR refuses to link against a runtime built without -DNISH_THREADS (ld refuses the TLS reference)",
        refusedAtLink || (ranMismatch !== null && ranMismatch.status !== 0),
        mismatch.status === 0
          ? `it linked, and the binary it produced exited ${ranMismatch.status} on signal ${ranMismatch.signal}\n` +
              `with stdout ${JSON.stringify(ranMismatch.stdout)}. A --threads module against a runtime built\n` +
              "without the macro is then a program that looks like it works, with the compiled code bumping\n" +
              "one arena and the runtime owning another."
          : `the link failed, but over something other than the arena's storage class:\n` +
              `exit ${mismatch.status}\n${mismatch.stderr}`
      )

      // The check above links for the host, so it only ever proved the layout on a 64-bit
      // target. The IR is target-neutral — `%struct.nish_arena = type { i8*, i64, i64, i8* }`
      // is what every compiled function inlines — so the C side has to hold those offsets
      // on wasm32 too, where a pointer is 4 bytes and `size_t` used to move `off` and `cap`
      // to bytes 4 and 8. That mismatch made the wasi profile hand out wild pointers for any
      // program allocating from compiled code. -fsyntax-only needs no sysroot and no linker,
      // so the guard runs wherever clang does.
      //
      // The arena and array assertions are derived, not typed out. The field types come
      // from `ARENA_TYPE` and `ARRAY_TYPE` in src/codegen/runtime.ts, the strings the compiler
      // writes into every module. They are laid out the way LLVM lays out a non-packed
      // struct: an `i64` is 8 bytes aligned to 8 on both targets, and an `i8*` is the
      // target's pointer, which clang reports for each target as `__SIZEOF_POINTER__`.
      // The C names are pinned here by the index the compiler means them at (the
      // `inlineAllocator` GEPs in src/codegen/runtime.ts, the array GEPs, the wasm loader), not
      // read from nish.h, so reordering nish.h's fields fails too. Each named field is
      // asserted at its IR offset and with its IR size, and the struct at its IR size.
      // The numbers used to be typed out here, so an `ARENA_TYPE` edit that moves fields
      // only where a pointer is 4 bytes (`off` turned from `i64` into `i8*`) passed every
      // check: the C side still matched the old numbers, and nothing moves on the host
      // the smoke run above links for. A type this layout does not know, a definition
      // the pattern no longer finds, or a field count the names do not cover fails the
      // derivation check. The clang runs below still run then, with what is left.
      const abiRuntimeTs = fs.readFileSync(path.join(root, "src", "codegen/runtime.ts"), "utf8")
      const abiIrFields = (constant, struct) => {
        const m = abiRuntimeTs.match(
          new RegExp(`${constant}: string = "%struct\\.${struct} = type \\{ ([^}]*) \\}"`)
        )
        return m === null ? null : m[1].split(", ")
      }
      const abiStructs = [
        {
          c: "struct nish_arena",
          ir: abiIrFields("ARENA_TYPE", "nish_arena"),
          names: ["buf", "off", "cap", "chunks"],
        },
        { c: "nish_array", ir: abiIrFields("ARRAY_TYPE", "nish_array"), names: ["len", "cap", "data"] },
      ]
      /** The offsets, field sizes and size LLVM gives a non-packed struct of `types` when a pointer is `ptr` bytes, or null for a type it does not know. */
      const abiIrLayout = (types, ptr) => {
        let at = 0
        let align = 1
        const offsets = []
        const sizes = []
        for (const type of types) {
          const pointerBytes = type.endsWith("*") ? ptr : 0
          const bytes = type === "i64" ? 8 : pointerBytes
          if (bytes === 0) {
            return null
          }
          at = Math.ceil(at / bytes) * bytes
          offsets.push(at)
          sizes.push(bytes)
          at += bytes
          align = Math.max(align, bytes)
        }
        return { offsets, sizes, size: Math.ceil(at / align) * align }
      }
      const abiInclude = `-I${path.join(root, "runtime")}`
      const abiTargets = ["host", "wasm32-unknown-unknown"].map((target) => {
        const flags = target === "host" ? [] : [`--target=${target}`]
        const macros = spawnSync("clang", [...flags, "-dM", "-E", "-x", "c", "/dev/null"], {
          encoding: "utf8",
        })
        const ptr = /#define __SIZEOF_POINTER__ (\d+)/.exec(String(macros.stdout))
        return { target, flags, ptr: ptr === null ? null : Number(ptr[1]) }
      })
      const abiAsserts = (ptr) => {
        if (ptr === null) {
          return null
        }
        const lines = []
        for (const s of abiStructs) {
          const laid = s.ir === null ? null : abiIrLayout(s.ir, ptr)
          if (laid === null || s.names.length !== s.ir.length) {
            return null
          }
          const irType = `{ ${s.ir.join(", ")} }`
          lines.push(`_Static_assert(sizeof(${s.c}) == ${laid.size}, "${s.c} is the size of ${irType}");`)
          s.names.forEach((name, i) => {
            const what = `${s.c}.${name} is field ${i} of ${irType}`
            lines.push(`_Static_assert(offsetof(${s.c}, ${name}) == ${laid.offsets[i]}, "${what}");`)
            lines.push(`_Static_assert(sizeof(((${s.c} *)0)->${name}) == ${laid.sizes[i]}, "${what}");`)
          })
        }
        return lines
      }
      const abiDerived = abiTargets.map(({ ptr }) => abiAsserts(ptr))
      check(
        "the runtime ABI asserts are derived from src/codegen/runtime.ts's ARENA_TYPE and ARRAY_TYPE on every target",
        abiDerived.every((lines) => lines !== null),
        [
          ...abiStructs.map(
            (s) => `${s.c}: IR fields ${JSON.stringify(s.ir)}, names ${JSON.stringify(s.names)}`
          ),
          ...abiTargets.map((t) => `${t.target}: __SIZEOF_POINTER__ ${t.ptr}`),
        ].join("\n")
      )
      // Each target twice: the ordinary header, and the one a `--threads` host
      // includes. `-DNISH_THREADS` moves the arena into thread-local storage and
      // must move nothing else, so the same assertions have to hold under it —
      // a storage class is not a layout, and this is where that is written down.
      for (const [at, { target, flags }] of abiTargets.entries()) {
        const abiSrc = path.join(buildDir, `abi_layout_${target}.c`)
        fs.writeFileSync(
          abiSrc,
          [
            "/* Generated by tests/run.js: the runtime ABI layouts, asserted per target. */",
            "#include <stddef.h>",
            '#include "nish.h"',
            ...(abiDerived[at] ?? []),
            '_Static_assert(offsetof(nish_str, data) == 8, "nish_str = { i64 len, bytes }");',
            "",
          ].join("\n")
        )
        for (const threads of [[], ["-DNISH_THREADS=1"]]) {
          const a = spawnSync(
            "clang",
            [
              ...flags,
              ...threads,
              "-std=c11",
              "-Wall",
              "-Wextra",
              "-Werror",
              abiInclude,
              "-fsyntax-only",
              abiSrc,
            ],
            { cwd: root }
          )
          const how = threads.length > 0 ? " under -DNISH_THREADS" : ""
          check(`nish.h layouts match the IR types on ${target}${how}`, a.status === 0, String(a.stderr))
        }
      }

      // examples/main.c reads examples/add.ts's Result word, so the size and wasm
      // builds compile that, not the `add` case; `--emit-dts` writes the loader
      // examples/node-host.mjs finds beside the wasm.
      const addLl = path.join(buildDir, "add_example.ll")
      spawnNish(["examples/add.ts", "-o", addLl, "--emit-dts", path.join(buildDir, "add.d.ts")], {
        cwd: root,
      })
      const exe = path.join(buildDir, "add_size")
      const r = spawnSync(
        "bash",
        ["scripts/build.sh", addLl, "runtime/runtime.c", "examples/main.c", "-o", exe, "--profile", "size"],
        { cwd: root }
      )
      const run = r.status === 0 ? spawnSync(exe) : null
      check(
        "size profile builds a working stripped binary",
        run !== null && String(run.stdout).trim() === "add(2, 3) = 5",
        String(r.stderr)
      )

      if (has("wasm-ld")) {
        const wasm = path.join(buildDir, "add.wasm")
        const w = spawnSync("bash", ["scripts/build.sh", addLl, "-o", wasm, "--profile", "wasm"], {
          cwd: root,
        })
        const host =
          w.status === 0 ? spawnSync("node", ["examples/node-host.mjs", wasm], { cwd: root }) : null
        check(
          "wasm profile builds a module Node can import",
          host !== null && String(host.stdout).trim() === "add(2, 3) = 5",
          String(w.stderr) + (host ? String(host.stderr) : "")
        )

        // Math.min and Math.max of a float are llvm.minimum / maximum, which wasm32 has as
        // instructions (`f64.min`, `f32.max`), so the module imports nothing and needs no libm.
        // Compiled here, with the wasm target, rather than read from section A's native build;
        // the exports must answer what JavaScript's Math.min and Math.max answer, NaN and -0
        // included, which the case's own `test()` counts.
        const minmaxLl = path.join(buildDir, "math_minmax_float_wasm.ll")
        const minmaxWasm = path.join(buildDir, "math_minmax_float.wasm")
        const mc = spawnNish(
          [
            path.join(casesDir, "math_minmax_float.ts"),
            "--target",
            "wasm32-unknown-unknown",
            "--memories",
            "1",
            "-o",
            minmaxLl,
          ],
          { cwd: root }
        )
        const ml =
          mc.status === 0
            ? spawnSync(
                "bash",
                [
                  "scripts/build.sh",
                  minmaxLl,
                  "runtime/runtime-wasm.c",
                  "-o",
                  minmaxWasm,
                  "--profile",
                  "wasm",
                ],
                { cwd: root }
              )
            : mc
        const probe = [
          "const m = new WebAssembly.Module(require('fs').readFileSync(process.argv[1]))",
          "const e = new WebAssembly.Instance(m, {}).exports",
          "console.log([WebAssembly.Module.imports(m).length, e.test(), e.minF64(NaN, 1), e.minF64(1, NaN),",
          "  e.maxF64(NaN, 2), e.minF64(NaN, NaN), e.minF64(2.5, -1), e.maxF64(-3, -7),",
          "  1 / e.minF64(0, -0), 1 / e.maxF64(-0, 0),",
          "  e.minF32(NaN, 1.5), e.maxF32(0.25, NaN), e.minF32(3, 2)].join(' '))",
        ].join("\n")
        const mr = ml.status === 0 ? spawnSync("node", ["-e", probe, minmaxWasm], { cwd: root }) : null
        check(
          "wasm profile links Math.min/Math.max of f64 and f32, and they answer NaN and -0 as JavaScript does",
          mr !== null &&
            String(mr.stdout).trim() === "0 11 NaN NaN NaN NaN -1 -3 -Infinity Infinity NaN NaN 2",
          String(mc.stderr) + String(ml.stderr) + (mr ? String(mr.stdout) + String(mr.stderr) : "")
        )
      }
    }

    // WP21 S3: a builtin with no runtime on freestanding wasm32 is refused by
    // what the program reaches, not at every call. `nish/cli` calls `getenv` in
    // functions a program that only styles text never reaches, so importing it
    // for `Style` compiles for wasm32 (the reached case is
    // tests/link/package_wasm_hostless and tests/link/wasm_hostless_own).
    if (!only || "wasm-hostless".includes(only)) {
      const hostlessDir = path.join(buildDir, "wasm-hostless")
      fs.rmSync(hostlessDir, { recursive: true, force: true })
      fs.mkdirSync(hostlessDir, { recursive: true })
      const entry = path.join(hostlessDir, "main.ts")
      fs.writeFileSync(
        entry,
        'import { Style } from "nish/cli";\n\nexport const headingLength = (): i32 => new Style(true, true).heading("hi").length;\n'
      )
      const r = spawnNish([entry, "-o", path.join(hostlessDir, "out") + path.sep, "--target", "wasm32"], {
        cwd: root,
        encoding: "utf8",
      })
      check(
        "wasm hostless: a wasm32 program that imports nish/cli and never reaches its `getenv` is not refused",
        r.status === 0,
        r.stderr
      )
    }

    // ---- #643: a function named `memory` in a wasm module -----------------------------
    // wasm-ld exports a wasm module's linear memory as `memory`, so a function of that
    // name makes a module Node refuses to compile. The compiler refuses one (NL3038) when
    // it knows the build is wasm (`reject_export_wasm_memory*`), but IR compiled for the
    // host with `-o` alone reaches build.sh's wasm and wasi profiles without telling it,
    // so build.sh reads the IR and refuses an exported `@memory` with exit 2. An
    // `internal` one is no export, and still links.
    if (!only || "wasm-memory".includes(only)) {
      const memDir = path.join(buildDir, "wasm-memory")
      fs.rmSync(memDir, { recursive: true, force: true })
      fs.mkdirSync(memDir, { recursive: true })
      const exportedLl = path.join(memDir, "exported.ll")
      const exported = spawnNish([path.join(casesDir, "export_memory_native.ts"), "-o", exportedLl], {
        cwd: root,
        encoding: "utf8",
      })
      check(
        "wasm memory: a native -o compile keeps an exported `memory`",
        exported.status === 0,
        exported.stderr
      )
      for (const profile of ["wasm", "wasi"]) {
        const r = spawnSync(
          "bash",
          [
            "scripts/build.sh",
            exportedLl,
            "-o",
            path.join(memDir, `refused-${profile}`),
            "--profile",
            profile,
          ],
          { cwd: root, encoding: "utf8" }
        )
        check(
          `wasm memory: build.sh --profile ${profile} refuses host IR defining an exported @memory with exit 2`,
          r.status === 2 &&
            r.stderr.includes("defines a function named `memory`") &&
            r.stderr.includes(`the ${profile} profile's module exports its linear memory under`),
          `${r.status}: ${r.stderr}`
        )
      }
      // Without `--no-strict-exports` a `memory` nobody exported is internal, so
      // it is no second `memory` export (`reject_export_wasm_memory_no_strict`).
      const privateTs = path.join(memDir, "private.ts")
      fs.writeFileSync(
        privateTs,
        "const memory = (n: i32): i32 => n + 1\nexport const bump = (n: i32): i32 => memory(n)\n"
      )
      const wasm32 = spawnNish(
        [privateTs, "-o", path.join(memDir, "private-wasm32.ll"), "--target", "wasm32"],
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      check(
        "wasm memory: a --target wasm32 compile keeps a `memory` nobody exported",
        wasm32.status === 0,
        `${wasm32.status}: ${wasm32.stderr}`
      )
      if (has("wasm-ld")) {
        const privateLl = path.join(memDir, "private.ll")
        const c = spawnNish([privateTs, "-o", privateLl], { cwd: root, encoding: "utf8" })
        const l =
          c.status === 0
            ? spawnSync(
                "bash",
                ["scripts/build.sh", privateLl, "-o", path.join(memDir, "private.wasm"), "--profile", "wasm"],
                {
                  cwd: root,
                  encoding: "utf8",
                }
              )
            : c
        check(
          "wasm memory: build.sh --profile wasm links host IR whose @memory is internal",
          l.status === 0,
          `${l.status}: ${l.stderr}`
        )
      }
    }

    // ---- WP7: the wasi profile ----------------------------------------------------------
    // The wasi profile links runtime.c against wasi-libc, so string programs run under any
    // WASI host; Node's own implementation runs it here. Needs a WASI sysroot
    // (`WASI_SYSROOT`) and, with a distro clang, compiler-rt's wasm32 builtins (see
    // scripts/build.sh); otherwise skipped. A section of its own so that `node tests/run.js
    // wasi` runs these checks, as it runs range_export's `--profile wasi` ones above: no case
    // is named for the profile, and inside the unfiltered pipeline block the filter ran
    // nothing and reported 0 failed.
    if (!only || "wasi".includes(only)) {
      // web/modules.mjs reads the library a compile in the page needs before it
      // starts, and the modules the checker binds with no import are a list it
      // keeps by hand. Every `new ImportBinding(X_SPECIFIER, ...)` in src/ is such
      // a binding (an import the source spelled passes a variable instead), so
      // each one's module is in `IMPLICIT`, or is `nish/temporal`, which the file
      // reads for a source that names `Temporal`. A site that passes some other
      // constant fails this too, rather than slipping past it.
      {
        const { IMPLICIT } = await import(pathToFileURL(path.join(root, "web/modules.mjs")).href)
        const sources = srcModules()
          .map((file) => fs.readFileSync(path.join(root, "src", file), "utf8"))
          .join("\n")
        const constants = new Map(
          [...sources.matchAll(/^export const ([A-Z_]+): string = "(nish\/[^"]+)"/gm)].map((m) => [
            m[1],
            m[2],
          ])
        )
        const unread = [...sources.matchAll(/new ImportBinding\(\s*([A-Za-z_]+)\s*,/g)]
          .map((m) => m[1])
          .filter((arg) => arg !== "specifier")
          .filter((arg) => {
            const module = constants.get(arg)
            return module === undefined || (module !== "nish/temporal" && !IMPLICIT.includes(module))
          })
        check(
          "web: web/modules.mjs reads every library module the checker binds with no import",
          unread.length === 0,
          `not read for every program: ${unread.join(", ")}`
        )
      }
      if (WASI_SYSROOT && has("wasm-ld")) {
        // Compiled here rather than read from section A, which a filter may not have run.
        const argvEchoLl = path.join(buildDir, "wasi_argv_echo.ll")
        const compiled = spawnNish([path.join(casesDir, "argv_echo.ts"), "-o", argvEchoLl], { cwd: root })
        const wasm = path.join(buildDir, "argv_echo.wasm")
        const w =
          compiled.status === 0
            ? spawnSync(
                "bash",
                ["scripts/build.sh", argvEchoLl, "runtime/runtime.c", "-o", wasm, "--profile", "wasi"],
                { cwd: root }
              )
            : compiled
        const argv = fs.readFileSync(path.join(casesDir, "argv_echo.argv"), "utf8").trim().split(/\s+/)
        const host =
          w.status === 0
            ? spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", wasm, ...argv], { cwd: root })
            : null
        const want = fs.readFileSync(path.join(casesDir, "argv_echo.out"), "utf8").trim()
        check(
          `wasi profile (sysroot ${WASI_SYSROOT}) builds argv_echo and Node's WASI runs it with the native output`,
          host !== null && host.status === 0 && String(host.stdout).trim() === want,
          String(w.stderr) + (host ? String(host.stdout) + String(host.stderr) : "")
        )

        // web/: the compiler itself as one wasi module, driven through web/worker.mjs
        // over the in-memory filesystem in web/wasi.mjs — the browser path, exercised
        // without a browser. The IR has to be the bytes the native compiler writes
        // for the same input, because a playground that emits *nearly* the right IR is worse than
        // no playground. This is also the end-to-end guard on the arena ABI: the
        // compiler allocates from compiled code on every node it parses, so a wasm32
        // layout that disagrees with the IR traps here long before it prints anything.
        const compilerWasm = path.join(buildDir, "nish.wasm")
        const linked = spawnNish(["src/compile.ts", "--link", compilerWasm, "--profile", "wasi"], {
          cwd: root,
        })
        check(
          "web: src/ links into one wasi module (the compiler as nish.wasm)",
          linked.status === 0,
          String(linked.stderr)
        )
        if (linked.status === 0) {
          const referenceLl = path.join(buildDir, "web_add.ll")
          // strict: examples/add.ts proves the default, so neither build passes --allow-panics
          execFileSync(NISH, ["examples/add.ts", "-o", referenceLl], { cwd: root, stdio: "pipe" })
          const worker = spawnSync("node", ["web/compile.mjs", compilerWasm, "examples/add.ts"], {
            cwd: root,
          })
          check(
            "web: nish.wasm in a worker emits the native compiler's IR for examples/add.ts, byte for byte",
            worker.status === 0 && String(worker.stdout) === fs.readFileSync(referenceLl, "utf8"),
            String(worker.stderr)
          )

          // The library in the page: web/modules.mjs reads `std/` before the
          // compile starts, `nish/json` and its imports for merge-patch, and for
          // wordcount `nish/map` and the `nish/collections` that naming `Map`
          // loads with no import. The target is named on both sides: an empty one
          // is the machine the compiler runs on, which under WASI is no x86 host
          // (`dispatchesRounding` in src/codegen/builtins.ts).
          for (const name of ["merge-patch", "wordcount"]) {
            const target = "x86_64-unknown-linux-gnu"
            const referenceDir = path.join(buildDir, `web_${name}`)
            fs.rmSync(referenceDir, { recursive: true, force: true })
            execFileSync(
              NISH,
              withAllowPanics(NISH, [`examples/${name}.ts`, "--target", target, "-o", `${referenceDir}/`]),
              {
                cwd: root,
                stdio: "pipe",
              }
            )
            const wantLines = fs
              .readdirSync(referenceDir)
              .sort()
              .map((file) => [file, fs.readFileSync(path.join(referenceDir, file), "utf8")])
            const run = spawnSync(
              "node",
              ["web/compile.mjs", compilerWasm, `examples/${name}.ts`, "--target", target],
              {
                cwd: root,
                maxBuffer: 64 * 1024 * 1024,
              }
            )
            // One module prints bare; several print each under a `; ---- out/<file> ----` line.
            const parts = String(run.stdout).split(/^; ---- out\/(.*) ----\n/m)
            const got =
              parts.length === 1
                ? [[wantLines.length === 1 ? wantLines[0][0] : "", parts[0]]]
                : parts
                    .slice(1)
                    .flatMap((_part, i, all) => (i % 2 === 0 ? [all.slice(i, i + 2)] : []))
                    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
            check(
              `web: nish.wasm with std/ read by web/modules.mjs emits the native compiler's IR for examples/${name}.ts, every module byte for byte`,
              run.status === 0 && JSON.stringify(got) === JSON.stringify(wantLines),
              `${String(run.stderr)}\nnative wrote ${wantLines.map(([file]) => file).join(", ")}; the worker ${got.map(([file]) => file).join(", ")}`
            )
          }
        }
      } else {
        skip(
          `skipped: no WASI sysroot${has("wasm-ld") ? "" : " and no wasm-ld"} (set WASI_SYSROOT or install wasi-sdk, see docs/INSTALL.md): wasi profile not built`
        )
      }
    }
  }
}

export const cSymbolsSections = () => {
  if (dealtHere("cSymbols")) {
    // #618: `src/capabilities/c-symbols.ts` says which symbols are reserved to C: two prefixes
    // and a list. Held here to what the toolchain actually reaches, by reading
    // `llvm-nm` over everything a program is linked with and everything its own
    // code turns into:
    //
    //   - the runtime's objects, natively, with `-DNISH_THREADS` and for
    //     wasm32-wasi when a sysroot is installed: what they leave undefined;
    //   - `runtime/runtime-wasm.c`, the freestanding wasm32 runtime: what it
    //     leaves undefined and what it defines (`fmin`, `fmaxf`, ...);
    //   - the N-API shim `--emit-napi` writes for `tests/c-symbols/napi.ts`: what
    //     it leaves undefined, apart from the program's own exports it calls;
    //   - the shim `--emit-napi-async` writes for `tests/link/napi_async_export`, whose
    //     exports wait, with `-DNISH_THREADS`: the same;
    //   - `tests/c-symbols/math.ts`, which calls every `Math` builtin LLVM can
    //     lower to libm and `%` on `f64` and `f32`, linked with the runtime at `-O0`, and at `-Oz` and `-O3`
    //     with LTO and `--save-temps`: what its LTO object and its executable
    //     leave undefined, so the libm calls LLVM lowers the program's arithmetic
    //     to are read rather than guessed.
    //
    // A name found and not reserved fails the check. The only exemptions are the
    // runtime's own `nish_` names (NL2202 reserves them) and `main`, which is the
    // program's and which the wasi runtime's `_start` calls.
    if (!only || "c-symbols".includes(only)) {
      const LLVM_NM = ["llvm-nm", "llvm-nm-18"].find(has)
      const LLVM_TLI =
        ["llvm-tli-checker", "llvm-tli-checker-18"].find(has) ??
        ["/usr/lib/llvm-18/bin/llvm-tli-checker"].find((f) => fs.existsSync(f))
      const cSymbolsSource = fs.readFileSync(path.join(root, "src", "capabilities/c-symbols.ts"), "utf8")
      const listed = new Set([...cSymbolsSource.matchAll(/name === "([^"]+)"/g)].map((m) => m[1]))
      const prefixes = [...cSymbolsSource.matchAll(/name\.startsWith\("([^"]+)"\)/g)].map((m) => m[1])
      const reserved = (name) => listed.has(name) || prefixes.some((p) => name.startsWith(p))
      const exempt = (name) => name.startsWith("nish_") || name === "main"
      // A dynamic import is printed with its version (`write@GLIBC_2.2.5`).
      const symbolsIn = (flags, objects) => {
        const nm = spawnSync(LLVM_NM, [...flags, "-j", ...objects], { encoding: "utf8" })
        return nm.status === 0
          ? nm.stdout
              .split("\n")
              .filter((line) => line.length > 0 && !line.endsWith(":"))
              .map((line) => line.replace(/@.*$/, ""))
          : null
      }
      const holds = (label, found, error, ownNames) => {
        const missing =
          found === null
            ? []
            : [...new Set(found)].filter((name) => !exempt(name) && !ownNames.has(name) && !reserved(name))
        check(
          `c-symbols: every C symbol ${label} is one src/capabilities/c-symbols.ts reserves`,
          found !== null && missing.length === 0,
          found === null
            ? (error ?? "llvm-nm could not read the objects")
            : `add to isCLibrarySymbol, with the reason beside it if it is not a plain runtime call: ${missing.sort().join(" ")}`
        )
      }
      const none = new Set()
      if (!HAS_CLANG) {
        skip("c-symbols: the symbols are read with clang and llvm-nm, and clang is missing")
      } else if (LLVM_NM === undefined) {
        // With clang there, a missing llvm-nm is a broken toolchain rather than a
        // degraded run: CI installs llvm-18 and links llvm-nm beside llvm-as.
        check(
          "c-symbols: llvm-nm is installed beside clang",
          false,
          "neither llvm-nm nor llvm-nm-18 is on PATH"
        )
      } else {
        const dir = path.join(buildDir, "c-symbols")
        fs.mkdirSync(dir, { recursive: true })
        const compileUnits = (sources, flags, sub) => {
          const outDir = path.join(dir, sub)
          fs.mkdirSync(outDir, { recursive: true })
          const objects = []
          for (const src of sources) {
            const obj = path.join(outDir, path.basename(src).replace(/\.(c|ll)$/, ".o"))
            const cc = spawnSync("clang", [...flags, "-c", src, "-o", obj], { cwd: root, encoding: "utf8" })
            if (cc.status !== 0) {
              return { objects, error: `could not compile ${src} with ${flags.join(" ")}:\n${cc.stderr}` }
            }
            objects.push(obj)
          }
          return { objects, error: null }
        }
        const runtimeBuilds = [
          ["the native runtime leaves undefined", runtimeObjects([])],
          ["the native runtime with -DNISH_THREADS leaves undefined", runtimeObjects(["-DNISH_THREADS=1"])],
          // `--debug-arena` links this runtime, so its `mprotect` and signal
          // handler are the runtime's C calls too.
          [
            "the native runtime with -DNISH_ARENA_DEBUG leaves undefined",
            runtimeObjects(["-DNISH_ARENA_DEBUG=1"]),
          ],
        ]
        if (WASI_SYSROOT === undefined) {
          skip(
            "c-symbols: no WASI sysroot (set WASI_SYSROOT): the wasm32-wasi runtime's undefined symbols are not read"
          )
        } else {
          runtimeBuilds.push([
            "the wasm32-wasi runtime leaves undefined",
            compileUnits(RUNTIME_C, ["--target=wasm32-wasi", `--sysroot=${WASI_SYSROOT}`, "-O2"], "wasi"),
          ])
        }
        for (const [label, built] of runtimeBuilds) {
          holds(label, built.error === null ? symbolsIn(["-u"], built.objects) : null, built.error, none)
        }
        const wasm = compileUnits(
          [path.join(root, "runtime", "runtime-wasm.c")],
          ["--target=wasm32", "-O2"],
          "wasm"
        )
        holds(
          "runtime-wasm.c leaves undefined",
          wasm.error === null ? symbolsIn(["-u"], wasm.objects) : null,
          wasm.error,
          none
        )
        holds(
          "runtime-wasm.c defines",
          wasm.error === null ? symbolsIn(["--defined-only", "-g"], wasm.objects) : null,
          wasm.error,
          none
        )
        // The threaded wasm32 runtime (WP89 §21): `--profile wasm-host
        // --threads` compiles runtime-wasm.c's locked heap with the pool's
        // units, so what they define or leave undefined is held to the list too.
        const wasmThreads = compileUnits(
          ["runtime-wasm.c", "runtime-parallel.c", "runtime-cross.c"].map((f) =>
            path.join(root, "runtime", f)
          ),
          [
            "--target=wasm32",
            "-O2",
            "-matomics",
            "-mbulk-memory",
            "-DNISH_WASM_HOST",
            "-DNISH_WASM_THREADS",
            "-DNISH_THREADS=1",
          ],
          "wasm-threads"
        )
        holds(
          "the threaded wasm32 runtime leaves undefined",
          wasmThreads.error === null ? symbolsIn(["-u"], wasmThreads.objects) : null,
          wasmThreads.error,
          none
        )
        holds(
          "the threaded wasm32 runtime defines",
          wasmThreads.error === null ? symbolsIn(["--defined-only", "-g"], wasmThreads.objects) : null,
          wasmThreads.error,
          none
        )
        // The shim calls the program's own exports by name; those are the
        // program's, and NL3037 already holds them to the same list.
        const nodeInclude = path.join(path.dirname(process.execPath), "..", "include", "node")
        if (!fs.existsSync(path.join(nodeInclude, "node_api.h"))) {
          skip(`c-symbols: no node_api.h beside node (${nodeInclude}): the N-API shim's symbols are not read`)
        } else {
          const napiDir = path.join(dir, "napi")
          fs.mkdirSync(napiDir, { recursive: true })
          const shim = path.join(napiDir, "shim.c")
          const gen = spawnNish(
            [
              path.join(root, "tests", "c-symbols", "napi.ts"),
              "-o",
              `${napiDir}${path.sep}`,
              "--emit-napi",
              shim,
            ],
            { cwd: root, encoding: "utf8" }
          )
          const built =
            gen.status === 0
              ? compileUnits(
                  [shim],
                  ["-O2", `-I${nodeInclude}`, `-I${path.join(root, "runtime")}`],
                  "napi-obj"
                )
              : { objects: [], error: `--emit-napi failed:\n${gen.stderr}` }
          holds(
            "the N-API shim leaves undefined",
            built.error === null ? symbolsIn(["-u"], built.objects) : null,
            built.error,
            new Set(["add", "scale", "greet", "total", "flag"])
          )
          // The shim of an addon whose exports wait calls more: what keeps it loaded, and the
          // work items of the `<name>Async` forms. Its exports are the ones its table names.
          const asyncShim = path.join(napiDir, "async-shim.c")
          const asyncGen = spawnNish(
            [
              path.join(root, "tests", "link", "napi_async_export", "later.ts"),
              "-o",
              `${napiDir}${path.sep}`,
              "--threads",
              "--emit-napi-async",
              asyncShim,
            ],
            { cwd: root, encoding: "utf8" }
          )
          const asyncBuilt =
            asyncGen.status === 0
              ? compileUnits(
                  [asyncShim],
                  ["-O2", "-DNISH_THREADS=1", `-I${nodeInclude}`, `-I${path.join(root, "runtime")}`],
                  "napi-async-obj"
                )
              : { objects: [], error: `--emit-napi-async failed:\n${asyncGen.stderr}` }
          holds(
            "the N-API shim of an addon that runs tasks leaves undefined",
            asyncBuilt.error === null ? symbolsIn(["-u"], asyncBuilt.objects) : null,
            asyncBuilt.error,
            new Set(
              asyncGen.status === 0
                ? [...fs.readFileSync(asyncShim, "utf8").matchAll(/^ {2}\{"(\w+)", nish_shim_sync_/gm)].map(
                    (m) => m[1]
                  )
                : []
            )
          )
        }
        // LLVM treats a function whose name and type are a C library function's
        // as that function, whatever its linkage, and folds or rewrites its calls:
        // a private `abs` was called as the C one. `TargetLibraryInfo` is the list
        // it recognises, and `llvm-tli-checker --dump-tli` prints it per target.
        // A name only C++ can spell (`??2@YAPAXI@Z`) is not one a program can
        // declare.
        if (LLVM_TLI === undefined) {
          check(
            "c-symbols: llvm-tli-checker is installed beside clang",
            false,
            "neither llvm-tli-checker nor llvm-tli-checker-18 is on PATH"
          )
        } else {
          for (const triple of [
            "x86_64-unknown-linux-gnu",
            "aarch64-unknown-linux-gnu",
            "x86_64-apple-darwin",
            "aarch64-apple-darwin",
            "wasm32-unknown-wasi",
          ]) {
            const tli = spawnSync(LLVM_TLI, ["--dump-tli", `--triple=${triple}`], { encoding: "utf8" })
            const names =
              tli.status === 0
                ? [...tli.stdout.matchAll(/^\s*available: '([^']+)'/gm)]
                    .map((m) => m[1])
                    .filter((n) => !n.startsWith("??"))
                : null
            holds(
              `LLVM recognises as a library function on ${triple}`,
              names !== null && names.length > 0 ? names : null,
              tli.status === 0 ? "llvm-tli-checker listed no available function" : tli.stderr,
              none
            )
          }
        }
        for (const probe of ["math", "lowered"]) {
          const probeDir = path.join(dir, probe)
          fs.mkdirSync(probeDir, { recursive: true })
          const probeTs = path.join(root, "tests", "c-symbols", `${probe}.ts`)
          const probeLl = path.join(probeDir, `${probe}.ll`)
          const probeIr = spawnNish([probeTs, "-o", probeLl], { cwd: root, encoding: "utf8" })
          for (const [level, flags] of [
            ["-O0", ["-O0"]],
            ["-Oz with LTO", ["-Oz", "-flto"]],
            ["-O3 with LTO", ["-O3", "-flto"]],
          ]) {
            const exe = path.join(probeDir, `${probe}${flags[0]}`)
            const link =
              probeIr.status === 0
                ? spawnSync(
                    "clang",
                    [
                      ...flags,
                      "-Wno-override-module",
                      probeLl,
                      ...RUNTIME_C.map((f) => path.join(root, f)),
                      "-lm",
                      "-fuse-ld=lld",
                      "-Wl,--save-temps",
                      "-o",
                      exe,
                    ],
                    { cwd: probeDir, encoding: "utf8" }
                  )
                : null
            let error = null
            if (probeIr.status !== 0) {
              error = probeIr.stderr
            } else if (link.status !== 0) {
              error = link.stderr
            }
            const objects = [exe]
            if (error === null && fs.existsSync(`${exe}.lto.o`)) {
              objects.push(`${exe}.lto.o`)
            }
            holds(
              `tests/c-symbols/${probe}.ts linked at ${level} leaves undefined`,
              error === null ? symbolsIn(["-u"], objects) : null,
              error,
              none
            )
          }
          // wasi-libc is linked statically under `--profile wasi`, so a reference
          // from one of its members to another binds to a program function of the
          // same name, and a definition beside a member's is a duplicate symbol.
          // The link is `scripts/build.sh`'s own, through a C compiler that adds
          // `--trace`, so the members are the ones that link really pulls in.
          if (WASI_SYSROOT !== undefined) {
            const traceDir = path.join(probeDir, "wasi-trace")
            fs.rmSync(traceDir, { recursive: true, force: true })
            fs.mkdirSync(traceDir, { recursive: true })
            const tracer = path.join(traceDir, "cc-trace")
            fs.writeFileSync(tracer, '#!/bin/sh\nexec clang "$@" -Wl,--trace\n', { mode: 0o755 })
            const ir = spawnNish([probeTs, "-o", `${traceDir}${path.sep}`, "--profile", "wasi"], {
              cwd: root,
              encoding: "utf8",
            })
            const lls =
              ir.status === 0
                ? fs
                    .readdirSync(traceDir)
                    .filter((f) => f.endsWith(".ll"))
                    .map((f) => path.join(traceDir, f))
                : []
            const link =
              ir.status === 0
                ? spawnSync(
                    "bash",
                    [
                      path.join(root, "scripts", "build.sh"),
                      ...lls,
                      path.join(root, "runtime", "runtime.c"),
                      "-o",
                      path.join(traceDir, "app.wasm"),
                      "--profile",
                      "wasi",
                    ],
                    { cwd: root, encoding: "utf8", env: { ...process.env, CC: tracer, WASI_SYSROOT } }
                  )
                : null
            let error = null
            let found = null
            if (ir.status !== 0) {
              error = `--profile wasi failed:\n${ir.stderr}`
            } else if (link.status !== 0) {
              error = `the traced wasi link failed:\n${link.stderr}`
            } else {
              const pulled = new Map()
              for (const m of `${link.stdout}${link.stderr}`.matchAll(/(\S+\.a)\(([^)]+)\)/g)) {
                if (!pulled.has(m[1])) {
                  pulled.set(m[1], new Set())
                }
                pulled.get(m[1]).add(m[2])
              }
              found = []
              for (const [archive, members] of pulled) {
                const nm = spawnSync(LLVM_NM, ["-A", archive], { encoding: "utf8", maxBuffer: 1 << 28 })
                for (const line of nm.stdout.split("\n")) {
                  const m = /^.*\.a:([^:]+):\s+(?:[0-9a-f]+\s+)?([A-Za-z])\s+(\S+)$/.exec(line)
                  if (m !== null && members.has(m[1]) && (m[2] === "U" || /[A-TV-Z]/.test(m[2]))) {
                    found.push(m[3])
                  }
                }
              }
              if (found.length === 0) {
                error = "the traced wasi link named no archive member"
                found = null
              }
            }
            holds(
              `the wasi-libc members a --profile wasi link of tests/c-symbols/${probe}.ts pulls in define or leave undefined`,
              found,
              error,
              none
            )
          }
          // wasm32-wasi: the `wasi` profile links at -Oz without LTO and strips
          // the module, so the program's own object is what holds its libcalls.
          if (WASI_SYSROOT !== undefined) {
            const wasiDir = path.join(probeDir, "wasi")
            fs.rmSync(wasiDir, { recursive: true, force: true })
            const wasiIr = spawnNish([probeTs, "-o", `${wasiDir}${path.sep}`, "--profile", "wasi"], {
              cwd: root,
              encoding: "utf8",
            })
            const built =
              wasiIr.status === 0
                ? compileUnits(
                    fs
                      .readdirSync(wasiDir)
                      .filter((f) => f.endsWith(".ll"))
                      .map((f) => path.join(wasiDir, f)),
                    ["--target=wasm32-wasi", `--sysroot=${WASI_SYSROOT}`, "-Oz", "-Wno-override-module"],
                    `${probe}-wasi-obj`
                  )
                : { objects: [], error: `--profile wasi failed:\n${wasiIr.stderr}` }
            holds(
              `tests/c-symbols/${probe}.ts compiled for wasm32-wasi leaves undefined`,
              built.error === null ? symbolsIn(["-u"], built.objects) : null,
              built.error,
              none
            )
          }
        }
      }
      // #651: the libm names C23 declares are reserved whether or not the LLVM
      // that runs here recognises them, so a private one is spelled apart and an
      // exported one is refused, in each precision and for `<complex.h>` and the
      // narrowing functions too. `tests/c-symbols/libm.ts` pins the spelling and
      // runs natively with each function's own result.
      const libmDir = path.join(buildDir, "c-symbols", "libm")
      fs.rmSync(libmDir, { recursive: true, force: true })
      fs.mkdirSync(libmDir, { recursive: true })
      const libmLl = path.join(libmDir, "libm.ll")
      const libmIr = spawnNish([path.join(root, "tests", "c-symbols", "libm.ts"), "-o", libmLl], {
        cwd: root,
        encoding: "utf8",
      })
      const libmText = libmIr.status === 0 ? fs.readFileSync(libmLl, "utf8") : ""
      check(
        "c-symbols: a private function named after a C23 libm function LLVM 18 does not know is spelled apart",
        libmIr.status === 0 &&
          ["tgamma", "erf", "ilogb", "fmaximum_num"].every(
            (name) => libmText.includes(`@${name}$(`) && !libmText.includes(`@${name}(`)
          ) &&
          libmText.includes("@lerp(") &&
          !libmText.includes("@lerp$("),
        libmIr.status === 0 ? libmText : libmIr.stderr
      )
      if (!HAS_CLANG) {
        skip("c-symbols: tests/c-symbols/libm.ts is linked with clang, and clang is missing")
      } else {
        const libmExe = path.join(libmDir, "libm")
        const libmLink =
          libmIr.status === 0
            ? spawnSync(
                "clang",
                [
                  "-O2",
                  "-Wno-override-module",
                  libmLl,
                  ...RUNTIME_C.map((f) => path.join(root, f)),
                  "-lm",
                  "-o",
                  libmExe,
                ],
                { cwd: libmDir, encoding: "utf8" }
              )
            : null
        const libmRun = libmLink?.status === 0 ? spawnSync(libmExe, [], { encoding: "utf8" }) : null
        check(
          "c-symbols: tests/c-symbols/libm.ts runs natively with each function's own result",
          libmRun?.status === 0 && libmRun.stdout === "10.5 -9 24 3 12\n",
          libmRun !== null ? shown(libmRun) : (libmLink?.stderr ?? libmIr.stderr)
        )
      }
      for (const [name, type] of [
        ["tgamma", "f64"],
        ["erff", "f32"],
        ["ilogbl", "f64"],
        ["fminimum_num", "f64"],
        ["dsqrtl", "f64"],
        ["cexp", "f64"],
      ]) {
        const file = path.join(libmDir, `export_${name}.ts`)
        fs.writeFileSync(
          file,
          `export const ${name} = (x: ${type}): ${type} => x;\n\nexport const main = (): i32 => toI32(${name}(1));\n`
        )
        const r = spawnNish([file, "-o", path.join(libmDir, `export_${name}.ll`)], {
          cwd: root,
          encoding: "utf8",
        })
        check(
          `c-symbols: an exported \`${name}\` is refused as the C library's (NL3037)`,
          r.status === 1 && r.stderr.includes(`\`${name}\` is the C library's \`${name}\``),
          shown(r)
        )
      }
    }
  }
}

export const sizeBudgetsSections = () => {
  if (dealtHere("sizeBudgets")) {
    if (!only || "wasm-size".includes(only)) {
      // The ceilings are bytes clang 18 wrote on linux-x64, like the runtime's.
      const host = `${process.platform}-${process.arch}`
      const why =
        wasmHostTools() ??
        (host === "linux-x64"
          ? null
          : `wasm-size: measured on linux-x64 and this host is ${host}; a byte-exact ceiling is a fact about one compiler`)
      if (why !== null) {
        skip(why)
      } else {
        const dir = path.join(buildDir, "wasm-size")
        fs.mkdirSync(dir, { recursive: true })
        const sizes = (file) => {
          const bytes = fs.readFileSync(file)
          return [
            bytes.length,
            zlib.gzipSync(bytes, { level: 9 }).length,
            zlib.brotliCompressSync(bytes).length,
          ]
        }
        const link = (inputs, flags, env) =>
          spawnSync("bash", ["scripts/build.sh", ...inputs, ...flags], { cwd: root, encoding: "utf8", env })
        // binaryen's wasm-opt changes the bytes, and clang 18 runs it itself after an optimising
        // link wherever it finds one (#1257). The ceilings and digests are of the module a
        // machine without it links, which NISH_WASM_OPT=0 pins. A stand-in wasm-opt first on
        // PATH logs each call and appends a custom section, so a pinned build it reached shows.
        const stubBin = path.join(dir, "stub-bin")
        const stubLog = path.join(dir, "wasm-opt.log")
        fs.mkdirSync(stubBin, { recursive: true })
        fs.writeFileSync(
          path.join(stubBin, "wasm-opt"),
          [
            "#!/usr/bin/env bash",
            'printf \'%s\\n\' "$*" >> "$WASM_OPT_STUB_LOG"',
            "in= out=",
            'while [ $# -gt 0 ]; do case "$1" in -o) out=$2; shift 2 ;; -*) shift ;; *) in=$1; shift ;; esac; done',
            '[ "$in" = "$out" ] || cp "$in" "$out"',
            // A custom section named "stub": id 0, 5 bytes, a 4-byte name.
            "printf '\\0\\5\\4stub' >> \"$out\"",
            "",
          ].join("\n"),
          { mode: 0o755 }
        )
        const stubbed = (pinned) => ({
          ...process.env,
          PATH: `${stubBin}${path.delimiter}${process.env.PATH}`,
          WASM_OPT_STUB_LOG: stubLog,
          ...(pinned ? { NISH_WASM_OPT: "0" } : {}),
        })
        const stubCalls = () =>
          fs.existsSync(stubLog) ? fs.readFileSync(stubLog, "utf8").split("\n").filter(Boolean) : []
        // A directory of symlinks to everything in `from` but what `skip` names; false
        // when `from` cannot be listed (searchable but not readable), with no mirror made.
        const mirror = (from, to, skips) => {
          const source = path.resolve(from)
          let names
          try {
            names = fs.readdirSync(source)
          } catch {
            return false
          }
          fs.rmSync(to, { recursive: true, force: true })
          fs.mkdirSync(to, { recursive: true })
          for (const name of names) {
            if (!skips.includes(name)) {
              fs.symlinkSync(path.join(source, name), path.join(to, name))
            }
          }
          return true
        }
        // PATH with no wasm-opt on it, for the `--profile wasm` link, which has no switch.
        // A directory holding one is swapped for a mirror without it, never dropped: apt's
        // binaryen puts wasm-opt in /usr/bin beside bash and clang (#1257). clang still
        // finds one beside its own binary, which `-###` shows. A directory that cannot be
        // listed cannot be mirrored, and is dropped.
        let hidden = 0
        const withoutWasmOpt = (searchPath) =>
          String(searchPath)
            .split(path.delimiter)
            .map((d) => {
              if (!fs.existsSync(path.join(d, "wasm-opt"))) {
                return d
              }
              const to = path.join(dir, "no-wasm-opt", String(hidden++))
              return mirror(d, to, ["wasm-opt"]) ? to : null
            })
            .filter((d) => d !== null)
            .join(path.delimiter)
        const bare = { ...process.env, PATH: withoutWasmOpt(process.env.PATH) }
        delete bare.NISH_WASM_OPT
        // The flags are scripts/build.sh's `wasm_compile` and `--no-entry`, so the probe
        // asks the driver the link asks.
        const clangFindsWasmOpt = (ll) =>
          /wasm-opt"/.test(
            spawnSync(
              process.env.CC || "clang",
              [
                "-Wno-override-module",
                "--target=wasm32-unknown-unknown",
                "-Oz",
                "-nostdlib",
                "-mbulk-memory",
                "-Wl,--no-entry",
                ll,
                "-o",
                "x.wasm",
                "-###",
              ],
              { encoding: "utf8", env: bare }
            ).stderr
          )
        // A module whose string or array exports are all ones the loader skips passes no value
        // to the page, so it is held to the page ceiling, 1,024 bytes as the owner set it (#1953),
        // with runtime-wasm.c named and without. The compiler must ask the loader's own rule
        // (`wasmSkipReason`) for that: a signature only one of them counts links the crossing
        // runtime for nothing. `plain` is the export the loader does carry. `skip-class-new`
        // allocates, so in either mode it links only with runtime-wasm.c, which holds the arena.
        const point = "export class Point {\n  x: i32\n  constructor(x: i32) {\n    this.x = x\n  }\n}\n"
        for (const [stem, what, source, allocates = false] of [
          [
            "skip-class-in",
            "a class parameter beside an array",
            `${point}export const shift = (p: Point, xs: i32[]): i32 => (xs.length > 0 ? xs[0] : p.x)\n`,
          ],
          [
            "skip-class-out",
            "a class result",
            `${point}export const wrap = (xs: i32[], p: Point, q: Point): Point => (xs.length > 0 ? p : q)\n`,
          ],
          [
            "skip-class-new",
            "a new class result",
            `${point}export const wrap = (xs: i32[]): Point => new Point(xs.length)\n`,
            true,
          ],
          [
            "skip-null-array",
            "a `T[] | null` result",
            "export const pick = (xs: i32[]): i32[] | null => (xs.length > 0 ? xs : null)\n",
          ],
          [
            "skip-null-string",
            "a `string | null` parameter beside an array",
            "export const named = (xs: i32[], s: string | null): i32 => (s === null ? xs.length : s.length)\n",
          ],
          [
            "skip-callback",
            "a callback parameter beside an array",
            "export const apply = (xs: i32[], f: (n: i32) => i32): i32 => f(xs.length)\n",
          ],
        ]) {
          const at = (name) => path.join(dir, `${stem}${name}`)
          fs.writeFileSync(at(".ts"), `export const plain = (n: i32): i32 => n\n${source}`)
          const compiled = ["1", "2"].map((m) =>
            spawnNish(
              [
                at(".ts"),
                "--target",
                "wasm32",
                "--memories",
                m,
                "--emit-dts",
                at(`.${m}.d.ts`),
                "-o",
                at(`.${m}.ll`),
              ],
              { cwd: root, encoding: "utf8", timeout: 120000 }
            )
          )
          const failed = compiled.find((r) => r.status !== 0)
          for (const [how, named] of [
            ["named", ["runtime/runtime-wasm.c"]],
            ...(allocates ? [] : [["not named", []]]),
          ]) {
            const linked =
              failed === undefined
                ? ["1", "2"].map((m) =>
                    link(
                      [at(`.${m}.ll`), ...named],
                      ["-o", at(`.${m}.wasm`), "--profile", "wasm-host", "--memories", m],
                      stubbed(true)
                    )
                  )
                : [failed]
            const bad = linked.find((r) => r.status !== 0)
            const [one, two] =
              bad === undefined
                ? ["1", "2"].map((m) => fs.readFileSync(at(`.${m}.wasm`)))
                : [Buffer.alloc(0), Buffer.alloc(0)]
            const names =
              bad === undefined
                ? WebAssembly.Module.exports(new WebAssembly.Module(two)).map((e) => e.name)
                : []
            // The loader's side: it writes `plain` and not the skipped export.
            const loader = bad === undefined ? fs.readFileSync(at(".2.mjs"), "utf8") : ""
            const skips = /\bplain\b/.test(loader) && !/\b(?:shift|wrap|pick|named|apply)\b/.test(loader)
            check(
              `wasm-size: a module whose only array export has ${what} grows ${two.length - one.length} bytes over its one-memory ${one.length}, runtime-wasm.c ${how}, at most 1024`,
              bad === undefined &&
                skips &&
                names.includes("nish_memory_bytes") &&
                !names.includes("nish_exchange") &&
                two.length - one.length <= 1024,
              bad === undefined ? `loader skips it: ${skips}\nexports: ${names.join(", ")}` : shown(bad)
            )
          }
        }
        let checkedSwitch = false
        for (const {
          src,
          runtime,
          host: hostModule,
          modules: several = false,
          memory,
          crosses,
          ...ceilings
        } of WASM_HOST_SIZE_BUDGETS) {
          const stem = path.basename(src, ".ts")
          // The directory outlives a run: a sidecar an older build left must not pass for this one's.
          fs.rmSync(path.join(dir, `${stem}.wasm.sites.json`), { force: true })
          fs.rmSync(stubLog, { force: true })
          // A row with a host module (examples/wasm-arena) or `modules` is a program of
          // several modules: one .ll each, linked together as build.mjs links them.
          const hostArgs = hostModule === undefined ? [] : ["--host", hostModule]
          const lls = several || hostModule !== undefined ? path.join(dir, `${stem}-ll`) : null
          if (lls !== null) {
            fs.rmSync(lls, { recursive: true, force: true })
          }
          const compiled =
            lls === null
              ? null
              : spawnNish(
                  [
                    src,
                    "--target",
                    "wasm32",
                    "--memories",
                    "1",
                    ...hostArgs,
                    "--emit-dts",
                    path.join(dir, `${stem}.d.ts`),
                    "-o",
                    `${lls}/`,
                  ],
                  { cwd: root, encoding: "utf8", timeout: 120000 }
                )
          const compiledTo = compiled?.status === 0 ? lls : null
          // The ceilings and main's digests are of the one-memory module (the Safari
          // fallback), which --memories 1 keeps; the two-memory default's own cost is
          // held against WASM_TWO_MEMORY_OVERHEAD below.
          const ll = lls === null ? wasmHostCompile(dir, stem, ["--memories", "1"]) : compiledTo
          const modules = (from) =>
            fs
              .readdirSync(from)
              .filter((f) => f.endsWith(".ll"))
              .sort()
              .map((f) => path.join(from, f))
          const written = () => (lls === null ? [ll] : modules(lls))
          const sources = ll === null ? [] : written()
          const inputs = runtime ? [...sources, "runtime/runtime-wasm.c"] : sources
          // A row with `memory` links with `--memory`, as the page it measures ships.
          const memoryFlags = memory === undefined ? [] : ["--memory", String(memory)]
          const hostFlags = (name) => [
            "-o",
            path.join(dir, name),
            "--profile",
            "wasm-host",
            "--memories",
            "1",
            ...memoryFlags,
          ]
          const built =
            ll === null
              ? null
              : link(
                  inputs,
                  [...hostFlags(`${stem}.wasm`), "--inline", path.join(dir, `${stem}.bytes.mjs`)],
                  stubbed(true)
                )
          if (built?.status !== 0) {
            check(
              `wasm-size: ${src} builds under --profile wasm-host`,
              false,
              built === null ? "compile failed" : shown(built)
            )
            continue
          }
          check(
            `wasm-size: ${src} under NISH_WASM_OPT=0 runs no wasm-opt, though one is on PATH`,
            stubCalls().length === 0 && /no wasm-opt, NISH_WASM_OPT=0/.test(built.stdout),
            `wasm-opt calls:\n${stubCalls().join("\n")}\n${shown(built)}`
          )
          for (const [part, file] of [
            ["wasm", `${stem}.wasm`],
            ["loader", `${stem}.mjs`],
            ["inline", `${stem}.bytes.mjs`],
          ]) {
            const measured = sizes(path.join(dir, file))
            const ceiling = ceilings[part]
            check(
              `wasm-size: ${file} is ${measured.join(" / ")}, at most ${ceiling.join(" / ")} bytes raw / gzip -9 / brotli`,
              measured.every((n, i) => n <= ceiling[i]),
              "shrink it, or raise WASM_HOST_SIZE_BUDGETS in tests/runtime-budgets.js with the measurement and why"
            )
          }
          // The same program under the two-memory default (WP59 S3): compiled and linked
          // with no --memories, it is the one-memory module and at most
          // WASM_TWO_MEMORY_OVERHEAD raw bytes more, or WASM_TWO_MEMORY_PAGE_OVERHEAD
          // for a module that crosses no value.
          {
            const twoDir = path.join(dir, `${stem}-two`)
            fs.rmSync(twoDir, { recursive: true, force: true })
            fs.mkdirSync(twoDir, { recursive: true })
            const twoCompiled = spawnNish(
              [
                src,
                "--target",
                "wasm32",
                ...hostArgs,
                "--emit-dts",
                path.join(twoDir, `${stem}.d.ts`),
                "-o",
                `${twoDir}/out/`,
              ],
              { cwd: root, encoding: "utf8", timeout: 120000 }
            )
            const twoInputs =
              twoCompiled.status === 0
                ? [...modules(path.join(twoDir, "out")), ...(runtime ? ["runtime/runtime-wasm.c"] : [])]
                : []
            const twoWasm = path.join(twoDir, `${stem}.wasm`)
            const twoLinked =
              twoCompiled.status === 0
                ? link(
                    twoInputs,
                    [
                      "-o",
                      twoWasm,
                      "--profile",
                      "wasm-host",
                      ...memoryFlags,
                      "--inline",
                      path.join(twoDir, `${stem}.bytes.mjs`),
                    ],
                    stubbed(true)
                  )
                : twoCompiled
            // nish_memory_bytes is exported by a two-memory link only (scripts/build.sh).
            const twoExports =
              twoLinked.status === 0
                ? WebAssembly.Module.exports(new WebAssembly.Module(fs.readFileSync(twoWasm))).map(
                    (e) => e.name
                  )
                : []
            const twoMemories = twoExports.includes("nish_memory_bytes")
            const [ceilingName, overhead] = crosses
              ? ["WASM_TWO_MEMORY_OVERHEAD", WASM_TWO_MEMORY_OVERHEAD]
              : ["WASM_TWO_MEMORY_PAGE_OVERHEAD", WASM_TWO_MEMORY_PAGE_OVERHEAD]
            const oneBytes = fs.readFileSync(path.join(dir, `${stem}.wasm`))
            const one = oneBytes.length
            const two = twoLinked.status === 0 ? fs.statSync(twoWasm).size : -1
            const withinOverhead = (bytes) => twoMemories && bytes - one <= overhead
            check(
              `wasm-size: ${src} under the two-memory default is two memories and ${two - one} bytes over its one-memory ${one}, at most ${overhead}`,
              withinOverhead(two),
              twoLinked.status === 0
                ? `exports nish_memory_bytes: ${twoMemories}; shrink it to fit ${ceilingName}, which the owner set on #1953 (tests/runtime-budgets.js)`
                : shown(twoLinked)
            )
            // The limits the owner set on #1953, written out here so that raising the
            // constant fails: one byte past the limit must be refused, and exactly the
            // limit accepted. The one-memory module is what is padded, so that a two-memory
            // one close under its limit leaves no room too small for a custom section.
            if (twoMemories) {
              const limit = crosses ? 2200 : 1024
              // `total` bytes of custom section: id 0, its size as a three-byte LEB128,
              // a one-byte name length, the name "pad", then zeros.
              const padded = (total) => {
                const n = total - 4
                const head = Buffer.from([
                  0,
                  (n & 0x7f) | 0x80,
                  ((n >>> 7) & 0x7f) | 0x80,
                  n >>> 14,
                  3,
                  ...Buffer.from("pad"),
                ])
                return Buffer.concat([oneBytes, head, Buffer.alloc(total - head.length)])
              }
              const [atLimit, past] = [padded(limit), padded(limit + 1)]
              check(
                `wasm-size: ${src} padded to ${atLimit.length - one} bytes over its one-memory build passes the ${ceilingName} ceiling, and to ${past.length - one} fails it`,
                WebAssembly.validate(atLimit) &&
                  WebAssembly.validate(past) &&
                  withinOverhead(atLimit.length) &&
                  !withinOverhead(past.length),
                `one-memory ${one}, limit ${limit}, ${ceilingName} ${overhead}`
              )
            }
            // The default build is what a page ships, so its three files have ceilings of
            // their own (the row's `two`), as the --memories 1 fallback's have above.
            for (const [part, file] of [
              ["wasm", `${stem}.wasm`],
              ["loader", `${stem}.mjs`],
              ["inline", `${stem}.bytes.mjs`],
            ]) {
              const at = path.join(twoDir, file)
              const measured =
                twoLinked.status === 0 && fs.existsSync(at)
                  ? sizes(at)
                  : [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY]
              const ceiling = ceilings.two[part]
              check(
                `wasm-size: ${file} under the two-memory default is ${measured.join(" / ")}, at most ${ceiling.join(" / ")} bytes raw / gzip -9 / brotli`,
                measured.every((n, i) => n <= ceiling[i]),
                twoLinked.status === 0
                  ? "shrink it, or raise the row's `two` in WASM_HOST_SIZE_BUDGETS (tests/runtime-budgets.js) with the measurement and why"
                  : shown(twoLinked)
              )
            }
          }
          if (lls !== null) {
            // The plain-bytes and no-imports checks below are of a program of one module.
            continue
          }
          const bareLinks = !clangFindsWasmOpt(ll)
          if (!checkedSwitch) {
            // The switch's two sides, on the first row: unset, the stand-in runs and is asked
            // to drop target_features; with no wasm-opt at all, the bytes are the pinned ones.
            checkedSwitch = true
            fs.rmSync(stubLog, { force: true })
            const opt = link(inputs, hostFlags(`${stem}.stub.wasm`), stubbed(false))
            check(
              `wasm-size: ${src} without NISH_WASM_OPT runs the wasm-opt on PATH with --strip-target-features`,
              opt.status === 0 &&
                stubCalls().some((call) => /^-Oz .*--strip-target-features /.test(call)) &&
                /, wasm-opt -Oz\)/.test(opt.stdout),
              `wasm-opt calls:\n${stubCalls().join("\n")}\n${shown(opt)}`
            )
            if (bareLinks) {
              const none = link(inputs, hostFlags(`${stem}.none.wasm`), bare)
              const same =
                none.status === 0 &&
                Buffer.compare(
                  fs.readFileSync(path.join(dir, `${stem}.none.wasm`)),
                  fs.readFileSync(path.join(dir, `${stem}.wasm`))
                ) === 0
              check(
                `wasm-size: ${src} with no wasm-opt installed links the NISH_WASM_OPT=0 bytes`,
                same && /, no wasm-opt\)/.test(none.stdout),
                shown(none)
              )
              // The layout of #1257: wasm-opt in the directory that also holds bash. Each
              // PATH directory with a bash (Homebrew adds a second) becomes a mirror with the
              // stand-in beside it; the hidden PATH keeps their other tools, so the link runs.
              let shares = 0
              const sharedPath = String(process.env.PATH)
                .split(path.delimiter)
                .map((d) => {
                  if (!fs.existsSync(path.join(d, "bash"))) {
                    return d
                  }
                  const shared = path.join(dir, "shared-bin", String(shares++))
                  if (!mirror(d, shared, ["wasm-opt"])) {
                    return d
                  }
                  fs.copyFileSync(path.join(stubBin, "wasm-opt"), path.join(shared, "wasm-opt"))
                  return shared
                })
              const hiddenEnv = {
                ...bare,
                PATH: withoutWasmOpt(sharedPath.join(path.delimiter)),
                WASM_OPT_STUB_LOG: stubLog,
              }
              fs.rmSync(stubLog, { force: true })
              const beside = link(inputs, hostFlags(`${stem}.beside.wasm`), hiddenEnv)
              check(
                `wasm-size: a wasm-opt hidden from the directory it shares with bash leaves that directory's tools on PATH`,
                beside.status === 0 && stubCalls().length === 0 && /, no wasm-opt\)/.test(beside.stdout),
                `wasm-opt calls:\n${stubCalls().join("\n")}\n${shown(beside)}`
              )
            } else {
              skip("wasm-size: clang finds a wasm-opt beside itself, so no build here links without one")
            }
          }
          // A program with no module storage and no host module gets main's bytes.
          const digests = WASM_PLAIN_DIGESTS.find((row) => row.src === src)
          const digest = (file) =>
            fs.existsSync(path.join(dir, file))
              ? crypto
                  .createHash("sha256")
                  .update(fs.readFileSync(path.join(dir, file)))
                  .digest("hex")
              : "missing"
          const got = {
            dts: digest(`${stem}.d.ts`),
            loader: digest(`${stem}.mjs`),
            host: digest(`${stem}.wasm`),
          }
          if (bareLinks) {
            const plain = link(
              inputs,
              ["-o", path.join(dir, `${stem}.plain.wasm`), "--profile", "wasm"],
              bare
            )
            got.wasm = plain.status === 0 ? digest(`${stem}.plain.wasm`) : shown(plain)
          } else {
            skip(
              `wasm-size: ${stem}.plain.wasm: clang finds a wasm-opt beside itself and --profile wasm has no switch`
            )
          }
          const moved = Object.keys(got).filter((part) => got[part] !== digests[part])
          check(
            `wasm-size: ${src}'s .d.ts, loader${bareLinks ? ", --profile wasm" : ""} and --profile wasm-host .wasm are main's bytes`,
            moved.length === 0,
            `${moved.map((part) => `${part}: ${got[part]}`).join("\n")}\n(WASM_PLAIN_DIGESTS in tests/runtime-budgets.js)`
          )
          const imported = WebAssembly.Module.imports(
            new WebAssembly.Module(fs.readFileSync(path.join(dir, `${stem}.wasm`)))
          )
          const sidecar = fs.existsSync(path.join(dir, `${stem}.wasm.sites.json`))
          check(
            `wasm-size: ${stem}.wasm under --profile wasm-host imports nothing and writes no sites sidecar`,
            imported.length === 0 && !sidecar,
            `imports: ${JSON.stringify(imported)}; sidecar: ${sidecar}`
          )
        }
        // The mirrors are symlinks into system directories; none outlives the run.
        for (const mirrors of ["no-wasm-opt", "shared-bin"]) {
          fs.rmSync(path.join(dir, mirrors), { recursive: true, force: true })
        }
      }
    }

    // ---- WP7: the runtime .text budgets ------------------------------------------------
    /** Why a runtime half's `.text*` budget check failed: the compile, the measurement, or the size. */
    const sizeFailure = (cc, sz, sections, total, breakdown, budget, constant) => {
      if (cc.status !== 0) {
        return String(cc.stderr)
      }
      if (sections.length === 0) {
        return `size -A printed no .text section:\n${sz.stdout}${sz.stderr}`
      }
      return (
        `measured ${total} bytes (${breakdown}), budget ${budget}, ` +
        `over by ${total - budget}.\n` +
        `Shrink the addition, or raise ${constant} in tests/runtime-budgets.js and add the ` +
        "measured row to docs/wp7-runtime.md saying why it moved."
      )
    }

    /**
     * Where scripts/size-report.sh's runtime rows (its plain table) disagree with the
     * gate's table: a unit or configuration it leaves out or prints twice, a row the gate
     * does not measure, a ceiling or constant other than the gate's, or -- when `measured`
     * holds the gate's own totals by label -- a different number of bytes. Empty when the
     * report shows a reader exactly what the gate applies.
     */
    const sizeReportDisagreements = (report, budgets, measured) => {
      const unitKey = (src, flags) => `${src} ${flags}`.trim()
      const entryKey = (entry) =>
        unitKey(
          `${entry.src}${entry.baseline === null ? "" : ` less ${entry.baseline}`}`,
          entry.flags.join(" ")
        )
      const rowPattern =
        /^(.*?)\s+(\d+)\s+clang -Oz (?:(.*) )?-c (\S+) && size -A \(\.text\*(?:, less the same for (\S+))?; budget (\d+), (\w+)\)$/
      const rows = report
        .split("\n")
        .map((line) => rowPattern.exec(line))
        .filter((m) => m !== null)
        .map(([, , bytes, flags, src, baseline, budget, constant]) => ({
          key: unitKey(`${src}${baseline === undefined ? "" : ` less ${baseline}`}`, flags ?? ""),
          bytes: Number(bytes),
          budget: Number(budget),
          constant,
        }))
      const problems = []
      for (const entry of budgets) {
        const label = budgetLabel(entry)
        const key = entryKey(entry)
        const found = rows.filter((r) => r.key === key)
        if (found.length !== 1) {
          problems.push(`${label}: the report prints ${found.length} rows for it, not 1`)
          continue
        }
        const [row] = found
        if (row.budget !== entry.budget || row.constant !== entry.constant) {
          problems.push(
            `${label}: the report says budget ${row.budget} (${row.constant}), ` +
              `the gate applies ${entry.budget} (${entry.constant})`
          )
        }
        if (measured.has(label) && row.bytes !== measured.get(label)) {
          problems.push(`${label}: the report measured ${row.bytes} bytes, the gate ${measured.get(label)}`)
        }
      }
      const keys = new Set(budgets.map(entryKey))
      for (const row of rows.filter((r) => !keys.has(r.key))) {
        problems.push(`${row.key}: the report has a row the gate does not measure`)
      }
      return problems
    }

    // The C runtime is linked into every native binary, so its machine code is a cost every
    // program that touches the runtime pays. The budget was a row in docs/wp7-runtime.md and
    // a reviewer's memory until this check, which is why nobody noticed the tree drift from
    // the 2,544 bytes WP14 D4 recorded to 4,154 -- a review rule cannot see a number that no
    // run prints.
    //
    // The metric is the sum of every `.text*` section rather than the single `.text` line
    // wp7 quoted, because that sum is what a linked binary pays: `clang -Oz` puts cold code
    // in `.text.unlikely.`, so a ceiling on `.text` alone can also be met by moving code
    // into another section instead of by making it smaller. The two other numbers in that
    // table are history rather than limits -- source bytes mostly measure comments, and the
    // `text` column of plain `size` adds the read-only constants and the `.eh_frame` unwind
    // tables that the size build profile strips.
    //
    // There are two budgets because there are two translation units, and they grow for
    // unrelated reasons. `runtime.c` is the core every program touches whatever it does --
    // the arena, strings, arrays, number formatting, the panics -- and that is a closed set,
    // so its ceiling should come down over time and never up. `runtime-os.c` is the syscall
    // wrappers, and that surface grows whenever the language reaches further into the
    // operating system: three builtins (`readdirSync`, `spawnSyncTo`, `monotonicNanos`) took
    // the single old budget from 4,096 to 4,864 and moved the number a reader saw for "the
    // runtime" for a reason that had nothing to do with the arena or the strings. Section GC
    // already meant a program calling none of them paid nothing; now the measurement says so
    // too. One gate, two constants, two reasons.
    //
    // The ceilings themselves, with each one's measurement history, are in
    // tests/runtime-budgets.js, which scripts/size-report.sh reads too.
    if (!only || "runtime-budget".includes(only) || "wp7".includes(only)) {
      // A byte-exact ceiling is a fact about one target and one compiler, not about the
      // source, so everywhere else the honest answer is a counted skip rather than a number
      // that would fail for the wrong reason.
      const budgetSkip = () => {
        const host = `${process.platform}-${process.arch}`
        if (host !== "linux-x64") {
          return (
            `runtime .text budgets: measured on linux-x64 and this host is ${host}; ` +
            "a byte-exact ceiling is a fact about one target and one compiler version"
          )
        }
        if (!has("size")) {
          return "size (binutils or llvm) not installed: the runtime .text budgets are not measured"
        }
        return null
      }
      const reason = budgetSkip()
      if (reason !== null) {
        skip(reason)
      } else {
        // The SQLite row compiles with build.sh's options; a list that drifted from them
        // would measure a build no program links. THREADSAFE is build.sh's default, 0.
        const buildSh = fs.readFileSync(path.join(root, "scripts/build.sh"), "utf8")
        const sqliteLoop = /^for d in (-DSQLITE_[^;]*); do$/ms.exec(buildSh)?.[1] ?? ""
        const buildDefines = sqliteLoop
          .split(/[\s\\]+/)
          .filter((word) => word !== "")
          .map((word) => word.replace(/^"|"$/g, "").replace("$sqlite_threadsafe", "0"))
        check(
          "runtime budgets: the nish-sqlite.c row compiles with scripts/build.sh's SQLite options",
          buildDefines.join(" ") === SQLITE_BUILD_DEFINES.join(" "),
          `build.sh: ${buildDefines.join(" ")}\nSQLITE_BUILD_DEFINES: ${SQLITE_BUILD_DEFINES.join(" ")}`
        )
        const measured = new Map()
        for (const entry of RUNTIME_BUDGETS) {
          const { src, budget, constant, flags, baseline } = entry
          const label = budgetLabel(entry)
          // One object per configuration: `-DNISH_ARENA_RANGE=1 -DNISH_THREADS=1` is
          // `_arena_range_threads`. A row over a baseline has build.sh's flags, the same for
          // both compiles, and its objects are named for the two files.
          const objOf = (file) => {
            const suffix =
              baseline === null
                ? flags.map((flag) => `_${flag.replace(/^-DNISH_|=1$/g, "").toLowerCase()}`).join("")
                : "_build_defines"
            return path.join(buildDir, `${path.basename(file).replace(/\.c$/, "")}${suffix}_budget.o`)
          }
          // `size -A` prints one `<section> <size> <addr>` row per section; every row whose
          // name starts with `.text` counts, whatever clang decided to call it.
          const measure = (file) => {
            const obj = objOf(file)
            const cc = spawnSync("clang", ["-Oz", ...flags, "-c", file, "-o", obj], { cwd: root })
            const sz = cc.status === 0 ? spawnSync("size", ["-A", obj]) : null
            const sections = String(sz?.stdout ?? "")
              .split("\n")
              .map((line) => line.trim().split(/\s+/))
              .filter((row) => row[0].startsWith(".text") && /^\d+$/.test(row[1] ?? ""))
              .map((row) => [row[0], Number(row[1])])
            return { cc, sz, sections, total: sections.reduce((sum, [, bytes]) => sum + bytes, 0) }
          }
          const unit = measure(src)
          // The adapter includes the amalgamation, so its own bytes are the unit's less
          // SQLite's, compiled alone with the same options.
          const base = baseline === null || unit.cc.status !== 0 ? null : measure(baseline)
          const failed = base !== null && (base.cc.status !== 0 || base.sections.length === 0) ? base : unit
          const { cc, sz } = failed
          const sections = failed.sections
          const total = unit.total - (base?.total ?? 0)
          const breakdown =
            sections.map(([section, bytes]) => `${section} ${bytes}`).join(" + ") +
            (base === null ? "" : `, less ${base.total} for ${baseline}`)
          if (cc.status === 0 && sections.length > 0) {
            measured.set(label, total)
          }
          check(
            `${label}: .text* at -Oz fits the ${budget} byte budget`,
            cc.status === 0 && sections.length > 0 && total <= budget,
            sizeFailure(cc, sz, sections, total, breakdown, budget, constant)
          )
        }

        // The threaded wasm32 runtime a `--profile wasm-host --threads` page links (WP89
        // S19b): a wasm object has no `.text`, so its code is the `CODE` section `llvm-size`
        // reads. The flags are build.sh's, and a drift from them would measure a build no
        // page links. The optimisation level is `wasm_level`'s default (`--opt speed` moves
        // it), so its token reads as the value build.sh first gives it.
        const wasmLevel = /^\s*wasm_level=\(([^)]*)\)$/m.exec(buildSh)?.[1].split(/\s+/) ?? []
        const wasmCompile = (/^\s*wasm_compile=\(([^)]*)\)$/m.exec(buildSh)?.[1].split(/\s+/) ?? []).flatMap(
          (flag) => (flag === '"${wasm_level[@]}"' ? wasmLevel : [flag])
        )
        const wasmThreadsFlags = [
          ...wasmCompile,
          ...(/if \[ "\$wasm_threads" = 1 \]; then wasm_compile\+=\(([^)]*)\); fi/
            .exec(buildSh)?.[1]
            .split(/\s+/) ?? []),
        ]
        const wanted = WASM_THREADS_CODE_FLAGS.filter(
          (flag) => !["-DNISH_WASM_HOST", "-DNISH_THREADS=1", "-ftls-model=initial-exec"].includes(flag)
        )
        check(
          "runtime budgets: the threaded wasm32 rows compile with scripts/build.sh's wasm flags",
          wanted.every((flag) => wasmThreadsFlags.includes(flag)) &&
            /host_define=\(-DNISH_WASM_HOST\)/.test(buildSh) &&
            /tls=\(-DNISH_THREADS=1 -ftls-model=initial-exec\)/.test(buildSh),
          `build.sh: ${wasmThreadsFlags.join(" ")}\nWASM_THREADS_CODE_FLAGS: ${WASM_THREADS_CODE_FLAGS.join(" ")}`
        )
        const LLVM_SIZE = ["llvm-size", "llvm-size-18"].find(has)
        if (LLVM_SIZE === undefined) {
          skip("llvm-size not installed: the threaded wasm32 runtime's CODE budgets are not measured")
        } else {
          for (const { src, budget } of WASM_THREADS_CODE_BUDGETS) {
            const obj = path.join(buildDir, `${path.basename(src, ".c")}_wasm_threads_budget.o`)
            const cc = spawnSync("clang", [...WASM_THREADS_CODE_FLAGS, "-c", src, "-o", obj], {
              cwd: root,
              encoding: "utf8",
            })
            const sz = cc.status === 0 ? spawnSync(LLVM_SIZE, ["-A", obj], { encoding: "utf8" }) : null
            const code = /^CODE\s+(\d+)/m.exec(sz?.stdout ?? "")
            const bytes = code === null ? null : Number(code[1])
            const misfit =
              bytes === null
                ? `no CODE section in ${LLVM_SIZE} -A:\n${sz?.stdout ?? ""}${sz?.stderr ?? ""}`
                : `CODE ${bytes} over the ${budget} byte budget: raise its row in WASM_THREADS_CODE_BUDGETS (tests/runtime-budgets.js) and docs/wp7-runtime.md with the measurement, or shrink the addition`
            check(
              `${src.replace(/^runtime\//, "")} for wasm32 with threads: CODE at -Oz fits the ${budget} byte budget`,
              bytes !== null && bytes <= budget,
              cc.status !== 0 ? shown(cc) : misfit
            )
          }
        }

        // The size report CI attaches to every run prints these rows for a reader. It used
        // to write two ceilings into its own labels, which stayed at 3,584 and 1,280 while
        // the gate moved to 3,606 and 1,536, and it printed two of the nine rows; now it
        // reads tests/runtime-budgets.js, and this holds it to every row, every ceiling and
        // the gate's own measurement. `CC` is pinned because the gate compiles with `clang`.
        const report = spawnSync("bash", ["scripts/size-report.sh", "--budgets"], {
          cwd: root,
          encoding: "utf8",
          env: { ...process.env, CC: "clang" },
        })
        const disagreements =
          report.status === 0 ? sizeReportDisagreements(report.stdout, RUNTIME_BUDGETS, measured) : []
        check(
          "size report: prints every runtime budget row with the ceiling and the bytes the gate applies",
          report.status === 0 && disagreements.length === 0,
          report.status === 0 ? disagreements.join("\n") : shown(report)
        )
        // Each way a report can disagree, fed back to the comparison by rewriting one row
        // of the real report: the two ways it drifted (a ceiling that is not the gate's, a
        // row the gate measures and the report leaves out), and the other four the
        // comparison names (a row printed twice, a row for a unit the gate does not
        // measure, another constant, another byte count), those on a middle row rather
        // than only the ends of the table.
        const [first] = RUNTIME_BUDGETS
        const middle = RUNTIME_BUDGETS[Math.floor(RUNTIME_BUDGETS.length / 2)]
        const last = RUNTIME_BUDGETS[RUNTIME_BUDGETS.length - 1]
        const isRow = (entry) => (line) =>
          line.includes(`clang -Oz ${entry.flags.map((flag) => `${flag} `).join("")}-c ${entry.src} && `)
        const rewrite = (entry, edit) =>
          report.stdout
            .split("\n")
            .flatMap((line) => (isRow(entry)(line) ? edit(line) : [line]))
            .join("\n")
        const middleLine = report.stdout.split("\n").find(isRow(middle)) ?? ""
        for (const [what, text, expected] of [
          [
            `a stale ceiling for ${budgetLabel(first)}`,
            rewrite(first, (line) => [
              line.replace(`budget ${first.budget},`, `budget ${first.budget - 22},`),
            ]),
            `says budget ${first.budget - 22} (`,
          ],
          [`no row for ${budgetLabel(last)}`, rewrite(last, () => []), "prints 0 rows"],
          [
            `the row for ${budgetLabel(middle)} twice`,
            rewrite(middle, (line) => [line, line]),
            "prints 2 rows",
          ],
          [
            "a row for a unit the gate does not measure",
            `${report.stdout}${middleLine.replace(`-c ${middle.src} `, "-c runtime/runtime-extra.c ")}\n`,
            `${["runtime/runtime-extra.c", ...middle.flags].join(" ")}: the report has a row the gate does not measure`,
          ],
          [
            `another constant for ${budgetLabel(middle)}`,
            rewrite(middle, (line) => [
              line.replace(`, ${middle.constant})`, ", RUNTIME_STALE_TEXT_BUDGET)"),
            ]),
            "(RUNTIME_STALE_TEXT_BUDGET), the gate applies",
          ],
          [
            `another byte count for ${budgetLabel(middle)}`,
            rewrite(middle, (line) => [
              line.replace(/^(.*?\s)(\d+)(\s+clang )/, (_, a, n, b) => `${a}${Number(n) + 1}${b}`),
            ]),
            "the report measured",
          ],
        ]) {
          // Exactly the one disagreement the rewrite introduced, of the kind it introduced.
          const found = sizeReportDisagreements(text, RUNTIME_BUDGETS, measured)
          check(
            `size report: a report with ${what} disagrees with the gate`,
            report.status === 0 &&
              text !== report.stdout &&
              found.length === 1 &&
              found[0].includes(expected),
            report.status === 0 ? `found: ${found.join("; ") || "nothing"}` : shown(report)
          )
        }
      }
    }

    // ---- The worker pool (docs/wp20-threads.md §8e) ------------------------------------
    // runtime/runtime-parallel.c hands a region's chunks and a scope's tasks to workers
    // started once and parked between calls, sized by `nish_cpu_count()`. What this
    // section holds, beyond the unit test's default run in section B and the link loop's
    // runs of every threads program under `NISH_NUM_THREADS=1` and `=2`:
    //   - the unit test's pool checks (`test_pool`) again at the two sizes a default run
    //     on a big machine never sees: `NISH_NUM_THREADS=1`, no workers, where the
    //     caller runs every task in spawn order, and `=2`, one worker; and at `=3`, `=4`
    //     and `=8` too, so a region's pieces are claimed exactly once at each of those counts
    //     the machine has (`test_parallel_pieces`);
    //   - `nish_cpu_count()` itself: the variable lowers the count and never raises it,
    //     a malformed value is ignored, the affinity mask counts (`taskset`), and so does
    //     a cgroup v2 `cpu.max` quota, rounded up, at the process's own cgroup or any
    //     above it -- read from a `/sys/fs/cgroup` this section mounts in a private
    //     mount namespace, which is a counted skip where `unshare` is not allowed.
    if (!only || "runtime-parallel".includes(only)) {
      if (!has("clang")) {
        skip("runtime-parallel: clang not installed: the worker pool's checks are not run")
      } else {
        const unit = buildRuntimeTestThreads()
        for (const threads of ["1", "2", "3", "4", "8"]) {
          const r =
            unit.status === 0
              ? spawnSync(unit.exe, [], { encoding: "utf8", env: envWithThreads(threads) })
              : unit
          check(
            `runtime-parallel: the runtime unit test, worker pool included, passes under NISH_NUM_THREADS=${threads}`,
            unit.status === 0 && r.status === 0,
            shown(r)
          )
        }

        // A driver that prints `nish_cpu_count()` and nothing else, linked against the
        // threaded runtime objects every `--threads` link uses.
        const poolDir = path.join(buildDir, "runtime_parallel")
        fs.mkdirSync(poolDir, { recursive: true })
        const countC = path.join(poolDir, "cpu_count.c")
        fs.writeFileSync(
          countC,
          '#include <stdio.h>\n#include "nish.h"\nint main(void) { printf("%lld\\n", (long long)nish_cpu_count()); return 0; }\n'
        )
        const countExe = path.join(poolDir, "cpu_count")
        const threaded = runtimeObjects(["-DNISH_THREADS=1"])
        const built =
          threaded.error === null
            ? spawnSync(
                "clang",
                [
                  "-O2",
                  "-DNISH_THREADS=1",
                  "-pthread",
                  "-Iruntime",
                  countC,
                  ...threaded.objects,
                  "-lm",
                  "-o",
                  countExe,
                ],
                { cwd: root, encoding: "utf8" }
              )
            : { status: 1, stderr: threaded.error }
        /** The count with `NISH_NUM_THREADS` set to `threads` (null: unset), run as `prefix... cpu_count`, or NaN. */
        const countWith = (threads, prefix = []) => {
          const argv = [...prefix, countExe]
          const r = spawnSync(argv[0], argv.slice(1), { encoding: "utf8", env: envWithThreads(threads) })
          return r.status === 0 ? Number(r.stdout.trim()) : Number.NaN
        }
        const base = built.status === 0 ? countWith(null) : Number.NaN
        check(
          `runtime-parallel: nish_cpu_count() is at least 1 and at most the ${os.availableParallelism()} CPUs this process may use`,
          base >= 1 && base <= os.availableParallelism(),
          built.status === 0 ? `answered ${base}` : built.stderr
        )
        const envCases = [
          ["1", 1],
          ["2", Math.min(2, base)],
          ["100000", base],
          ["0", base],
          ["-3", base],
          ["2x", base],
          ["", base],
        ]
        const got = envCases.map(([value]) => countWith(value))
        check(
          "runtime-parallel: NISH_NUM_THREADS lowers nish_cpu_count() and never raises it, and a value that is not a positive number is ignored",
          envCases.every(([, want], i) => got[i] === want),
          envCases
            .map(
              ([value, want], i) => `NISH_NUM_THREADS=${JSON.stringify(value)}: want ${want}, got ${got[i]}`
            )
            .join("\n")
        )

        if (process.platform !== "linux") {
          skip(
            `runtime-parallel: the affinity and cgroup counts are Linux's, and this host is ${process.platform}`
          )
        } else {
          // The CPUs this process may run on, from the kernel's own list (`0-3,6`), so
          // neither check below assumes CPU 0 is one of them or measures its expected
          // count through the function under test.
          const allowed = (/^Cpus_allowed_list:\s*(\S+)$/m.exec(
            fs.readFileSync("/proc/self/status", "utf8")
          ) ?? ["", ""])[1]
            .split(",")
            .filter(Boolean)
            .flatMap((span) => {
              const [lo, hi = lo] = span.split("-").map(Number)
              return Array.from({ length: hi - lo + 1 }, (_, k) => lo + k)
            })
          if (allowed.length === 0) {
            check(
              "runtime-parallel: /proc/self/status names the CPUs this process may run on",
              false,
              "no Cpus_allowed_list"
            )
          } else if (has("taskset")) {
            const one = countWith(null, ["taskset", "-c", String(allowed[0])])
            check(
              `runtime-parallel: nish_cpu_count() counts the affinity mask: one CPU under taskset -c ${allowed[0]}`,
              one === 1,
              `answered ${one}`
            )
          } else {
            skip("runtime-parallel: taskset not installed: the affinity mask's count is not checked")
          }
          // A private mount namespace, a tmpfs over /sys/fs/cgroup, and `cpu.max` files
          // at the process's own cgroup and at the root: the count is the smallest quota
          // on the way up, rounded up to whole CPUs, and `max` is no quota at all. The
          // tmpfs hides any quota the host really has, so the count with no quota is the
          // affinity mask's, read above rather than from this process's own count.
          const line = fs
            .readFileSync("/proc/self/cgroup", "utf8")
            .split("\n")
            .find((l) => l.startsWith("0::/"))
          const own = line === undefined ? "/" : line.slice(3)
          const sandbox = (body) =>
            spawnSync("unshare", ["-rm", "sh", "-c", `set -e\nmount -t tmpfs none /sys/fs/cgroup\n${body}`], {
              encoding: "utf8",
              env: envWithThreads(null),
            })
          const quota = (leaf, top) => {
            const dir = `/sys/fs/cgroup${own === "/" ? "" : own}`
            const r = sandbox(
              [
                `mkdir -p '${dir}'`,
                `printf '%s\\n' '${top}' > /sys/fs/cgroup/cpu.max`,
                own === "/" ? ":" : `printf '%s\\n' '${leaf}' > '${dir}/cpu.max'`,
                `exec '${countExe}'`,
              ].join("\n")
            )
            return r.status === 0 ? Number(r.stdout.trim()) : `exit ${r.status}: ${r.stderr.trim()}`
          }
          const unquoted = allowed.length
          const rows = [
            ["no quota anywhere", "max 100000", "max 100000", unquoted],
            ["1.5 CPUs at the root", "max 100000", "150000 100000", Math.min(2, unquoted)],
            ["one CPU at the root", "max 100000", "100000 100000", 1],
            ["half a CPU at the root", "max 100000", "50000 100000", 1],
          ]
          if (own !== "/") {
            rows.push([
              "2.5 CPUs at the process's own cgroup",
              "250000 100000",
              "max 100000",
              Math.min(3, unquoted),
            ])
          }
          // Whether the sandbox can be built at all is asked on its own, with nothing of
          // the runtime in it, so that only a host that refuses it is a skip: once it
          // can be built, a count that is wrong, or a driver that fails, is a FAIL.
          if (!has("unshare") || allowed.length === 0 || sandbox("true").status !== 0) {
            skip(
              "runtime-parallel: unshare -rm cannot mount a tmpfs here (no unprivileged user namespaces): the cgroup quota's count is not checked"
            )
          } else {
            const answers = rows.map(([, leaf, top]) => quota(leaf, top))
            check(
              `runtime-parallel: nish_cpu_count() takes the cgroup v2 cpu.max quota, rounded up, from the process's cgroup (${own}) or any above it`,
              rows.every(([, , , want], i) => answers[i] === want),
              rows.map(([what, , , want], i) => `${what}: want ${want}, got ${answers[i]}`).join("\n")
            )
          }
          // RT-64: a process whose cgroup is outside the reader's cgroup namespace
          // reads `0::/../esc`, and that path under /sys/fs/cgroup names
          // /sys/fs/esc/cpu.max. A tmpfs over /sys/fs puts one CPU's quota there and
          // at /sys/fs/cgroup/esc, and a bind mount puts the line in
          // /proc/self/cgroup (the shell execs the program, so its pid is the one
          // the mount names). Each line below reaches one of those quotas only past
          // its own part of the guard: `..` leaves the mount, `.` stays inside it
          // and is refused all the same, and `//` makes the path absolute. The
          // count is the affinity mask's, and 1 without that part, so a host whose
          // mask holds one CPU cannot tell them apart and skips.
          const escapeTo = (cgroupLine, run) =>
            spawnSync(
              "unshare",
              [
                "-rm",
                "sh",
                "-c",
                [
                  "set -e",
                  "mount -t tmpfs none /sys/fs",
                  "mkdir -p /sys/fs/cgroup/esc /sys/fs/esc",
                  "printf '%s\\n' 'max 100000' > /sys/fs/cgroup/cpu.max",
                  "printf '%s\\n' '100000 100000' > /sys/fs/cgroup/esc/cpu.max",
                  "printf '%s\\n' '100000 100000' > /sys/fs/esc/cpu.max",
                  `printf '%s\\n' '${cgroupLine}' > /sys/fs/line`,
                  'mount --bind /sys/fs/line "/proc/$$/cgroup"',
                  run,
                ].join("\n"),
              ],
              { encoding: "utf8", env: envWithThreads(null), timeout: 30_000 }
            )
          if (!has("unshare") || allowed.length < 2 || escapeTo("0::/", "true").status !== 0) {
            skip(
              "runtime-parallel: unshare -rm cannot mount over /sys/fs and /proc/self/cgroup here, or the affinity mask holds one CPU: the cgroup path's guard is not checked"
            )
          } else {
            for (const cgroupLine of ["0::/../esc", "0::/./esc", "0:://sys/fs/esc"]) {
              const r = escapeTo(cgroupLine, `exec '${countExe}'`)
              const answer = r.status === 0 ? Number(r.stdout.trim()) : `exit ${r.status}: ${r.stderr.trim()}`
              check(
                `runtime-parallel: nish_cpu_count() reads no cpu.max the cgroup path guard refuses, for a cgroup path of \`${cgroupLine}\``,
                answer === allowed.length,
                `want ${allowed.length}, got ${answer}`
              )
            }
          }
        }
      }
    }
  }

  // ---- An even split of a grain-capped region (fastest-benchmarks S5, #3442) ---------
  // Where the grain leaves fewer chunks than `NISH_PAR_PIECES` a thread,
  // `nish_parallel_range` rounds the piece count down to a multiple of the threads, so
  // no thread runs one piece more than the rest while they wait at the join:
  // bench/par-nbody's 3072 probes at grain 250 are 13 chunks, cut into 12 pieces on four
  // threads rather than 13. The driver runs an uneven body (element i costs i % 97 steps)
  // over that shape and over 1000 at grain 100 (10 chunks), and exits non-zero unless
  // every element ran once and holds its sequential answer, and the count of pieces run
  // divides by the threads the region used.
  // With the rounding taken out, 13 and 10 pieces on 3 or 4 threads fail the last test.
  if (dealtHere("sizeBudgets") && (!only || "runtime-parallel".includes(only))) {
    if (!has("clang")) {
      skip("runtime-parallel: clang not installed: the even split of a grain-capped region is not checked")
    } else {
      const dir = path.join(buildDir, "runtime_parallel_even")
      fs.mkdirSync(dir, { recursive: true })
      const src = path.join(dir, "even.c")
      fs.writeFileSync(
        src,
        `#include <stdint.h>
#include <stdio.h>
#include <string.h>
#include "nish.h"
#define MAXN 4096
static uint64_t out[MAXN];
static int seen[MAXN];
static int64_t claimed;
static uint64_t work(int64_t i) {
  uint64_t x = (uint64_t)i * 2654435761u + 1;
  for (int64_t k = 0; k < i % 97; k++) x = x * 6364136223846793005u + 1442695040888963407u;
  return x;
}
static void body(int64_t lo, int64_t hi, void *ctx) {
  (void)ctx;
  __atomic_fetch_add(&claimed, 1, __ATOMIC_RELAXED);
  for (int64_t i = lo; i < hi; i++) { out[i] = work(i); __atomic_fetch_add(&seen[i], 1, __ATOMIC_RELAXED); }
}
static int region(int64_t len, int64_t grain) {
  memset(out, 0, sizeof out); memset(seen, 0, sizeof seen); claimed = 0;
  nish_parallel_range(body, 0, len, grain);
  for (int64_t i = 0; i < len; i++)
    if (seen[i] != 1 || out[i] != work(i)) { printf("len %lld: element %lld ran %d times\\n", (long long)len, (long long)i, seen[i]); return 1; }
  int64_t chunks = len / grain + (len % grain != 0), n = nish_cpu_count();
  if (n > chunks) n = chunks;
  printf("len %lld grain %lld: %lld pieces on %lld threads\\n", (long long)len, (long long)grain, (long long)claimed, (long long)n);
  return n > 1 && claimed % n != 0;
}
int main(void) { return region(3072, 250) | region(1000, 100); }
`
      )
      const exe = path.join(dir, "even")
      const threaded = runtimeObjects(["-DNISH_THREADS=1"])
      const built =
        threaded.error === null
          ? spawnSync(
              "clang",
              [
                "-O2",
                "-DNISH_THREADS=1",
                "-pthread",
                "-Iruntime",
                src,
                ...threaded.objects,
                "-lm",
                "-o",
                exe,
              ],
              { cwd: root, encoding: "utf8", timeout: 120_000 }
            )
          : { status: 1, stdout: "", stderr: threaded.error }
      for (const threads of ["3", "4"]) {
        const r =
          built.status === 0
            ? spawnSync(exe, [], { encoding: "utf8", env: envWithThreads(threads), ...NATIVE_RUN_LIMIT })
            : built
        check(
          `runtime-parallel: an uneven body over a grain-capped region runs every piece once, with a piece count that divides by the threads, under NISH_NUM_THREADS=${threads}`,
          r.status === 0,
          shown(r)
        )
      }
    }
  }
}

export const parDstShortSections = () => {
  if (!picks("parDstShort")) {
    return
  }
  // WP29 P1: `dst` shorter than `src` panics before any element is written, with
  // `std/threads.ts`'s own message. The link loop above compares stdout and the
  // exit code only, so the wording is pinned here, on stderr, the way
  // `arr_bounds_panic` pins `index out of range`.
  // The binary's existence is part of the assertion rather than a guard around it,
  // so a renamed or deleted fixture fails here instead of dropping the check.
  if (!only || "par_dst_short".includes(only)) {
    // The fixture is asked for too: the link loop empties its output directory
    // only when it runs the case, so a binary left by an earlier run would
    // otherwise answer for a fixture that is gone.
    const fixture = linkTests.includes("par_dst_short")
    const exe = path.join(buildDir, "link", "par_dst_short", "app")
    const run = fixture && fs.existsSync(exe) ? spawnSync(exe) : null
    const missing = fixture ? `no such binary: ${exe}` : "no such fixture: tests/link/par_dst_short"
    check(
      "link/par_dst_short: exits 1 with `parallelMapInto: dst has 2 elements and src has 3` on stderr",
      run !== null &&
        run.status === 1 &&
        String(run.stderr).includes("parallelMapInto: dst has 2 elements and src has 3") &&
        String(run.stdout).trim() === "before",
      run !== null ? `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}` : missing
    )
  }
}

export const threadChannelStringManySections = () => {
  if (!picks("threadChannelStringMany")) {
    return
  }
  /**
   * A failing system call, on Linux: a helper built into `dir` that installs a
   * seccomp filter answering EPERM to every call `names` lists (each a `SYS_`
   * constant, left out where this architecture has no such call), then execs
   * its arguments. `label` names the checks.
   *
   * Linux-only, as `noGetrandomHelper` is, and proved the same way: run as
   * `helper --probe` it installs the filter, makes each refused call with every
   * argument -1, and exits 0 only when each answers EPERM, 3 when the kernel
   * takes no filter and 4 otherwise.
   *
   * Answers the helper's path, or null when it cannot run, as
   * `noGetrandomHelper` does: a failed build or probe is a failed check, and a
   * kernel that takes no filter or a system other than Linux a skip. The caller
   * decides by the program's exit status and its own stdout.
   */
  const noSyscallsHelper = (dir, label, names) => {
    if (process.platform !== "linux") {
      skip(`${label}: seccomp is Linux-only, so the failing call is not checked on ${process.platform}`)
      return null
    }
    fs.mkdirSync(dir, { recursive: true })
    const src = path.join(dir, `${label.replace(/\W/g, "_")}.c`)
    const helper = src.slice(0, -2)
    fs.writeFileSync(
      src,
      "#include <errno.h>\n#include <stddef.h>\n#include <string.h>\n#include <sys/prctl.h>\n#include <sys/syscall.h>\n#include <unistd.h>\n" +
        "#include <linux/filter.h>\n#include <linux/seccomp.h>\n" +
        "static const unsigned refused[] = {\n" +
        names.map((n) => `#ifdef ${n}\n  ${n},\n#endif\n`).join("") +
        "};\n" +
        "int main(int argc, char **argv) {\n  if (argc < 2) return 2;\n" +
        "  enum { N = sizeof refused / sizeof refused[0] };\n" +
        "  struct sock_filter f[N + 3];\n" +
        "  f[0] = (struct sock_filter)BPF_STMT(BPF_LD | BPF_W | BPF_ABS, offsetof(struct seccomp_data, nr));\n" +
        "  for (unsigned i = 0; i < N; i++)\n" +
        "    f[1 + i] = (struct sock_filter)BPF_JUMP(BPF_JMP | BPF_JEQ | BPF_K, refused[i], N - i, 0);\n" +
        "  f[N + 1] = (struct sock_filter)BPF_STMT(BPF_RET | BPF_K, SECCOMP_RET_ALLOW);\n" +
        "  f[N + 2] = (struct sock_filter)BPF_STMT(BPF_RET | BPF_K, SECCOMP_RET_ERRNO | EPERM);\n" +
        "  struct sock_fprog prog = {N + 3, f};\n" +
        "  if (prctl(PR_SET_NO_NEW_PRIVS, 1, 0, 0, 0) != 0) return 3;\n" +
        "  if (syscall(SYS_seccomp, SECCOMP_SET_MODE_FILTER, 0, &prog) != 0) return 3;\n" +
        '  if (strcmp(argv[1], "--probe") == 0) {\n' +
        "    for (unsigned i = 0; i < N; i++) {\n" +
        "      errno = 0;\n" +
        "      if (syscall(refused[i], -1L, -1L, -1L, -1L, -1L, -1L) != -1 || errno != EPERM) return 4;\n" +
        "    }\n    return 0;\n  }\n" +
        "  execv(argv[1], argv + 1);\n  return 111;\n}\n"
    )
    const cc = spawnSync("clang", ["-O2", src, "-o", helper], { encoding: "utf8" })
    if (!check(`${label}: the syscall-refusing helper builds`, cc.status === 0, String(cc.stderr))) {
      return null
    }
    const probe = spawnSync(helper, ["--probe"], { encoding: "utf8" })
    if (probe.status === 3) {
      skip(`${label}: this kernel takes no seccomp filter, so the failing call is not checked`)
      return null
    }
    if (
      !check(
        `${label}: the syscall-refusing helper refuses each call it names with EPERM`,
        probe.status === 0,
        shown(probe)
      )
    ) {
      return null
    }
    return helper
  }

  // A `Channel<string>` send copies in time that grows with the string, not with
  // the sender's arena. `thread_channel_string_many` sends a million strings it
  // also keeps, so its arena grows with the sends: a send that asked whether the
  // arena held the string walked and sorted every chunk of it, and the program
  // took 46.9 s where it now takes 0.5 s. The bound is twenty times the second.
  if (!only || "thread_channel_string_many".includes(only)) {
    const fixture = linkTests.includes("thread_channel_string_many")
    const exe = path.join(buildDir, "link", "thread_channel_string_many", "app")
    const started = Date.now()
    const run =
      fixture && fs.existsSync(exe) ? spawnSync(exe, [], { timeout: 120_000, killSignal: "SIGKILL" }) : null
    const ms = Date.now() - started
    const missing = fixture
      ? `no such binary: ${exe}`
      : "no such fixture: tests/link/thread_channel_string_many"
    check(
      "link/thread_channel_string_many: a million Channel<string> sends finish in under 10 s",
      run !== null && run.status === 0 && String(run.stdout) === "1000000 54792\n" && ms < 10_000,
      run !== null
        ? `exit ${run.status}, signal ${run.signal}, after ${ms} ms\nstdout: ${run.stdout}`
        : missing
    )
  }

  // A task's temporaries are released on the thread that ran it once it has
  // answered, whatever it answers. `thread_task_release` spawns three scopes of
  // 8,000 tasks of some 60 KB each, answering a string, an `i32` and nothing;
  // on one thread, which runs them all on the caller, it peaks at 3 MB, and
  // without the release at 3.5 GB. The bound is 64 MB.
  if (!only || "thread_task_release".includes(only)) {
    const fixture = linkTests.includes("thread_task_release")
    const dir = path.join(buildDir, "link", "thread_task_release")
    const exe = path.join(dir, "app")
    const rssExe = path.join(dir, "rss")
    const rc = has("clang")
      ? spawnSync("clang", ["-O2", path.join(root, "bench", "rss.c"), "-o", rssExe], { encoding: "utf8" })
      : null
    const run =
      fixture && fs.existsSync(exe) && rc !== null && rc.status === 0
        ? spawnSync(rssExe, [exe], { encoding: "utf8", env: { ...process.env, NISH_NUM_THREADS: "1" } })
        : null
    const kb = run !== null && run.status === 0 ? Number(run.stdout.trim()) : -1
    const missing = fixture
      ? `no such binary: ${exe}\n${rc === null ? "no clang" : rc.stderr}`
      : "no such fixture"
    check(
      "link/thread_task_release: 24,000 tasks on one thread peak under 64 MB",
      kb > 0 && kb < 64 * 1024,
      run !== null ? `exit ${run.status}, peak ${kb} KB\n${run.stderr}` : missing
    )
  }

  // A region whose chunks keep little has it copied in at the join rather than
  // adopted (`nish_cross_adopt`). `par_map_join_small` runs two 16-element maps
  // 3,000 times in a loop, each element a short string or a two-element array;
  // it peaks at 5 MB on one thread and on four, and with every chunk's 64 KB
  // block adopted at 53 MB and 125 MB. The bound is 16 MB.
  if (!only || "par_map_join_small".includes(only)) {
    const fixture = linkTests.includes("par_map_join_small")
    const dir = path.join(buildDir, "link", "par_map_join_small")
    const exe = path.join(dir, "app")
    const rssExe = path.join(dir, "rss")
    const rc = has("clang")
      ? spawnSync("clang", ["-O2", path.join(root, "bench", "rss.c"), "-o", rssExe], { encoding: "utf8" })
      : null
    for (const threads of ["1", "4"]) {
      const run =
        fixture && fs.existsSync(exe) && rc !== null && rc.status === 0
          ? spawnSync(rssExe, [exe], { encoding: "utf8", env: { ...process.env, NISH_NUM_THREADS: threads } })
          : null
      const kb = run !== null && run.status === 0 ? Number(run.stdout.trim()) : -1
      const missing = fixture
        ? `no such binary: ${exe}\n${rc === null ? "no clang" : rc.stderr}`
        : "no such fixture"
      check(
        `link/par_map_join_small: 6,000 small maps on ${threads} thread(s) peak under 16 MB`,
        kb > 0 && kb < 16 * 1024,
        run !== null ? `exit ${run.status}, peak ${kb} KB\n${run.stderr}` : missing
      )
    }
  }

  // A map's chunk loop keeps each element its body answers and gives back the
  // rest (`nish_cross_keep`). `par_map_release` builds a 2 KB string per element
  // of a million and answers 4 bytes cut from it; it peaks at 32 MB on one thread
  // and on eight, and without the keep at 2.1 GB on either. The bound is
  // 256 MB.
  if (!only || "par_map_release".includes(only)) {
    const fixture = linkTests.includes("par_map_release")
    const dir = path.join(buildDir, "link", "par_map_release")
    const exe = path.join(dir, "app")
    const rssExe = path.join(dir, "rss")
    const rc = has("clang")
      ? spawnSync("clang", ["-O2", path.join(root, "bench", "rss.c"), "-o", rssExe], { encoding: "utf8" })
      : null
    for (const threads of ["1", "8"]) {
      const run =
        fixture && fs.existsSync(exe) && rc !== null && rc.status === 0
          ? spawnSync(rssExe, [exe], { encoding: "utf8", env: { ...process.env, NISH_NUM_THREADS: threads } })
          : null
      const kb = run !== null && run.status === 0 ? Number(run.stdout.trim()) : -1
      const missing = fixture
        ? `no such binary: ${exe}\n${rc === null ? "no clang" : rc.stderr}`
        : "no such fixture"
      check(
        `link/par_map_release: a million 2 KB temporaries on ${threads} thread(s) peak under 256 MB`,
        kb > 0 && kb < 256 * 1024,
        run !== null ? `exit ${run.status}, peak ${kb} KB\n${run.stderr}` : missing
      )
    }
  }

  // A function that runs a map and answers a scalar frees the map's result, and
  // the blocks a string map adopts from its workers, when it returns, as its
  // sequential twin does; `using a = arena()` frees a map run in main's own frame.
  // `par_map_reclaim` runs six loops of maps in frames that give them back:
  // 24 int maps over 2^21 elements, 72 string maps over 2^17 (blocks linked in),
  // 72 more whose frames hand the array to a `string[]` callee that keeps none
  // of it, 8000 string maps over 512 (blocks copied in), 64 int maps over 2^19
  // (below the grain, on the calling thread), and 24 int maps over 2^21 in a
  // `using a = arena()` block in main. It peaks at 21 to 23 MB on 1 and 8
  // threads. Each of the first loops alone, built by main at efbbd8c8, peaked at
  // 206, 232, 112 and 143 MB on 1 and 8 threads, and main refused the block, so
  // each would pass the 64 MB bound on its own; the handed loop, built by main
  // before its callees were proved to keep nothing, peaked at 237 MB.
  if (!only || "par_map_reclaim".includes(only)) {
    const fixture = linkTests.includes("par_map_reclaim")
    const dir = path.join(buildDir, "link", "par_map_reclaim")
    const exe = path.join(dir, "app")
    const rssExe = path.join(dir, "rss")
    const rc = has("clang")
      ? spawnSync("clang", ["-O2", path.join(root, "bench", "rss.c"), "-o", rssExe], { encoding: "utf8" })
      : null
    for (const threads of ["1", "8"]) {
      const run =
        fixture && fs.existsSync(exe) && rc !== null && rc.status === 0
          ? spawnSync(rssExe, [exe], { encoding: "utf8", env: { ...process.env, NISH_NUM_THREADS: threads } })
          : null
      const kb = run !== null && run.status === 0 ? Number(run.stdout.trim()) : -1
      const missing = fixture
        ? `no such binary: ${exe}\n${rc === null ? "no clang" : rc.stderr}`
        : "no such fixture"
      check(
        `link/par_map_reclaim: 8256 maps in returning frames, handed to a callee, below the grain, copied in and in a using block on ${threads} thread(s) peak under 64 MB`,
        kb > 0 && kb < 64 * 1024,
        run !== null ? `exit ${run.status}, peak ${kb} KB\n${run.stderr}` : missing
      )
    }
  }

  // A frame that spawns into a `using s = scope()` gives back what it made once
  // the scope has joined, as one that only runs a map does: a task's argument the
  // task keeps nowhere past the join no longer counts as captured. And inside
  // `using a = arena()`, a fresh array handed to a scope the block opens is
  // accepted rather than refused as stored into memory (NL2424).
  // `thread_scope_reclaim` runs 24 maps over 2^21 elements in returning frames
  // that also spawn into a scope, 24 more in loop passes that each declare their
  // own scope, and 24 fresh arrays of 2^21 spawned from a `using a = arena()`
  // block in main. It peaks at 18 MB on 1, 2 and 8 threads. Built by main at
  // 6948873, the first loop alone peaked at 206 MB on 1 and 8 threads and the
  // second at 206 MB, and main refused the block, so each would pass the 64 MB
  // bound on its own.
  if (!only || "thread_scope_reclaim".includes(only)) {
    const fixture = linkTests.includes("thread_scope_reclaim")
    const dir = path.join(buildDir, "link", "thread_scope_reclaim")
    const exe = path.join(dir, "app")
    const rssExe = path.join(dir, "rss")
    const rc = has("clang")
      ? spawnSync("clang", ["-O2", path.join(root, "bench", "rss.c"), "-o", rssExe], { encoding: "utf8" })
      : null
    for (const threads of ["1", "8"]) {
      const run =
        fixture && fs.existsSync(exe) && rc !== null && rc.status === 0
          ? spawnSync(rssExe, [exe], { encoding: "utf8", env: { ...process.env, NISH_NUM_THREADS: threads } })
          : null
      const kb = run !== null && run.status === 0 ? Number(run.stdout.trim()) : -1
      const missing = fixture
        ? `no such binary: ${exe}\n${rc === null ? "no clang" : rc.stderr}`
        : "no such fixture"
      check(
        `link/thread_scope_reclaim: 72 arrays spawned into scopes in returning frames, loop passes and a using arena block on ${threads} thread(s) peak under 64 MB`,
        kb > 0 && kb < 64 * 1024,
        run !== null ? `exit ${run.status}, peak ${kb} KB\n${run.stderr}` : missing
      )
    }
  }

  // An `awaitAll` member that waits takes a region of its own at its first wait,
  // with what it bumped in the caller's arena until then (ASYNC-16), and the
  // awaiting function's arena adopts that region when the member finishes.
  // Adopting carves what the caller's chunk has left into a chunk above the
  // region's and frees a chunk the lane released back to empty, so a loop with no
  // per-pass release keeps what the lanes answered and a small constant per round
  // (docs/security/async.md, ASYNC-15). `async_await_all_retain` joins, 2000
  // times in a loop of a function that calls `Arena.mark()`, a lane that answers
  // 100 elements and one that makes a 4 KB temporary and answers a number; both
  // sleep 1 ms, so each certainly suspends. It peaked at 3.2 to 3.3 MB over five
  // runs before ASYNC-16. With the lane's mark taken in the caller's arena and
  // no region taking the member's bytes, the temporary moved into the caller
  // each round: 11.1 to 11.2 MB. `Arena.used()` cannot see a
  // buried chunk, so the peak is what is checked, bounded at 6 MB.
  if (!only || "async_await_all_retain".includes(only)) {
    const fixture = linkTests.includes("async_await_all_retain")
    const dir = path.join(buildDir, "link", "async_await_all_retain")
    const exe = path.join(dir, "app")
    const rssExe = path.join(dir, "rss")
    const rc = has("clang")
      ? spawnSync("clang", ["-O2", path.join(root, "bench", "rss.c"), "-o", rssExe], { encoding: "utf8" })
      : null
    const run =
      fixture && fs.existsSync(exe) && rc !== null && rc.status === 0
        ? spawnSync(rssExe, [exe], { encoding: "utf8" })
        : null
    const kb = run !== null && run.status === 0 ? Number(run.stdout.trim()) : -1
    const missing = fixture
      ? `no such binary: ${exe}\n${rc === null ? "no clang" : rc.stderr}`
      : "no such fixture"
    check(
      "link/async_await_all_retain: 2000 awaitAll rounds of two waiting lanes in a loop with no release peak under 6 MB",
      kb > 0 && kb < 6 * 1024,
      run !== null ? `exit ${run.status}, peak ${kb} KB\n${run.stderr}` : missing
    )
  }

  // Runs `tests/link/<name>` once with the poller's create refused and once with
  // its wait refused, and hands each run and its label to `verify`.
  const eachRefusedPoller = (name, verify) => {
    if (process.platform !== "linux" || !has("clang")) {
      return
    }
    const dir = path.join(buildDir, "link", name)
    const exe = path.join(dir, "app")
    for (const [what, names] of [
      ["create", ["SYS_epoll_create1", "SYS_epoll_create"]],
      ["wait", ["SYS_epoll_wait", "SYS_epoll_pwait", "SYS_epoll_pwait2"]],
    ]) {
      const label = `link/${name}: a refused poller ${what}`
      if (!fs.existsSync(exe)) {
        check(`${label} fails its waits`, false, `no such binary: ${exe}`)
        continue
      }
      const helper = noSyscallsHelper(dir, label, names)
      if (helper !== null) {
        verify(label, spawnSync(helper, [exe], { encoding: "utf8", timeout: 10000 }))
      }
    }
  }

  // A descriptor wait answers `false` when the system cannot make the poller or
  // its wait fails, and the timers keep running (docs/security/async.md,
  // ASYNC-21). `async_poller_fail` awaits `writable` and then `readable` on a
  // socket pair while a spawned task sleeps 20 ms; run plainly it prints `true`
  // twice (its expected.out). Here it runs once with the poller's create refused
  // and once with the poller's wait refused: each wait answers `false`, the
  // sleeper still prints, and the program exits 0. Before ASYNC-21 the runtime
  // exited 1 with a message at the first refused call.
  if (!only || "async_poller_fail".includes(only)) {
    eachRefusedPoller("async_poller_fail", (label, r) => {
      check(
        `${label} answers false to both waits, the sleeper still wakes, and the program exits 0`,
        r.status === 0 && r.stdout === "writable false\nreadable false\nslept\n",
        shown(r)
      )
    })
  }

  // The same two refusals under a bounded wait and under the async `fetch`, over
  // a listener that never sends (docs/security/async.md, ASYNC-21;
  // docs/security/fetch.md, HF-10). Run plainly, `async_wait_poller_fail` times
  // out twice (its expected.out). Here the wait answers `Failed` and the fetch
  // `HTTP_E_IO`: a runtime that reports a refused poller as a timeout fails the
  // first check, and a fetch that takes `Failed` for a timeout fails the second.
  if (!only || "async_wait_poller_fail".includes(only)) {
    eachRefusedPoller("async_wait_poller_fail", (label, r) => {
      const lines = r.stdout.split("\n")
      check(
        `${label} is Failed to a bounded wait, and not TimedOut`,
        r.status === 0 && lines[0] === "wait: timed out false, failed true",
        shown(r)
      )
      check(
        `${label} ends a fetch with HTTP_E_IO, and not its read timeout`,
        r.status === 0 && lines[1] === "fetch: timed out false, failed true",
        shown(r)
      )
    })
  }

  // A worker that finds the queue empty for a second lowers glibc's trim
  // threshold, frees a 16 MB block through its own arena so the arena's top is
  // cut back, and trims (`nish_pool_drain`). `par_map_idle` runs four maps of
  // 1.2 million short strings and then spins; two seconds after its first line
  // it holds 2.3 MB on four threads and on eight. With the 64 MB threshold left
  // in place it held 82 MB on either, every worker's arena keeping the burst's
  // top. The bound is 16 MB, read from `/proc/<pid>/status` while it spins, so
  // the check runs on Linux alone.
  if ((!only || "par_map_idle".includes(only)) && process.platform === "linux") {
    const fixture = linkTests.includes("par_map_idle")
    const exe = path.join(buildDir, "link", "par_map_idle", "app")
    const sample =
      'o=$(mktemp); "$1" > "$o" & p=$!; ' +
      'until [ -s "$o" ] || ! kill -0 $p 2>/dev/null; do sleep 0.05; done; ' +
      'sleep 2; grep VmRSS /proc/$p/status; wait $p; s=$?; rm -f "$o"; exit $s'
    for (const threads of ["4", "8"]) {
      const run =
        fixture && fs.existsSync(exe)
          ? spawnSync("sh", ["-c", sample, "sh", exe], {
              encoding: "utf8",
              env: { ...process.env, NISH_NUM_THREADS: threads },
            })
          : null
      const m = run !== null ? /VmRSS:\s*(\d+)/.exec(run.stdout) : null
      const kb = run !== null && run.status === 0 && m !== null ? Number(m[1]) : -1
      const missing = fixture ? `no such binary: ${exe}` : "no such fixture"
      check(
        `link/par_map_idle: a parked pool on ${threads} threads holds under 16 MB`,
        kb > 0 && kb < 16 * 1024,
        run !== null ? `exit ${run.status}, idle ${kb} KB\n${run.stdout}${run.stderr}` : missing
      )
    }
  }
}

export const rt4NofollowSections = () => {
  if (!picks("rt4Nofollow")) {
    return
  }
  // RT-4 under Node (#405): `runtime/shim.mjs` opens what `writeFileSync`,
  // `appendFileSync` and `spawnSyncTo` write with `O_NOFOLLOW`, as runtime-os.c
  // does, so a symbolic link planted at the name is refused rather than followed
  // to the file it points at. The program is built natively and run under
  // `runtime/nish.mjs`, once per writer, through a link and then through a plain
  // path; both sides must answer alike, and the link's target must keep its bytes.
  // The plain path is the control: a probe that failed every write would agree
  // with itself through the link too.
  if (!only || "rt4_nofollow".includes(only) || "shim symlink".includes(only)) {
    const dir = path.join(buildDir, "rt4_nofollow")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    const probe = path.join(dir, "probe.ts")
    fs.writeFileSync(
      probe,
      `export const main = (): number => {
  if (process.argv.length < 3) {
    return 2;
  }
  const mode = process.argv[1];
  const target = process.argv[2];
  if (mode === "spawn") {
    console.log(\`spawn \${spawnSyncTo(["true"], target, "")}\`);
    return 0;
  }
  const written =
    mode === "append" ? appendFileSync(target, "through the link\\n") : writeFileSync(target, "through the link\\n");
  if (written.isErr()) {
    console.log(\`\${mode} refused: errno \${written.error}\`);
    return 1;
  }
  console.log(\`\${mode} went through\`);
  return 0;
};
`
    )
    const exe = path.join(dir, "probe")
    const built = HAS_CLANG ? spawnNish([probe, "--link", exe], { cwd: root, encoding: "utf8" }) : null
    if (built === null) {
      skip("skipped: rt4_nofollow: no clang, so the native side of the comparison cannot be built")
    } else if (built.status !== 0) {
      check("rt4_nofollow: the probe builds natively", false, built.stderr)
    } else {
      const target = path.join(dir, "target")
      const link = path.join(dir, "link")
      const original = "the target's own bytes\n"
      const answer = (r) => `exit ${r.status}\nstdout: ${r.stdout}stderr: ${r.stderr}`
      const native = (mode, at) => spawnSync(exe, [mode, at], { cwd: dir, encoding: "utf8" })
      const node = (mode, at) =>
        spawnSync(
          "node",
          [
            "--experimental-strip-types",
            "--no-warnings",
            "--import",
            path.join(root, "runtime", "nish.mjs"),
            "-e",
            `const m = await import(${JSON.stringify(probe)}); process.exit(m.main());`,
            "probe",
            mode,
            at,
          ],
          { cwd: dir, encoding: "utf8" }
        )
      for (const [mode, refused] of [
        ["write", "exit 1\nstdout: write refused: errno 40\nstderr: "],
        ["append", "exit 1\nstdout: append refused: errno 40\nstderr: "],
        ["spawn", "exit 0\nstdout: spawn -1\nstderr: "],
      ]) {
        const runs = []
        for (const [side, run] of [
          ["native", native],
          ["node", node],
        ]) {
          fs.rmSync(link, { force: true })
          fs.writeFileSync(target, original)
          fs.symlinkSync("target", link)
          const r = run(mode, "link")
          runs.push(`${side}: ${answer(r)}target: ${JSON.stringify(fs.readFileSync(target, "utf8"))}`)
          const plain = path.join(dir, `plain-${side}`)
          fs.rmSync(plain, { force: true })
          const p = run(mode, path.basename(plain))
          runs.push(`${side}, plain path: ${answer(p)}written: ${fs.existsSync(plain)}`)
        }
        const want = [
          `native: ${refused}target: ${JSON.stringify(original)}`,
          `native, plain path: exit 0\nstdout: ${mode === "spawn" ? "spawn 0" : `${mode} went through`}\nstderr: written: true`,
        ]
        want.push(want[0].replace("native", "node"), want[1].replace("native", "node"))
        check(
          `rt4_nofollow: ${mode} through a symbolic link is refused under runtime/nish.mjs as natively, and the target keeps its bytes`,
          runs.join("\n") === want.join("\n"),
          `--- want\n${want.join("\n")}\n--- got\n${runs.join("\n")}`
        )
      }
    }
  }

  // RT-24 to RT-26 (`writeFileSync` with a mode, `createFileSync`,
  // `mkdirSyncMode`): every mode is read back here with Node's `fs.statSync`,
  // never taken from the builtin's answer, which says only that a call went
  // through. The probe is built natively and run under `runtime/nish.mjs`, and
  // both sides must leave the same files behind: a new file at exactly 0600, a
  // 0644 file rewritten at 0600, 0644 asked for under `umask 077` kept at 0644
  // (the fchmod, not the umask, decides), a symbolic link at the path refused
  // with its target untouched, a directory at 0700 that a second call leaves
  // alone with -17, and an exclusive create that a file or a dangling link at the
  // path turns into -17, and one whose write fails (`ulimit -f 0`, `SIGXFSZ`
  // ignored, so the write answers -EFBIG) removes the file it made. The lock
  // race is native only, as `spawn` is: eight children of the probe race
  // `createFileSync` for one path, silently (`take`, which exits with
  // the errno it lost to), and exactly one may exit 0, every other with 17.
  if (!only || "fs_mode".includes(only) || "mode excl".includes(only)) {
    const dir = path.join(buildDir, "fs_mode")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    const probe = path.join(dir, "probe.ts")
    fs.writeFileSync(
      probe,
      `const RACERS: i32 = 8;

export const main = (): number => {
  if (process.argv.length < 3) {
    return 2;
  }
  const op = process.argv[1];
  const at = process.argv[2];
  if (op === "race") {
    const pids: i32[] = [];
    for (let i = 0; i < RACERS; i++) {
      pids.push(spawn([process.argv[3], "take", at]));
    }
    let winners = 0;
    let taken = 0;
    for (const pid of pids) {
      const status = waitPid(pid, 0)[1];
      if (status === 0) {
        winners++;
      } else if (status === 17) {
        taken++;
      }
    }
    console.log(\`winners \${winners} eexist \${taken}\`);
    return 0;
  }
  let r: i32 = -1;
  if (op === "write600") {
    const w = writeFileSync(at, "secret\\n", 0o600);
    r = w.ok ? 0 : -w.error;
  } else if (op === "write644") {
    const w = writeFileSync(at, "public\\n", 0o644);
    r = w.ok ? 0 : -w.error;
  } else if (op === "excl" || op === "take") {
    const c = createFileSync(at, "held\\n", 0o600);
    r = c.ok ? 0 : -c.error;
  } else if (op === "mkdir700") {
    const m = mkdirSyncMode(at, 0o700);
    r = m.ok ? 0 : -m.error;
  } else if (op === "result600") {
    const w = writeFileSync(at, "secret\\n", 0o600);
    r = w.ok ? 0 : -w.error;
  } else if (op === "create") {
    const c = createFileSync(at, "held\\n", 0o600);
    r = c.ok ? 0 : -c.error;
  } else if (op === "bytes") {
    const bytes: u8[] = [0x00, 0x80, 0xff];
    const b = writeFileSync(at, bytes);
    r = b.ok ? 0 : -b.error;
  } else if (op === "setuid") {
    const w = writeFileSync(at, "secret\\n", 0o4600);
    r = w.ok ? 0 : -w.error;
  } else if (op === "setgid") {
    const c = createFileSync(at, "held\\n", 0o2600);
    r = c.ok ? 0 : -c.error;
  } else if (op === "negmode") {
    const c = createFileSync(at, "held\\n", -1);
    r = c.ok ? 0 : -c.error;
  }
  if (op === "take") {
    return r >= 0 ? 0 : -r;
  }
  console.log(\`\${op} \${r}\`);
  return r >= 0 ? 0 : 1;
};
`
    )
    const exe = path.join(dir, "probe")
    const built = HAS_CLANG ? spawnNish([probe, "--link", exe], { cwd: root, encoding: "utf8" }) : null
    if (built === null) {
      skip("skipped: fs_mode: no clang, so the probe cannot be built")
    } else if (built.status !== 0) {
      check("fs_mode: the probe builds natively", false, built.stderr)
    } else {
      const nodeArgs = [
        "--experimental-strip-types",
        "--no-warnings",
        "--import",
        path.join(root, "runtime", "nish.mjs"),
        "-e",
        `const m = await import(${JSON.stringify(probe)}); process.exit(m.main());`,
        "probe",
      ]
      // Each side runs under `umask` and any `pre` shell commands, through `sh`
      // so the child inherits them.
      const sides = [
        [
          "native",
          (umask, op, at, pre) => ["sh", ["-c", `${pre}umask ${umask}; exec "$0" "$@"`, exe, op, at]],
        ],
        [
          "node",
          (umask, op, at, pre) => [
            "sh",
            ["-c", `${pre}umask ${umask}; exec "$0" "$@"`, "node", ...nodeArgs, op, at],
          ],
        ],
      ]
      const ELOOP = -os.constants.errno.ELOOP
      const EFBIG = -os.constants.errno.EFBIG
      const modeOf = (p) => (fs.statSync(p).mode & 0o7777).toString(8)
      for (const [side, argvOf] of sides) {
        const run = (op, place, umask = "022", pre = "") => {
          const [cmd, args] = argvOf(umask, op, place, pre)
          const r = spawnSync(cmd, args, { cwd: dir, encoding: "utf8" })
          return `exit ${r.status} ${r.stdout.trim()}${r.stderr}`
        }
        const at = (name) => path.join(dir, `${side}-${name}`)
        const got = []
        const want = []
        const row = (label, actual, expected) => {
          got.push(`${label}: ${actual}`)
          want.push(`${label}: ${expected}`)
        }
        row(
          "new file",
          `${run("write600", at("new"))} mode ${modeOf(at("new"))}`,
          "exit 0 write600 0 mode 600"
        )
        row(
          "new file's bytes",
          JSON.stringify(fs.readFileSync(at("new"), "utf8")),
          JSON.stringify("secret\n")
        )
        fs.writeFileSync(at("old"), "an older and longer text\n", { mode: 0o644 })
        fs.chmodSync(at("old"), 0o644)
        row(
          "0644 file",
          `${run("write600", at("old"))} mode ${modeOf(at("old"))}`,
          "exit 0 write600 0 mode 600"
        )
        row(
          "0644 file's bytes",
          JSON.stringify(fs.readFileSync(at("old"), "utf8")),
          JSON.stringify("secret\n")
        )
        row(
          "0644 under umask 077",
          `${run("write644", at("wide"), "077")} mode ${modeOf(at("wide"))}`,
          "exit 0 write644 0 mode 644"
        )
        fs.writeFileSync(at("target"), "the target's own bytes\n", { mode: 0o644 })
        fs.chmodSync(at("target"), 0o644)
        fs.symlinkSync(path.basename(at("target")), at("link"))
        row(
          "through a link",
          `${run("write600", at("link"))} target ${modeOf(at("target"))} ${JSON.stringify(fs.readFileSync(at("target"), "utf8"))} still a link ${fs.lstatSync(at("link")).isSymbolicLink()}`,
          `exit 1 write600 ${ELOOP} target 644 ${JSON.stringify("the target's own bytes\n")} still a link true`
        )
        row(
          "directory",
          `${run("mkdir700", at("dir"))} mode ${modeOf(at("dir"))}`,
          "exit 0 mkdir700 0 mode 700"
        )
        fs.chmodSync(at("dir"), 0o755)
        row(
          "directory again",
          `${run("mkdir700", at("dir"))} mode ${modeOf(at("dir"))}`,
          "exit 1 mkdir700 -17 mode 755"
        )
        row("exclusive", `${run("excl", at("lock"))} mode ${modeOf(at("lock"))}`, "exit 0 excl 0 mode 600")
        row(
          "exclusive again",
          `${run("excl", at("lock"))} ${JSON.stringify(fs.readFileSync(at("lock"), "utf8"))}`,
          `exit 1 excl -17 ${JSON.stringify("held\n")}`
        )
        fs.symlinkSync(path.basename(at("nowhere")), at("dangling"))
        row(
          "exclusive at a dangling link",
          `${run("excl", at("dangling"))} target made ${fs.existsSync(at("nowhere"))}`,
          "exit 1 excl -17 target made false"
        )
        row(
          "exclusive whose write fails",
          `${run("excl", at("full"), "022", "trap '' XFSZ; ulimit -f 0; ")} left ${fs.existsSync(at("full"))}`,
          `exit 1 excl ${EFBIG} left false`
        )
        check(
          `fs_mode: under ${side === "native" ? "the native build" : "runtime/nish.mjs"} the modes read back with fs.statSync are the ones asked for, a link is refused, a taken path is -17 and a failed exclusive create leaves no file`,
          got.join("\n") === want.join("\n"),
          `--- want\n${want.join("\n")}\n--- got\n${got.join("\n")}`
        )
        // The Result forms (#2887) go through the same writers: Ok is 0 here
        // and Err is the errno negated, as the old forms answer it. Each row
        // below asks one of RT-24's or RT-25's properties of them directly.
        got.length = 0
        want.length = 0
        row(
          "Result form",
          `${run("result600", at("rnew"))} mode ${modeOf(at("rnew"))}`,
          "exit 0 result600 0 mode 600"
        )
        fs.writeFileSync(at("rold"), "an older and longer text\n", { mode: 0o644 })
        fs.chmodSync(at("rold"), 0o644)
        row(
          "Result form over a 0644 file",
          `${run("result600", at("rold"))} mode ${modeOf(at("rold"))} ${JSON.stringify(fs.readFileSync(at("rold"), "utf8"))}`,
          `exit 0 result600 0 mode 600 ${JSON.stringify("secret\n")}`
        )
        row(
          "createFileSync",
          `${run("create", at("rlock"))} mode ${modeOf(at("rlock"))}`,
          "exit 0 create 0 mode 600"
        )
        row(
          "createFileSync again",
          `${run("create", at("rlock"))} ${JSON.stringify(fs.readFileSync(at("rlock"), "utf8"))}`,
          `exit 1 create -17 ${JSON.stringify("held\n")}`
        )
        row(
          "byte form",
          `${run("bytes", at("rbytes"))} ${[...fs.readFileSync(at("rbytes"))].join(",")}`,
          "exit 0 bytes 0 0,128,255"
        )
        row(
          "Result form through a link",
          `${run("result600", at("link"))} target ${modeOf(at("target"))}`,
          `exit 1 result600 ${ELOOP} target 644`
        )
        row(
          "byte form through a link",
          `${run("bytes", at("link"))} target ${modeOf(at("target"))} ${JSON.stringify(fs.readFileSync(at("target"), "utf8"))} still a link ${fs.lstatSync(at("link")).isSymbolicLink()}`,
          `exit 1 bytes ${ELOOP} target 644 ${JSON.stringify("the target's own bytes\n")} still a link true`
        )
        row(
          "Result form at setuid 0o4600",
          `${run("setuid", at("rsetuid"))} made ${fs.existsSync(at("rsetuid"))}`,
          "exit 1 setuid -22 made false"
        )
        row(
          "createFileSync at setgid 0o2600",
          `${run("setgid", at("rsetgid"))} made ${fs.existsSync(at("rsetgid"))}`,
          "exit 1 setgid -22 made false"
        )
        row(
          "createFileSync at a negative mode",
          `${run("negmode", at("rnegmode"))} made ${fs.existsSync(at("rnegmode"))}`,
          "exit 1 negmode -22 made false"
        )
        fs.symlinkSync(path.basename(at("rnowhere")), at("rdangling"))
        row(
          "createFileSync at a dangling link",
          `${run("create", at("rdangling"))} target made ${fs.existsSync(at("rnowhere"))}`,
          "exit 1 create -17 target made false"
        )
        row(
          "createFileSync whose write fails",
          `${run("create", at("rfull"), "022", "trap '' XFSZ; ulimit -f 0; ")} left ${fs.existsSync(at("rfull"))}`,
          `exit 1 create ${EFBIG} left false`
        )
        // A directory this user may not write: root writes it anyway, so the
        // rows are asked only of another user.
        if (process.getuid?.() !== 0) {
          const EACCES = -os.constants.errno.EACCES
          fs.mkdirSync(at("ro"))
          fs.chmodSync(at("ro"), 0o500)
          for (const op of ["result600", "create", "bytes"]) {
            const inside = path.join(at("ro"), op)
            row(
              `${op} in a 0500 directory`,
              `${run(op, inside)} made ${fs.existsSync(inside)}`,
              `exit 1 ${op} ${EACCES} made false`
            )
          }
          fs.chmodSync(at("ro"), 0o700)
        } else {
          skip(
            `skipped: fs_mode: ${side}: running as root, so the Result forms' Err(13) in a 0500 directory is not asked`
          )
        }
        check(
          `fs_mode: under ${side === "native" ? "the native build" : "runtime/nish.mjs"} the Result forms write at the mode asked for, refuse a mode outside 0..0o777 with Err(22) and a link with Err(40), answer Err(17) at a taken path or a dangling link, and a createFileSync whose write fails leaves no file`,
          got.join("\n") === want.join("\n"),
          `--- want\n${want.join("\n")}\n--- got\n${got.join("\n")}`
        )
      }
      const lock = path.join(dir, "race.lock")
      const raced = spawnSync(exe, ["race", lock, exe], { cwd: dir, encoding: "utf8" })
      const raceGot = `exit ${raced.status} ${raced.stdout.trim()} ${fs.existsSync(lock) ? `${modeOf(lock)} ${JSON.stringify(fs.readFileSync(lock, "utf8"))}` : "no lock"}`
      check(
        "fs_mode: of eight children racing createFileSync for one path exactly one wins, the other seven answer -17, and the lock is the winner's at 0600",
        raceGot === `exit 0 winners 1 eexist 7 600 ${JSON.stringify("held\n")}`,
        `${raceGot}\n${raced.stderr}`
      )
    }
  }

  // WP29: an allocating parallel body compiles with NL9012 at the call, which
  // the link loop above does not assert: it reads a successful compile's stderr
  // for nothing but a failure report. Asked of `--json`, whose `code` is the contract, and again under
  // `--no-warn-performance`, which must silence it and change nothing else. The
  // fixture's existence is part of the assertion, as for `par_dst_short`.
  if (!only || "par_alloc".includes(only)) {
    const fixture = linkTests.includes("par_alloc")
    const entry = path.join(linkDir, "par_alloc", "main.ts")
    const compileJson = (extra) => {
      const out = path.join(buildDir, "link", `par_alloc-json${extra.length}`) + path.sep
      fs.rmSync(out, { recursive: true, force: true })
      const r = spawnNish([entry, "--json", "-o", out, ...extra], { cwd: root, encoding: "utf8" })
      return { status: r.status, objects: diagnosticsOf(r.stdout), stderr: r.stderr }
    }
    const warned = fixture ? compileJson([]) : null
    const quiet = fixture ? compileJson(["--no-warn-performance"]) : null
    const w = warned === null || warned.objects.length !== 1 ? null : warned.objects[0]
    check(
      "link/par_alloc: an allocating parallel body compiles with one NL9012 at the call, and --no-warn-performance silences it",
      w !== null &&
        quiet !== null &&
        warned.status === 0 &&
        w.code === "NL9012" &&
        w.severity === "performance" &&
        w.line === 23 &&
        w.column === 3 &&
        w.message.startsWith(
          "the body of this `parallelMapInto` allocates per element: `label` answers `i32` but allocates on every call"
        ) &&
        quiet.status === 0 &&
        quiet.objects.length === 0,
      warned === null
        ? "no such fixture: tests/link/par_alloc"
        : `warned: exit ${warned.status} ${JSON.stringify(warned.objects)}\nquiet: exit ${quiet.status} ${JSON.stringify(quiet.objects)}`
    )
  }
}

export const histogramAtomicSections = () => {
  if (!picks("histogramAtomic")) {
    return
  }
  // examples/histogram-atomic.ts, the Atomics section's measured program: its
  // four modes (local counts and one atomic add per bin, an atomic add per value,
  // a `Mutex` per value, one thread) print the same three lines, checksum 635830,
  // natively and under Node, which runs each task at its `spawn`.
  if (!only || "histogram-atomic".includes(only)) {
    const exe = path.join(buildDir, "histogram-atomic")
    const linked = spawnNish(["examples/histogram-atomic.ts", "--link", exe], {
      cwd: root,
      encoding: "utf8",
    })
    const want =
      "4 rounds of 4 shards of 2000000 values into 256 bins\n" +
      "counted in the bins 32000000\n" +
      "checksum of every round's bins: 635830\n"
    for (const mode of ["", "--per-value", "--lock", "--single"]) {
      const args = mode.length > 0 ? [mode] : []
      const native = linked.status === 0 ? spawnSync(exe, args, { encoding: "utf8" }) : null
      const node = spawnSync(
        "node",
        [
          "--experimental-strip-types",
          "--js-explicit-resource-management",
          "--no-warnings",
          "--import",
          path.join(root, "runtime", "nish.mjs"),
          "-e",
          `process.argv.unshift("histogram-atomic"); const m = await import("./examples/histogram-atomic.ts"); process.exit(m.main());`,
          "--",
          ...args,
        ],
        { cwd: root, encoding: "utf8" }
      )
      check(
        `examples/histogram-atomic.ts ${mode || "(local counts)"}: native and Node print checksum 635830`,
        native !== null &&
          native.status === 0 &&
          native.stdout === want &&
          node.status === 0 &&
          node.stdout === want,
        native === null
          ? linked.stderr
          : `native exit ${native.status}\n${native.stdout}${native.stderr}--- node exit ${node.status}\n${node.stdout}${node.stderr}`
      )
    }
  }

  // #618: a private function named after a libm function, called with a constant,
  // is folded as the C library's by LLVM unless its symbol is spelled apart
  // (`@floor$`), so `c_symbol_private_libm` prints under Node what its native
  // binary prints, which `expected.out` holds the link loop to.
  if (!only || "c_symbol_private_libm".includes(only)) {
    const entry = path.join(linkDir, "c_symbol_private_libm", "main.ts")
    const run = spawnSync(
      "node",
      [
        "--experimental-strip-types",
        "--no-warnings",
        "--import",
        path.join(root, "runtime", "nish.mjs"),
        "-e",
        `const m = await import(${JSON.stringify(entry)}); process.exit(m.main());`,
      ],
      { cwd: root, encoding: "utf8" }
    )
    const want = fs.readFileSync(path.join(linkDir, "c_symbol_private_libm", "expected.out"), "utf8")
    check(
      "link/c_symbol_private_libm: Node prints what the native binary prints",
      run.status === 0 && run.stdout === want,
      `exit ${run.status}\n--- native (expected.out)\n${want}--- node\n${run.stdout}${run.stderr}`
    )
  }
}

export const parMapVectorSections = () => {
  if (!picks("parMapVector")) {
    return
  }
  // #619: `parallelMapInto`'s element loop vectorises. `mapRange` tests `dst`'s
  // length in its loop condition as well as after the call to `f`, so once `f`
  // is inlined `opt -O3` drops the second test, the store is no longer
  // conditional, and the loop vectorises: about 3x on bench/par-regions.ts. With
  // the length tested only after the call the store stays conditional and no
  // vector `shl` is left (0 here, where this finds 16). The modules are linked
  // into one so that `scramble`, defined in the entry, is inlined into the
  // instance of `mapRange` in `threads.ll`, as `--link`'s LTO does.
  if (!only || "par_map_vector".includes(only)) {
    if (!has("opt") || !has("llvm-link")) {
      skip("par_map_vector: the vectorisation check needs opt and llvm-link")
    } else {
      const work = path.join(buildDir, "par_map_vector") + path.sep
      fs.rmSync(work, { recursive: true, force: true })
      const built = spawnNish([path.join(linkDir, "par_map_vector", "main.ts"), "-o", work], {
        cwd: root,
        encoding: "utf8",
      })
      const all = path.join(work, "all.ll")
      const linked =
        built.status === 0
          ? spawnSync(
              "llvm-link",
              ["-S", path.join(work, "main.ll"), path.join(work, "threads.ll"), "-o", all],
              {
                encoding: "utf8",
              }
            )
          : null
      const o =
        linked !== null && linked.status === 0
          ? spawnSync("opt", ["-O3", "-S", "-mtriple=x86_64-unknown-linux-gnu", all], { encoding: "utf8" })
          : null
      const shifts = o === null ? 0 : (o.stdout.match(/= shl <\d+ x i32>/g) ?? []).length
      check(
        "par_map_vector: opt -O3 vectorises parallelMapInto's element loop (#619)",
        o !== null && o.status === 0 && shifts > 0,
        o === null
          ? `${built.stderr}${linked === null ? "" : linked.stderr}`
          : `${o.stderr}vector shl: ${shifts}`
      )
    }
  }

  // WP29 P3, R2: a guard's lock is released at a `return` (and an `orReturn`)
  // after the returned value is computed and before control leaves, unlike a
  // scope's join, which runs before the value. The link goldens hold the whole
  // IR; this names the order itself, so a golden regenerated with the release
  // moved ahead of the value fails here rather than passing as a new golden.
  // In each function below every `ret` with a value is preceded by the release
  // store, and the value it returns is computed before that store.
  if (!only || "thread_mutex".includes(only)) {
    for (const [name, fn] of [
      ["thread_mutex_or_return", "addOk"],
      ["thread_mutex_exit_paths", "firstOver"],
      ["thread_mutex_exit_paths", "evensToSix"],
    ]) {
      const golden = path.join(linkDir, name, "main.ll")
      const text = fs.existsSync(golden) ? fs.readFileSync(golden, "utf8") : ""
      const body = new RegExp(`^define [^\\n]*@${fn}\\(.*?^}$`, "ms").exec(text)
      const lines = body === null ? [] : body[0].split("\n").map((l) => l.trim())
      const rets = []
      const bad = []
      lines.forEach((line, i) => {
        const ret = /^ret .+ (%\d+)$/.exec(line)
        if (ret === null) {
          return
        }
        rets.push(i)
        const release = lines[i - 1] ?? ""
        const computed = lines.slice(0, i - 1).some((l) => l.startsWith(`${ret[1]} = `))
        if (!/^store atomic i32 0, i32\* %\d+ release, align 4$/.test(release) || !computed) {
          bad.push(`${line} (preceded by: ${release})`)
        }
      })
      check(
        `link/${name}: ${fn} releases its lock after the returned value is computed, and before each \`ret\``,
        rets.length > 0 && bad.length === 0,
        body === null ? `no @${fn} in ${golden}` : bad.join("\n") || "no `ret` with a value"
      )
    }
  }
}

export const fsExistsSyncThreadsLlSections = () => {
  if (!picks("fsExistsSyncThreadsLl")) {
    return
  }
  // Two: the cache key has to be load-bearing. A `--threads` module wants
  // `@nish_arena` in thread-local storage and the default objects define it as an
  // ordinary global, so handing a case the wrong objects has to be a link error
  // rather than a program with two arenas. `ld` does refuse it -- "TLS reference
  // ... mismatches non-TLS definition" -- and this is where that is written down,
  // because it is the property the whole cache rests on.
  const threadsLl = caseLl("mem_threads_arena")
  if (fs.existsSync(threadsLl)) {
    const rt = runtimeObjects([])
    const exe = path.join(buildDir, "runtime-obj", "threads_against_default")
    const cc =
      rt.error === null
        ? spawnSync("clang", ["-Wno-override-module", "-O2", threadsLl, ...rt.objects, "-lm", "-o", exe], {
            cwd: root,
          })
        : null
    check(
      "runtime objects: a --threads module refuses to link against the default runtime",
      cc !== null && cc.status !== 0,
      cc === null
        ? rt.error
        : "it linked. The object cache's key is then not load-bearing, and a case could be\n" +
            "handed a runtime built for another one and run with two arenas instead of failing."
    )
  }
}

export const builderRuntimeSections = () => {
  if (!picks("builderRuntime")) {
    return
  }
  // What a golden cannot show of `nish:string`: the range check of `appendBytes`
  // natively and under Node, and that each scope's exit really frees its bytes.
  if (selects("builder_runtime")) {
    const dir = path.join(buildDir, "builder-runtime")
    fs.mkdirSync(dir, { recursive: true })
    const range = path.join(dir, "range.ts")
    for (const [start, end] of [
      [2, 1],
      [-1, 2],
      [0, 4],
    ]) {
      fs.writeFileSync(
        range,
        `import { builder } from "nish:string"
export const main = (): i32 => {
  const b = builder()
  const bytes = new Array<u8>(3)
  // Read from an array: a literal range that breaks the contract is refused when it compiles.
  const at: i32[] = [${start}, ${end}]
  b.appendBytes(bytes, at[0], at[1])
  console.log("appended")
  return 0
}
`
      )
      const exe = path.join(dir, "range")
      const built = spawnNish([range, "--link", exe, "-o", `${exe}.ll`], {
        cwd: root,
        encoding: "utf8",
        timeout: 60000,
      })
      const ran = built.status === 0 ? spawnSync(exe, { encoding: "utf8", timeout: 60000 }) : built
      const said = `slice out of range: [${start}, ${end}) of length 3\n`
      check(
        `builder_runtime: appendBytes(bytes, ${start}, ${end}) of three bytes exits 1 natively`,
        built.status === 0 && ran.status === 1 && ran.stdout === "" && ran.stderr === said,
        `exit ${ran.status}\n${ran.stdout}${ran.stderr}`
      )
      const hosted = runUnderPrelude(range, [], "main", { timeout: 60000 })
      check(
        `builder_runtime: appendBytes(bytes, ${start}, ${end}) of three bytes exits 1 under Node`,
        hosted.status === 1 && hosted.stdout === "" && hosted.stderr === said,
        `exit ${hosted.status}\n${hosted.stdout}${hosted.stderr}`
      )
    }

    // `appendBytes` checks its range as a caller contract, so a default build
    // accepts a call whose guard proves it and refuses any other at the call.
    for (const [what, guard, want] of [
      ["accepts a guarded", "if (start >= 0 && start <= end && end <= bytes.length) ", 0],
      ["refuses an unguarded", "", 1],
    ]) {
      const guarded = path.join(dir, "guarded.ts")
      fs.writeFileSync(
        guarded,
        `import { builder } from "nish:string"
export const cut = (bytes: u8[], start: i32, end: i32): string => {
  const out = builder()
  ${guard}{ out.appendBytes(bytes, start, end) }
  return out.toString()
}
export const main = (): i32 => (cut([97, 98, 99], 1, 3) === "bc" ? 0 : 3)
`
      )
      const exe = path.join(dir, "guarded")
      fs.rmSync(exe, { force: true })
      // strict: the panic gate is what is under test, so no `--allow-panics`.
      const built = spawnSync(NISH, [guarded, "--link", exe, "-o", `${exe}.ll`], {
        cwd: root,
        encoding: "utf8",
        timeout: 60000,
      })
      const said = `${built.stdout}${built.stderr}`
      const ran = built.status === 0 ? spawnSync(exe, { encoding: "utf8", timeout: 60000 }) : built
      check(
        `builder_runtime: a default build ${what} appendBytes`,
        want === 0
          ? built.status === 0 && ran.status === 0
          : built.status === 1 && said.includes("guarded.ts:4:") && !said.includes("nish:string:"),
        `exit ${built.status}, ran ${ran.status}\n${said}`
      )
    }

    // Two bytes of a three-byte character: Node decodes them to one U+FFFD, which
    // is three bytes itself, so `length` has to count the bytes appended.
    const cut = path.join(dir, "cut.ts")
    fs.writeFileSync(
      cut,
      `import { builder } from "nish:string"
export const main = (): i32 => {
  const b = builder()
  const bytes: u8[] = [226, 130]
  b.appendBytes(bytes, 0, 2)
  const all = builder()
  all.appendBuilder(b)
  b.appendBuilder(b)
  console.log(\`${"${b.length} ${all.length}"}\`)
  const twice = builder()
  twice.append("ab")
  twice.append("c")
  twice.appendBuilder(twice)
  console.log(twice.toString())
  return 0
}
`
    )
    const cutExe = path.join(dir, "cut")
    const cutBuilt = spawnNish([cut, "--link", cutExe, "-o", `${cutExe}.ll`], {
      cwd: root,
      encoding: "utf8",
      timeout: 60000,
    })
    const cutNative =
      cutBuilt.status === 0 ? spawnSync(cutExe, { encoding: "utf8", timeout: 60000 }) : cutBuilt
    const cutHosted = runUnderPrelude(cut, [], "main", { timeout: 60000 })
    check(
      "builder_runtime: `length` counts the bytes of a cut character, and a builder appends itself, natively and under Node",
      cutNative.stdout === "4 2\nabcabc\n" && cutHosted.stdout === "4 2\nabcabc\n",
      `native ${cutNative.stdout}${cutNative.stderr}\nnode ${cutHosted.stdout}${cutHosted.stderr}`
    )

    // The builder stack is a native-only part of runtime-text.c, so on wasm32
    // runtime-region.c may name neither it nor its release.
    const nm = ["llvm-nm", "llvm-nm-18"].find(has)
    if (nm === undefined) {
      skip(
        "builder_runtime: no llvm-nm on PATH, so the symbols runtime-region.c names on wasm32 are not read"
      )
    } else {
      const regionObject = path.join(dir, "region-wasm.o")
      const regionUnit = spawnSync(
        "clang",
        ["-O1", "-D__wasm__", "-c", path.join(root, "runtime/runtime-region.c"), "-o", regionObject],
        { encoding: "utf8", timeout: 60000 }
      )
      const regionNames =
        regionUnit.status === 0
          ? spawnSync(nm, ["-u", regionObject], { encoding: "utf8", timeout: 60000 })
          : regionUnit
      check(
        "builder_runtime: runtime-region.c names no builder symbol when it is built for wasm32",
        regionNames.status === 0 &&
          regionNames.stdout.includes("nish_region_chunk") &&
          !regionNames.stdout.includes("nish_builder"),
        `${regionNames.stdout}${regionNames.stderr}`
      )
    }

    // The unit asserts the size of its own slot, which a 64-bit build cannot
    // check for wasm32's four-byte pointers.
    fs.writeFileSync(
      path.join(dir, "stdlib.h"),
      "void abort(void); void *malloc(unsigned long); void *calloc(unsigned long, unsigned long); void free(void *); void exit(int);\n"
    )
    const narrow = spawnSync(
      "clang",
      [
        "--target=wasm32-unknown-unknown",
        "-ffreestanding",
        "-isystem",
        dir,
        "-Os",
        "-c",
        path.join(root, "runtime/runtime-region.c"),
        "-o",
        path.join(dir, "region-32.o"),
      ],
      { encoding: "utf8", timeout: 60000 }
    )
    check(
      "builder_runtime: runtime-region.c compiles for a 32-bit target",
      narrow.status === 0,
      narrow.stderr
    )

    // A private name `nish:string` shared with `std/region.ts` would have both
    // qualified by their path from the entry, which holds that directory's depth.
    const spelled = [
      path.join(root, "tests/cases/mem_builder_region.ts"),
      "tests/cases/mem_builder_region.ts",
    ].map((entry) => {
      const ll = path.join(dir, "names.ll")
      const built = spawnNish([entry, "-o", ll], { cwd: root, encoding: "utf8", timeout: 60000 })
      return built.status === 0
        ? fs.readFileSync(ll, "utf8").replace(/^(source_filename|; ).*$/gm, "")
        : built.stderr
    })
    check(
      "builder_runtime: a program with a region and a builder has no clashing private name",
      spelled[0] === spelled[1] &&
        spelled[0].includes("@nish.openIn(") &&
        !/@nish\.\w*std_\w*\$\./.test(spelled[0]),
      [...new Set(spelled.join("\n").match(/@nish\.\w*\$\.\w+/g))].join("\n")
    )

    // A host rewinds the arena after an exported call and frees no builder, so
    // the function it calls does. Without the flag it leaves them to its caller.
    const releases = (entry, flags) => {
      const ll = path.join(dir, "export.ll")
      const built = spawnNish([entry, "-o", ll, ...flags], {
        cwd: root,
        encoding: "utf8",
        timeout: 60000,
      })
      const body =
        built.status === 0 ? fs.readFileSync(ll, "utf8").split("@greeting(")[1].split("\n}")[0] : ""
      const parts = body.split("call void @nish_builders_release(")
      const early = parts.length > 1 && parts[parts.length - 1].includes("tail call ")
      return `exit ${built.status}, ${parts.length - 1} release(s)${early ? ", then a tail call" : ""}`
    }
    const exported = "tests/link/builder_export_header/greeting.ts"
    const header = ["--emit-header", path.join(dir, "export.h")]
    const described = releases(exported, header)
    const own = releases(exported, [])
    check(
      "builder_runtime: an exported function a host calls frees the builders it made",
      described === "exit 0, 1 release(s)" && own === "exit 0, 0 release(s)",
      `with --emit-header: ${described}\nwithout: ${own}`
    )

    // Its last call takes scalars alone, so nothing it is given can hold one of
    // the builders freed before it, and it stays a tail call.
    const tail = path.join(dir, "tail.ts")
    fs.writeFileSync(
      tail,
      `import { builder } from "nish:string"
export const nums = (n: i32): u8[] => {
  const xs: u8[] = []
  for (let i = 0; i < n; i++) xs.push(65)
  return xs
}
export const greeting = (n: i32): u8[] => {
  const out = builder()
  out.append("hello, ")
  return nums(out.length + n)
}
`
    )
    const tailed = releases(tail, header)
    check(
      "builder_runtime: an exported function frees its builders before its tail call",
      tailed === "exit 0, 1 release(s), then a tail call",
      tailed
    )

    // Each loop makes 1,000 builders of 4 MB. The 1 GB address space holds them
    // only if the exit of the scope it is named for frees each one.
    const loops = [
      [
        "a function",
        "const one = (): i32 => { const b = builder(); b.reserve(4000000); return b.length }",
        "n += one()",
      ],
      ["a pass", "", "const b = builder(); b.reserve(4000000); n += b.length"],
    ]
    // `Arena.mark` turns the scopes of its function's passes off, and a function
    // that pushes into its caller's array takes none, so that only the block's
    // own exit is left to free these.
    const block = "using a = arena(); const b = builder(); b.reserve(4000000); n += b.length"
    const marked = "const m = Arena.mark(); if (m < 0) { return 1 }"
    const leaves = `const one = (i: i32, kept: string[]): i32 => {
  let n = 0
  kept.push(\`${"$"}{i}\`)
  { ${block}\nif (i >= 0) { return n }\nn += 1 }
  return n
}`
    loops.push(
      // `one` answers a string, so it has no scope of its own: its call frees the
      // builder it left (the call-site reclaim).
      [
        "a call that answers a string",
        'const one = (): string => { const b = builder(); b.reserve(4000000); b.append("x"); return b.toString() }',
        "n += one().length - 1",
        marked,
      ],
      ["a `using arena()` block", "", `{ ${block} }`, marked],
      ["a block that `continue` leaves", "", `${block}\nif (i >= 0) { continue }\nn += 1`, marked],
      [
        "a block that `break` leaves",
        "",
        `for (let j = 0; j < 2; j++) { ${block}\nif (i >= 0) { break }\nn += 1 }`,
        marked,
      ],
      [
        "a block a labelled `continue` leaves",
        "",
        `out: for (let k = 0; k < 1; k++) { for (let j = 0; j < 2; j++) { ${block}\nif (i >= 0) { continue out }\nn += 1 } }`,
        marked,
        ["--compat=labels", "--number-mode", "i32"],
      ],
      ["a block that `return` leaves", leaves, "n += one(i, kept)", `${marked}\nconst kept: string[] = []`],
      // The addend is negative, which is where a recursion that adds after its
      // call would leave the loop it is made into, if it were made into one.
      [
        "a recursion that adds",
        `const down = (n: i32, step: i32): i32 => {
  if (n <= 0) { return 0 }
  const b = builder()
  b.reserve(4000000)
  const k = step + b.length
  return k + down(n - 1, step)
}`,
        "n += down(2, -1) + 2",
        marked,
      ]
    )
    if (process.platform !== "linux") {
      skip("builder_runtime: the address-space cap needs Linux")
    }
    for (const [what, helper, body, first, flags = []] of process.platform === "linux" ? loops : []) {
      const source = path.join(dir, "frees.ts")
      fs.writeFileSync(
        source,
        `import { builder } from "nish:string"
${helper}
export const main = (): i32 => {
  ${first ?? ""}
  let n = 0
  for (let i = 0; i < 1000; i++) { ${body} }
  return n
}
`
      )
      const exe = path.join(dir, "frees")
      const built = spawnNish([source, ...flags, "--link", exe, "-o", `${exe}.ll`], {
        cwd: root,
        encoding: "utf8",
        timeout: 60000,
      })
      const ran =
        built.status === 0
          ? spawnSync("bash", ["-c", 'ulimit -v 1000000 && exec "$1"', "bash", exe], {
              encoding: "utf8",
              timeout: 60000,
            })
          : built
      check(
        `builder_runtime: the exit of ${what} frees the builders it made`,
        built.status === 0 && ran.status === 0,
        `exit ${ran.status}\n${ran.stdout}${ran.stderr}`
      )
    }
  }

  // Two processes printing to one pipe, as a prefork server's workers do. A
  // `console.log` line of at most `PIPE_BUF` bytes, newline included, is one
  // `write`, which the kernel never mixes with another process's (RT-11 in
  // docs/security/runtime.md). The helper starts the program twice, one printing
  // `a`s and one `b`s, reads slowly enough that the pipe stays full, and answers
  // 2 for a line that holds both or has the wrong length.
  if (selects("console_log_one_write")) {
    const dir = path.join(buildDir, "console_log_one_write")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    const source = path.join(dir, "writer.ts")
    const writer = path.join(dir, "writer")
    const helper = path.join(dir, "two-writers")
    fs.writeFileSync(
      source,
      `export const main = (): i32 => {
  const line: string = process.argv[1]
  for (let i: i32 = 0; i < 20000; i++) console.log(line)
  return 0
}
`
    )
    fs.writeFileSync(
      `${helper}.c`,
      `#include <limits.h>
#include <stdlib.h>
#include <string.h>
#include <sys/wait.h>
#include <unistd.h>

int main(int argc, char **argv) {
  if (argc != 3) return 4;
  static char text[4096], in[65536];
  int fds[2], lines = 0, status;
  size_t len = 0, want = (size_t)atoi(argv[2]);
  char first = 0;
  if (want == 0) want = (PIPE_BUF < 4096 ? PIPE_BUF : 4096) - 1;
  if (want >= sizeof text || pipe(fds) != 0) return 4;
  alarm(60);
  for (int i = 0; i < 2; i++) {
    pid_t child = fork();
    if (child < 0) return 4;
    if (child == 0) {
      alarm(60);
      memset(text, "ab"[i], want);
      if (dup2(fds[1], 1) != 1) _exit(4);
      close(fds[0]);
      close(fds[1]);
      execl(argv[1], argv[1], text, (char *)0);
      _exit(4);
    }
  }
  close(fds[1]);
  for (ssize_t n; (n = read(fds[0], in, sizeof in)) > 0; usleep(100))
    for (ssize_t i = 0; i < n; i++) {
      if (in[i] == '\\n') {
        if (len != want) return 2;
        len = 0;
        lines++;
      } else {
        if (len++ == 0) first = in[i];
        if (in[i] != first) return 2;
      }
    }
  for (int i = 0; i < 2; i++)
    if (wait(&status) < 0 || status != 0) return 3;
  return lines == 40000 && len == 0 ? 0 : 3;
}
`
    )
    const built = spawnNish([source, "--link", writer], { cwd: root, encoding: "utf8", timeout: 120000 })
    const cc = spawnSync("clang", ["-std=gnu11", "-Wall", "-Werror", "-O2", `${helper}.c`, "-o", helper], {
      cwd: root,
      encoding: "utf8",
      timeout: 120000,
    })
    const ready = built.status === 0 && cc.status === 0
    for (const [what, length] of [
      ["of 41 bytes", "40"],
      ["as long as the pipe keeps whole", "0"],
    ]) {
      const ran = ready ? spawnSync(helper, [writer, length], { cwd: dir, timeout: 90000 }) : null
      check(
        `console_log_one_write: two processes' console.log lines ${what} never mix on one pipe`,
        ran !== null && ran.status === 0,
        ran === null
          ? `${built.stdout}${built.stderr}${cc.stderr}`
          : `the helper answered ${ran.status ?? ran.signal} (2: a mixed line, 3: a lost line or a failed writer, 4: no setup)`
      )
    }
  }
}

export const tiersSections = () => {
  if (!picks("tiers")) {
    return
  }
  // The import rule of `std/`'s tiers (`.claude/linting.md` → "The library's
  // tiers"). `tests/fixtures/tiers/` is linted at the paths biome.json's overrides
  // match, in a tree of its own that has the repository's biome.json and plugins;
  // each fixture marks the imports that must be refused, so a rule that fires too
  // little and one that fires too much both fail.
  if (selects("tiers")) {
    const dir = path.join(buildDir, "tiers")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.cpSync(path.join(root, "tests", "fixtures", "tiers"), dir, { recursive: true })
    fs.cpSync(path.join(root, "biome-plugins"), path.join(dir, "biome-plugins"), { recursive: true })
    // Without `vcs`, whose ignore file is the repository's and leaves out build/.
    const config = JSON.parse(fs.readFileSync(path.join(root, "biome.json"), "utf8"))
    fs.writeFileSync(
      path.join(dir, "biome.json"),
      JSON.stringify({ ...config, root: true, vcs: { enabled: false } })
    )
    const linted = spawnSync(
      path.join(root, "node_modules", ".bin", "biome"),
      ["lint", "--max-diagnostics=none", "--reporter=json", "."],
      { cwd: dir, encoding: "utf8", timeout: 120000 }
    )
    let refused = null
    try {
      refused = JSON.parse(linted.stdout)
        .diagnostics.filter((d) => d.category === "lint/style/noRestrictedImports")
        .map((d) => `${d.location.path}:${d.location.start.line}`)
    } catch {
      // Not a report: every check below fails with what biome printed.
    }
    const fixtures = fs
      .readdirSync(path.join(root, "tests", "fixtures", "tiers"), { recursive: true })
      .filter((file) => file.endsWith(".ts"))
      .sort()
    for (const file of fixtures) {
      const want = fs
        .readFileSync(path.join(dir, file), "utf8")
        .split("\n")
        .flatMap((line, i) => (line.endsWith("// refused") ? [`${file}:${i + 1}`] : []))
      const missed = want.filter((at) => !refused?.includes(at))
      const extra = (refused ?? []).filter((at) => at.startsWith(`${file}:`) && !want.includes(at))
      check(
        `tiers: biome.json refuses the imports ${file} marks and no others`,
        linted.status === 1 && want.length > 0 && missed.length === 0 && extra.length === 0,
        `not refused: ${missed.join(" ")}\nrefused: ${extra.join(" ")}\nbiome exited ${linted.status}: ${linted.stderr}`
      )
    }
  }
}
