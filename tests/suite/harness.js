/**
 * What two or more areas share: the compiler under test, `check`, the arguments and the shard deal.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { createRequire } from "node:module"
import { linkCompiler } from "../self/compiler-cache.js"
import { withAllowPanics } from "../allow-panics.js"
import { seedForOracle, withoutSeed } from "../self/seed.js"
import { defaultJobs, jobsFrom, pool, run as spawnAsync } from "../pool.js"
import { moduleChecks, openVerifier } from "../verify-memo.js"
import { tsUnder } from "../self/corpus.js"
import { panicOracle } from "../panics-oracle.js"
import { blockingStdio } from "../stdio.js"
import { suiteSource } from "../suite-source.js"
import { isRecording, keepsAccessTimes, perSection, readsUnder, steadyGit, uncovered } from "./std-reads.js"
import { judgedJob, unlistedSkips } from "./ci-skips.js"
import { enforced, forget, overBudget, said, stopwatch, twoFixes } from "../suite-budget.js"
import {
  creditedList,
  exactFlagsAt,
  exactLists,
  linkCost,
  SECTION_LINKS,
  sectionKeys,
  shareFlagAt,
  shareList,
  speedLinks,
} from "./sections.js"

export const require = createRequire(import.meta.url)

// Before the first line is printed: a non-blocking pipe queues what the
// reader is not ready for, and `summarise()`'s `process.exit` drops the queue
// (tests/stdio.js; the "stdio:" checks below prove it).
blockingStdio()

export const root = path.resolve(import.meta.dirname, "..", "..")
/** The suite's own source, for the checks that read it (`tests/suite-source.js`). */
export const SUITE = suiteSource(root)
/**
 * Every module of the compiler, as a path under `src/` with `/` separators
 * (`checker/checker.ts`), sorted. `src/` is grouped into domain folders, so a
 * flat `readdirSync` of it would find `compile.ts` alone.
 */
export const srcModules = () =>
  tsUnder(path.join(root, "src"))
    .map((f) => f.split(path.sep).join("/"))
    .sort()
/**
 * The compiler under test: stage1, `src/` linked by the seed once per run,
 * and every compile in this file is a spawn of it.
 *
 * Where it lives is part of what it is. `src/compile.ts` finds its package
 * root -- `scripts/build.sh` for `--link`, `std/` for a `nish/<module>` import
 * -- by climbing one directory from its own `argv[0]` (`packageRoot`), so the
 * binary has to sit one level below the repository root. Under `build/test/`
 * it would find no package and fall back to the working directory, which the
 * checks that run it from inside a fixture's tree would then be testing
 * instead of the compiler.
 */
export const NISH = path.join(root, "build", "nish-test")
/**
 * The compiler under test, run as `spawnSync` would, with `--allow-panics`
 * where the line builds a program that may panic on purpose
 * (`tests/allow-panics.js`): a case, a fixture, never an example.
 */
export const spawnNish = (args, options) => spawnSync(NISH, withAllowPanics(NISH, args), options)
/** The codes a build out of no-panic scope is refused with: a site of its own (NL2457), or one a call reaches (NL2458). */
export const NO_PANIC_CODES = ["NL2457", "NL2458"]
export const casesDir = path.join(root, "tests", "cases")
export const buildDir = path.join(root, "build", "test")
fs.mkdirSync(buildDir, { recursive: true })
// Every `--link` and `nish run` keeps the compiled runtime in a cache
// (`$XDG_CACHE_HOME/nish/runtime`), so the suite has one of its own, emptied
// each run: an entry the developer's own builds left would otherwise decide
// what an unrelated check links, and that check would never take the miss.
// A check that needs a cold cache, or no cache at all, still sets its own.
const suiteCache = path.join(buildDir, "xdg-cache")
fs.rmSync(suiteCache, { recursive: true, force: true })
process.env.XDG_CACHE_HOME = suiteCache

/**
 * The C runtime's translation units, as a direct `clang` line has to spell
 * them: `runtime.c` is the core every program touches, `runtime-text.c` builds
 * strings and spells numbers, `runtime-os.c` wraps the
 * system calls, `runtime-parallel.c` divides work across threads,
 * `runtime-cross.c` copies the strings and arrays that cross between them,
 * `runtime-host.c` holds the wall clock, entropy, file times and signals,
 * `runtime-net.c` the sockets of `nish:net`, `runtime-uring.c` the io_uring
 * rings that will hold them past `RLIMIT_NOFILE`, `runtime-simd.c` the byte
 * searches that read a vector at a time, `runtime-aes.c` AES-GCM on the
 * CPU's AES instructions, `runtime-sha256.c` the SHA-256 block on its SHA
 * instructions, `runtime-chacha20.c` ChaCha20's keystream on AVX2 or
 * NEON, `runtime-checksum.c` CRC-32 on its carry-less
 * multiply or CRC instructions, `runtime-term.c` stdin and the terminal of
 * `nish:term`, `runtime-bytes.c` the byte-class runs of `nish/bytes`,
 * `runtime-sandbox.c` the `--sandbox` confinement and `runtime-shm.c` the
 * shared-memory regions of `nish/sync/shm` and `runtime-region.c` the arenas a program
 * makes and frees one at a time and `runtime-async.c` the executor `spawn` parks tasks on, split apart so that each carries its own `.text*`
 * budget (the `*_TEXT_BUDGET` constants in tests/runtime-budgets.js). `scripts/build.sh` pairs every one
 * of them with `runtime.c`, and its `--runtime-from` link needs an object for each,
 * which is why `nish run`'s runtime cache (src/driver/run-cache.ts) lists the same nineteen
 * (`runtime-async.c` among them, though a link takes its object only for async IR):
 * the two lists move together, as `runtime-aes.c` joined both with the compiler's
 * first call into it (WP38 S5).
 *
 * Named here rather than written out at each link so that a third unit is one
 * edit, and spelled out at all -- `scripts/build.sh` pairs the two itself, so
 * the builds that go through it need only name `runtime.c` -- because a link
 * line this suite gets wrong should fail as a link error rather than be quietly
 * repaired on the way past.
 */
export const RUNTIME_C = [
  "runtime/runtime.c",
  "runtime/runtime-text.c",
  "runtime/runtime-os.c",
  "runtime/runtime-parallel.c",
  "runtime/runtime-cross.c",
  "runtime/runtime-host.c",
  "runtime/runtime-net.c",
  "runtime/runtime-uring.c",
  "runtime/runtime-simd.c",
  "runtime/runtime-aes.c",
  "runtime/runtime-sha256.c",
  "runtime/runtime-chacha20.c",
  "runtime/runtime-checksum.c",
  "runtime/runtime-term.c",
  "runtime/runtime-bytes.c",
  "runtime/runtime-sandbox.c",
  "runtime/runtime-shm.c",
  "runtime/runtime-region.c",
  "runtime/runtime-async.c",
]

/** The driver every case without its own `.c` and without an `export main` is linked with. */
export const DRIVER_C = path.join(root, "tests", "driver.c")

/**
 * The C a case is linked against -- `runtime.c`, `runtime-os.c` and the shared
 * driver -- compiled to object files once per run instead of once per case.
 *
 * The measurement, on a four-core Linux box: naming the three sources in a
 * case's link costs 470 ms, linking the same module against prebuilt objects
 * costs 91 ms, and building the objects costs 362 ms once. Over the 183 cases
 * that carry a `.out` that is the difference between 86 s of clang and 17 s.
 *
 * **`defines` is the cache key, and it is the whole of what can make one case
 * need a differently built runtime.** Today that is `-DNISH_THREADS=1` alone,
 * which moves `nish_arena` into thread-local storage. A wrong-but-fast link
 * would be worse than a slow one, so the key is checked rather than trusted,
 * in the two `runtime objects:` checks after section A: one relinks a case from
 * the sources and requires the same bytes out, and one requires a `--threads`
 * module linked against the *default* objects to **fail**. It does — `ld`
 * refuses a TLS reference against a non-TLS definition — so a case handed the
 * wrong objects is a red line rather than a program with two arenas.
 *
 * Nothing here survives a run. The objects are built on their first use in each
 * process, so a `runtime.c` edited between runs can never be linked against the
 * object a previous run left behind.
 */
const runtimeObjectCache = new Map()
export const runtimeObjects = (defines) => {
  const key = defines.join(" ")
  const cached = runtimeObjectCache.get(key)
  if (cached !== undefined) {
    return cached
  }
  const dir = path.join(buildDir, "runtime-obj", key.replace(/[^A-Za-z0-9]+/g, "_") || "default")
  fs.mkdirSync(dir, { recursive: true })
  const built = { objects: [], driver: null, error: null }
  for (const src of [...RUNTIME_C, DRIVER_C]) {
    const obj = path.join(dir, path.basename(src).replace(/\.c$/, ".o"))
    const cc = spawnSync("clang", ["-O2", ...defines, "-c", src, "-o", obj], { cwd: root })
    if (cc.status !== 0) {
      built.error = `could not compile ${src}${key.length > 0 ? ` with ${key}` : ""}:\n${cc.stderr}`
      break
    }
    if (src === DRIVER_C) {
      built.driver = obj
    } else {
      built.objects.push(obj)
    }
  }
  runtimeObjectCache.set(key, built)
  return built
}

/**
 * The first case linked under each object key, kept so the equivalence check
 * can replay it from the sources. `fromSource` is the command line this suite
 * used before the objects existed, argument for argument.
 */
export const linkSpecimens = new Map()

/** Keep `specimen` as the one for `key`, unless a link before it already was. */
const keepSpecimen = (key, specimen) => {
  if (!linkSpecimens.has(key)) {
    linkSpecimens.set(key, specimen)
  }
}

/**
 * The `clang` line that links one compiled case against the prebuilt runtime,
 * without running it: `args` wants only `-o <exe>` after it.
 *
 * `driver` is `DRIVER_C` for the shared driver, a path for a case that brings
 * its own `.c`, and null when the module carries its own `main`. `defines` says
 * how the runtime has to have been built, and is what selects the objects.
 * `error` is the runtime's own compile failure, and null when there is a line.
 *
 * The specimen comes back rather than being kept here because section A links
 * its cases concurrently, and has to keep them in corpus order, not in the
 * order the links started; {@link linkNative} keeps it straight away.
 */
export const linkLine = (ll, { driver = null, defines = [], libm = false } = {}) => {
  const rt = runtimeObjects(defines)
  if (rt.error !== null) {
    return { error: rt.error, args: null, key: null, specimen: null }
  }
  const tail = libm ? ["-lm"] : []
  const driverObject = driver === DRIVER_C ? rt.driver : driver
  const args = [
    "-Wno-override-module",
    "-O2",
    ll,
    ...(driverObject === null ? [] : [driverObject]),
    ...rt.objects,
    ...tail,
  ]
  const specimen = {
    ll,
    fromObjects: args,
    // `-D` sits on the from-source line because it is compiling the runtime
    // there; on the object line it is already baked in, which is precisely
    // what the byte comparison of the two is asserting.
    fromSource: [
      "-Wno-override-module",
      "-O2",
      ...defines,
      ll,
      ...(driver === null ? [] : [driver]),
      ...RUNTIME_C,
      ...tail,
    ],
  }
  return { error: null, args, key: defines.join(" "), specimen }
}

/**
 * Link one compiled case into a runnable binary, against the prebuilt runtime,
 * with the options {@link linkLine} takes.
 *
 * Answers in `spawnSync`'s shape, so a caller reads `status` and `stderr` the
 * way it always did; a runtime that would not compile is reported as a link
 * failure against the case, because that is what it is from here.
 */
export const linkNative = (exe, ll, options = {}) => {
  const line = linkLine(ll, options)
  if (line.error !== null) {
    return { status: 1, stdout: "", stderr: line.error }
  }
  keepSpecimen(line.key, line.specimen)
  return spawnSync("clang", [...line.args, "-o", exe], { cwd: root })
}

/**
 * Times each section and link program for the time budget (tests/suite-budget.js).
 * Null until the end of this file, which itself asks `picks` for keys: no
 * section has started then.
 */
let watch = null

/** Which files of `std/` each section reads (tests/suite/std-reads.js), or null where nothing can tell. */
let stdReads = null
/** Ends the watched time of the section before: what follows is no section's work. */
export const leaveSection = () => stdReads?.leave()

let failures = 0
let passes = 0
/**
 * Sections that did not run. Counted rather than only printed: without LLVM the
 * toolchain-dependent half of this suite skips instead of failing, and a run
 * that ends `N passed, 0 failed` then looks exactly like a run that proved
 * everything. The summary says how many skipped and the banner says which
 * tools were missing, so a reader -- or an agent -- can tell the two apart.
 */
const skipped = []
// Where `npm run section-reads` wants each skip's reason
// (scripts/section-reads.mjs). Taken out of the environment, so a suite that a
// section starts does not report into this one's.
const SKIP_REPORT = process.env.NISH_SKIP_REPORT
delete process.env.NISH_SKIP_REPORT
// Read here and not at the end, because it leaves the environment with this: a
// suite that a section starts skips what its test makes it skip.
const SKIP_JOB = judgedJob(process.env)
export const skip = (reason) => {
  console.log(`SKIP  ${reason}`)
  skipped.push(reason)
  if (SKIP_REPORT) {
    fs.appendFileSync(SKIP_REPORT, `${JSON.stringify({ reason })}\n`)
  }
}
/**
 * Checks this run handed to another job of the same CI run, each with the job
 * that proves it. A third column beside passed and skipped, because it is
 * neither: nothing here proved it, so it is not a pass, and something else in
 * the same run did, so it is not the "unproven by this run" a skip is. Counted
 * and named in the summary so that a reader of this job's log can see the
 * claim, and whom to hold to it, without opening the workflow.
 *
 * Only a check that another job proves *with the same inputs on the same
 * platform* may be delegated, and only when the workflow asks for it by flag.
 * The bootstrap's fixed point, and the WP14 section says when the request is
 * honoured and what makes it true. The sanitizer builds and replays, which
 * `fuzz-smoke` makes (`DELEGATE_SANITIZERS`). And a link program's checks of
 * what the compiler wrote rather than of what the program did
 * (`DELEGATE_IR_CHECKS`), which are the same on every host: a mac runs the
 * program, and the Linux `test` job checks the compile. And whole sections,
 * which the `quick` job runs before any shard starts (`DELEGATE_QUICK`).
 *
 * One kind goes to another run rather than another job: a benchmark's timed
 * proof (`DELEGATE_BENCH_TIMING`). It is delegated only on a pull request,
 * to the Release PR's run of the same job, which times the code as it is
 * released, and the line names that lane.
 */
