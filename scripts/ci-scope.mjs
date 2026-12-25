#!/usr/bin/env node
// Which of ci.yml's jobs a pull request needs (docs/wp10-ci.md, "Scoped
// lanes"). A lane is a side job, or a pair of them, that reads a known set of
// paths; the `scope` job runs this script and writes one `<lane>=true|false`
// line per lane to $GITHUB_OUTPUT, with the `test` shards to run (`shards`, a
// JSON list) and whether `examples` runs. Each job's own `if:` reads them, so
// a job that is not needed never starts a machine. The `ci-gate` job then
// fails unless every selected job succeeded and every other one was skipped.
//
// The rule is fail-closed: a lane is off only when *every* changed path is on
// that lane's allowlist of paths proven not read (`inert`) and on none of the
// paths it reads (`reads`, which win over `inert`). Anything this script cannot
// classify, cannot fetch or cannot parse turns every lane on.
//
// Some lanes are deferred instead (`pullRequests: false`): the jobs that run
// one platform's code no other job runs (NEON and the ARMv8 kernels, Apple's
// detection, Windows, the graphics drivers) and a live server. A pull request
// runs one only when it changes a path of the lane's `pullRequestPaths`, the
// code that platform path or that server exchange is in (`cross_macos` lists
// none, so no file a pull request changes there runs it), and otherwise leaves
// it, with the other platforms' `bootstrap` and `nish-cmp-elision` rows
// (`rows=native`), to the Release PR's dispatched run and the release, which
// run every lane. `ci:full` and NISH_CI_SCOPE=full run them on a pull request
// too, and so does every change this script fails closed on: a deleted file
// that is not one of CI's own, a rename across a lane's read set, an unknown or
// truncated file list, and an edit to ci.yml or to an action that changes the
// lane's own job or a key every job shares (`env`).
//
// A change to CI itself (`CONTROL`) is no reason to run the compiler's tests.
// It runs `lint`, the lanes whose own job of ci.yml it changes (`changedJobs`),
// and, in one `test` shard, the sections of the suite that read those files
// (`FOCUS`, which it writes as `focus`) in place of the suite.
//
//   node scripts/ci-scope.mjs                     # in the `scope` job (env below)
//   node scripts/ci-scope.mjs --files <file>      # a newline-separated path list
//   node scripts/ci-scope.mjs --backtest [<file>] # replay merged PRs
//
//   node scripts/ci-scope.mjs --gate              # in the `ci-gate` job (env below)
//
// The `scope` job's environment: GITHUB_EVENT_NAME, GITHUB_REPOSITORY,
// GITHUB_TOKEN, PR_NUMBER, PR_LABELS (a JSON array of names) and
// NISH_CI_SCOPE (the repository variable; `full` turns every lane on). The
// labels are read again from the API, so re-running a workflow after adding
// `ci:full` runs everything. GITHUB_SHA, the pull request's merge commit, names
// the two copies of ci.yml `changedJobs` compares, and GITHUB_HEAD_REF the
// Release PR (which always runs everything). Lane names are output names, so
// they use `_`.
//
// The `ci-gate` job's environment: NEEDS (`toJSON(needs)`, whose `scope` entry
// carries what this script wrote) and EXPECT_SKIP (a JSON array of the job ids
// skipped on this run for a reason `scope` does not decide).

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

/**
 * Paths no lane reads. Each entry was checked against the lanes' entry points
 * and the files they import or open: read from the code for every command, and
 * for some also traced with `strace -f` on x86_64 Linux (docs/wp10-ci.md
 * "Scoped lanes" lists which). A lane's own `reads` carve paths back out.
 */
const INERT = [
  "docs/**",
  "web/**",
  "skills/**",
  "rfcs/**",
  "specs/**",
  ".claude/**",
  "AGENTS.md",
  "CLAUDE.md",
  "README.md",
  "SECURITY.md",
  "THIRD_PARTY_NOTICES.md",
  "llms.txt",
  "scalar.config.json",
  "biome.json",
  "biome-plugins/**",
  "knip.json",
  "tests/ci-scope/**",
  // The `test` job's spec section and `npm run lint` read these; no lane does.
  "contracts/**",
  "test/spec/**",
  ".vector-version",
  ".refcache/**",
]

/** The corpus `tests/self/corpus.js` walks, and what nish-cmp's checks open. */
const CORPUS = [
  "tests/cases/**",
  "examples/**",
  "docs/cookbook/**",
  "bench/**",
  "tests/parser/**",
  "tests/differential/**",
  "tests/link/**",
  "tests/self/**",
  "tests/allow-panics.js",
  "tests/nish-cmp.js",
  "tests/nish-cmp-declared.js",
  "tests/nish-cmp/**",
  "tests/pool.js",
  "tests/driver.c",
  "CHANGELOG.md",
  "changelog/**",
]

/**
 * What a lane whose job runs `tests/run.js` reads: all of tests/, because a
 * section can open any fixture there and the lists picked file by file missed
 * one (`runtime_sanitize` compiles tests/runtime/range-test.c). Only
 * tests/ci-scope, which no lane's job opens, is taken back out (`unread`).
 */
const RUN_JS = ["tests/**"]

/** What a `tests/run.js` lane provably skips inside its read set. */
const RUN_JS_UNREAD = ["tests/ci-scope/**"]

/** What every lane that builds a compiler from `src/` reads. */
const COMPILER = ["src/**", "std/**", "runtime/**", "scripts/**", "bin/**", "nish-capabilities.lock.json"]

/** The seed rows ci.yml's `seeds` job reads, which these lanes' matrices are built from. */
const SEED_FILES = [".github/seed-*"]

/**
 * The code only the graphics lanes run: a window, a GPU and the page modules
 * that stand in for them in a browser. Each such lane adds what it alone opens.
 */
const GFX_PATHS = [
  "runtime/gfx/**",
  "runtime/page-gfx.mjs",
  "runtime/page-gfx-advice.mjs",
  "runtime/page-gfx-audio.mjs",
  "runtime/page-gfx-input.mjs",
  "runtime/page-gfx-mesh.mjs",
  "runtime/page-gfx-sprite.mjs",
  "runtime/page-game.mjs",
  "runtime/page-frame.mjs",
  "runtime/page-parts.mjs",
  "runtime/page-socket.mjs",
  "runtime/page-datagram.mjs",
  "runtime/page-fetch.mjs",
  "std/gpu/**",
  "std/gfx/**",
  "std/gfx.ts",
  "scripts/build.sh",
  "scripts/fetch-gfx.sh",
  "tests/gfx/**",
  "tests/gfx.js",
  "src/capabilities/c-symbols.ts",
  "src/driver/run-cache.ts",
]

/**
 * The lanes. `jobs` are ci.yml job ids and `names` their `name:` templates,
 * verbatim (the suite pins both against ci.yml); `minutes` is the runner time the
 * lane's rows took on run 44273081341 (the saving a skip buys); `reads` is
 * the lane's read set, which wins over `inert`; `unread` (optional) is what the
 * lane provably skips inside `reads`, and wins over both; `control` (optional)
 * is which `CONTROL` files its job is built from.
 */