const delegated = []
/** The tests/link programs whose checks this run replayed from `--link-results` (tests/link-results.js). */
const replayedLinks = []
export const delegate = (name, provedBy) => {
  console.log(`DELEGATED  ${name} -- proved by ${provedBy}`)
  delegated.push({ name, provedBy })
}
/** Print and count one failure. */
const fail = (name, detail) => {
  console.log(`FAIL  ${name}`)
  failures++
  if (detail) {
    console.log(
      String(detail)
        .split("\n")
        .map((l) => "      " + l)
        .join("\n")
    )
  }
}
export const check = (name, ok, detail) => {
  if (ok) {
    console.log(`PASS  ${name}`)
    passes++
  } else {
    fail(name, detail)
  }
  watch?.line(Boolean(ok))
  return ok
}
export const has = (tool) => spawnSync("which", [tool]).status === 0
export const HAS_LLVM_AS = has("llvm-as")
export const HAS_CLANG = has("clang")

/** The callback that is asked for and has nothing to do. */
export const doNothing = () => {
  // An event or an output this check does not read.
}

/**
 * `record` with each key in the snake case a wire format, a tool or a lane is
 * named in: `mergedAt` as `merged_at`. Only its own keys, not those of its
 * values.
 *
 * @param {Record<string, unknown>} record
 * @returns {Record<string, unknown>}
 */
export const snakeKeys = (record) =>
  Object.fromEntries(
    Object.entries(record).map(([key, value]) => [key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`), value])
  )

/**
 * Whether `dir` holds wasi-libc's `libc.a`, in `lib/` or a `lib/wasm32-wasi*`
 * directory (the package's `wasm32-wasi`, wasi-sdk's `wasm32-wasip1`).
 *
 * @param {string} dir
 * @returns {boolean}
 */
const hasWasiLibc = (dir) => {
  const lib = path.join(dir, "lib")
  if (!fs.existsSync(lib)) {
    return false
  }
  return [
    lib,
    ...fs
      .readdirSync(lib)
      .filter((name) => name.startsWith("wasm32-wasi"))
      .map((name) => path.join(lib, name)),
  ].some((d) => fs.existsSync(path.join(d, "libc.a")))
}

/**
 * Fail each section and link program that ran far past its row, in a run whose
 * times are the ones the rows are of (tests/suite-budget.js). It comes after
 * every other check, and says how near the nearest came when none is over.
 * It is no section, so it calls `fail` and not `check`: no shard deals it, and
 * no key names it.
 */
const checkBudget = () => {
  if (
    watch === null ||
    !enforced({ env: process.env, platform: process.platform, arch: process.arch, filter: only })
  ) {
    return
  }
  const read = (name) => JSON.parse(fs.readFileSync(path.join(root, "tests", name), "utf8"))
  const run = { costs: read("shard-costs.json"), runner: read("runner-costs.json"), args: process.argv }
  const { over, nearest } = overBudget(watch.end(), run)
  for (const p of over) {
    fail(`time budget: ${said(p)}`, twoFixes(p))
  }
  if (linkResultsAt >= 0) {
    forget(
      path.resolve(process.argv[linkResultsAt + 1]),
      over.filter((p) => p.link).map((p) => p.key)
    )
  }
  if (nearest !== undefined && over.length === 0) {
    console.log(
      `\nTime budget: every section and link program is inside its limit. The nearest: ${said(nearest)}.`
    )
  }
}

/**
 * Fails for a section that read a file of `std/` no change to which would start
 * it: its row in `tests/section-reads.json` neither names the file nor names a
 * module that imports it. Like the time budget, it is no section.
 */
const checkStdReads = () => {
  if (stdReads === null) {
    if (process.platform !== "linux") {
      console.log(
        "\nNOTE  section reads: not checked here, only on Linux: elsewhere the system itself may read std/, and the rows of tests/section-reads.json are recorded on Linux"
      )
    }
    return
  }
  const reads = stdReads.reads()
  if (process.env.STD_READS_OUT !== undefined) {
    const lines = Object.fromEntries([...reads].map(([key, files]) => [key, [...files].sort()]))
    fs.writeFileSync(process.env.STD_READS_OUT, `${JSON.stringify(lines, null, 2)}\n`)
  }
  const { sections } = JSON.parse(fs.readFileSync(path.join(root, "tests", "section-reads.json"), "utf8"))
  // The sections whose row is taken for empty, for the case that shows the check is wired up
  // (tests/suite/suite-budget.js): it can only make a run stricter.
  for (const key of (process.env.STD_READS_UNLISTED ?? "").split(",").filter((k) => k in sections)) {
    sections[key] = {}
  }
  // Loaded here and not imported: scripts/ci-scope.mjs runs the whole suite for a file this one imports.
  const { stdCover } = createRequire(import.meta.url)("../../scripts/ci-scope.mjs")
  // Outside CI something else may read std/ meanwhile: an editor, or `git status`, which reads every
  // file whose access time was just set. So the gap is only said there, and it is CI that fails on it.
  const report =
    process.env.GITHUB_ACTIONS === "true"
      ? fail
      : (name, detail) => console.log(`NOTE  ${name}\n      ${detail}`)
  for (const { key, missing } of uncovered(reads, sections, stdCover(root))) {
    report(
      `section reads: ${key} read ${missing.join(", ")}, which its row in tests/section-reads.json does not cover`,
      "A change to such a file would not start the section. Add it to the row: in BY_HAND of " +
        "scripts/section-reads.mjs when the row says `traced: false`, and then, as for any other, " +
        `\`node scripts/section-reads.mjs ${key}\`. CI fails on this. On your own machine an editor ` +
        "or a git command may have read the files instead: run the section again without it."
    )
  }
}

/**
 * Fails in CI for each skip that tests/suite/ci-skips.js does not allow in this
 * job, so that a check cannot stop running there unnoticed. On any other machine
 * a skip stays a skip: what a contributor has installed is their own affair.
 */
const checkSkips = () => {
  for (const reason of SKIP_JOB === null ? [] : unlistedSkips(SKIP_JOB, skipped)) {
    fail(
      `skip not listed for the CI job ${SKIP_JOB}: ${reason}`,
      "CI fails on a skipped check that CI_SKIPS of tests/suite/ci-skips.js does not name for its job.\n" +
        "Make the check run there again, or add the skip with the reason the job cannot run it.\n" +
        'testing.md → "A skip in CI is on a list".'
    )
  }
}

/**
 * The WASI sysroot the `wasi` profile links against, or undefined: wasi-sdk's,
 * or the wasi-libc package's (`WASI_SYSROOT=/usr` on Debian and Ubuntu, which
 * install it under /usr/lib/wasm32-wasi). The same places scripts/build.sh
 * looks. Every wasi check asks this once, so a check that finds a sysroot and
 * still cannot link fails rather than skipping as though there were none.
 *
 * A sysroot is a directory that holds wasi-libc's `libc.a`, in `lib/` or a
 * `lib/wasm32-wasi*` directory, not merely a `lib/`: `/usr` always has a
 * `lib/`, so `WASI_SYSROOT=/usr` on a host without the wasi-libc package
 * reported every wasi build as failed when no wasi build could be tried
 * (the `std_temporal_tzdata` pair in #2860's acceptance run).
 */
export const WASI_SYSROOT = [
  process.env.WASI_SYSROOT,
  "/usr/lib/wasi-sysroot",
  "/opt/wasi-sdk/share/wasi-sysroot",
  "/usr/share/wasi-sysroot",
].find((d) => d && hasWasiLibc(d))

/**
 * Whether this host's object format is Mach-O rather than ELF.
 *
 * Named once because two checks below differ by it, and both for the same
 * underlying reason: what a *linker* leaves behind is the platform's business,
 * so a check that reads a linked binary has to ask where the thing it wants
 * ended up, and a check about a link being refused has to ask which linker
 * refuses it. Neither is a fact about the compiler -- the IR is the same on
 * both -- which is why neither branches on the platform for what it asserts,
 * only for where it looks and for what did the refusing.
 */
export const IS_MACHO = process.platform === "darwin"

/**
 * Print the run's accounting and exit with its verdict.
 *
 * It is a function because there are two places a run can end: the last check
 * in the file, and the build of the compiler under test below, without which
 * nothing after it can run. Both have to report the same way, because the whole
 * value of this line is that a reader can trust it -- and a run that stopped
 * early and printed a bare `N passed` would read exactly like a full one.
 *
 * The summary counts what did *not* run as well as what did. A skip is not a
 * failure -- a contributor without LLVM is meant to be able to run this -- but
 * it is also not a pass, and the difference decides how much a green run is
 * worth. `.claude/orientation.md` and `.claude/node.md` say so in prose; this
 * says it in the output, where it is read.
 */
export const summarise = () => {
  checkBudget()
  checkStdReads()
  checkSkips()
  const summary = [`${passes} passed`, `${failures} failed`]
  if (skipped.length > 0) {
    summary.push(`${skipped.length} skipped`)
  }
  if (delegated.length > 0) {
    summary.push(`${delegated.length} delegated`)
  }
  console.log(`\n${summary.join(", ")}.`)

  // A replayed program's checks are counted as passed: they passed on the run
  // whose inputs this one's match, every one of them (tests/link-results.js
  // says what the match covers). Said apart, so a reader knows which part of
  // the count this run built.
  if (replayedLinks.length > 0) {
    console.log(
      `\nReplayed: ${replayedLinks.length} tests/link program(s) were not built again: an earlier run in which ` +
        "the compiler's output for them, what they link and read, the harness and the toolchain were these " +
        "passed every one of their checks (--link-results, tests/link-results.js). Their REPLAY lines name them."
    )
  }

  // Before the skip note, and apart from it, because the two say different
  // things: a skip is unproven, a delegation is proved by the job it names --
  // which is also why this run is only as green as that job is.
  if (delegated.length > 0) {
    console.log(
      `\nDelegated: ${delegated.length} check(s) are proved by another job of this CI run rather than by this one, ` +
        "so read this result together with that job's:\n" +
        delegated.map((d) => `  ${d.name}: ${d.provedBy}`).join("\n")
    )
  }

  if (skipped.length > 0) {
    const TOOLCHAIN = ["clang", "llc", "llvm-as", "opt", "ld.lld", "wasm-ld"]
    const absent = TOOLCHAIN.filter((tool) => !has(tool))
    console.log(
      absent.length > 0
        ? `\nDEGRADED: ${absent.length} of the ${TOOLCHAIN.length} LLVM 18 tools are missing (${absent.join(", ")}), so ` +
            `${skipped.length} section(s) were skipped rather than run. This result does NOT prove the toolchain-dependent\n` +
            "checks pass: assembly, native round trips, linking, the interop addons, the self-hosting oracles and the\n" +
            "differential suite are among them. Install LLVM 18 (docs/INSTALL.md) and run again before trusting a green run."
        : `\nNote: ${skipped.length} section(s) were skipped for reasons other than a missing LLVM toolchain ` +
            "(see the SKIP lines above); everything they cover is unproven by this run."
    )
  }

  process.exit(failures === 0 ? 0 : 1)
}

/**
 * The DWARF producer, with the version replaced by a placeholder.
 *
 * `-g` writes `producer: "nish <version>"` into the compile unit, so two
 * goldens would otherwise have to be regenerated at every release for a change
 * that is not a lowering at all -- and the release pull request, which is the
 * commit that bumps the version, would be red at itself. Applied to the golden
 * as well as to the emitted IR, so a golden written before this is still read
 * correctly. `llvm-as` runs on the emitted file rather than the golden, so the
 * placeholder never reaches a verifier.
 */
export const normaliseProducer = (ir) => ir.replace(/producer: "nish [^"]*"/g, 'producer: "nish <version>"')

/** Module body with the `; ModuleID` / `source_filename` header removed. */
export const stripHeader = (ir) =>
  ir
    .split("\n")
    .filter((l) => !l.startsWith(";") && !l.startsWith("source_filename"))
    .join("\n")
    .trim()

/**
 * Every `--json` object a compile printed. A line that does not parse is kept
 * as an error, so a garbled stream cannot read as a clean one.
 */
export const diagnosticsOf = (stdout) =>
  String(stdout)
    .split("\n")
    .filter((line) => line.startsWith("{"))
    .map((line) => {
      try {
        return JSON.parse(line)
      } catch {
        return { severity: "error", code: "unparsed", message: line }
      }
    })

/** One `--json` diagnostic as a report line: `file:line:col CODE message`. */
export const diagnosticLine = (d) => `${d.file}:${d.line}:${d.column} ${d.code} ${d.message}`

/**
 * Every module of the library under `dir` (`std/` by default), at any depth, as
 * `std/<path>` with `/` separators, sorted. Recursive because a module may live in
 * a subdirectory (`std/crypto/sha256.ts` is `nish/crypto/sha256`), and a check that
 * read only the top level would pass over it without saying so.
 */
export const stdModuleFiles = (dir = path.join(root, "std")) =>
  tsUnder(dir)
    .map((f) => ["std", ...f.split(path.sep)].join("/"))
    .sort()

/** A dotted version as numbers, for ordering releases. */
const semver = (v) => v.split(".").map(Number)

/** Whether dotted version `a` is at or before `b` (`0.4.0` is not after `0.5.0`). */
export const notAfter = (a, b) => {
  const [x, y] = [semver(a), semver(b)]
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    if ((x[i] ?? 0) !== (y[i] ?? 0)) {
      return (x[i] ?? 0) < (y[i] ?? 0)
    }
  }
  return true
}

/** The canonical triple `--target host` resolves to on this machine, or undefined where there is none. */
export const HOST_TRIPLE = {
  linux: { x64: "x86_64-unknown-linux-gnu", arm64: "aarch64-unknown-linux-gnu" },
  darwin: { x64: "x86_64-apple-darwin", arm64: "aarch64-apple-darwin" },
}[process.platform]?.[process.arch]

// The modes stage0 retired with it. Refused rather than ignored: a flag the
// suite no longer reads would run the whole suite and print a green summary
// that says nothing about what the flag asked for.
const RETIRED = ["--parity", "--verify-batch", "--batch-gate-only"].filter((flag) =>
  process.argv.includes(flag)
)
if (RETIRED.length > 0) {
  console.error(
    `tests/run.js: ${RETIRED.join(", ")} compared stage0 with stage1 and went with stage0 (R6); ` +
      "there is nothing left to compare"
  )
  process.exit(2)
}

// ---- Shards ------------------------------------------------------------------------
//
// `--shard <i>/<n>` splits one run between `n` CI jobs, because the link programs
// below are two thirds of the suite's wall clock and run one at a time. Every
// shard builds the compiler and runs everything before the link programs but
// the dealt sections there (`DEALT_SECTIONS`: term-io, --emit-ts and the small
// sections between the native run limit and the link programs) and the
// golden cases, which `caseShard` deals by position: a shard compiles, checks
// and runs its own share, and a later section that reads another shard's
// case compiles it again through `caseLl`. Each dealt section before the link programs
// runs in the one shard its cost deals it to. Shard 1 also runs every section
// after the link programs that is not dealt, and the link programs a later
// section reads the output of (`LINK_READ_LATER`); a `pinned` group
// (`DEALT_SECTIONS`) runs in the shard it names. The dealt sections, among them
// most of what follows the link programs in groups marked `tail`, and the
// other link programs are dealt by their cost in
// `tests/shard-costs.json` (see `linkShard`), and every shard but 1 stops once
// its share is done. A filtered run (`node tests/run.js net_ --shard 2/3`)
// deals only the programs its filter selects. What a shard leaves to
// another is a delegation, named in its summary, and never a skip that reads as
// unproven or a check that silently was not made. No `--shard`, or
// `--shard 1/1`, is the whole suite.
const shardAt = process.argv.indexOf("--shard")
const shardSpec = shardAt >= 0 ? (process.argv[shardAt + 1] ?? "") : "1/1"
export const [SHARD, SHARDS] = /^\d+\/\d+$/.test(shardSpec) ? shardSpec.split("/").map(Number) : [0, 0]
if (SHARDS < 1 || SHARD < 1 || SHARD > SHARDS) {
  console.error(`tests/run.js: --shard wants <i>/<n> with 1 <= i <= n, not ${shardSpec || "nothing"}`)
  process.exit(2)
}
/**
 * The CI job that proves what this shard leaves to shard `i`: the same job's
 * shard `i`, since more than one job is sharded (the \`test\` job's whole suite
 * and \`runtime-net\`'s \`net_\` sections).
 */