export const LANES = [
  {
    name: "nish_cmp",
    control: SEED_FILES,
    jobs: ["nish-cmp"],
    // biome-ignore lint/suspicious/noTemplateCurlyInString: a GitHub Actions expression, matched verbatim
    names: ["nish-cmp (${{ matrix.seed.asset }})"],
    minutes: 14.2,
    // tests/nish-cmp.js, then fuzz.js --stage1 and --emit-ts over the corpus.
    reads: [...COMPILER, ...CORPUS],
    inert: [...INERT, "tests/**"],
  },
  {
    name: "elision",
    control: SEED_FILES,
    jobs: ["nish-cmp-elision"],
    // biome-ignore lint/suspicious/noTemplateCurlyInString: a GitHub Actions expression, matched verbatim
    names: ["nish-cmp elision (${{ matrix.seed.asset }})"],
    minutes: 7.1,
    // tests/differential/soundness.js over tests/cases and the differential corpus.
    reads: [...COMPILER, ...CORPUS],
    inert: [...INERT, "tests/**"],
  },
  {
    name: "bootstrap",
    control: SEED_FILES,
    jobs: ["bootstrap"],
    // biome-ignore lint/suspicious/noTemplateCurlyInString: a GitHub Actions expression, matched verbatim
    names: ["bootstrap (${{ matrix.seed.asset }})"],
    minutes: 6.4,
    // scripts/bootstrap.sh --verify, scripts/check-hardening.mjs and the
    // tests/nish/cli.ts contract, whose built binary compiles fixtures from
    // tests/cases and tests/link. The `test` job's fixed point is delegated
    // here, so this set holds what that check reads (the suite pins it).
    // tests/allow-panics.js is what tests/self/seed.js hands every seed build through.
    reads: [
      ...COMPILER,
      "tests/nish/**",
      "tests/self/**",
      "tests/allow-panics.js",
      "tests/cases/**",
      "tests/link/**",
    ],
    inert: [...INERT, "tests/**", "examples/**", "bench/**", "CHANGELOG.md", "changelog/**"],
  },
  {
    name: "simd",
    jobs: ["simd-arm64"],
    names: ["the NEON path agrees (aarch64-linux)"],
    minutes: 6,
    // The one job that runs the NEON, ARMv8 AES/PMULL, SHA-256 and CRC32
    // paths (no x86_64 job can), and std/crypto under Valgrind on aarch64
    // (tests/ct-memcheck.js), so a pull request that changes those kernels,
    // their lowerings, std/crypto, that check or the link recipe still runs it.
    pullRequests: false,
    pullRequestPaths: [
      "runtime/runtime-simd.c",
      "runtime/runtime-bytes.c",
      "runtime/runtime-aes.c",
      "runtime/runtime-sha256.c",
      "runtime/runtime-chacha20.c",
      "runtime/runtime-checksum.c",
      "runtime/*.h",
      "src/features/simd/kernels.ts",
      "src/codegen/target.ts",
      "std/crypto/**",
      "std/compress/checksum.ts",
      "tests/ct-memcheck.js",
      "tests/ct-memcheck/**",
      "tests/simd/**",
      "bench/sha256/**",
      "bench/crc32.mjs",
      "bench/adler32.mjs",
      "bench/chacha20.mjs",
      "scripts/build.sh",
    ],
    // the suite's simd, float-corpus, ct_memcheck and kernel sections, bench/*.mjs and build/test/simd/*.
    // The `crc32 kernel` section's std_compress_gzip_files gzips docs/LANGUAGE.md.
    reads: [...COMPILER, ...RUN_JS, "bench/**", "examples/**", "docs/LANGUAGE.md"],
    unread: RUN_JS_UNREAD,
    inert: [...INERT, "CHANGELOG.md", "changelog/**"],
  },
  {
    name: "sha256_macos",
    jobs: ["sha256-macos"],
    names: ["SHA-256 on Apple silicon (macos-latest)"],
    minutes: 2.1,
    // The one job that runs runtime-sha256.c's Apple detection, so a pull
    // request that changes the kernel, its lowering or the link recipe still runs it.
    pullRequests: false,
    pullRequestPaths: [
      "runtime/runtime-sha256.c",
      "runtime/*.h",
      "src/features/simd/kernels.ts",
      "std/crypto/sha256.ts",
      "tests/simd/sha256*",
      "bench/sha256/**",
      "scripts/build.sh",
    ],
    // tests/simd/sha256*.c, tests/run.js sha256_hw and bench/sha256/run.mjs.
    reads: [...COMPILER, ...RUN_JS, "bench/**", "examples/**"],
    unread: RUN_JS_UNREAD,
    inert: [...INERT, "CHANGELOG.md", "changelog/**"],
  },
  {
    name: "fuzz",
    jobs: ["fuzz-smoke"],
    names: ["fuzz-smoke"],
    minutes: 4.5,
    // scripts/fuzz.sh --smoke (tests/fuzz/**) and tests/run.js runtime_sanitize,
    // which the `test` job delegates here (the suite pins it).
    reads: [...COMPILER, ...RUN_JS, "bench/**", "examples/**"],
    unread: RUN_JS_UNREAD,
    inert: [...INERT, "CHANGELOG.md", "changelog/**"],
  },
  {
    name: "postgres",
    jobs: ["postgres-live"],
    names: ["postgres-live"],
    minutes: 1.8,
    // A live server, which a recorded exchange can disagree with, so a pull
    // request that changes the client, its tests or the servers still runs it.
    pullRequests: false,
    pullRequestPaths: ["std/postgres.ts", "std/postgres-*.ts", "tests/postgres/**", "bench/techempower/**"],
    // .github/actions/compiler-cache (tests/self/compiler-cache.js and
    // seed.js), tests/postgres/live/run.mjs, tls-certs.sh and the
    // bench/techempower servers.
    reads: [
      ...COMPILER,
      "tests/self/**",
      "tests/allow-panics.js",
      "tests/postgres/**",
      "bench/techempower/**",
    ],
    inert: [...INERT, "tests/**", "examples/**", "bench/**", "CHANGELOG.md", "changelog/**"],
  },
  {
    name: "gfx",
    jobs: ["gfx"],
    names: ["gfx (ubuntu-latest, lavapipe)"],
    // Not on run 44273081341, which predates the jobs: run 45857452100's
    // row, 3.2 minutes.
    minutes: 3.2,
    // .github/actions/compiler-cache, scripts/fetch-gfx.sh and tests/run.js
    // gfx (tests/gfx.js: scripts/build.sh, runtime/gfx/, tests/gfx/triangle.c).
    // tests/run.js imports bench/*.mjs before any section runs.
    pullRequests: false,
    pullRequestPaths: [...GFX_PATHS, "runtime/page-gpu.mjs", "std/gfx.wasm32.ts"],
    reads: [...COMPILER, ...RUN_JS, "bench/**", "examples/**"],
    unread: RUN_JS_UNREAD,
    inert: [...INERT, "CHANGELOG.md", "changelog/**"],
  },
  {
    name: "gfx_macos",
    jobs: ["gfx-macos"],
    names: ["gfx (macos-latest, Metal)"],
    // Run 45857452100's row, 4.5 minutes.
    minutes: 4.5,
    // The one job that links SDL's Cocoa driver and wgpu-native's Metal
    // backend, and draws in macOS's Chrome, so a pull request that changes
    // the gfx runtime, std/gpu, std/gfx, nish/page/gpu, nish/page/gfx, the
    // socket pump nish/page/gfx runs around a frame, or the link recipe still
    // runs it.
    pullRequests: false,
    pullRequestPaths: [...GFX_PATHS, "runtime/page-gpu.mjs", "std/gfx.wasm32.ts"],
    reads: [...COMPILER, ...RUN_JS, "bench/**", "examples/**"],
    unread: RUN_JS_UNREAD,
    inert: [...INERT, "CHANGELOG.md", "changelog/**"],
  },
  {
    name: "gfx_windows",
    jobs: ["gfx-windows-link", "gfx-windows"],
    names: ["gfx windows cross-link (ubuntu-latest, mingw-w64)", "gfx (windows-latest, WARP)"],
    // An estimate until a run records the two jobs: SDL's mingw build and
    // three links on ubuntu, then three runs on windows-latest.
    minutes: 8,
    // The one lane that links for x86_64-w64-windows-gnu against SDL and
    // wgpu-native and draws on DX12, so a pull request that changes the gfx
    // runtime, std/gpu, std/gfx or the link recipe still runs it. The ubuntu
    // job runs tests/run.js "gfx windows"; the Windows job runs
    // tests/gfx/windows-readback.mjs and tests/gfx/sprite-pixels.mjs from the
    // artifact the first job uploads, with no checkout.
    pullRequests: false,
    pullRequestPaths: [...GFX_PATHS, "runtime/page.mjs", "tests/typecheck.js"],
    reads: [...COMPILER, ...RUN_JS, "bench/**", "examples/**"],
    unread: RUN_JS_UNREAD,
    inert: [...INERT, "CHANGELOG.md", "changelog/**"],
  },
  {
    name: "windows",
    jobs: ["windows-native"],
    names: ["windows (windows-latest, native)"],
    // An estimate until a run records the job: an artifact download and
    // about 800 short programs.
    minutes: 4,
    // It builds nothing: it runs the .exe files the `test` job's windows
    // section linked (all of tests/, so the compiler, the runtime and every
    // case and harness under tests/), with tests/windows/run-manifest.mjs
    // from the same artifact, which also carries tests/cases and the
    // std_ programs' fixture directories (the job checks nothing out). tests/run.js
    // imports bench/*.mjs before any section runs. The `test` job's windows
    // section still links those programs and runs them under Wine, so what a
    // pull request leaves is their run on Windows itself.
    pullRequests: false,
    pullRequestPaths: [
      "runtime/runtime.c",
      "runtime/runtime-async.c",
      "runtime/runtime-host.c",
      "runtime/runtime-net.c",
      "runtime/runtime-os.c",
      "runtime/runtime-parallel.c",
      "runtime/sqlite/nish-sqlite.c",
      "std/**/*.windows.ts",
      "src/codegen/target.ts",
      "scripts/build.sh",
      "tests/windows/**",
      "tests/nish/windows-*.ts",
      "tests/link/windows_*/**",
    ],
    reads: [...COMPILER, ...RUN_JS, "bench/**", "examples/**"],
    unread: RUN_JS_UNREAD,
    inert: [...INERT, "CHANGELOG.md", "changelog/**"],
  },
  {
    name: "macos_keychain",
    jobs: ["macos-keychain"],
    names: ["credentials in the macOS Keychain (macos-latest)"],
    // An estimate until a run records the job: a seed fetch, one link and
    // up to a minute of a locked keychain's dialog.
    minutes: 3,
    // The one job that runs nish/credential's Keychain backend, so a pull
    // request that changes the store, the encoder its command line is built
    // with, the runtime's process spawn or the program it drives still runs it.
    pullRequests: false,
    pullRequestPaths: [
      "std/credential.ts",
      "std/crypto/base64url.ts",
      "runtime/runtime-os.c",
      "tests/link/std_credential_keychain/**",
    ],
    // tests/run.js "credential-keychain" (tests/link/std_credential_keychain/main.ts);
    // tests/run.js imports bench/*.mjs before any section runs.
    reads: [...COMPILER, ...RUN_JS, "bench/**", "examples/**"],
    unread: RUN_JS_UNREAD,
    inert: [...INERT, "CHANGELOG.md", "changelog/**"],
  },
  {
    name: "ref32_macos",
    jobs: ["ref32-macos"],
    names: ["compact links in lldb (macos-latest)"],
    // An estimate until a run records the job: a seed fetch, one -g link
    // and two lldb sessions.
    minutes: 3,
    // The one job that decodes a based ref32 link (a target that is not
    // *-linux-gnu), so a pull request that changes the formatters, the
    // link's DWARF or nish_ref_base still runs it.
    pullRequests: false,
    pullRequestPaths: [
      "tools/lldb/**",
      "tools/gdb/**",
      "tests/cases/compact_list.ts",
      "src/codegen/target.ts",
      "src/codegen/debug.ts",
      "src/codegen/classes.ts",
      "runtime/runtime.c",
      "scripts/build.sh",
    ],
    // tests/run.js "compact debugger" (tests/cases/compact_list.ts and
    // tools/lldb/ref32.py); tests/run.js imports bench/*.mjs before any section runs.
    reads: [...COMPILER, ...RUN_JS, "bench/**", "examples/**", "tools/lldb/**", "tools/gdb/**"],
    unread: RUN_JS_UNREAD,
    inert: [...INERT, "CHANGELOG.md", "changelog/**"],
  },
  {
    name: "cross_macos",
    jobs: ["cross-macos"],
    names: ["cross link (macos-latest)"],
    // An estimate until a run records the job: a seed fetch, the stage1
    // link, one SQLite program linked for each macOS architecture, and the
    // release guide's small one for both.
    minutes: 4,
    // The one job that links a Mach-O for the other macOS architecture. It is
    // a release check: with no `pullRequestPaths`, no file a pull request
    // changes in the compiler, the link or the runtime runs it, and it waits
    // for the Release PR and the release. `ci:full` still runs it, and so do
    // the cases every deferred lane fails closed on (the header lists them).
    pullRequests: false,
    // tests/run.js "cross_link", which runs the release guide's commands on
    // examples/release-binaries; tests/run.js imports bench/*.mjs before any section runs.
    reads: [...COMPILER, ...RUN_JS, "bench/**", "examples/**", "docs/guide/using-nish/releasing-binaries.md"],
    unread: RUN_JS_UNREAD,
    inert: [...INERT, "CHANGELOG.md", "changelog/**"],
  },
]

/** Why a pull request turns a `pullRequests: false` lane off. */
export const DEFERRED =
  "this pull request changes none of their own paths, so they are left to the Release PR and the release (add ci:full to run them here)"

/**
 * Paths the whole suite never reads. A pull request every one of whose
 * changed files is here creates no `test` shard and no `examples` job; `lint`
 * still runs, since docs/check-links.mjs reads every Markdown file.
 * `node tests/run.js ci-scope` proves each entry: no code file names a path
 * under `.claude/plans/`, and no code file names a note of `docs/*.md` that
 * {@link SUITE_READ} does not list, or lists `docs/` itself.
 */
export const SUITE_UNREAD = [".claude/plans/**", "docs/*.md"]

/**
 * The globs of {@link SUITE_UNREAD} proven name by name rather than as a
 * whole directory. A file added, copied or renamed under one runs the suite,
 * so the proof sees the new name before a change to that file alone can skip.
 */
export const SUITE_UNREAD_BY_NAME = ["docs/*.md"]

/**
 * The notes of `docs/*.md` that some code file names, so a change to one
 * runs the suite. `node tests/run.js ci-scope` fails when this misses a
 * named note or keeps one no code names any more.
 */
export const SUITE_READ = [
  "docs/AI.md",
  "docs/BENCHMARKS.md",
  "docs/FAQ.md",
  "docs/INSTALL.md",
  "docs/IR_COOKBOOK.md",
  "docs/LANGUAGE.md",
  "docs/LEADERBOARDS.md",
  "docs/MASTER_PLAN.md",
  "docs/RUN_UNDER_NODE.md",
  "docs/crypto-performance.md",
  "docs/h3-multicore.md",
  "docs/perf-gaps.md",
  "docs/wp10-ci.md",
  "docs/wp12-release.md",
  "docs/wp13-differential.md",
  "docs/wp15-performance.md",
  "docs/wp19-stage0-retirement.md",
  "docs/wp20-threads.md",
  "docs/wp30-bytes-interop.md",
  "docs/wp32-map.md",
  "docs/wp33-round-trip.md",
  "docs/wp38-simd.md",
  "docs/wp49-async-server.md",
  "docs/wp50-wasm-host.md",
  "docs/wp64-temporal.md",
  "docs/wp67-error-causes.md",
  "docs/wp7-runtime.md",
  "docs/wp79-windows-target.md",
  "docs/wp9-optimisation.md",
  "docs/wp95-adoption.md",
]

/** {@link SUITE_UNREAD} in words, for the job summary and the decision's reason. */
const unreadWords = () => `${SUITE_UNREAD.join(", ")}, less the ${SUITE_READ.length} notes SUITE_READ lists`

/**
 * Whether the suite never reads a changed file, before or after the change.
 *
 * @param {{path: string, status?: string, previous?: string}} f the changed file
 * @returns {boolean} true when its change alone may skip the suite
 */
const suiteUnread = (f) =>
  [f.path, f.previous].filter(Boolean).every((p) => matches(p, SUITE_UNREAD) && !matches(p, SUITE_READ)) &&
  !(matches(f.path, SUITE_UNREAD_BY_NAME) && ["added", "copied", "renamed"].includes(f.status ?? ""))

/** The lanes a pull request leaves to the Release PR and the release. */
export const deferredLanes = () => LANES.filter((l) => l.pullRequests === false).map((l) => l.name)

/**
 * The matrix jobs whose other platforms' rows a pull request leaves to the
 * Release PR
 * under `rows=native`: the seed rows of `bootstrap` and `nish-cmp-elision`,
 * of which only x86_64-linux's runs. `nish-cmp` keeps every row: its
 * aarch64-linux row failed alone on two of the recorded pull requests
 * (#1658, #1714), a difference that pull request had to declare.
 */
export const NATIVE_ROW_JOBS = ["bootstrap", "nish-cmp-elision"]

/** The one seed asset a `rows=native` run keeps. */
export const NATIVE_ASSET = "x86_64-linux"

/**
 * Whether a job, by its display name, is a row `rows=native` leaves out.
 *
 * @param {string} display the job's display name, e.g. `bootstrap (aarch64-linux)`
 * @returns {boolean} true for a non-x86_64-linux row of a `NATIVE_ROW_JOBS` job
 */
export const otherPlatformRow = (display) => {
  const m = /^(bootstrap|nish-cmp elision) \(([^()]+)\)$/.exec(display)
  return m !== null && m[2] !== NATIVE_ASSET
}

/**
 * The files CI itself is built from. One selects no lane by its path and is no
 * reason to run the suite: `changedJobs` finds the lanes whose job a change to
 * ci.yml or to an action edits, a lane's `control` globs name the rest, and
 * the sections of the suite that read these files run as `FOCUS`. A nested
 * package.json is not here: it belongs to the directory that holds it.
 */
export const CONTROL = [
  ".github/**",
  "package.json",
  "package-lock.json",
  "scripts/ci-scope.mjs",
  "scripts/ci-verdict.mjs",
]

/** The notes a change to `CONTROL` comes with, which `FOCUS` runs the readers of. */
const FOCUS_NOTES = ["docs/wp10-ci.md"]

/**
 * The tests/run.js filters whose sections read `CONTROL` and `FOCUS_NOTES`: the
 * CI pins, the package and release scripts, the seed targets, and the licence
 * list package.json ships. They are what the first `test` shard runs, one run
 * each, when a pull request changes nothing else the suite reads.
 */
export const FOCUS = ["ci.yml", "wp12", "wp19", "third-party-licence"]

/** What a `"focus"` run runs, for a reason or a summary. */
const focusWords = `tests/run.js's sections that read CI's own files (${FOCUS.join(", ")})`

const WORKFLOW = ".github/workflows/ci.yml"
const ACTION = /^\.github\/actions\/([^/]+)\//

/** Whether a change to this path edits what some job of ci.yml runs. */
const editsJobs = (file) => file === WORKFLOW || ACTION.test(file) || file === ".github/apt-mirror.sh"