export const shardJob = (i) => `shard ${i}/${SHARDS} of this job`

// ---- What the run selects ----------------------------------------------------------
//
// The filter is the first argument that is neither a flag nor the value of
// one (`--shard 2/4`, `--jobs 4`), and an exact list (`EXACT`) replaces it.
const jobsAt = process.argv.indexOf("--jobs")
// `--link-results <file>`: where the link programs' results are kept between
// runs (tests/link-results.js). Read here because its value is not a filter.
export const linkResultsAt = process.argv.indexOf("--link-results")
// `--link-keys <file>`: the keys the comparison with the base already computed.
export const linkKeysAt = process.argv.indexOf("--link-keys")
for (const [flag, at] of [
  ["--link-results", linkResultsAt],
  ["--link-keys", linkKeysAt],
]) {
  const value = at >= 0 ? process.argv[at + 1] : ""
  if (value === undefined || value.startsWith("-") || process.argv.some((a) => a.startsWith(`${flag}=`))) {
    console.error(`tests/run.js: ${flag} wants a file after it, as \`${flag} <file>\``)
    process.exit(2)
  }
}
export const only = withoutSeed(
  process.argv
    .slice(2)
    .filter(
      (_, i) =>
        ![
          shardAt,
          jobsAt,
          linkResultsAt,
          linkKeysAt,
          shareFlagAt(process.argv),
          ...exactFlagsAt(process.argv),
        ].some((at) => at >= 0 && (i + 2 === at || i + 1 === at))
    )
).find((arg) => !arg.startsWith("-"))
const creditedCases = (names) => creditedList(names, casesDir, (name) => path.join(casesDir, `${name}.ts`))
export const cases = creditedCases(
  fs
    .readdirSync(casesDir)
    .filter((f) => f.endsWith(".ts"))
    .map((f) => f.slice(0, -3))
    .sort()
)
export const linkDir = path.join(root, "tests", "link")
export const linkTests = creditedList(
  fs.existsSync(linkDir)
    ? fs
        .readdirSync(linkDir)
        .filter((d) => fs.existsSync(path.join(linkDir, d, "main.ts")))
        .sort()
    : [],
  linkDir,
  (name) => path.join(linkDir, name, "main.ts")
)
/**
 * What `--sections`, `--links` and `--cases` name, or `null` in a run given
 * none of them (tests/suite/sections.js). It is read before the compiler under
 * test is built, so a misspelt name stops the run at once.
 *
 * An exact run has no filter: `only` is undefined, so a section it picks makes
 * every check it has. Two sections check what the run itself did, and so check
 * less: `linkSpecimensSize0` has only the sets of defines the run linked with,
 * and the floor under what `panicOracle` read holds only where the run has every
 * case. `--cases` limits the golden run alone (`goldenCases`); a section that
 * walks `tests/cases` still walks all of it.
 */
export const EXACT = (() => {
  const known = { sections: sectionKeys(root), links: linkTests, cases }
  const { exact, error } = exactLists(process.argv.slice(2), known, only)
  if (error !== undefined) {
    console.error(`tests/run.js: ${error}`)
    process.exit(2)
  }
  return exact
})()
/**
 * What `--share` names: the link programs this run may build several to a
 * program (tests/link-groups.js), none without the flag.
 */
export const SHARE = (() => {
  const { share, error } = shareList(process.argv.slice(2), linkTests)
  if (error !== undefined) {
    console.error(`tests/run.js: ${error}`)
    process.exit(2)
  }
  return share
})()
/**
 * The sections `--delegate-quick=<key>,<key>` leaves to the `quick` job of the
 * same CI run, which `test` waits for (`QUICK` in scripts/ci-scope.mjs). No
 * shard reaches one, and each shard says so in a DELEGATED line. One flag
 * argument, so that its value is never read as a filter. It counts only in CI,
 * as `--delegate-sanitizers` does: elsewhere no `quick` job has run them.
 */
const DELEGATE_QUICK = (() => {
  const flag = "--delegate-quick"
  const given = process.argv.filter((a) => a === flag || a.startsWith(`${flag}=`))
  const keys = given.flatMap((a) => a.slice(flag.length + 1).split(","))
  const known = new Set(sectionKeys(root))
  const wrong = keys.filter((key) => !known.has(key))
  if (wrong.length > 0) {
    console.error(
      `tests/run.js: ${flag} wants section keys, as \`${flag}=<key>,<key>\`, not ${wrong.map((key) => key || "nothing").join(", ")}`
    )
    process.exit(2)
  }
  return new Set(process.env.GITHUB_ACTIONS === "true" ? keys : [])
})()
/**
 * Whether the run may reach the section `key`: not one left to `quick`, nor one
 * an exact run leaves out. A section asks at its start, so a yes starts its time.
 */
export const picks = (key) => {
  const yes = !DELEGATE_QUICK.has(key) && (EXACT === null || EXACT.sections.has(key))
  if (yes) {
    watch?.section(key)
    stdReads?.enter(key)
  }
  return yes
}

// ---- The compiler under test -----------------------------------------------------
//
// One stage1 for the whole run, linked by the seed: `--seed <nish>`, then
// `NISH_BOOTSTRAP`, then what `tests/self/seed.js` finds in the tree
// (`seedForOracle` says which, and says so on stderr when it had to fall back).
// Every check below spawns it, so without it nothing below can run: a machine
// with no clang cannot link it and the run is a counted skip that the DEGRADED
// banner explains, and a seed that cannot build `src/` is a failure, because
// that is the rolling freeze broken (WP19 G3).
export const seed = HAS_CLANG
  ? seedForOracle(process.argv)
  : { error: "clang not found, and the compiler under test has to be linked" }
if (seed.error !== undefined) {
  if (HAS_CLANG) {
    check("the compiler under test: a seed to build it with", false, seed.error)
  } else {
    skip(`every check: ${seed.error}`)
  }
  summarise()
}
// A run before that linked the same inputs left its binary in
// `build/cache/compiler-under-test/` (`tests/self/compiler-cache.js` says what
// the key covers), and copying it saves the minute the link takes.
fs.rmSync(`${NISH}.modules`, { recursive: true, force: true })
const underTest = linkCompiler(seed, path.join("src", "compile.ts"), NISH)
if (
  !check(
    `the compiler under test: the seed (${seed.label}) builds src/compile.ts into build/nish-test` +
      (underTest?.reused ? ` (kept from a run with the same inputs, key ${underTest.key})` : ""),
    underTest !== null,
    "(the seed's report is on stderr above)"
  )
) {
  summarise()
}

// ---- A. Golden cases -------------------------------------------------------------
//
// Every case is taken from its compile by the compiler under test to its native
// run, one case per job and `defaultJobs()` of them at a time (`runCase`). The
// cases are independent of each other and the sections after this one are not
// -- a later section reads the `.ll` a case left in `build/test` -- so every
// case has finished before the next section starts. In a sharded run a shard
// takes only the cases `caseShard` deals it, and a later section that reads a
// case another shard owns compiles it on demand (`caseLl`). The checks are
// reported in corpus order, which keeps the output the same at any width.

/**
 * Whether a case's `.panics` lists its panicking runs (one argv per line, for
 * the overflow differential of the `acc_` section) rather than holding the
 * `--emit-panics` golden every other case's `.panics` is.
 */
export const panicsListsRuns = (name) => name.startsWith("acc_")

/** The `.args` of a case as the compiler is handed them, or `[]`. */
export const caseArgs = (name) => {
  const file = path.join(casesDir, `${name}.args`)
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8").trim().split(/\s+/).filter(Boolean) : []
}

/**
 * The flags a case compiles with: its `.args`, and `--memories 1` for a wasm32
 * case that names no count. A case's golden `.ll` pins the one-memory lowering:
 * the two-memory default (WP59) is pinned by the `wasm-memories` checks, and the
 * goldens keep reading the lowering each case was written for.
 */
export const caseCompileArgs = (name) => {
  const named = caseArgs(name)
  const wasmCase = named.some((arg) => arg.startsWith("wasm32"))
  return wasmCase && !named.includes("--threads") && !named.includes("--memories")
    ? [...named, "--memories", "1"]
    : named
}

/**
 * `<name>.env`: one `NAME=value` per line, layered over the environment the
 * harness inherited. A case that reads the environment (`getenv`, WP19 R1)
 * cannot pin the answer itself — the language has no `setenv` — so the runner
 * is the only place the value can come from, and a golden that depended on
 * the developer's own environment would not be a golden. Blank lines and `#`
 * comments are ignored; `NAME=` sets an empty value, which is a *set*
 * variable and not the same as leaving it out, and a bare `NAME` unsets it.
 */
export const caseEnv = (file) => {
  if (!fs.existsSync(file)) {
    return process.env
  }
  const env = { ...process.env }
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const text = line.trim()
    if (text.length === 0 || text.startsWith("#")) {
      continue
    }
    const eq = text.indexOf("=")
    // A bare `NAME` takes the variable *away*, which `NAME=` cannot do: an
    // empty value is a set variable, and `getenv`'s third answer — unset — is
    // otherwise only as reliable as the developer's own environment.
    if (eq < 0) {
      delete env[text]
    } else if (eq > 0) {
      env[text.slice(0, eq)] = text.slice(eq + 1)
    }
  }
  return env
}

/**
 * Whether a run of the exact lists `exact` owes the checks on all of the
 * corpus: it is no exact run (`null`), so its shards share the cases, or its
 * `--cases` names every one of them.
 */
export const runsEveryCase = (exact) => exact === null || exact.cases.size === cases.length
export const EVERY_CASE_RUNS = runsEveryCase(EXACT)

export const selectedCases = creditedCases(cases.filter((name) => !only || name.includes(only)))
/** The first of the `linked` cases without `--threads` and the first with it: what `linkSpecimensSize0` links again. */
export const specimensOf = (linked) =>
  [false, true]
    .map((threads) => linked.find((name) => caseArgs(name).includes("--threads") === threads))
    .filter((name) => name !== undefined)
/**
 * The cases an exact run links so that `linkSpecimensSize0` has some to link
 * again. The section asks for them too, so that a trace of it shows what they
 * were chosen from.
 */
export const linkedSpecimens = () =>
  specimensOf(cases.filter((name) => fs.existsSync(path.join(casesDir, `${name}.out`))))
/**
 * The cases of the golden run: the filter's, or in an exact run those `--cases`
 * names. `linkSpecimensSize0` links again what the run linked, so an exact run
 * that picks it also runs the first linked case with `--threads` and without.
 */
export const goldenCases = (() => {
  if (EXACT === null) {
    return selectedCases
  }
  const specimens = picks("linkSpecimensSize0") ? linkedSpecimens() : []
  return cases.filter((name) => EXACT.cases.has(name) || specimens.includes(name))
})()
// Only when a file case can run: no filter, a filter naming one, the guard of
// the file-window wasi section below (which builds the fixture cases whatever
// it matches), or a filter naming no case at all, which is another section's
// and may run every case.
export const fileFixtureCases = ["file_open_errors", "file_size_large"]

/**
 * The lane a case's native program runs in: one program at a time, whatever
 * else section A has in flight.
 *
 * The compiles, assemblies and links around it are separate processes writing
 * separate files, but the programs share a world. Each runs from the repository
 * root, and some write the same file: `io_nish_import` and
 * `io_nish_import_global` both write and read back
 * `build/test/io_nish_import.txt`, and have to, because a check below requires
 * the two to emit the same IR. Side by side, one could read the other's file
 * half-written. So they take turns, as they did when the whole loop was
 * sequential; a program is a small part of its case's time, and the links of
 * the cases around it still overlap it.
 */
let nativeLane = Promise.resolve()
export const inNativeLane = (job) => {
  const turn = nativeLane.then(job)
  nativeLane = turn
  return turn
}

/**
 * The bound on one native run of a case: a `tests/cases/` program with a `.out`
 * and a `tests/link/` program. Without one, a program that never exits hangs
 * the suite and the CI job with it until the job's own limit, and says nothing
 * about which case it was; a deliberate mutation on #402 did exactly that.
 * Measured over one whole `npm test` (742 runs): every case program finished in
 * under 0.7 s, and the slowest link programs are the `crypto_*_long_f64` family
 * at 10-12 s, `link/cg_sec_push_limit` (a 2 GiB array) at 13.2 s and
 * `link/crypto_ct_long_f64` at 28.1 s. 120 s is four times that slowest run,
 * room for a slower runner, and a hang is still named within two minutes.
 * SIGKILL, because a program stuck in a loop may be one that ignores SIGTERM.
 */
export const NATIVE_RUN_LIMIT = { timeout: 120_000, killSignal: "SIGKILL" }

/**
 * This process's environment with `NISH_NUM_THREADS` set to `threads`, or
 * removed when `threads` is null, so a count the developer exported cannot
 * leak into a check that pins one.
 */
export const envWithThreads = (threads) => {
  const { NISH_NUM_THREADS: _inherited, ...env } = process.env
  return threads === null ? env : { ...env, NISH_NUM_THREADS: threads }
}

/**
 * Run a case's native program under `limit`: spawn's `{ status, signal,
 * stdout, stderr }`, and `death`, which is null when the program exited and
 * otherwise the FAIL a caller reports instead of comparing output. A program
 * that ran into the bound and one killed by a signal before it (the OOM killer,
 * an abort) each fail under their own name, so neither reads as a wrong `.out`.
 * `limit` is a parameter for the "native run limit" self-check, which holds
 * this to its promise in under a second rather than in two minutes.
 */
/** How many times a link program with an expected.stderr runs at each pool size. */
const PANIC_ONCE_RUNS = 50

export const runNative = async (name, exe, argv, opts = {}, limit = NATIVE_RUN_LIMIT) => {
  const started = Date.now()
  const run = await spawnAsync(exe, argv, { ...opts, ...limit })
  const ms = Date.now() - started
  let death = null
  if (run.signal === limit.killSignal && ms >= limit.timeout) {
    death = `${name}: the native run was killed after ${limit.timeout / 1000} s without exiting (NATIVE_RUN_LIMIT)`
  } else if (run.signal !== null) {
    death = `${name}: the native run died on ${run.signal} after ${ms} ms`
  }
  return { ...run, death }
}