/** Events that always run everything: only a pull_request may be scoped. */
const SCOPED_EVENTS = new Set(["pull_request"])

const globCache = new Map()

/**
 * Turns a glob (`**` any depth, `*` within one segment) into a regex.
 *
 * @param {string} glob the pattern
 * @returns {RegExp} an anchored regex
 */
const globRe = (glob) => {
  let re = globCache.get(glob)
  if (!re) {
    const body = glob
      .split("**/")
      .map((part) =>
        part
          .split("**")
          .map((p) => p.replace(/[.+^${}()|[\]\\?]/g, "\\$&").replace(/\*/g, "[^/]*"))
          .join(".*")
      )
      .join("(?:.*/)?")
    re = new RegExp(`^${body}$`)
    globCache.set(glob, re)
  }
  return re
}

/**
 * Whether a path matches any of the globs.
 *
 * @param {string} file a repository-relative path
 * @param {string[]} globs the patterns
 * @returns {boolean} true on a match
 */
export const matches = (file, globs) => globs.some((g) => globRe(g).test(file))

/**
 * A workflow's `on.pull_request.paths`, the globs GitHub runs it for on a pull
 * request: interop.yml and playground.yml are scoped by these rather than by a
 * lane, so the suite checks what their jobs open against them with `matches`.
 *
 * @param {string} text the workflow's YAML
 * @returns {string[] | null} the globs in order, or null when the workflow has no such list
 */
export const workflowPaths = (text) => {
  const lines = text.split("\n")
  const on = lines.indexOf("on:")
  const pr = lines.indexOf("  pull_request:", on)
  const paths = lines.indexOf("    paths:", pr)
  if (on < 0 || pr < 0 || paths < 0 || lines.slice(on + 1, paths).some((l) => /^\S/.test(l))) {
    return null
  }
  const globs = []
  for (const line of lines.slice(paths + 1)) {
    const m = /^ {6}- "([^"]+)"$/.exec(line)
    if (m) {
      globs.push(m[1])
    } else if (!/^ {6}#/.test(line)) {
      break
    }
  }
  return globs.length > 0 ? globs : null
}

/**
 * ci.yml cut at its top-level keys and at each job, comments and blank lines
 * dropped, so two copies compare by what they run.
 *
 * @param {string} text the workflow's YAML
 * @returns {Map<string, string>} the text of each top-level key, and of each job as `jobs.<id>`
 */
export const workflowBlocks = (text) => {
  const blocks = new Map()
  let key = ""
  for (const line of text.split("\n")) {
    if (/^\s*(#|$)/.test(line)) {
      continue
    }
    const top = /^([\w"-]+):/.exec(line)
    const job = /^ {2}([\w-]+):\s*$/.exec(line)
    if (top) {
      key = top[1]
    } else if (job && key.startsWith("jobs")) {
      key = `jobs.${job[1]}`
    }
    blocks.set(key, `${blocks.get(key) ?? ""}${line}\n`)
  }
  return blocks
}

/** The top-level keys of ci.yml that decide when it runs, and nothing a job does. */
const TRIGGER_KEYS = new Set(["name", "run-name", "on", "concurrency"])

/**
 * The jobs of ci.yml a pull request edits: those whose own text differs, and
 * those that use a changed action or script of `.github/`. A top-level key every
 * job inherits (`env`, `permissions`, `defaults`) edits them all.
 *
 * @param {object} change
 * @param {string} change.before ci.yml on the base branch
 * @param {string} change.after ci.yml as the pull request leaves it
 * @param {string[]} change.paths the changed paths
 * @returns {string[]} the job ids
 */
export const changedJobs = ({ before, after, paths }) => {
  const old = workflowBlocks(before)
  const now = workflowBlocks(after)
  const jobs = [...now.keys()].filter((k) => k.startsWith("jobs.")).map((k) => k.slice(5))
  if (jobs.length === 0) {
    throw new Error("ci.yml has no jobs this script can read")
  }
  const differs = (k) => old.get(k) !== now.get(k)
  if (
    [...new Set([...old.keys(), ...now.keys()])].some(
      (k) => !k.startsWith("jobs") && !TRIGGER_KEYS.has(k) && differs(k)
    )
  ) {
    return jobs
  }
  const used = paths
    .filter((p) => p !== WORKFLOW && editsJobs(p))
    .map((p) => (ACTION.test(p) ? `.github/actions/${ACTION.exec(p)[1]}` : p))
  return jobs.filter((j) => {
    const text = now.get(`jobs.${j}`)
    return (
      differs(`jobs.${j}`) || used.some((u) => new RegExp(`${u.replaceAll(".", "\\.")}(?![\\w-])`).test(text))
    )
  })
}

/**
 * Whether a lane can skip a change to this path: on its `unread` list, or on
 * its allowlist and off its read set. A `CONTROL` file is skipped by every lane
 * whose `control` globs do not name it.
 *
 * @param {(typeof LANES)[number]} lane the lane
 * @param {string} file a repository-relative path
 * @returns {boolean} true when the lane provably does not read it
 */
export const inertFor = (lane, file) =>
  matches(file, CONTROL)
    ? !matches(file, lane.control ?? [])
    : matches(file, lane.unread ?? []) || (matches(file, lane.inert) && !matches(file, lane.reads))

/** Whether the NISH_CI_SCOPE variable asks for every lane, however it is cased or padded. */
const modeFull = (mode) => mode.trim().toLowerCase() === "full"

/** Whether the pull request has the `ci:full` label, however it is cased or padded. */
const labelledFull = (labels) =>
  labels.some((l) => typeof l === "string" && l.trim().toLowerCase() === "ci:full")

/**
 * Decides every lane for one change by its read set alone, before a pull
 * request defers anything: the rule `decide` applies, and what the suite
 * holds each lane's listed reads against.
 *
 * @param {Parameters<typeof decide>[0]} change what the pull request is
 * @returns {{full: string | null, lanes: Record<string, boolean>, everything: boolean}} `full` is
 *   why every lane runs, or null; `everything` is true when nothing is deferred either (another
 *   event, the Release PR, `ci:full` or NISH_CI_SCOPE=full)
 */
export const byReadSet = ({ event, head = "", labels = [], mode = "", files, truncated = false }) => {
  const all = (why, everything = false) => ({
    full: why,
    lanes: Object.fromEntries(LANES.map((l) => [l.name, true])),
    everything,
  })
  if (!SCOPED_EVENTS.has(event)) {
    return all(`a ${event || "unknown"} event runs every lane`, true)
  }
  if (head === "release/next") {
    return all("the Release PR runs every lane", true)
  }
  if (modeFull(mode)) {
    return all("the NISH_CI_SCOPE variable is `full`", true)
  }
  if (labelledFull(labels)) {
    return all("the pull request has the `ci:full` label", true)
  }
  if (!Array.isArray(files) || files.length === 0) {
    return all("the changed-file list is empty or unknown")
  }
  if (truncated) {
    return all("the changed-file list was truncated")
  }
  for (const f of files) {
    if (typeof f?.path !== "string" || f.path === "") {
      return all("a changed file has no path")
    }
    // Deleting a CONTROL file is a change to CI like any other edit to one.
    if (f.status === "removed" && !matches(f.path, CONTROL)) {
      return all(`a file is deleted (${f.path})`)
    }
    if (f.status && !["added", "modified", "changed", "renamed", "copied", "removed"].includes(f.status)) {
      return all(`a file has status ${f.status} (${f.path})`)
    }
    if (f.status === "renamed" || f.previous) {
      if (typeof f.previous !== "string") {
        return all(`a rename of ${f.path} has no old path`)
      }
      for (const lane of LANES) {
        if (inertFor(lane, f.path) !== inertFor(lane, f.previous)) {
          return all(`${f.previous} → ${f.path} moves a file into or out of ${lane.name}'s read set`)
        }
      }
    }
  }
  const paths = files.flatMap((f) => [f.path, f.previous].filter(Boolean))
  return {
    full: null,
    lanes: Object.fromEntries(LANES.map((l) => [l.name, !paths.every((p) => inertFor(l, p))])),
    everything: false,
  }
}

/**
 * How much of the suite a change needs.
 *
 * @param {{path: string, status?: string, previous?: string}[]} files the changed files
 * @returns {boolean | "focus"} false when the suite reads none of them; `"focus"` when what it
 *   reads of them is only `CONTROL` and `FOCUS_NOTES`, whose readers are the `FOCUS` sections
 */
const suiteFor = (files) => {
  const rest = files.filter((f) => !suiteUnread(f))
  if (rest.length === 0) {
    return false
  }
  const control = (f) =>
    [f.path, f.previous].filter(Boolean).every((p) => matches(p, CONTROL) || matches(p, FOCUS_NOTES))
  return rest.every(control) ? "focus" : true
}

/**
 * Decides every lane for one change: `byReadSet`, then, on a pull request
 * whose file list it read and that does not run everything, each deferred
 * lane off unless a changed path is one of its `pullRequestPaths`, only the
 * x86_64-linux rows of `NATIVE_ROW_JOBS`, and each lane whose own job the
 * pull request edits on.
 *
 * @param {object} change what the pull request is
 * @param {string} change.event the GitHub event name
 * @param {string} [change.head] the pull request's head branch
 * @param {string[]} [change.labels] the pull request's label names
 * @param {string} [change.mode] the NISH_CI_SCOPE variable
 * @param {{path: string, status?: string, previous?: string}[] | null} change.files the changed files, or null when unknown
 * @param {boolean} [change.truncated] the file list hit the API's cap
 * @param {string[] | null} [change.jobs] the ci.yml jobs it edits (`changedJobs`), or null when unknown
 * @returns {{full: string | null, lanes: Record<string, boolean>, rows: "all" | "native", deferred: string[], suite: boolean | "focus"}}
 *   `full` is why every lane its read set selects runs, or null; `rows` is whether the matrix jobs
 *   take every seed's row or only x86_64-linux's; `deferred` names the lanes its read set ran
 *   and the deferral turned off; `suite` is whether the `test` shards and `examples` run, or
 *   `"focus"` when only the `FOCUS` sections do
 */
export const decide = (change) => {
  const { full, lanes, everything } = byReadSet(change)
  // A file list it cannot read defers nothing: whether a pull request
  // changes a deferred lane's own paths is a fact about that list.
  if (everything || full !== null) {
    return { full, lanes, rows: "all", deferred: [], suite: true }
  }
  const paths = change.files.flatMap((f) => [f.path, f.previous].filter(Boolean))
  const suite = suiteFor(change.files)
  const jobs = paths.some(editsJobs) ? (change.jobs ?? null) : []
  if (jobs === null) {
    return {
      full: "which jobs this change to ci.yml edits is unknown",
      lanes: Object.fromEntries(LANES.map((l) => [l.name, true])),
      rows: "all",
      deferred: [],
      suite,
    }
  }
  const deferred = []
  for (const lane of LANES) {
    // The lanes a seed file selects are the ones that take the `seeds` job's rows.
    if (lane.jobs.some((j) => jobs.includes(j)) || (lane.control === SEED_FILES && jobs.includes("seeds"))) {
      lanes[lane.name] = true
    } else if (
      lane.pullRequests === false &&
      lanes[lane.name] &&
      !paths.some((p) => matches(p, lane.pullRequestPaths ?? []))
    ) {
      lanes[lane.name] = false
      deferred.push(lane.name)
    }
  }
  // An edit to the seeds, or to a job with a row per seed, may break any row.
  const everyRow =
    paths.some((p) => matches(p, SEED_FILES)) || [...NATIVE_ROW_JOBS, "seeds"].some((j) => jobs.includes(j))
  return { full, lanes, rows: everyRow ? "all" : "native", deferred, suite }
}

/**
 * Reads a pull request's changed files from the REST API, every page.
 *
 * @param {string} repo `owner/name`
 * @param {string} pr the pull request number
 * @param {string} token a token that can read the repository
 * @param {typeof fetch} [get] the fetch to use (tests pass a fake)
 * @returns {Promise<{files: {path: string, status: string, previous?: string}[], truncated: boolean}>} the files
 */
export const fetchFiles = async (repo, pr, token, get = fetch) => {
  const files = []
  // The endpoint lists at most 3000 files, 100 per page.
  for (let page = 1; page <= 30; page++) {
    const res = await get(
      `https://api.github.com/repos/${repo}/pulls/${pr}/files?per_page=100&page=${page}`,
      {
        headers: { authorization: `Bearer ${token}`, accept: "application/vnd.github+json" },
        signal: AbortSignal.timeout(20000),
      }
    )
    if (!res.ok) {
      throw new Error(`GET pulls/${pr}/files page ${page}: ${res.status}`)
    }
    const batch = await res.json()
    if (!Array.isArray(batch)) {
      throw new Error("the files response is not a list")
    }
    for (const f of batch) {
      files.push({ path: f.filename, status: f.status, previous: f.previous_filename })
    }
    if (batch.length < 100) {
      return { files, truncated: false }
    }
  }
  return { files, truncated: true }
}

/**
 * Reads one thing of a repository from the REST API.
 *
 * @param {{repo: string, token: string, get: typeof fetch}} from the repository, a token that can
 *   read it, and the fetch to use
 * @param {string} what the path under the repository's own
 * @param {string} [accept] the media type to ask for
 * @returns {Promise<Response>} the response; throws on any status but a success
 */
const readRepo = async ({ repo, token, get }, what, accept = "application/vnd.github+json") => {
  const res = await get(`https://api.github.com/repos/${repo}/${what}`, {
    headers: { authorization: `Bearer ${token}`, accept },
    signal: AbortSignal.timeout(20000),
  })
  if (!res.ok) {
    throw new Error(`GET ${what}: ${res.status}`)
  }
  return res
}

/**
 * The ci.yml jobs a pull request edits, from the two copies its merge commit
 * holds. The base copy is the commit's first parent, not the event's base
 * commit, which may be older than the one GitHub merged with.
 *
 * @param {object} input
 * @param {string} input.repo `owner/name`
 * @param {string} input.sha GITHUB_SHA, the pull request's merge commit
 * @param {string} input.token a token that can read the repository
 * @param {string[]} input.paths the changed paths
 * @param {typeof fetch} [input.get] the fetch to use (tests pass a fake)
 * @returns {Promise<string[]>} the job ids (`changedJobs`); throws on anything it cannot read
 */
export const fetchJobs = async ({ repo, sha, token, paths, get = fetch }) => {
  const from = { repo, token, get }
  const { parents } = await (await readRepo(from, `git/commits/${sha}`)).json()
  if (!Array.isArray(parents) || parents.length !== 2) {
    throw new Error(`${sha} is not a pull request's merge commit`)
  }
  const [before, after] = await Promise.all(
    [parents[0].sha, sha].map(async (ref) =>
      (await readRepo(from, `contents/${WORKFLOW}?ref=${ref}`, "application/vnd.github.raw+json")).text()
    )
  )
  return changedJobs({ before, after, paths })
}

/**
 * Reads a pull request's labels as they are now, not as the event saw them.
 * It reads one page of 100; a full page may hide a `ci:full` on the next,
 * so it then adds `ci:full` itself and every lane runs (fails closed).
 *
 * @param {string} repo `owner/name`
 * @param {string} pr the pull request number
 * @param {string} token a token that can read the repository
 * @returns {Promise<string[]>} the label names
 */
const fetchLabels = async (repo, pr, token) => {
  const res = await fetch(`https://api.github.com/repos/${repo}/issues/${pr}/labels?per_page=100`, {
    headers: { authorization: `Bearer ${token}`, accept: "application/vnd.github+json" },
    signal: AbortSignal.timeout(20000),
  })
  if (!res.ok) {
    throw new Error(`GET issues/${pr}/labels: ${res.status}`)
  }
  const list = await res.json()
  if (!Array.isArray(list)) {
    throw new Error("the labels response is not a list")
  }
  const names = list.map((l) => l?.name)
  return list.length >= 100 ? [...names, "ci:full"] : names
}

/** The lanes whose jobs take their matrix from the `seeds` job, which runs only for them. */
const SEED_LANES = ["bootstrap", "nish_cmp", "elision"]

/**
 * The jobs the `scope` job turned off, read back from what it wrote. Each
 * matches the `if:` of that job in ci.yml. Only an explicit "off" counts, so
 * an output that is missing leaves its job selected.
 *
 * @param {Record<string, string> | undefined} outputs the `scope` job's outputs
 * @returns {string[]} the job ids that must not have run
 */
export const unselected = (outputs) => {
  const off = (name) => outputs?.[name] === "false"
  return [
    ...LANES.filter((l) => off(l.name)).flatMap((l) => l.jobs),
    ...(SEED_LANES.every(off) ? ["seeds"] : []),
    ...(outputs?.shards === "[]" ? ["test"] : []),
    ...(off("examples") ? ["examples"] : []),
  ]
}

/**
 * The `ci-gate` verdict: `scope` and every job it selected succeeded, and
 * every other job was skipped. A selected job that is skipped means something
 * it needs failed, or its `if:` and this script disagree; either fails.
 *
 * @param {Record<string, {result: string, outputs?: Record<string, string>}>} needs `toJSON(needs)`
 * @param {string[]} expectSkip the job ids skipped on this run for a reason `scope` does not decide
 * @returns {string[]} one line per job that fails the gate; empty when it passes
 */
export const gate = (needs, expectSkip) => {
  if (!needs || typeof needs !== "object" || Object.keys(needs).length === 0) {
    return ["no job results"]
  }
  if (needs.scope?.result !== "success") {
    return [`scope: ${needs.scope?.result ?? "no result"}, so what this run needed is unknown`]
  }
  const off = new Set([...unselected(needs.scope.outputs), ...expectSkip])
  const bad = []
  for (const [job, v] of Object.entries(needs)) {
    const result = v?.result ?? "no result"
    if (off.has(job) && result !== "skipped") {
      bad.push(`${job}: ${result}, but this run did not select it`)
    } else if (!off.has(job) && result !== "success") {
      bad.push(`${job}: ${result}${result === "skipped" ? ", but this run selected it" : ""}`)
    }
  }
  return bad
}

/**
 * The lane a job's display name (as the API lists a run's jobs) belongs to,
 * matched exactly against each lane's `names`, a `${{ ... }}` standing for
 * one matrix value; null for a job no lane holds.
 *
 * @param {string} display the job's display name, e.g. `nish-cmp elision (x86_64-linux)`
 * @returns {(typeof LANES)[number] | null} the lane, or null
 */
export const laneOf = (display) =>
  LANES.find((lane) =>
    lane.names.some((name) => {
      const re = name
        .split(/\$\{\{.*?\}\}/)
        .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .join("[^()]+")
      return new RegExp(`^${re}$`).test(display)
    })
  ) ?? null

/**
 * Replays recorded merged pull requests through `decide`.
 *
 * @param {string} file the backtest data (tests/ci-scope/backtest-prs.json)
 * @returns {number} the exit status: 1 on a miss or too few pull requests
 */
const backtest = (file) => {
  const data = JSON.parse(fs.readFileSync(file, "utf8"))
  const prs = data.prs
  const skipped = Object.fromEntries(LANES.map((l) => [l.name, 0]))
  const misses = []
  const excused = []
  // A deferred lane's failure, or a left-out row's, where the read set ran
  // it, is not a miss of the read-set rule: it is what the Release PR's
  // run finds instead. One the read set skipped is still a miss.
  const deferred = []
  let saved = 0
  for (const pr of prs) {
    const decision = decide({
      event: "pull_request",
      labels: pr.labels ?? [],
      files: pr.files,
      truncated: pr.truncated === true,
    })
    const { lanes } = decision
    if (decision.rows === "native") {
      for (const run of pr.runs ?? []) {
        for (const job of (run.failed ?? []).filter((j) => otherPlatformRow(j) && lanes[laneOf(j)?.name])) {
          deferred.push(`#${pr.number} ${job} (run ${run.id})`)
        }
      }
    }
    for (const lane of LANES) {
      if (lanes[lane.name]) {
        continue
      }
      skipped[lane.name]++
      saved += lane.minutes
      // A miss: a job of a lane this would have skipped failed on one of the
      // PR's runs. A failure the data records as a flake (`flakes`, keyed by
      // job, with the log line that shows the cause) is excused and printed.
      for (const run of pr.runs ?? []) {
        for (const job of run.failed ?? []) {
          if (laneOf(job) !== lane) {
            continue
          }
          const line = `#${pr.number} ${job} (run ${run.id})`
          const flake = run.flakes?.[job]
          if (decision.deferred.includes(lane.name)) {
            deferred.push(line)
          } else if (flake) {
            excused.push(`${line}: ${flake}`)
          } else {
            misses.push(line)
          }
        }
      }
    }
  }
  const total = LANES.reduce((n, l) => n + l.minutes, 0)
  console.log(`backtest: ${prs.length} merged pull requests from ${file}`)
  for (const lane of LANES) {
    const pct = ((100 * skipped[lane.name]) / prs.length).toFixed(1)
    console.log(
      `  ${lane.name.padEnd(13)} skips ${String(skipped[lane.name]).padStart(3)}/${prs.length} (${pct}%)`
    )
  }
  const per = saved / prs.length
  console.log(
    `saved: ${per.toFixed(2)} runner-minutes per pull request run, of ${total.toFixed(1)} in the lanes ` +
      `(${((100 * per) / 119).toFixed(1)}% of a ~119-minute run)`
  )
  console.log(`deferred to the Release PR (a deferred lane or a left-out row failed): ${deferred.length}`)
  for (const d of deferred) {
    console.log(`  DEFERRED ${d}`)
  }
  console.log(`misses: ${misses.length}`)
  for (const m of misses) {
    console.log(`  MISS ${m}`)
  }
  for (const e of excused) {
    console.log(`  excused flake ${e}`)
  }
  if (prs.length < 40) {
    console.log(`backtest: needs at least 40 pull requests, has ${prs.length}`)
    return 1
  }
  return misses.length === 0 ? 0 : 1
}

/** How many ways ci.yml's Test step splits the suite (`--shard N/9`). */
const SHARDS = 9

/**
 * The `test` shards a decision runs: all of them, the first alone for the
 * `FOCUS` sections, or none.
 *
 * @param {boolean | "focus"} suite `decide`'s `suite`
 * @returns {number[]} the shard numbers
 */
export const shardsFor = (suite) => {
  if (suite === "focus") {
    return [1]
  }
  return suite ? Array.from({ length: SHARDS }, (_, i) => i + 1) : []
}

/** The trailer `npm run ci:local` adds to the commit whose tests it ran (docs/wp10-ci.md, "A receipt for checks already run"). */
export const TRAILER = "Checked-Locally"

/**
 * The files the suite's own running depends on, less `tests/run.js`, which
 * `voidedBy` refuses by a rule of its own. A change to one voids a
 * receipt: what ran on the author's machine and what CI would run differ by
 * the change itself. A split-out section file (`tests/suite/<area>.js`) is not
 * one, or no change to a test could carry a receipt.
 */
export const RECEIPT_VOIDS = [
  "scripts/ci-local.mjs",
  "scripts/ci-scope.mjs",
  "scripts/ci-test-summary.mjs",
  "scripts/fetch-seed.sh",
  ".github/workflows/ci.yml",
  ".github/actions/**",
  ".github/apt-mirror.sh",
  "package.json",
  "package-lock.json",
  "tests/suite/harness.js",
  "tests/pool.js",
  "tests/link-results.js",
  "tests/shard-costs.json",
  "tests/allow-panics.js",
  "tests/stdio.js",
  "tests/suite-source.js",
  "tests/typecheck.js",
  "tests/verify-memo.js",
  "tests/self/compiler-cache.js",
  "tests/self/corpus.js",
  "tests/self/seed.js",
]

/** The lanes whose jobs run on a platform the author's machine is not: a change to their `pullRequestPaths` voids a receipt. */
export const PLATFORM_LANES = [
  "simd",
  "sha256_macos",
  "gfx_macos",
  "gfx_windows",
  "windows",
  "macos_keychain",
  "ref32_macos",
]

/**
 * The first changed path no receipt may cover, and why.
 *
 * @param {{path: string, previous?: string}[]} files the changed files, whose old names count too
 * @returns {string | null} the reason, or null when a receipt may cover them all
 */
export const voidedBy = (files) => {
  for (const p of files.flatMap((f) => [f.path, f.previous].filter(Boolean))) {
    if (matches(p, RECEIPT_VOIDS)) {
      return `the change touches ${p}, which the suite's own running depends on`
    }
    // Apart from the list, since most of the file is sections and not harness.
    if (p === "tests/run.js") {
      return "the change touches tests/run.js, which holds the suite's harness beside its sections"
    }
    const lane = LANES.find((l) => PLATFORM_LANES.includes(l.name) && matches(p, l.pullRequestPaths ?? []))
    if (lane) {
      return `the change touches ${p}, a file of the platform job ${lane.jobs[0]}`
    }
  }
  return null
}

/** One section's name in a receipt: a filter for `tests/run.js` that a shell reads as one plain word. */
export const SECTION_NAME = /^[A-Za-z0-9][\w.:/-]*$/

/**
 * The words a `tests/run.js` filter can name a section by: each word a gate
 * compares the filter with, and each part of one that has spaces.
 *
 * @param {string[]} sources the text of `tests/run.js` and of every `tests/suite/` file
 * @returns {Set<string>} the names a receipt's `rest` may hold
 */
export const sectionNames = (sources) => {
  const names = new Set()
  const add = (text) => {
    for (const [, literal] of text.matchAll(/"([^"\n]+)"/g)) {
      for (const word of literal.split(" ").filter((w) => SECTION_NAME.test(w))) {
        names.add(word)
      }
    }
  }
  for (const source of sources) {
    for (const [, compared] of source.matchAll(/\bselects\(([^()]*)\)/g)) {
      add(compared)
    }
    for (const [clause] of source.matchAll(
      /"[^"\n]+"\.includes\(only\)|\bonly\.(?:startsWith|includes)\("[^"\n]+"\)/g
    )) {
      add(clause)
    }
    for (const [, list] of source.matchAll(/\[([^[\]]*)\]\.some\(\((\w+)\) => \2\.includes\(only\)\)/g)) {
      add(list)
    }
  }
  return names
}

/**
 * Writes a receipt's line.
 *
 * @param {{tree: string, node: number, rest: string[]}} receipt what ran
 * @returns {string} the trailer
 */
export const formatReceipt = ({ tree, node, rest }) =>
  `${TRAILER}: v1 tree=${tree} node=${node} tests=all rest=${rest.length > 0 ? rest.join(",") : "none"}`

/**
 * Reads the receipt out of a commit message.
 *
 * @param {string} message the commit message
 * @returns {{tree: string, node: number, rest: string[]} | {refused: string} | null} the receipt,
 *   why it cannot be read, or null when the message has none
 */
export const parseReceipt = (message) => {
  const lines = message.split(/\r?\n/).filter((l) => /^\s*checked-locally\s*:/i.test(l))
  if (lines.length === 0) {
    return null
  }
  if (lines.length > 1) {
    return { refused: `the commit has ${lines.length} ${TRAILER} lines` }
  }
  const version = /^\s*checked-locally\s*:\s*(\S*)/i.exec(lines[0])[1]
  if (/^v\d+$/.test(version) && version !== "v1") {
    return { refused: `the receipt's version is ${version}, not v1` }
  }
  const m = /^Checked-Locally: v1 tree=([0-9a-f]{40}) node=([1-9]\d{0,3}) tests=all rest=(\S+)$/.exec(
    lines[0]
  )
  const rest = m === null || m[3] === "none" ? [] : m[3].split(",")
  if (m === null || !rest.every((n) => SECTION_NAME.test(n)) || new Set(rest).size !== rest.length) {
    return { refused: `the ${TRAILER} line does not parse` }
  }
  return { tree: m[1], node: Number(m[2]), rest }
}

/**
 * The logins in NISH_RECEIPT_LOGINS. One malformed entry makes the whole list
 * unreadable, which accepts nobody.
 *
 * @param {string | undefined} text the variable
 * @returns {string[]} the logins, in lower case; empty when it accepts nobody
 */
export const receiptLogins = (text) => {
  const logins = (text ?? "").split(",").map((l) => l.trim().toLowerCase())
  return logins.every((l) => /^[a-z0-9](?:-?[a-z0-9_])*$/.test(l)) ? logins : []
}

/**
 * The oldest Node major package.json's `engines` allows.
 *
 * @param {string} engines `engines.node`
 * @returns {number} the major, or Infinity for a range it does not know, which allows none
 */
export const oldestNode = (engines) => Number(/^>=(\d+)\./.exec(engines)?.[1] ?? Number.POSITIVE_INFINITY)

/** The sections one machine takes in a run of only a receipt's `rest`. */
const REST_PER_SHARD = 10

/**
 * The shards whose steps are not another section's: the first for the
 * sections with steps of their own there, then those with none. Shards 2 and 3
 * hold the pinned `simd` and `windows` groups and nothing else.
 */
const REST_SHARDS = [1, 4, 5, 6, 7, 8, 9]

/** The most sections a receipt may leave to CI. */
export const REST_LIMIT = REST_PER_SHARD * REST_SHARDS.length

/** The sections with a step of their own in shard 1, so they are dealt there first. */
export const SHARD_ONE_SECTIONS = [
  "playground",
  "host-datagram-e2e",
  "realtime-bench",
  "sandbox",
  "par_map_vector",
  "cpu-level",
  "hardening",
]

/**
 * Whether a receipt stands for this run, with the reason when it does not.
 *
 * @param {object} input
 * @param {string} input.event the GitHub event name
 * @param {string} input.head the pull request's head branch
 * @param {string} input.repo `owner/name` of this repository
 * @param {string} input.headRepo `owner/name` of the head's repository
 * @param {string[]} input.labels the pull request's label names
 * @param {string} input.mode the NISH_CI_SCOPE variable
 * @param {string} input.author the pull request's author
 * @param {string} input.actor the login that triggered the run
 * @param {string | undefined} input.logins the NISH_RECEIPT_LOGINS variable
 * @param {{message: string, tree: string} | null} input.commit the head commit, or null when the API read failed
 * @param {{path: string, previous?: string}[] | null} input.files the changed files, or null when unknown
 * @param {boolean} [input.truncated] the file list hit the API's cap
 * @param {string} input.engines package.json's `engines.node`
 * @param {Set<string>} input.names `sectionNames`
 * @returns {{rest: string[] | null, note: string}} what is left to run, or null for the full
 *   selection; `note` says why
 */
export const judgeReceipt = (input) => {
  const refuse = (why) => ({ rest: null, note: `receipt ignored: ${why}` })
  if (input.event !== "pull_request") {
    return refuse("the run is not a pull request's")
  }
  if (input.commit === null) {
    return refuse("the head commit could not be read")
  }
  const receipt = parseReceipt(input.commit.message)
  if (receipt === null) {
    return { rest: null, note: "no receipt" }
  }
  if (receipt.refused !== undefined) {
    return refuse(receipt.refused)
  }
  if (input.head === "release/next") {
    return refuse("this is the Release PR")
  }
  if (labelledFull(input.labels) || modeFull(input.mode)) {
    return refuse("ci:full asks for everything")
  }
  if (!input.repo || input.headRepo !== input.repo) {
    return refuse("the pull request is a fork's")
  }
  const logins = receiptLogins(input.logins)
  if (logins.length === 0) {
    return refuse("NISH_RECEIPT_LOGINS is missing, empty or unreadable, so it accepts nobody")
  }
  for (const [who, login] of [
    ["the pull request's author", input.author],
    ["the login that triggered the run", input.actor],
  ]) {
    if (!logins.includes((login ?? "").toLowerCase())) {
      return refuse(`${who} is not in NISH_RECEIPT_LOGINS`)
    }
  }
  if (receipt.tree !== input.commit.tree) {
    return refuse("its tree is not the head commit's")
  }
  if (receipt.node < oldestNode(input.engines)) {
    return refuse(`Node ${receipt.node} is older than package.json's engines allows (${input.engines})`)
  }
  const unknown = receipt.rest.find((n) => !input.names.has(n))
  if (unknown !== undefined) {
    return refuse(`${unknown} names no section of the suite`)
  }
  if (input.files === null || input.files.length === 0 || input.truncated) {
    return refuse("the changed files are unknown")
  }
  const voided = voidedBy(input.files)
  if (voided !== null) {
    return refuse(voided)
  }
  if (receipt.rest.length > REST_LIMIT) {
    return refuse(`it leaves ${receipt.rest.length} sections, more than the shards' share`)
  }
  if (spotChecked(receipt.tree)) {
    return {
      rest: null,
      note: "receipt valid, and this tree is one of the one in ten CI runs in full all the same",
    }
  }
  return {
    rest: receipt.rest,
    note: `receipt accepted: the test shards run ${receipt.rest.length > 0 ? `only what it left (${receipt.rest.join(", ")})` : "nothing"}`,
  }
}

/**
 * Whether CI runs the whole selection whatever a receipt for this tree says.
 *
 * @param {string} tree the git tree hash
 * @returns {boolean} true for one tree in ten
 */
export const spotChecked = (tree) => BigInt(`0x${tree}`) % 10n === 0n

/**
 * The filters that run the pinned simd group, which a receipt names `simd`:
 * the lowerings the group also holds are gated on `<name> kernel`.
 */
export const SIMD_FILTERS = ["simd", "kernel"]

/**
 * What the `test` job runs: the shards, and for a run of named sections the
 * filters each takes.
 *
 * @param {boolean | "focus"} suite `decide`'s `suite`
 * @param {boolean} windows whether `windows-native` runs, which reads what the windows section builds
 * @param {string[] | null} rest `judgeReceipt`'s `rest`
 * @returns {{shards: number[], filters: Record<string, string>, focus: string}} the shard numbers,
 *   the filters by shard (`s1`), and all of them, which is empty for a run of the whole suite
 */
export const planTests = (suite, windows, rest) => {
  if (!suite || rest === null) {
    const focus = suite === "focus" ? FOCUS.join(" ") : ""
    return { shards: shardsFor(suite), filters: focus === "" ? {} : { s1: focus }, focus }
  }
  const byShard = new Map()
  if (rest.includes("simd")) {
    byShard.set(2, SIMD_FILTERS)
  }
  if (rest.includes("windows") || (windows && suite === true)) {
    byShard.set(3, ["windows"])
  }
  const others = rest.filter((n) => n !== "simd" && n !== "windows")
  const first = others.filter((n) => SHARD_ONE_SECTIONS.includes(n))
  const dealt = [...first, ...others.filter((n) => !first.includes(n))]
  for (let i = 0; i * REST_PER_SHARD < dealt.length; i++) {
    byShard.set(REST_SHARDS[i], dealt.slice(i * REST_PER_SHARD, (i + 1) * REST_PER_SHARD))
  }
  const shards = [...byShard.keys()].sort((a, b) => a - b)
  return {
    shards,
    filters: Object.fromEntries(shards.map((n) => [`s${n}`, byShard.get(n).join(" ")])),
    focus: shards.flatMap((n) => byShard.get(n)).join(" "),
  }
}

/**
 * Reads a commit's message and tree from the REST API.
 *
 * @param {string} repo `owner/name`
 * @param {string} sha the commit
 * @param {string} token a token that can read the repository
 * @param {typeof fetch} [get] the fetch to use (tests pass a fake)
 * @returns {Promise<{message: string, tree: string}>} the commit; throws on anything it cannot read
 */
export const fetchCommit = async (repo, sha, token, get = fetch) => {
  const commit = await (await readRepo({ repo, token, get }, `git/commits/${sha}`)).json()
  if (commit?.sha !== sha || typeof commit.message !== "string" || typeof commit.tree?.sha !== "string") {
    throw new Error(`the response for ${sha} is not that commit`)
  }
  return { message: commit.message, tree: commit.tree.sha }
}

/**
 * Writes the decision for the `scope` job, or prints it.
 *
 * @param {ReturnType<typeof decide>} result the decision
 * @param {ReturnType<typeof judgeReceipt>} receipt what `judgeReceipt` made of the head commit's receipt
 * @returns {void}
 */
const emit = ({ full, lanes, rows, deferred: deferredOff = [], suite = true }, receipt) => {
  const whole = suite === true
  // `windows-native` runs the programs a shard of the whole suite builds, and
  // a focused run builds none.
  const written = { ...lanes, windows: lanes.windows && whole }
  const { shards, filters, focus } = planTests(suite, written.windows, receipt.rest)
  const off = Object.keys(lanes).filter((k) => !lanes[k] && !deferredOff.includes(k))
  const parts = []
  if (off.length > 0) {
    parts.push(
      `lanes off: ${off.join(", ")}; every changed path of each is on its allowlist of paths it does not read`
    )
  }
  if (deferredOff.length > 0 || rows === "native") {
    parts.push(
      `deferred: ${[...deferredOff, ...(rows === "native" ? ["the other platforms' bootstrap and nish-cmp elision rows"] : [])].join(", ")}; ${DEFERRED}`
    )
  }
  if (suite === "focus") {
    parts.push(`the test shards and examples skip but for ${focusWords}`)
  } else if (!suite) {
    parts.push(
      `the test shards and examples skip: every changed path is one the suite never reads (${unreadWords()})`
    )
  }
  if (lanes.windows && !whole) {
    parts.push("windows skips all the same: it runs the programs a shard of the whole suite builds")
  }
  // `full` alone is the reason when every lane runs; on a pull request that
  // still defers, the deferral is said too.
  let why = parts.length > 0 ? parts.join("; ") : "every lane reads a changed path"
  if (full !== null) {
    why = parts.length === 0 ? full : `${full}; ${parts.join("; ")}`
  }
  const lines = [
    ...Object.entries(written).map(([k, v]) => `${k}=${v}`),
    `rows=${rows}`,
    `shards=${JSON.stringify(shards)}`,
    `focus=${focus}`,
    `filters=${JSON.stringify(filters)}`,
    `rest=${JSON.stringify(receipt.rest ?? [])}`,
    `examples=${whole}`,
    `why=${why.replace(/[\r\n]+/g, " ")}`,
  ]
  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `${lines.join("\n")}\n`)
  }
  if (process.env.GITHUB_STEP_SUMMARY) {
    const table = Object.entries({ ...written, examples: whole }).map(
      ([k, v]) => `| ${k} | ${v ? "runs" : "skipped"} |`
    )
    fs.appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      `### CI scope\n\n${why}\n\n| Lane | |\n| --- | --- |\n${table.join("\n")}\n\nTest shards: ${shards.join(", ") || "none"}\n\nChecks run locally: ${receipt.note}\n\nSeed rows: ${rows}\n\nTo run every job, add the ci:full label to the pull request, or set the NISH_CI_SCOPE repository variable to full, and use Re-run all jobs (re-running only the failed jobs does not repeat this one).\n`
    )
  }
  console.log(lines.join("\n"))
}