/**
 * Put one finished case's steps on the record, as the sequential loop would have.
 * `timed` runs the printing: a golden case, and a shared program's own steps,
 * have no row, so by default no piece's time holds them.
 */
export const reportCase = ({ steps }, timed = watch.rest) =>
  timed(() => {
    for (const step of steps) {
      switch (step.kind) {
        case "check":
          check(step.label, step.ok, step.detail)
          break
        case "log":
          console.log(step.text)
          break
        case "off-host":
          skip(step.offHost)
          break
        case "specimen":
          keepSpecimen(step.key, step.specimen)
          break
        default:
          throw new Error(`section A: no step of kind ${step.kind}`)
      }
    }
  })
// Section A's compile of each case the filter selected, `null` for one dealt
// to another shard: what `caseReaders` below starts from. An exact run starts
// each case its golden run leaves out at `null` too, so a section that reads
// one compiles it.
export const caseCompiles = new Map(
  EXACT === null
    ? []
    : selectedCases.filter((name) => !goldenCases.includes(name)).map((name) => [name, null])
)

/**
 * The two ways a check below reads a golden case again. `compileOf(name)` is
 * its compile by the compiler under test, with its own `.args`: section A's,
 * if this shard ran the case, and otherwise one made here the first time it is
 * asked for (`caseShard`). `llOf(name)` is where that compile's IR is,
 * `<dir>/<name>.ll`. A case the run's filter did not select is not compiled:
 * `compileOf` answers `null` and the file is absent, as they were when every
 * shard compiled the whole selection.
 *
 * Many readers skip a case whose `.ll` is absent, which is right only for one
 * the filter left out. So a selected case whose file has gone since it was
 * compiled is compiled again, and one that still has none is handed to `lost`,
 * which fails by name, unless the case writes none by design (`writesNone`):
 * a rejection, or a dump flag whose golden is the compiler's stdout.
 */
export const caseReaders = ({ made, dir, compile, writesNone, lost }) => {
  const reportedSites = new Set()
  const llPath = (name) => path.join(dir, `${name}.ll`)
  const compileOf = (name) => {
    if (!made.has(name)) {
      return null
    }
    const ll = llPath(name)
    if (made.get(name) === null || (!writesNone(name) && !fs.existsSync(ll) && !reportedSites.has(name))) {
      made.set(name, compile(name, ll))
      if (!writesNone(name) && !fs.existsSync(ll)) {
        reportedSites.add(name)
        lost(name, made.get(name))
      }
    }
    return made.get(name)
  }
  const llOf = (name) => {
    compileOf(name)
    return llPath(name)
  }
  return { compileOf, llOf }
}

/**
 * `caseCompile` and `caseLl` over `build/test/`. Every check after section A
 * that reads a case's `.ll` takes its path from `caseLl`, so a case dealt to
 * another shard is read from a compile of its own and never skipped as if it
 * had not been built.
 */
export const { compileOf: caseCompile, llOf: caseLl } = caseReaders({
  made: caseCompiles,
  dir: buildDir,
  compile: (name, ll) =>
    spawnNish([path.join(casesDir, `${name}.ts`), "-o", ll, ...caseCompileArgs(name)], { cwd: root }),
  writesNone: (name) => ["err", "stdout"].some((ext) => fs.existsSync(path.join(casesDir, `${name}.${ext}`))),
  lost: (name, r) =>
    check(
      `${name}: its compile leaves the .ll later checks read`,
      false,
      `exit ${r.status}, signal ${r.signal}\n${r.stderr}`
    ),
})

/**
 * Remove the state golden case `name` keeps as `<dir>/<name>.*`, before a run
 * that cannot clear it with the case's own `rm -rf`. The case's `.ll` is the
 * suite's and not the program's: `caseLl`'s readers want it afterwards.
 */
export const clearCaseState = (name, dir) => {
  for (const entry of fs.readdirSync(dir)) {
    if (entry.startsWith(`${name}.`) && entry !== `${name}.ll`) {
      fs.rmSync(path.join(dir, entry), { recursive: true, force: true })
    }
  }
}

/**
 * Every path to a golden case's `.ll` that `files`, the suite's sources, build
 * by hand. A file name that is one computed value plus `.ll` (whatever the
 * value is called) may be a case's, so it counts; a literal counts when it
 * names a case. The call may be on one line or on several, as Biome leaves it.
 */