const main = async () => {
  const args = process.argv.slice(2)
  if (args[0] === "--backtest") {
    process.exitCode = backtest(args[1] ?? path.join(root, "tests", "ci-scope", "backtest-prs.json"))
    return
  }
  const env = process.env
  if (args[0] === "--gate") {
    let bad
    try {
      bad = gate(JSON.parse(env.NEEDS ?? ""), JSON.parse(env.EXPECT_SKIP || "[]"))
    } catch (err) {
      bad = [`unreadable job results: ${err.message}`]
    }
    for (const line of bad) {
      console.log(`ci-gate: ${line}`)
    }
    console.log(
      bad.length === 0
        ? "ci-gate: every selected job succeeded and every other was skipped"
        : "ci-gate: FAILED"
    )
    process.exitCode = bad.length === 0 ? 0 : 1
    return
  }
  let labels = []
  try {
    labels = JSON.parse(env.PR_LABELS || "[]")
  } catch {
    labels = ["ci:full"] // unparseable labels: run everything
  }
  const base = {
    event: env.GITHUB_EVENT_NAME ?? "",
    head: env.GITHUB_HEAD_REF ?? "",
    labels,
    mode: env.NISH_CI_SCOPE ?? "",
  }
  if (args[0] === "--files") {
    const files = fs
      .readFileSync(args[1], "utf8")
      .split("\n")
      .filter(Boolean)
      .map((p) => ({ path: p, status: "modified" }))
    emit(decide({ ...base, event: base.event || "pull_request", files }), { rest: null, note: "no receipt" })
    return
  }
  let fetched = { files: null, truncated: false }
  if (SCOPED_EVENTS.has(base.event)) {
    try {
      const repo = env.GITHUB_REPOSITORY ?? ""
      const pr = env.PR_NUMBER || payloadPr(env.GITHUB_EVENT_PATH)
      const token = env.GITHUB_TOKEN ?? ""
      base.labels = [...base.labels, ...(await fetchLabels(repo, pr, token))]
      fetched = await fetchFiles(repo, pr, token)
      const paths = fetched.files.flatMap((f) => [f.path, f.previous].filter(Boolean))
      if (paths.some(editsJobs)) {
        fetched.jobs = await fetchJobs({ repo, sha: env.GITHUB_SHA ?? "", token, paths })
      }
    } catch (err) {
      fetched = { files: null, truncated: false }
      console.error(`ci-scope: ${err.message}; every lane runs`)
    }
  }
  emit(decide({ ...base, ...fetched }), await readReceipt({ ...base, ...fetched }, env))
}

/**
 * Judges the receipt of the commit this run is for. Anything it cannot read
 * refuses the receipt alone: the lanes are decided without it.
 *
 * @param {{event: string, head: string, labels: string[], mode: string, files: {path: string, previous?: string}[] | null, truncated: boolean}} change what `decide` was given
 * @param {NodeJS.ProcessEnv} env the step's environment
 * @returns {Promise<ReturnType<typeof judgeReceipt>>} the verdict
 */
const readReceipt = async (change, env) => {
  try {
    const repo = env.GITHUB_REPOSITORY ?? ""
    const commit =
      change.event === "pull_request"
        ? await fetchCommit(repo, env.HEAD_SHA ?? "", env.GITHUB_TOKEN ?? "")
        : null
    return judgeReceipt({
      ...change,
      repo,
      commit,
      headRepo: env.HEAD_REPO ?? "",
      author: env.PR_AUTHOR ?? "",
      actor: env.TRIGGERING_ACTOR ?? "",
      logins: env.NISH_RECEIPT_LOGINS,
      engines: JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).engines.node,
      names: sectionNames(suiteFiles(root).map((f) => f.text)),
    })
  } catch (err) {
    return {
      rest: null,
      note: `receipt ignored: it could not be read (${err.message.replace(/[\r\n]+/g, " ")})`,
    }
  }
}