export const llByHand = (files) => {
  const llPath =
    /path\.join\(\s*buildDir,\s*(?:`\$\{[^}]+\}\.ll`|[\w.]+\s*\+\s*["'`]\.ll["'`]|"([a-z0-9_]+)\.ll")\s*\)/g
  return files.flatMap(({ name, text }) =>
    [...text.matchAll(llPath)]
      .filter(([, literal]) => literal === undefined || fs.existsSync(path.join(casesDir, `${literal}.ts`)))
      .map(({ index, 0: call }) => {
        const line = text.slice(0, index).split("\n").length
        return { place: `${name}:${line}`, text: text.split("\n")[line - 1].trim(), call }
      })
  )
}

// ---- Programs the world answers, built and run by the blocks below -----------------

/**
 * A `tests/cases/` program with a `main`, compiled into `dir` and linked against
 * the runtime objects this run already built (`linkNative`), rather than with
 * `--link`, which would build the runtime from source again for every case.
 * Answers the executable, or null once the failed link is a counted check.
 */
export const buildCaseIn = (dir, name) => {
  const exe = path.join(dir, name)
  const ll = path.join(dir, `${name}.ll`)
  const r = spawnNish([path.join(casesDir, `${name}.ts`), ...caseArgs(name), "-o", ll], {
    cwd: root,
    encoding: "utf8",
  })
  const cc = r.status === 0 ? linkNative(exe, ll, { libm: true }) : r
  return check(`${name}: links`, cc.status === 0, String(cc.stderr)) ? exe : null
}

/**
 * The same case's source run under `runtime/nish.mjs`. Under `node -e` the extra
 * arguments start at `process.argv[1]`, and the prelude's `process.argv` drops
 * index 0, so the case's name stands where the program path stands natively and
 * the arguments after it line up.
 */
export const runCaseUnderPrelude = (name, args) =>
  runUnderPrelude(path.join(casesDir, `${name}.ts`), [name, ...args])

/**
 * `entry` run under `runtime/nish.mjs`, its `main` answering the exit status;
 * `args` follow `-e`'s script and `options` join `spawnSync`'s.
 */
export const runUnderPrelude = (entry, args, exported = "main", options = {}) =>
  spawnSync(
    "node",
    [
      "--experimental-strip-types",
      "--no-warnings",
      "--import",
      path.join(root, "runtime", "nish.mjs"),
      "-e",
      `const m = await import(${JSON.stringify(entry)}); process.exit(m.${exported}());`,
      ...args,
    ],
    { cwd: root, encoding: "utf8", ...options }
  )

/** A spawned run's status and both streams, for a failed check's message. */
export const shown = (r) => `exit ${r.status}\nstdout: ${r.stdout}\nstderr: ${r.stderr}`

/**
 * A failing entropy source, on Linux: a helper built into `dir` that installs
 * a seccomp filter answering EPERM to `getrandom`, then execs its arguments.
 * A `getrandom` that asks for one of the byte counts in `allowed` still
 * passes. Allowing 16 lets the program draw its Map hash seed before `main`;
 * allowing another size lets one draw of that size succeed, so the program
 * reaches a later draw that fails. `label` names the checks.
 *
 * Seccomp is Linux's, so the helper is too: on any other system this records
 * a skip and answers null. Before any program runs under it, the helper
 * proves its own filter: run as `helper --probe` it installs the filter, then
 * asks `getrandom` for a size `allowed` does not name and for each size it
 * does, and exits 0 only when the first is refused with EPERM and each of the
 * others fills, 3 when the kernel takes no filter and 4 otherwise. Its exit
 * status decides, never a tool's words or a program it execs.
 *
 * Answers the helper's path, or null when it cannot run: a failed build or a
 * failed probe is recorded as a failed check, and a kernel that takes no
 * filter as a skip. The caller decides by the program's exit status and its
 * own stdout, never by a tool's words (docs/security/runtime.md, "Properties
 * verified").
 */
export const noGetrandomHelper = (dir, label, allowed) => {
  if (process.platform !== "linux") {
    skip(`${label}: seccomp is Linux-only, so the failing source is not checked on ${process.platform}`)
    return null
  }
  const src = path.join(dir, "no-getrandom.c")
  const helper = path.join(dir, "no-getrandom")
  const n = allowed.length
  // The probe's refused size: the smallest one `allowed` does not name.
  let refused = 1
  while (allowed.includes(refused)) {
    refused++
  }
  const match =
    n === 0
      ? "    BPF_JUMP(BPF_JMP | BPF_JEQ | BPF_K, SYS_getrandom, 0, 1),\n"
      : `    BPF_JUMP(BPF_JMP | BPF_JEQ | BPF_K, SYS_getrandom, 0, ${n + 2}),\n` +
        "    BPF_STMT(BPF_LD | BPF_W | BPF_ABS, offsetof(struct seccomp_data, args[1])),\n" +
        allowed.map((size, i) => `    BPF_JUMP(BPF_JMP | BPF_JEQ | BPF_K, ${size}, ${n - i}, 0),\n`).join("")
  fs.writeFileSync(
    src,
    "#include <errno.h>\n#include <stddef.h>\n#include <string.h>\n#include <sys/prctl.h>\n#include <sys/syscall.h>\n#include <unistd.h>\n" +
      "#include <linux/filter.h>\n#include <linux/seccomp.h>\n" +
      `static const long allowed[] = {${[...allowed, 0].join(", ")}};\n` +
      "int main(int argc, char **argv) {\n  if (argc < 2) return 2;\n" +
      "  struct sock_filter f[] = {\n" +
      "    BPF_STMT(BPF_LD | BPF_W | BPF_ABS, offsetof(struct seccomp_data, nr)),\n" +
      match +
      "    BPF_STMT(BPF_RET | BPF_K, SECCOMP_RET_ERRNO | EPERM),\n" +
      "    BPF_STMT(BPF_RET | BPF_K, SECCOMP_RET_ALLOW),\n  };\n" +
      `  struct sock_fprog prog = {${n === 0 ? 4 : 5 + n}, f};\n` +
      "  if (prctl(PR_SET_NO_NEW_PRIVS, 1, 0, 0, 0) != 0) return 3;\n" +
      "  if (syscall(SYS_seccomp, SECCOMP_SET_MODE_FILTER, 0, &prog) != 0) return 3;\n" +
      '  if (strcmp(argv[1], "--probe") == 0) {\n' +
      "    unsigned char buf[256];\n" +
      `    errno = 0;\n    if (syscall(SYS_getrandom, buf, ${refused}L, 0) != -1 || errno != EPERM) return 4;\n` +
      `    for (int i = 0; i < ${n}; i++)\n` +
      "      if (syscall(SYS_getrandom, buf, allowed[i], 0) != allowed[i]) return 4;\n" +
      "    return 0;\n  }\n" +
      "  execv(argv[1], argv + 1);\n  return 111;\n}\n"
  )
  const cc = spawnSync("clang", ["-O2", src, "-o", helper], { encoding: "utf8" })
  if (!check(`${label}: the getrandom-refusing helper builds`, cc.status === 0, String(cc.stderr))) {
    return null
  }
  const probe = spawnSync(helper, ["--probe"], { encoding: "utf8" })
  if (probe.status === 3) {
    skip(`${label}: this kernel takes no seccomp filter, so the failing source is not checked`)
    return null
  }
  const passed = n === 0 ? "passes none" : `passes the ${allowed.join(", ")}-byte ones`
  if (
    !check(
      `${label}: the getrandom-refusing helper refuses a ${refused}-byte getrandom with EPERM and ${passed}`,
      probe.status === 0,
      shown(probe)
    )
  ) {
    return null
  }
  return helper
}

/**
 * A program that runs another one with `openat2` refused, as a kernel before
 * 5.6 refuses it (`ENOSYS`) and as a container's older seccomp profile does
 * (`EPERM`): `<helper> <exe> <args...>`. It is how `fileOpenNoLinks`' fallback
 * is tested in the binary that ships, which has no switch for it. Seccomp is
 * Linux's, and the helper proves its filter the way `noGetrandomHelper` does,
 * with the same skips and the same null.
 */
export const noOpenat2Helper = (dir, label, errno) => {
  if (process.platform !== "linux") {
    skip(`${label}: seccomp is Linux-only, so a refused openat2 is not checked on ${process.platform}`)
    return null
  }
  const helper = path.join(dir, `no-openat2-${errno.toLowerCase()}`)
  fs.writeFileSync(
    `${helper}.c`,
    "#include <errno.h>\n#include <stddef.h>\n#include <string.h>\n#include <sys/prctl.h>\n#include <sys/syscall.h>\n#include <unistd.h>\n" +
      "#include <linux/filter.h>\n#include <linux/seccomp.h>\n" +
      // openat2's number, the same on every architecture, and a `struct
      // open_how` of zeroes: both spelled out for a libc older than the call.
      "#define OPENAT2 437\n" +
      "int main(int argc, char **argv) {\n  if (argc < 2) return 2;\n" +
      "  struct sock_filter f[] = {\n" +
      "    BPF_STMT(BPF_LD | BPF_W | BPF_ABS, offsetof(struct seccomp_data, nr)),\n" +
      "    BPF_JUMP(BPF_JMP | BPF_JEQ | BPF_K, OPENAT2, 0, 1),\n" +
      `    BPF_STMT(BPF_RET | BPF_K, SECCOMP_RET_ERRNO | ${errno}),\n` +
      "    BPF_STMT(BPF_RET | BPF_K, SECCOMP_RET_ALLOW),\n  };\n" +
      "  struct sock_fprog prog = {4, f};\n" +
      "  if (prctl(PR_SET_NO_NEW_PRIVS, 1, 0, 0, 0) != 0) return 3;\n" +
      "  if (syscall(SYS_seccomp, SECCOMP_SET_MODE_FILTER, 0, &prog) != 0) return 3;\n" +
      '  if (strcmp(argv[1], "--probe") == 0) {\n' +
      "    unsigned long long how[3] = {0, 0, 0};\n" +
      `    return syscall(OPENAT2, -100, "/", how, sizeof how) == -1 && errno == ${errno} ? 0 : 4;\n  }\n` +
      "  execv(argv[1], argv + 1);\n  return 111;\n}\n"
  )
  const cc = spawnSync("clang", ["-O2", `${helper}.c`, "-o", helper], { encoding: "utf8" })
  if (!check(`${label}: the openat2-refusing helper builds (${errno})`, cc.status === 0, String(cc.stderr))) {
    return null
  }
  const probe = spawnSync(helper, ["--probe"], { encoding: "utf8" })
  if (probe.status === 3) {
    skip(`${label}: this kernel takes no seccomp filter, so a refused openat2 is not checked`)
    return null
  }
  const refused = check(
    `${label}: the helper answers every openat2 with ${errno}`,
    probe.status === 0,
    shown(probe)
  )
  return refused ? helper : null
}

// ---- The deal: which shard runs what ------------------------------------------
// The link programs and the dealt sections, and the shard each runs in. It sits
// before the first dealt section, the `term-io` one below, because a section
// that every shard used to repeat is dealt too: what decides where it runs has
// to be known before it is reached.

/** Every program in `SECTION_LINKS`, which the shard that runs those sections links. */
export const LINK_READ_LATER = Object.values(SECTION_LINKS).flat()
/** The programs an exact run links because a section it picks reads them. */
const sectionLinks = [...(EXACT?.sections ?? [])].flatMap((key) => SECTION_LINKS[key] ?? [])
/** Whether the run links the program `name`, in this shard or another. */
export const linkPicked = (name) =>
  EXACT === null ? !only || name.includes(only) : EXACT.links.has(name) || sectionLinks.includes(name)
/** The programs the run links, in every shard: found at import, so that no section is credited with the listing. */
export const pickedLinkTests = linkTests.filter(linkPicked)
/** Whether the run's filter selects a section gated on any of `words`. */
export const selects = (...words) => !only || words.some((word) => word.includes(only))
/**
 * The sections that are dealt like the link programs rather than run by every
 * shard (`termIo`, `emitTs` and the small sections from `osHost` to `fix`,
 * before the link programs) or by shard 1 alone (the rest, after them): each
 * runs in the shard `sectionShard` names, and one
 * after the link programs sits before the point where every other shard stops.
 * A dealt section writes only under a directory of its own and reads nothing
 * another section writes, since the shard it runs in may run no other section
 * that the shard which used to run it did. The key is its cost's in
 * `tests/shard-costs.json`; `selected` is the section's own filter gate, which
 * is also whether it is dealt, so a section of several gated blocks selects
 * the union of their words and each block keeps its own gate beside
 * `dealtHere`.
 *
 * The groups marked `tail` were shard 1's own until their cost made it the
 * longest shard by ten minutes: blocks of the sections after the link
 * programs, each moved whole, with every name it declares and every
 * directory it writes, to before the stop. Their blocks keep their own
 * gates, too many to union, so a `tail` group is always selected; a
 * filtered run sends every one of them to shard 1, as it sent the whole of
 * what came after the link programs, and the deal counts them only in a
 * whole run. `pinned` names the shard a group runs in in every `--shard`
 * run, whatever the deal, because steps of `.github/workflows/ci.yml` need the
 * group: the steps after the suite that read the simd group's lines or binaries ("The AVX2 path
 * ran" and the six after it), the step that installs Wine for the
 * windows section, which is all `sqliteLink` holds, and the step that fetches
 * the NDK for the `android` one. A `pinned` group holds
 * nothing its shard's steps do not need, since the deal cannot move it.
 *
 * `dealProblems` reads this file and fails on a section that would run in no
 * shard or in two. A section before the link programs that is neither dealt nor
 * under `SHARD === 1` runs in all of them, so it fails there too unless
 * `EVERY_SHARD` names it.
 */
export const DEALT_SECTIONS = {
  termIo: { name: "the nish/term-io section", selected: selects("term", "term-io", "break") },
  emitTs: { name: "the --emit-ts section", selected: selects("emit-ts") },
  osHost: { name: "the host builtins section (os_host)", selected: selects("os_host") },
  term: { name: "the nish:term section over a pipe and a pseudo-terminal", selected: selects("term") },
  termWasi: { name: "the nish:term section under --profile wasi", selected: selects("term_wasi", "wasi") },
  netTcp: { name: "the net_tcp section", selected: selects("net_tcp") },
  netUnix: { name: "the net_unix section", selected: selects("net_unix") },
  h1Between: {
    name: "the Http1Connection.betweenRequests section",
    selected: selects("http1_between", "net_http1_server"),
  },
  netMss: { name: "the net_mss section", selected: selects("net_mss", "wasi") },
  fileWasi: {
    name: "the file_ programs under --profile wasi",
    selected: !only || "file_".includes(only) || only.startsWith("file_") || "wasi".includes(only),
  },
  fnrefWasi: {
    name: "fnref_generic_alias under --profile wasi",
    selected: selects("fnref_generic_alias", "wasi"),
  },
  fnref: { name: "the fnref section", selected: selects("fnref", "fnref_debug_check") },
  netTlsTcp: { name: "the net_tls_tcp section", selected: selects("net_tls_tcp") },
  http2: { name: "the net_http2_cleartext section", selected: selects("net_http2_cleartext") },
  tlsClient: { name: "the net_tls_client_tcp section", selected: selects("net_tls_client_tcp") },
  tlsRsa: { name: "the net_tls_rsa_server section", selected: selects("net_tls_rsa_server") },
  netWindowS4: {
    name: "the net_window_s4 section",
    selected: selects("net_window_s4 std-panics dns net_tls postgres net_http_server"),
  },
  diagnostics: { name: "the diagnostics section", selected: selects("diagnostics") },
  performance: { name: "the performance section", selected: selects("performance") },
  memAwfy: { name: "the mem_awfy section", selected: selects("mem_awfy") },
  stdPanics: { name: "the std-panics section", selected: selects("std-panics") },
  downstreamReport: {
    name: "the downstream-report section",
    selected: selects("downstream-report", "closed-world"),
  },
  fix: {
    name: "the tests/fix section",
    // Every run takes it, whatever its filter, as it did before it was dealt.
    selected: true,
  },
  selfHosting: {
    name: "the WP14 self-hosting section",
    selected: !only || "selfhost".includes(only) || only.includes("self"),
  },
  cryptoBench: { name: "the crypto-bench section", selected: selects("crypto-bench") },
  sanitizers: {
    name: "the runtime under the sanitizers and the fuzz targets' replays",
    selected: selects("runtime_sanitize", "fuzz"),
  },
  nishRunner: { name: "the golden runner written in Nish", selected: selects("nish-runner") },
  bench: {
    name: "the WP9 bench section (the twins' table, json-compare, yaml-compare, instruction counts)",
    selected: selects(
      "bench",
      "wp9",
      "bench: the twins' reading",
      "bench-verdict",
      "json-compare",
      "yaml-compare",
      "instructions",
      "instruction-raises",
      "instruction-coverage",
      "wp95-gates",
      "par-json-lines"
    ),
  },
  runtimeCache: { name: "the runtime cache section", selected: selects("runtime-cache") },
  stdFsm: { name: "the std_fsm section", selected: selects("std_fsm") },
  jsonViews: { name: "the json-views section", selected: selects("json-views") },
  abiConformance: { name: "the abi-conformance section", selected: selects("abi-conformance") },
  securityCounts: { name: "the security-counts section", selected: selects("security-counts") },
  stdProperty: { name: "the std_property section", selected: selects("std_property") },
  caseMapping: { name: "the case mapping section", selected: selects("case mapping") },
  recordJson: { name: "the record_json section", selected: selects("record_json") },
  sqliteObjects: { name: "the SQLite link section", selected: selects("sqlite-link") },
  crossLink: { name: "the cross_link section", selected: selects("cross_link") },
  // The windows section alone, under the key ci.yml's comment names. Pinned so
  // that ci.yml installs mingw-w64 and Wine, whose closure is too large for
  // every shard to download, in the one shard the windows section runs in.
  sqliteLink: { name: "the windows section", selected: selects("windows"), pinned: 3 },
  // Pinned for the same reason: ci.yml fetches the Android NDK, 780 MB, in the
  // one shard that links with it.
  android: { name: "the android section", selected: selects("android"), pinned: 4 },
  fileServer: {
    name: "the file-server example's flat-memory check and the server examples' malformed-request check",
    selected: selects("file-server", "prefork-server"),
  },
  unboundedPass: {
    name: "NL9018 on a request loop (--json, the flag, the http1 servers and their RSS)",
    selected: selects("nl9018", "unbounded_pass"),
  },
  breakWeb: {
    name: "the docs hero terminal's game: its build, page and trigger",
    selected: selects("break-web"),
  },
  gfxDemos: {
    name: "the gfx demos gallery: its build, sizes, frames and page",
    selected: selects("gfx-demos"),
  },
  differential: { name: "the WP13 differential section", selected: selects("differential") },
  p256Seams: { name: "the p256 seam programs and the generated tables", selected: true, tail: true },
  netStartup: { name: "the net servers' startup links", selected: true, tail: true },
  threadWasi: { name: "thread_mutex_counter under wasi-threads", selected: true, tail: true },
  cryptoChecks: {
    name: "the crypto checks after the link programs (bcrypt, the variable-time scan, the wipes, ct_asm, the map hashes)",
    selected: true,
    tail: true,
  },
  arrayChecks: {
    name: "the arrays, strings, memory, layout, division, overflow and rng sections",
    selected: true,
    tail: true,
  },
  runtimeChecks: {
    name: "the region, uring, runtime_test, f64 oracle, prelude, wasm-memory and wasi sections",
    selected: true,
    tail: true,
  },
  simd: { name: "the simd section and the kernels' lowerings", selected: true, tail: true, pinned: 2 },
  cliChecks: {
    name: "the contract, interop, exit-code, secret, capabilities, run-command and compat-erasure sections",
    selected: true,
    tail: true,
  },
  releaseChecks: {
    name: "the ambient, docs, package, release, seed and changelog sections",
    selected: true,
    tail: true,
  },
  cSymbols: { name: "the c-symbols section", selected: true, tail: true },
  runCache: { name: "the nish run module cache and watch sections", selected: true, tail: true },
  netLimits: {
    name: "the thread_stack, net_http_server_deep, net_fd_limit, net_ring and net_handler_ring sections",
    selected: true,
    tail: true,
  },
  sandboxGrants: { name: "the sandbox dependency grants section", selected: true, tail: true },
  wasiLinks: { name: "the link programs' --profile wasi builds", selected: true, tail: true },
  wasmHost: {
    name: "the wasm-host, vite, web_store, web_signals_store, wasm-math, wasm-multi3, host-import, store_class, module-storage, panic and page sections",
    selected: true,
    tail: true,
  },
  persist: { name: "the persist section", selected: true, tail: true },
  wasmPages: {
    name: "the page-frame, game-page, wasm32-layout and wasm-arena sections",
    selected: true,
    tail: true,
  },
  sizeBudgets: {
    name: "the wasm-size, runtime budget and runtime-parallel sections",
    selected: true,
    tail: true,
  },
  pgo: { name: "the pgo section", selected: true, tail: true },
  licences: {
    name: "the third-party-licence, attribution, hooks, spec, release, goldens, spread and arrow-spelling sections",
    selected: true,
    tail: true,
  },
  faultEval: { name: "the fault-eval section", selected: true, tail: true },
  sqliteWalFull: { name: "the sqlite_wal_full section", selected: true, tail: true },
  gfx: { name: "the gfx section", selected: true, tail: true },
  hostSocket: {
    name: "the host-socket, host-datagram and game-net-chat sections",
    selected: true,
    tail: true,
  },
  netReadSplit: { name: "the net_read_split section", selected: true, tail: true },
  jsonCoerceCorpus: {
    name: "the json-coerce-corpus section",
    selected: selects("json-coerce-corpus", "json_coerce"),
  },
  uiPrograms: { name: "the std/ui programs", selected: true, tail: true },
}
// An exact run has no filter, so every section above is selected until here.
for (const [key, section] of Object.entries(DEALT_SECTIONS)) {
  section.selected &&= picks(key)
}
for (const key of DELEGATE_QUICK) {
  delegate(DEALT_SECTIONS[key]?.name ?? `the ${key} section`, "the quick job of this run")
}

/**
 * The shard each link program runs in, and the shard each of `DEALT_SECTIONS`
 * runs in: a greedy deal by cost, so that the shards finish together.
 * `tests/shard-costs.json` holds the seconds each piece took in a CI shard --
 * `link` per program, one entry per dealt section under its key, and
 * `shardOne` for what only shard 1 runs: every other section after the link
 * programs and its job's steps after the suite. Shard 1 starts with that and
 * its `LINK_READ_LATER` programs, a `pinned` group's shard with the group (its
 * cost counts the steps after the suite that read it), and the rest go
 * largest first, ties by name, each to the shard with the least so far (the
 * lowest number of those tied). The
 * deal reads nothing a run measures, so every shard of one CI run computes the
 * same one.
 *
 * A program costs at least `linkFloor`, whether the table names it or not. The
 * table's figure is a gap in a pooled log, which reads near 0 for a program
 * that finished behind a slower one. In run 40820090678, 632 of the 806
 * programs had 0 in the table or no entry; dealt at 0 they all went to the
 * shard that was least loaded when they came up -- 634 programs to shard 2
 * and 69 and 79 to shards 3 and 4 -- and the 482 of them that link cost 238 s
 * between them there, about half a second each. A rejection (`expected.err`)
 * compiles and stops, and costs a tenth of that.
 *
 * A filtered or exact run deals only what it selects, and starts shard 1 at
 * nothing, since the sections it alone runs are filtered too: dealt from the
 * whole table, the 188 `net_` programs the macOS `runtime-net` job runs fell
 * 1.3, 4.2, 7.4 and 7.6 minutes to its four shards rather than about 5 each.
 */
export const { linkShard, sectionShard } = (() => {
  const costs = JSON.parse(fs.readFileSync(path.join(root, "tests", "shard-costs.json"), "utf8"))
  const cost = (name) => linkCost(costs.link[name], fs.existsSync(path.join(linkDir, name, "expected.err")))
  const shardOf = new Map()
  const load = Array.from({ length: SHARDS }, () => 0)
  load[0] = only || EXACT !== null ? 0 : costs.shardOne
  const sections = new Map()
  const items = []
  for (const [key, section] of Object.entries(DEALT_SECTIONS)) {
    if (!section.selected) {
      continue
    }
    const pinned = only && section.tail ? 1 : section.pinned
    if (pinned !== undefined) {
      const shard = Math.min(pinned, SHARDS)
      sections.set(key, shard)
      load[shard - 1] += only ? 0 : (costs[key] ?? 1)
    } else {
      items.push({ section: key, cost: costs[key] ?? 1 })
    }
  }
  for (const name of pickedLinkTests) {
    if (SHARDS === 1 || LINK_READ_LATER.includes(name)) {
      shardOf.set(name, 1)
      load[0] += cost(name)
    } else {
      items.push({ name, cost: cost(name) })
    }
  }
  const label = (item) => item.name ?? item.section
  items.sort((a, b) => b.cost - a.cost || label(a).localeCompare(label(b)))
  for (const item of items) {
    const least = load.indexOf(Math.min(...load))
    load[least] += item.cost
    if (item.section !== undefined) {
      sections.set(item.section, least + 1)
    } else {
      shardOf.set(item.name, least + 1)
    }
  }
  return { linkShard: (name) => shardOf.get(name), sectionShard: (key) => sections.get(key) }
})()
/**
 * Whether this shard runs the dealt section `key`: the filter selects it and the
 * deal gave it here. A yes starts its time, as `picks` does.
 */
export const dealtHere = (key) => {
  const yes = DEALT_SECTIONS[key].selected && SHARD === sectionShard(key)
  if (yes) {
    watch?.section(key)
    stdReads?.enter(key)
  }
  return yes
}

// ---- The link profile of a `tests/link` program (WP5) -------------------------
//
// A program links under `--profile debug` unless it is on `SPEED_LINK` or its args
// name a profile of its own. The list, the measurement that made debug the default
// and the reason each program keeps the speed profile are in tests/speed-link.txt,
// which tests/nish/run.ts reads too, so the two harnesses link every program alike.
export const SPEED_LINK = speedLinks(root)
/**
 * The `--profile` flags a link of `tests/link/<name>` adds: none when its `args` name a
 * profile or it is on `SPEED_LINK` (build.sh's default, speed), and `debug` otherwise.
 */
export const linkProfile = (name, args = []) =>
  args.includes("--profile") || SPEED_LINK.has(name) ? [] : ["--profile", "debug"]

// ---- WP5: link -------------------------------------------------------------------
// Multi-module programs in tests/link/<name>/. `main.ts` is the entry; the program is
// compiled with `-o <dir>/` (one .ll per module) and `--link` (scripts/build.sh, under
// the profile `linkProfile` picks) into build/test/link/<name>/app. Nothing can print
// yet (console.log is WP3), so each program returns its result from `main` and the
// harness compares the process exit code with `expected.code`; `expected.out` is the
// expected stdout (empty for now). Other optional files:
//   expected.err   compile must fail and stderr must contain this text
//   expected.status  beside expected.err: the status the refused compile exits with, 1
//                  (a diagnostic) without the file; 2 is a usage error. Any other
//                  value, or no expected.err, fails the case. With it the
//                  compile runs with NISH_SYSROOT empty, and the case is a counted
//                  skip where its `--target` is the host's own or the host is not
//                  Linux, since what `--link --target` refuses depends on the host
//   expected.json  beside expected.err: the `--json` diagnostics of the refused compile,
//                  one object per line and paths relative to the repository, compared
//                  whole. One needle pins one diagnostic; this pins a program that has
//                  to be refused at several sites (tests/nish/run.ts reads only the
//                  needle, so expected.err keeps it)
//   expected.ir    lines (substring match) that must appear in some emitted module
//   expected.once  lines each of which exactly one emitted line contains, to pin that a
//                  function is defined once; `@fn :: text` asks it of the body of the
//                  function `@fn` alone, to pin the call one function makes (that
//                  name must be defined in exactly one module); required, and not
//                  empty, for a program that decodes a typed JSON union
//   expected.caps.json  the `--emit-capabilities` report, byte for byte (WP35)
//   expected.portability  the `--warn-portability --json` portability objects, one per
//                  line, as a case's `.portability` (WP33): a second compile with the
//                  flag, which must write the same modules byte for byte. It is here for
//                  a program a case cannot be, one that imports `nish/threads`
//   args           extra CLI flags (e.g. --strict-exports)
//   ulimit         arguments to bash's `ulimit` that the program runs under (e.g.
//                  `-n 1024`, so a program that uses up its descriptors meets the
//                  limit fast whatever the host's hard limit; Linux and Darwin only)
//   <module>.ll    golden IR for that module (header stripped, like tests/cases). Only a
//                  module with a golden is compared, so there is no missing one to write;
//                  `--update-link-goldens` rewrites each golden that differs from what
//                  this run's compiler emitted, prints `WROTE link/<name>/<module>.ll`,
//                  and compares again; it rewrites a differing `expected.panics` and
//                  `expected.caps.json` the same way. Narrow it with a filter
//                  (`node tests/run.js <name> --update-link-goldens`) and read the diff
//                  before committing it, as for any regenerated golden.
// Every positive test is also assembled (llvm-as), verified (opt -passes=verify),
// and checked for cross-module attribute agreement: each `declare` of a user
// function in an importer must match the exporter's `define` attribute for attribute.
export const HAS_OPT = has("opt")
export const UPDATE_LINK_GOLDENS = process.argv.includes("--update-link-goldens")

/** Parse `define`/`declare` headers into { name -> { kind, sig, attrs } } with attribute groups resolved. */
const functionHeaders = (ir) => {
  const groups = new Map()
  for (const m of ir.matchAll(/^attributes (#\d+) = \{ (.*) \}$/gm)) {
    groups.set(m[1], m[2])
  }
  const out = new Map()
  // `$` is part of a symbol name, not a word character: WP18 mangles an
  // instantiation as `identity$i32`, and a pattern without it silently found no
  // cross-module generic at all — which is exactly the pair this check exists
  // to compare since G7 put the `define` and the `declare` in two modules.
  // `hidden` is WP29's: a private function another module's instantiation
  // calls is in the link but exported from nothing, and its `declare` in that
  // module has the same signature and attributes as any other.
  for (const m of ir.matchAll(
    /^(define|declare) (?:internal |hidden )?(.*?) @([\w.$]+)\((.*?)\)(?: (#\d+))?(?: \{)?$/gm
  )) {
    const params = m[4].replace(/ %[\w.]+(?=,|$)/g, "") // drop parameter names: declares have none
    out.set(m[3], { kind: m[1], sig: `${m[2]} (${params})`, attrs: m[5] ? (groups.get(m[5]) ?? m[5]) : "" })
  }
  return out
}

/**
 * Job `name` of a workflow's text, its comment lines left out: a comment that
 * mentions a flag is not a step that passes it. Empty when there is no such job.
 */
export const ciJob = (text, name) => {
  const lines = text.split("\n")
  const start = lines.indexOf(`  ${name}:`)
  if (start < 0) {
    return ""
  }
  const end = lines.findIndex((l, i) => i > start && /^ {2}\S/.test(l))
  return lines
    .slice(start, end < 0 ? lines.length : end)
    .filter((l) => !l.trimStart().startsWith("#"))
    .join("\n")
}
export const ciYmlText = fs.readFileSync(path.join(root, ".github", "workflows", "ci.yml"), "utf8")

/**
 * `--delegate-ir-checks`, which the macOS `runtime-net` job passes: of each link
 * program, link it and run it, and leave every check of the compile -- the
 * module goldens, llvm-as and opt, the declare/define agreement, expected.ir,
 * `--warn-portability`, `--emit-panics`, the capability report, and the
 * programs that are a rejection and nothing else -- to the `test` job, which
 * runs every tests/link program on Linux with the same compiler. Those checks
 * read the compiler's output, not the host, and were a third of that job's
 * link programs' time (run 39878648000). Honoured only under GitHub Actions, as `--delegate-fixed-point` is:
 * from a terminal the flag names a job that is not running, so every check
 * runs here. A check in the WP14 section holds ci.yml to it.
 */
export const DELEGATE_IR_CHECKS =
  process.argv.includes("--delegate-ir-checks") && process.env.GITHUB_ACTIONS === "true"
/**
 * How many link programs are in flight at once: `--jobs N`, `defaultJobs()`
 * without it. `--jobs 1` is the sequential loop. Whatever the width, every
 * program's checks are replayed in `linkTests` order, so the output is the same
 * byte for byte.
 */
export const LINK_JOBS = jobsFrom(process.argv)
/**
 * How many of one program's modules llvm-as and opt read at once. The programs
 * around it are already filling the cores, so the two pools share
 * `defaultJobs()` between them rather than each taking all of it: `LINK_JOBS`
 * programs each forking `defaultJobs()` verifiers would be `defaultJobs()`
 * squared processes, more than the cores and more than the memory a CI runner
 * has for that many module graphs. At `--jobs 1` one program gets every core.
 */
const MODULE_JOBS = Math.max(1, Math.floor(defaultJobs() / LINK_JOBS))

/** Every link program's modules go through this one, so a module two of them emit is read once. */
const linkVerifier = openVerifier({ run: spawnAsync, llvmAs: HAS_LLVM_AS, opt: HAS_OPT })

/** The steps of one record, with the `expect` that adds a check to them and then calls `checked`. */
const openSteps = (checked) => {
  const steps = []
  const expect = (label, ok, detail) => {
    steps.push({ kind: "check", label, ok, detail: ok ? undefined : detail })
    checked?.()
  }
  return { steps, expect }
}

/** The modules a build wrote to `dir`, in name order, each with its IR. */
const modulesIn = (dir) =>
  llFilesIn(dir).map((file) => ({ file, ir: fs.readFileSync(path.join(dir, file), "utf8") }))

/** Cross-module attribute agreement: each importer's `declare` is the exporter's `define`. */
const expectAgreement = (expect, name, modules) => {
  const defines = new Map()
  for (const m of modules) {
    for (const [sym, h] of functionHeaders(m.ir)) {
      if (h.kind === "define") {
        defines.set(sym, { ...h, file: m.file })
      }
    }
  }
  let declares = 0
  const mismatches = []
  for (const m of modules) {
    for (const [sym, h] of functionHeaders(m.ir)) {
      if (h.kind !== "declare" || !defines.has(sym)) {
        continue // runtime declares have no define here
      }
      declares++
      const d = defines.get(sym)
      if (h.sig !== d.sig || h.attrs !== d.attrs) {
        mismatches.push(
          `${m.file}: declare ${h.sig} { ${h.attrs} }\n${d.file}: define  ${d.sig} { ${d.attrs} }`
        )
      }
    }
  }
  expect(
    `link/${name}: ${declares} imported declare(s) match their define(s) attribute for attribute`,
    declares > 0 && mismatches.length === 0,
    mismatches.join("\n") || "(no cross-module declares found)"
  )
}

/**
 * Start the `--emit-panics` compile of `args` into `dir`, which is the caller's
 * own, its arguments routed through `panicScope`: its list and its IR come from
 * one compile, which is all `panicOracle` needs, so no program is linked twice.
 */
const startPanicListing = (dir, panicScope, args) => {
  fs.rmSync(dir, { recursive: true, force: true })
  const file = path.join(dir, "panics.json")
  return {
    dir,
    file,
    done: spawnAsync(NISH, panicScope([...args, "-o", dir, "--emit-panics", file]), {
      cwd: root,
      encoding: "utf8",
    }),
  }
}

/** Hold the list `listing` writes against the IR beside it: the list's text, or `null` when there is none. */
const expectPanicListing = async (expect, name, listing, entry) => {
  const listed = await listing.done
  if (listed.status !== 0 || !fs.existsSync(listing.file)) {
    expect(`link/${name}: --emit-panics writes the sites`, false, `exit ${listed.status}\n${listed.stderr}`)
    return null
  }
  const listText = fs.readFileSync(listing.file, "utf8")
  const ir = llFilesIn(listing.dir)
    .map((f) => fs.readFileSync(path.join(listing.dir, f), "utf8"))
    .join("\n")
  // The entry is named by the path it was given, and its `.ll` is among those
  // joined above, so its own functions are held to the drift check too; a
  // module of a library that writes no `.ll` of its own stays skipped
  // (`panicOracle`'s `module`).
  const oracle = panicOracle(ir, JSON.parse(listText), entry)
  expect(
    `link/${name}: --emit-panics agrees with the IR of every module, the entry's functions all defined`,
    oracle.failures.length === 0 && oracle.own > 0,
    oracle.own > 0 ? oracle.failures.join("\n") : `no listed function names ${entry} as its module`
  )
  return listText
}

/**
 * The runs of one built link program, against what its directory `dir` says
 * they print and exit with. `args` is empty for a program built alone and the
 * test's name for a shared one, which runs that test and no other.
 */
const expectRuns = async (expect, { name, dir, exe, args }) => {
  const side = (f) => path.join(dir, f)
  const read = (f) => fs.readFileSync(side(f), "utf8")
  // The programs in flight share the repository root as their working
  // directory, and nothing in it: each writes only a directory of its own and
  // binds port 0 (see above, with net_prefork's one rebind).
  const limits = fs.existsSync(side("ulimit")) ? read("ulimit").trim() : ""
  const run =
    limits === ""
      ? await runNative(`link/${name}`, exe, args)
      : await runNative(`link/${name} (ulimit ${limits})`, "bash", [
          "-c",
          `ulimit ${limits} && exec "$0" "$@"`,
          exe,
          ...args,
        ])
  if (run.death !== null) {
    expect(run.death, false, `stdout so far:\n${run.stdout}${run.stderr}`)
    return
  }
  const wantCode = Number(read("expected.code").trim())
  const wantOut = fs.existsSync(side("expected.out")) ? read("expected.out").trim() : ""
  expect(
    `link/${name}: exits with ${wantCode} and stdout matches expected.out`,
    run.status === wantCode && String(run.stdout).trim() === wantOut,
    `--- expected exit ${wantCode}, stdout:\n${wantOut}\n--- actual exit ${run.status}, stdout:\n${run.stdout}${run.stderr}`
  )
  // The worker pool (docs/wp20-threads.md §8e) at the two sizes a default run on a
  // big machine never sees: no workers, where the caller runs every task in spawn
  // order, and one; and at eight, more threads than a small runner has cores.
  // wp29 C6's no-deadlock argument for channels rests on the pool's queue order
  // at every size, so a threads program prints the same at each.
  if (/^(thread|par)_/.test(name)) {
    for (const threads of ["1", "2", "8"]) {
      const sized = await runNative(`link/${name} (NISH_NUM_THREADS=${threads})`, exe, args, {
        env: envWithThreads(threads),
      })
      expect(
        sized.death ?? `link/${name}: the same exit and stdout under NISH_NUM_THREADS=${threads}`,
        sized.death === null && sized.status === wantCode && String(sized.stdout).trim() === wantOut,
        `--- actual exit ${sized.status}, stdout:\n${sized.stdout}${sized.stderr}`
      )
    }
  }
  // A program whose threads all panic prints exactly one whole message: the
  // first panic claims the process, prints and `_exit`s, and every later one
  // parks (`nish_panic_claim`, runtime/runtime.c). Each thread's message is the
  // same, so a second print, or two interleaved, is a stderr that differs from
  // expected.stderr. Run often, at two pool sizes: a race shows as some runs
  // differing, never as a slow one.
  if (fs.existsSync(side("expected.stderr"))) {
    const wantErr = read("expected.stderr")
    const bad = []
    for (let i = 0; i < PANIC_ONCE_RUNS && bad.length === 0; i++) {
      for (const threads of ["2", "8"]) {
        const once = await runNative(`link/${name} (run ${i}, NISH_NUM_THREADS=${threads})`, exe, args, {
          env: envWithThreads(threads),
        })
        if (once.death !== null || once.status !== wantCode || String(once.stderr) !== wantErr) {
          bad.push(
            `run ${i}, NISH_NUM_THREADS=${threads}: exit ${once.status}, stderr ${JSON.stringify(String(once.stderr))}`
          )
        }
      }
    }
    expect(
      `link/${name}: every one of ${PANIC_ONCE_RUNS} runs at 2 and 8 threads prints expected.stderr once and exits ${wantCode}`,
      bad.length === 0,
      `--- expected stderr ${JSON.stringify(wantErr)}\n${bad.join("\n")}`
    )
  }
}

/**
 * One link program from its compile to its last native run, with what it found
 * kept as steps, as section A's `runCase` keeps them, rather than printed:
 * `{ name, steps, irDelegated }`. The programs run `LINK_JOBS` at a time and finish in
 * any order, so nothing here reaches the output or the counters; the loop below
 * replays each record in `linkTests` order with `reportLink`, and counts
 * `irDelegated` from the records.
 *
 * What two programs in flight could share, and why they do not:
 * - Their outputs. Every directory written here is named after the program --
 *   `build/test/link/<name>/`, `build/test/link/<name>.portability/` and
 *   `build/test/link-panics/<name>/` -- and the names are directory names
 *   under tests/link, so no two programs ever share one.
 * - The compiled runtime. Every `--link` takes it from
 *   `$XDG_CACHE_HOME/nish/runtime`, the suite's own cache, which
 *   `cachedRuntime` (src/compile.ts) keeps safe for concurrent links (CLI-5):
 *   a miss compiles into a scratch directory of its own, moves whole objects
 *   in with `rename` and writes the key last, so two misses at once each
 *   compile the same recipe and a link reading an object always reads a whole
 *   one. scripts/build.sh's own scratch (`--runtime-from`) is a `mktemp -d`
 *   per link.
 * - `linkVerifier`'s kept runs. They are keyed by a module's bytes and only a
 *   success is reused (tests/verify-memo.js), so the order the programs finish
 *   in moves no answer.
 * - The process. Nothing here changes `process.env` or the working
 *   directory; an environment a native run needs (`envWithThreads`) is a copy
 *   handed to that one spawn.
 * - The world the programs run in. The five that write files write paths
 *   named after themselves (`build/net_relay/`, `build/net_relay_f64/`,
 *   `build/rt_sec_read_cap/`, `build/rt_sec_wasm_arena/`, and net_relay_soak's
 *   server's `build/net_relay_soak_<n>.*`), and nothing else reads them;
 *   net_interop_server writes only when started by hand. Every socket a
 *   program's checks open is bound to port 0, which the kernel picks free; the
 *   literal ports in tests/link are a server's CLI argument or bytes in a
 *   replayed trace. One port is held by nobody for a moment: net_prefork's
 *   `freePort` binds port 0, reads the number, closes it and hands it to the
 *   supervisor it spawns, which binds it again. A program in flight beside it
 *   could take that number with its own port 0 bind in between. It stays in
 *   the pool rather than LINK_SERIAL because the kernel would have to pick
 *   that one number out of the ephemeral range within a spawn's time, and if
 *   it did, the supervisor's bind fails and net_prefork's checks fail loudly,
 *   never a wrong pass. Three full runs at two widths never saw it.
 */
export const runLinkProgram = async (name) => {
  leaveSection()
  const { steps, expect } = openSteps(watch.building(name))
  const record = { name, steps, irDelegated: false }
  const dir = path.join(linkDir, name)
  const side = (f) => path.join(dir, f)
  const read = (f) => fs.readFileSync(side(f), "utf8")
  const args = fs.existsSync(side("args")) ? read("args").trim().split(/\s+/).filter(Boolean) : []
  // A `strict` file beside `main.ts` builds the program as a user would, with
  // no flag the harness adds: the no-panic default itself is what it tests.
  const panicScope = fs.existsSync(side("strict")) ? (a) => a : (a) => withAllowPanics(NISH, a)
  // A program that runs but whose `args` name a wasm32 target is linked and run
  // as a native build of the same flags: a wasm32 module lays a class's pointer
  // field out in 4 bytes (WP48 stage 6), and build.sh's clang replaces the
  // module's datalayout with the host's, so a native link of wasm32 IR would
  // write 8-byte pointers into objects allocated for 4-byte ones. The wasm32
  // compile itself is still made, below, and must succeed. Only the two-token
  // `--target wasm32` is recognised: it is the one form every wasm32 `args` in
  // tests/link uses, and an `args` spelling `--target=wasm32` or `--profile wasi`
  // would be linked natively as wasm32 IR, the mismatch above.
  const targetAt = args.indexOf("--target")
  const wasmRun =
    targetAt >= 0 && String(args[targetAt + 1]).startsWith("wasm32") && !fs.existsSync(side("expected.err"))
  const linkArgs = wasmRun ? args.filter((_, i) => i !== targetAt && i !== targetAt + 1) : args
  // A refusal for Windows or Android is made by the compile, and a `--link` for
  // either first asks for mingw-w64 or the NDK, which only one CI shard
  // installs: such a case compiles to IR alone, so every shard and macOS reach
  // the compile's refusal rather than the missing sysroot.
  const crossRefusal =
    targetAt >= 0 &&
    /-(windows-gnu|linux-android)$/.test(args[targetAt + 1]) &&
    fs.existsSync(side("expected.err"))
  const outDir = path.join(buildDir, "link", name) + path.sep
  const exe = path.join(outDir, "app")
  // This program's own directory: no other program in flight names it.
  fs.rmSync(outDir, { recursive: true, force: true })
  // WP35: the report is written beside the modules by the same compile, since
  // nothing here compares the IR of a second one.
  const capsJson = path.join(outDir, "capabilities.json")
  const capsArgs =
    !DELEGATE_IR_CHECKS && fs.existsSync(side("expected.caps.json")) ? ["--emit-capabilities", capsJson] : []
  if (DELEGATE_IR_CHECKS && fs.existsSync(side("expected.err"))) {
    record.irDelegated = true
    return record
  }
  const usageRefusal = fs.existsSync(side("expected.status"))
  const statusText = usageRefusal ? read("expected.status").trim() : "1"
  if ((statusText !== "1" && statusText !== "2") || (usageRefusal && !fs.existsSync(side("expected.err")))) {
    expect(
      `link/${name}: expected.status is 1 or 2, beside an expected.err`,
      false,
      `expected.status: ${JSON.stringify(statusText)}`
    )
    return record
  }
  const refusedStatus = Number(statusText)
  if (usageRefusal && targetAt >= 0) {
    const hostTriple = `${process.arch === "arm64" ? "aarch64" : "x86_64"}-unknown-linux-gnu`
    if (process.platform !== "linux" || args[targetAt + 1] === hostTriple) {
      steps.push({
        kind: "off-host",
        offHost: `link/${name}: \`--link --target ${args[targetAt + 1]}\` is not refused this way on ${process.platform} ${process.arch}`,
      })
      return record
    }
  }
  // The link reads the suite's runtime cache, which concurrent links share
  // safely (CLI-5; see above).
  const r = await spawnAsync(
    NISH,
    panicScope([
      side("main.ts"),
      "-o",
      outDir,
      ...(crossRefusal ? [] : ["--link", exe]),
      ...linkArgs,
      ...linkProfile(name, linkArgs),
      ...capsArgs,
    ]),
    { cwd: root, ...(usageRefusal ? { env: { ...process.env, NISH_SYSROOT: "" } } : {}) }
  )
  const stderr = String(r.stderr)

  if (fs.existsSync(side("expected.err"))) {
    const needle = read("expected.err").trim()
    expect(
      `link/${name}: rejected with "${needle}"${refusedStatus === 1 ? "" : `, exit ${refusedStatus}`}`,
      r.status === refusedStatus && stderr.includes(needle),
      `exit ${r.status}: ${stderr || "(compiled successfully)"}`
    )
    if (fs.existsSync(side("expected.json"))) {
      const json = await spawnAsync(NISH, panicScope([side("main.ts"), "-o", outDir, "--json", ...args]), {
        cwd: root,
        encoding: "utf8",
      })
      const got = json.stdout.split(`${root}/`).join("").trim()
      const want = read("expected.json").trim()
      expect(
        `link/${name}: --json reports every diagnostic in expected.json, and no other`,
        json.status === 1 && got === want,
        `--- expected\n${want}\n--- actual (exit ${json.status})\n${got}\n${json.stderr}`
      )
    }
    return record
  }
  if (r.status !== 0) {
    expect(`link/${name}: compiles and links`, false, stderr)
    return record
  }
  if (wasmRun) {
    const wasmDir = path.join(buildDir, "link", `${name}.wasm32`) + path.sep
    // Named after the program, like `outDir`.
    fs.rmSync(wasmDir, { recursive: true, force: true })
    const w = await spawnAsync(NISH, panicScope([side("main.ts"), "-o", wasmDir, ...args]), {
      cwd: root,
      encoding: "utf8",
    })
    const wasmModules = w.status === 0 ? fs.readdirSync(wasmDir).filter((f) => f.endsWith(".ll")) : []
    const rejected = []
    for (const f of HAS_LLVM_AS ? wasmModules : []) {
      const verified = await linkVerifier.verify(path.join(wasmDir, f))
      for (const result of [verified.as, verified.opt]) {
        if (result !== null && result.status !== 0) {
          rejected.push(`${f}: ${result.stderr}`)
        }
      }
    }
    expect(
      `link/${name}: its wasm32 compile succeeds and llvm-as and opt -passes=verify accept its ${wasmModules.length} module(s)`,
      w.status === 0 && wasmModules.length > 0 && rejected.length === 0,
      w.status === 0 ? rejected.join("\n") : w.stderr
    )
  }
  if (DELEGATE_IR_CHECKS) {
    record.irDelegated = true
  } else {
    // The `--emit-panics` compile below reads nothing this loop writes, so it
    // runs while the modules are checked rather than after them. Nothing between
    // here and its `await` leaves the iteration, so no compile outlives its program.
    const panicsDir = path.join(buildDir, "link-panics", name) + path.sep
    // A program with a `closed-world` file is one only a `--link` build may
    // compile (a function reference crosses an exported signature, which an
    // open build hands a host: WP51 §5.2), so its listing links too.
    const closedWorld = fs.existsSync(side("closed-world")) ? ["--link", path.join(panicsDir, "exe")] : []
    const listing = startPanicListing(panicsDir, panicScope, [side("main.ts"), ...closedWorld, ...linkArgs])

    const modules = modulesIn(outDir)
    // A program that imports std/net is about a hundred modules, most of them
    // the bytes another program emitted too, which `linkVerifier` reads once a
    // run. llvm-as and opt read each module alone, so they run `MODULE_JOBS`
    // modules at a time; the checks are still made in module order, so the
    // output is the sequential loop's. One at a time they were a fifth of the
    // runtime-net job's wall clock.
    const verified = await pool(modules, MODULE_JOBS, (m) => linkVerifier.verify(path.join(outDir, m.file)))
    for (const [i, m] of modules.entries()) {
      if (fs.existsSync(side(m.file))) {
        const actual = stripHeader(m.ir)
        if (UPDATE_LINK_GOLDENS && read(m.file).trim() !== actual) {
          fs.writeFileSync(side(m.file), `${actual}\n`)
          steps.push({ kind: "log", text: `WROTE link/${name}/${m.file}` })
        }
        const expected = read(m.file).trim()
        expect(
          `link/${name}: ${m.file} matches golden`,
          actual === expected,
          `--- expected\n${expected}\n--- actual\n${actual}`
        )
      }
      for (const [label, ok, detail] of moduleChecks(name, m.file, verified[i])) {
        expect(label, ok, detail)
      }
    }

    if (fs.existsSync(side("expected.portability"))) {
      const warnedDir = path.join(buildDir, "link", `${name}.portability`) + path.sep
      // Named after the program, like `outDir`.
      fs.rmSync(warnedDir, { recursive: true, force: true })
      // Linked, as the first build is: what a host is offered decides a symbol's name.
      const warned = await spawnAsync(
        NISH,
        panicScope([
          side("main.ts"),
          "-o",
          warnedDir,
          "--link",
          path.join(warnedDir, "app"),
          ...linkArgs,
          "--warn-portability",
          "--json",
        ]),
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      const want = read("expected.portability").trim()
      const got = warned.stdout
        .split("\n")
        .filter((l) => l.includes('"severity":"portability"'))
        .join("\n")
        .split(`${root}/`)
        .join("")
      expect(
        `link/${name}: --warn-portability --json matches expected.portability`,
        warned.status === 0 && got === want,
        `--- expected\n${want}\n--- actual (exit ${warned.status})\n${got}\n${warned.stderr}`
      )
      expect(
        `link/${name}: --warn-portability changes no byte of the IR`,
        modules.every(
          (m) =>
            fs.existsSync(path.join(warnedDir, m.file)) &&
            fs.readFileSync(path.join(warnedDir, m.file), "utf8") === m.ir
        ),
        "the modules differ"
      )
    }

    expectAgreement(expect, name, modules)

    if (fs.existsSync(side("expected.ir"))) {
      const all = modules.map((m) => m.ir).join("\n")
      const missing = read("expected.ir")
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
        .filter((l) => !all.includes(l))
      expect(
        `link/${name}: emitted IR contains every expected.ir line`,
        missing.length === 0,
        missing.map((l) => `missing: ${l}`).join("\n")
      )
    }

    // A program whose IR holds a typed JSON union's function pins who calls
    // it, so that deleting the pins cannot pass unnoticed.
    const unionRoute = modules.some((m) =>
      m.ir.includes("define internal %union.tagged* @.json.decode.union.")
    )
    if (unionRoute || fs.existsSync(side("expected.once"))) {
      const once = fs.existsSync(side("expected.once")) ? read("expected.once") : ""
      const wants = once
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
      expect(`link/${name}: expected.once is there and pins at least one line`, wants.length > 0)
      const lines = modules.flatMap((m) => m.ir.split("\n"))
      // Each function's bodies, by the name its `define` line gives it: an
      // internal function may have the same name in two modules.
      const bodies = new Map()
      for (const m of modules) {
        let current = null
        for (const line of m.ir.split("\n")) {
          const defined = /^define [^@]*(@[^(]+)\(/.exec(line)
          if (defined) {
            current = []
            const seen = bodies.get(defined[1]) || []
            seen.push(current)
            bodies.set(defined[1], seen)
          } else if (line === "}") {
            current = null
          } else if (current) {
            current.push(line)
          }
        }
      }
      const wrong = wants.flatMap((want) => {
        const scoped = want.indexOf(" :: ")
        const fn = scoped < 0 ? null : want.slice(0, scoped)
        const text = scoped < 0 ? want : want.slice(scoped + 4)
        const found = fn === null ? [lines] : bodies.get(fn) || []
        if (found.length !== 1) {
          return [`${found.length} function(s) named ${fn}, not 1: ${want}`]
        }
        const count = found[0].filter((l) => l.includes(text)).length
        return count === 1 ? [] : [`${count} line(s), not 1: ${want}`]
      })
      expect(
        `link/${name}: each expected.once line is on exactly one emitted line`,
        wrong.length === 0,
        wrong.join("\n")
      )
    }

    // `--emit-panics` over the whole program, std/ and dependency modules
    // included, held against the IR of every module the same compile wrote
    // (`tests/panics-oracle.js`), and against `expected.panics` where the
    // program has one. Without `--link`, so the program is not linked twice:
    // the list and the IR come from one compile, which is all the oracle needs.
    // That compile was started beside the module checks above (`listing`).
    const listText = await expectPanicListing(expect, name, listing, side("main.ts"))
    if (listText !== null) {
      if (fs.existsSync(side("expected.panics"))) {
        let want = read("expected.panics").trim()
        const got = listText.split(`${root}/`).join("").trim()
        if (UPDATE_LINK_GOLDENS && got !== want) {
          fs.writeFileSync(side("expected.panics"), got + "\n")
          steps.push({ kind: "log", text: `WROTE link/${name}/expected.panics` })
          want = got
        }
        expect(
          `link/${name}: --emit-panics matches expected.panics`,
          got === want,
          `--- expected\n${want}\n--- actual\n${got}`
        )
      }
    }

    if (capsArgs.length > 0) {
      let want = read("expected.caps.json")
      const got = fs.existsSync(capsJson) ? fs.readFileSync(capsJson, "utf8") : ""
      if (UPDATE_LINK_GOLDENS && got.length > 0 && got !== want) {
        fs.writeFileSync(side("expected.caps.json"), got)
        steps.push({ kind: "log", text: `WROTE link/${name}/expected.caps.json` })
        want = got
      }
      expect(
        `link/${name}: --emit-capabilities matches expected.caps.json byte for byte`,
        got === want,
        `--- expected\n${want}\n--- actual\n${got}`
      )
    }
  }

  await expectRuns(expect, { name, dir, exe, args: [] })
  return record
}

/**
 * Build the shared program of `members`, whose source is `entry`
 * (tests/link-groups.js), as a single link program is built, with the checks
 * of its modules made once for all of them: `{ steps, exe }`, with a null `exe`
 * when it does not build. It writes only in directories named after `entry`'s.
 */
export const buildSharedProgram = async (label, entry) => {
  const { steps, expect } = openSteps()
  const outDir = `${path.dirname(entry)}.out${path.sep}`
  const exe = path.join(outDir, "app")
  fs.rmSync(outDir, { recursive: true, force: true })
  const built = await spawnAsync(
    NISH,
    withAllowPanics(NISH, [entry, "-o", outDir, "--link", exe, "--profile", "debug"]),
    { cwd: root, encoding: "utf8" }
  )
  expect(`link/${label}: compiles and links`, built.status === 0, built.stderr)
  if (built.status !== 0) {
    return { steps, exe: null }
  }
  if (!DELEGATE_IR_CHECKS) {
    const allowPanics = (args) => withAllowPanics(NISH, args)
    const listing = startPanicListing(`${path.dirname(entry)}.panics${path.sep}`, allowPanics, [entry])
    const modules = modulesIn(outDir)
    const verified = await pool(modules, MODULE_JOBS, (m) => linkVerifier.verify(path.join(outDir, m.file)))
    for (const [i, { file }] of modules.entries()) {
      for (const [what, ok, detail] of moduleChecks(label, file, verified[i])) {
        expect(what, ok, detail)
      }
    }
    expectAgreement(expect, label, modules)
    await expectPanicListing(expect, label, listing, entry)
  }
  return { steps, exe }
}

/** The run of the test `name`, whose directory is `dir`, in the shared program `exe`: a record like `runLinkProgram`'s. */
export const runInSharedProgram = async (name, dir, exe) => {
  const { steps, expect } = openSteps()
  await expectRuns(expect, { name, dir, exe, args: [name] })
  return { name, steps, irDelegated: DELEGATE_IR_CHECKS }
}
export let linkReported = 0
export let irDelegated = 0
export const reportLink = (record) => {
  if (record.replayed) {
    console.log(
      `REPLAY link/${record.name}: the checks below passed on a run with these inputs (key ${record.replayed})`
    )
    replayedLinks.push(record.name)
  }
  reportCase(record, (print) => watch.link(record.name, print))
  if (record.irDelegated) {
    irDelegated++
  }
  linkReported++
}

/** The `.ll` files an output directory holds, in name order. */
export const llFilesIn = (dir) =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir)
        .filter((f) => f.endsWith(".ll"))
        .sort()
    : []

/**
 * Whether clang can link a program under `flags` (`-fsanitize=...`): null when
 * it can, `{ skip }` when the toolchain lacks the sanitizer runtimes, and
 * `{ error }` for any other failure to link. The sanitizer runtimes are a separate package on
 * Debian and Ubuntu (libclang-rt-18-dev, which .claude/hooks/session-start.sh
 * and CI's LLVM step install), so a toolchain without them is a named skip.
 */
export const sanitizerProbe = (flags) => {
  if (!has("clang")) {
    return { skip: "no clang" }
  }
  const dir = path.join(buildDir, "sanitizer-probe")
  fs.mkdirSync(dir, { recursive: true })
  const src = path.join(dir, "probe.c")
  fs.writeFileSync(
    src,
    flags.some((f) => f.includes("fuzzer"))
      ? "#include <stddef.h>\n#include <stdint.h>\nint LLVMFuzzerTestOneInput(const uint8_t *d, size_t n) { (void)d; (void)n; return 0; }\n"
      : "int main(void) { return 0; }\n"
  )
  const cc = spawnSync("clang", [...flags, src, "-o", path.join(dir, "probe")], { encoding: "utf8" })
  if (cc.status === 0) {
    return null
  }
  return /libclang_rt|clang_rt\./.test(cc.stderr)
    ? { skip: "the clang_rt sanitizer libraries are missing (install libclang-rt-18-dev)" }
    : { error: `clang ${flags.join(" ")} could not link a probe:\n${cc.stderr}` }
}

// ---- WP4: arrays ------------------------------------------------------------------
// 1. Every arr_ module must pass the IR verifier (the bounds check adds blocks and `unreachable`).
// 2. A failed bounds check exits 1 with "index out of range: <idx> >= <len>" on stderr.
// 3. `arr_sum.ts` must vectorise its sum loop under `opt -O2` where `sum` is inlined
//    into `main` and the length is a known constant: the standalone `sum` keeps a hoisted
//    length compare plus a per-iteration branch to the noreturn panic block, and LLVM
//    18's loop vectoriser does not handle multi-exit loops (see docs/wp4-arrays.md).
/** How many bounds checks function `fn` of module `ir` carries: its `nish_panic_index` calls. */
export const panicCount = (ir, fn) =>
  (
    (ir.match(new RegExp(`define[^\\n]*@${fn}\\b[\\s\\S]*?\\n}`))?.[0] ?? "").match(
      /call void @nish_panic_index/g
    ) ?? []
  ).length

/**
 * Every compile in `files`, the suite's sources, that neither goes through the
 * helper (or `panicScope`, the link harness's wrapper that keeps a `strict`
 * program strict) nor says why it stays strict, as `unrouted`, and how many
 * say so, as `strict`: a raw compile of a case would build it strict the day
 * the default flips. `calls` is each compile it saw, by what it runs. A call counts as a compile when it names the compiler
 * under test (`NISH`), a binary built from it (`compiler`) or `"nish"` on
 * PATH, whatever its arguments, or when it runs any other program, under any
 * variable name, with a compile's arguments (a `.ts` file, `-o` or `--link`).
 * The tools the suite drives that are not a Nish compiler (node, the shell,
 * clang and LLVM, git, ...) are not.
 *
 * `// strict: <why>` stands on the line above the call, or above the statement
 * the call is the first compile of: Biome puts a long call on a line of its
 * own, below the start of its statement.
 */
export const unroutedCompiles = (files) => {
  const anyCall = /\b(?:spawnSync|spawnAsync|execFileSync|execFile|spawn)\(/g
  const isCompiler = /^(?:NISH|compiler|"nish")$/
  const notACompiler =
    /^(?:"(?:node|bash|sh|clang|opt|llc|git|npm|sudo|script|unshare|prlimit|curl|tar|python3|openssl|which|sleep|gdb|lldb|size|nm|objdump|strace|env|true|cat)"|process\.execPath|process\.env\.CC\b.*|.*"llvm-[\w-]+".*)$/s
  const compileShape = /\.ts["`'\]]|"--link"|"-o"/
  // A call's arguments, to its closing parenthesis, split at its top-level
  // commas; a quoted string is opaque, so a bracket inside one is not counted.
  const callArgs = (source, from) => {
    const parts = []
    let depth = 0
    let start = from
    for (let i = from; i < source.length && i < from + 4000; i++) {
      const c = source[i]
      if (c === '"' || c === "'" || c === "`") {
        for (i++; i < source.length && source[i] !== c; i++) {
          if (source[i] === "\\") {
            i++
          }
        }
      } else if (c === "(" || c === "[" || c === "{") {
        depth++
      } else if (c === ")" || c === "]" || c === "}") {
        if (depth === 0) {
          parts.push(source.slice(start, i).trim())
          return parts
        }
        depth--
      } else if (c === "," && depth === 0) {
        parts.push(source.slice(start, i).trim())
        start = i + 1
      }
    }
    return parts
  }
  const strictComment = /\/\/ strict: \S/
  const ts = require("typescript")
  /** Where the innermost statement around `at` starts. */
  const statementAround = (source, at) => {
    const inner = (node, start) =>
      ts.forEachChild(node, (child) =>
        child.getStart(source) <= at && at < child.end
          ? inner(child, ts.isStatement(child) && !ts.isBlock(child) ? child.getStart(source) : start)
          : undefined
      ) ?? start
    return inner(source, 0)
  }
  const unrouted = []
  const calls = []
  let strict = 0
  for (const { name, text } of files) {
    let source
    const isExcused = (at) => strictComment.test(text.slice(0, at).split("\n").slice(-2).join("\n"))
    let previous = -1
    for (const { index, 0: callee } of text.matchAll(anyCall)) {
      const [first = "", second = ""] = callArgs(text, index + callee.length)
      const compiles = isCompiler.test(first) || (!notACompiler.test(first) && compileShape.test(second))
      if (!compiles) {
        continue
      }
      calls.push(callee + first)
      const earlier = previous
      previous = index
      if (second.startsWith("withAllowPanics(") || second.startsWith("panicScope(")) {
        continue
      }
      let excused = isExcused(index)
      if (!excused) {
        source ??= ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS)
        const start = statementAround(source, index)
        excused = earlier < start && isExcused(start)
      }
      if (excused) {
        strict++
      } else {
        unrouted.push(`${name}:${text.slice(0, index).split("\n").length} ${first}`)
      }
    }
  }
  return { unrouted, strict, calls }
}

// ---- WP50 stage 1: a wasm module for a page, loaded without fetch ------------------
// docs/wp50-wasm-host.md. `--profile wasm-host` links the wasm profile's inputs with an
// explicit export list, `--memory` fixes the memory, `--inline` writes the bytes as an ES
// module, the loader's `loadSync` instantiates them without awaiting, and `nish/vite`
// puts the three together for a page. `wasm-host` covers the link and the loader,
// `vite` the plugin, `wasm-size` the bytes a page ships.
/**
 * Compile examples/<stem>.ts for wasm32 with its loader into <dir>, with <flags> after
 * the target (`["--memories", "1"]` for a check that pins the one-memory module); the
 * IR's path, or null.
 */
export const wasmHostCompile = (dir, stem, flags = []) => {
  fs.mkdirSync(dir, { recursive: true })
  const ll = path.join(dir, `${stem}.ll`)
  const r = spawnNish(
    [
      `examples/${stem}.ts`,
      "--target",
      "wasm32",
      ...flags,
      "--emit-dts",
      path.join(dir, `${stem}.d.ts`),
      "-o",
      ll,
    ],
    { cwd: root, encoding: "utf8", timeout: 120000 }
  )
  return r.status === 0 ? ll : null
}
/** scripts/build.sh on <inputs> with <flags>; the spawn result. */
export const wasmHostLink = (inputs, flags, env = process.env) =>
  spawnSync("bash", ["scripts/build.sh", ...inputs, ...flags], {
    cwd: root,
    encoding: "utf8",
    timeout: 300000,
    env,
  })
export const wasmHostTools = () =>
  has("wasm-ld") ? null : "wasm-ld not installed: --profile wasm-host is not linked"

/**
 * Runs one of the scripts of tests/host-datagram, which print `ok <name>` or
 * `not ok <name>\t<detail>` a check and then `checks: N`, and reports each line as a check of
 * the section `name`. The count is pinned: a check that goes missing is caught.
 */
export const relayDatagram = (name, script, args, ran, expected) => {
  const res = spawnSync(process.execPath, [path.join(root, "tests", "host-datagram", ...script), ...args], {
    cwd: root,
    encoding: "utf8",
    // Past every script's own deadlines, which name what hung.
    timeout: 240000,
    killSignal: "SIGKILL",
  })
  const lines = res.stdout.split("\n")
  const results = lines.filter((line) => line.startsWith("ok ") || line.startsWith("not ok "))
  check(
    `${name}: ${ran}`,
    res.status === (results.every((line) => line.startsWith("ok ")) ? 0 : 1) &&
      results.length === expected &&
      lines.includes(`checks: ${expected}`),
    shown(res)
  )
  for (const line of results) {
    const ok = line.startsWith("ok ")
    const rest = ok ? line.slice(3) : line.slice(7)
    const tab = rest.indexOf("\t")
    check(`${name}: ${tab < 0 ? rest : rest.slice(0, tab)}`, ok, tab < 0 ? "" : rest.slice(tab + 1))
  }
}

/**
 * A resolve hook that answers a relative specifier written without an
 * extension (`./fixtures`, as the compiler takes it) with its `.ts` file.
 * runtime/nish.mjs answers only `nish/` and `nish:`, and Node resolves no
 * extension itself, so a fixture split across files needs this to run there.
 */
const tsExtensionHook = `data:text/javascript,${encodeURIComponent(
  'import { registerHooks } from "node:module";' +
    "registerHooks({ resolve: (s, c, next) => " +
    '/^\\.\\.?\\//.test(s) && !/\\.[cm]?[jt]s$/.test(s) ? next(s + ".ts", c) : next(s, c) });'
)}`

/** Run a link fixture's `main` under runtime/nish.mjs, its output read as `encoding`. */
export const runFixtureUnderNode = (entry, encoding) =>
  spawnSync(
    "node",
    [
      "--experimental-strip-types",
      "--js-explicit-resource-management",
      "--no-warnings",
      "--import",
      path.join(root, "runtime", "nish.mjs"),
      "--import",
      tsExtensionHook,
      "-e",
      `const m = await import(${JSON.stringify(entry)}); process.exit(m.main());`,
    ],
    { cwd: root, encoding }
  )

watch = stopwatch(() => performance.now() / 1000)
// A run scripts/section-reads.mjs records gives a row, and is not held to the one it replaces.
// Off Linux no access time is touched, and `checkStdReads` says so.
if (isRecording() || process.platform !== "linux") {
  stdReads = null
} else if (keepsAccessTimes(buildDir)) {
  steadyGit(root)
  stdReads = perSection(readsUnder(root, "std"))
} else if (process.env.GITHUB_ACTIONS === "true") {
  fail("section reads: this machine keeps no access times, so no row of tests/section-reads.json was checked")
}