/**
 * The files the suite's sections are in, as `tests/suite-source.js` lists them
 * too: the `scope` job checks out only what this script needs, so it reads
 * them by itself.
 *
 * @param {string} dir the repository's root
 * @returns {{name: string, text: string}[]} `tests/run.js`, then each `tests/suite/` file, by its
 *   path from the root
 */
export const suiteFiles = (dir) => {
  const suite = path.join(dir, "tests", "suite")
  const split = fs.existsSync(suite)
    ? fs
        .readdirSync(suite)
        .filter((f) => f.endsWith(".js"))
        .sort()
    : []
  return ["tests/run.js", ...split.map((f) => `tests/suite/${f}`)].map((name) => ({
    name,
    text: fs.readFileSync(path.join(dir, name), "utf8"),
  }))
}

/**
 * The pull request's number from the event payload the runner wrote, so a
 * step needs no `${{ github.event... }}` of its own; empty when there is none.
 *
 * @param {string | undefined} file GITHUB_EVENT_PATH
 * @returns {string} the number, or ""
 */
const payloadPr = (file) => {
  try {
    return String(JSON.parse(fs.readFileSync(file ?? "", "utf8"))?.pull_request?.number ?? "")
  } catch {
    return ""
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    // Unreachable unless emit itself fails; say so and let the job go red.
    console.error(err)
    process.exitCode = 1
  })
}
