#!/usr/bin/env node
// Which of ci.yml's jobs a pull request needs (docs/wp10-ci.md, "Scoped
// lanes"). A lane is a side job, or a pair of them, that reads a known set of
// paths; the `scope` job runs this script and writes one `<lane>=true|false`
// line per lane to $GITHUB_OUTPUT, with the `test` shards to run (`shards`, a
// JSON list), what each of them runs (`plan`), whether `examples` runs, and
// whether the `runner` job does, which only a run of everything selects.
// Each job's own `if:` reads them, so a job that is not needed never starts a
// machine. The `ci-gate` job then
// fails unless every selected job succeeded and every other one was skipped.
//
// The rule is fail-closed: a lane is off only when *every* changed path is on
// that lane's allowlist of paths proven not read (`inert`) and on none of the
// paths it reads (`reads`, which win over `inert`). Anything this script cannot
// classify, cannot fetch or cannot parse turns every lane on.
//
// Some lanes are deferred instead (`pullRequests: false`): the jobs that run
// one platform's code no other job runs (NEON and the ARMv8 kernels, Apple's
// detection, Windows, the graphics drivers), a live server, and the two
// compiler checks that never failed on a pull request by themselves
// (`bootstrap`, `nish-cmp-elision`). A pull request runs one only when it
// changes a path of the lane's `pullRequestPaths`, the code that platform path,
// that server exchange or that check is in (`gfx_macos` and `cross_macos` list
// none, so no file a pull request changes there runs them), and otherwise
// leaves it, with the other platforms' `bootstrap`, `nish-cmp` and
// `nish-cmp-elision` rows (`rows=native`), to the Release PR's dispatched run
// and the release, which run every lane. `ci:full` and NISH_CI_SCOPE=full run
// them on a pull request too, and so does every change this script fails closed
// on: a deleted file that is not one of CI's own, a rename across a lane's read
// set, an unknown or truncated file list, and an edit to ci.yml or to an action
// that changes the lane's own job or a key every job shares (`env`).
//
// The suite runs what reads a changed file (`relatedChecks`): the sections
// `tests/section-reads.json` records as reading it, and the link programs and
// golden cases that import it, over one to nine shards by their cost
// (`dealRelated`). A change to the compiler or the runtime, which every section
// runs, is given a core that has caught what such changes broke (`coreOf`), and
// the Release PR the rest. A file no row names runs all of it, and so does a
// checkout this script cannot read. The jobs that build or compare the compiler are off
// for a change outside `src/` and `runtime/` that they are not themselves the
// test of (`COMPILER_FREE`).
//
// A change to CI itself (`CONTROL`) is no reason to run the compiler's tests.
// It runs `lint`, the lanes whose own job of ci.yml it changes (`changedJobs`),
// and, in one `test` shard, the sections of the suite that read those files
// (`FOCUS`), beside what the pull request's other files run.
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

import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { OWN_ROWS, TAKEN_BACK } from "../tests/suite-budget.js"
import { EXACT_FLAGS, SECTION_LINKS, sectionKeys } from "../tests/suite/sections.js"
import { listsDirectory, readsFile } from "./section-reads.mjs"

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
  // The `claims` job alone proves these.
  "claims/**",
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
 * tests/ci-scope, which no lane's job opens, and tests/claims, which the
 * `claims` job alone runs, are taken back out (`unread`).
 */
const RUN_JS = ["tests/**"]

/** The tests of `scripts/claims.mjs`. */
const CLAIMS_TESTS = "tests/claims/**"

/** What a `tests/run.js` lane provably skips inside its read set. */
const RUN_JS_UNREAD = ["tests/ci-scope/**", CLAIMS_TESTS]

/** What every lane that builds a compiler from `src/` reads. */
const COMPILER = ["src/**", "std/**", "runtime/**", "scripts/**", "bin/**", "nish-capabilities.lock.json"]

/**
 * What `scripts/claims.mjs` proves and the tests of it. Only the `claims` job
 * runs them, so {@link CLAIMS_CHECKS} is all the suite owes a change to one.
 */
const CLAIMS = ["claims/**", CLAIMS_TESTS]

/**
 * The sections that read every tracked file's text or name, both in the
 * `quick` job: `licences` for a copied notice, `ciScope` for the name of a
 * document.
 */
const CLAIMS_CHECKS = ["ciScope", "licences"]

/** What builds the compiler from the seed, or keeps that build: every lane that compiles with it runs these. */
const SEED_BUILD = ["tests/self/*.js", "tests/allow-panics.js"]

/** The test files tests/nish-cmp.js, fuzz.js and soundness.js are, and load. */
const CMP_HARNESS = [
  ...SEED_BUILD,
  "tests/nish-cmp*.js",
  "tests/nish-cmp/**",
  "tests/differential/*.js",
  "tests/pool.js",
  "tests/driver.c",
  "CHANGELOG.md",
]

/** The seed rows ci.yml's `seeds` job reads, which these lanes' matrices are built from. */
const SEED_FILES = [".github/seed-*"]

/**
 * The code only the graphics lanes run: a window, a GPU and the page modules
 * that stand in for them in a browser. `gfx` and `gfx_windows` each add what
 * they alone open; `gfx_macos` is a release check and takes none of it.
 */
const GFX_PATHS = [
  "runtime/gfx/**",
  "runtime/page-gfx.mjs",
  "runtime/page-gfx-advice.mjs",
  "runtime/page-gfx-audio.mjs",
  "runtime/page-gfx-help.mjs",
  "runtime/page-gfx-image.mjs",
  "runtime/page-gfx-input.mjs",
  "runtime/page-gfx-mesh.mjs",
  "runtime/page-gfx-picture.mjs",
  "runtime/page-gfx-screen.mjs",
  "runtime/page-gfx-sprite.mjs",
  "runtime/page-gfx-stream.mjs",
  "runtime/page-gfx-text.mjs",
  "runtime/page-gfx-ui.mjs",
  "runtime/page-game.mjs",
  "runtime/page-frame.mjs",
  "runtime/page-parts.mjs",
  "runtime/page-socket.mjs",
  "runtime/page-datagram.mjs",
  "runtime/page-fetch.mjs",
  "runtime/page-device.mjs",
  "runtime/page-save.mjs",
  "std/gpu/**",
  "std/gfx/**",
  "std/gfx.ts",
  "std/ui/paint-gpu.ts",
  "std/ui/ui-shader.ts",
  "scripts/build.sh",
  "scripts/fetch-gfx.sh",
  "tests/gfx/**",
  "tests/gfx.js",
  "tests/ui-pixels/compare.js",
  "tests/ui-pixels/gpu.ts",
  "tests/ui-pixels/loop.ts",
  "tests/ui-pixels/mutate.js",
  "tests/ui-pixels/node_modules/**",
  "tests/ui-pixels/package.json",
  "tests/ui-pixels/page.ts",
  "src/capabilities/c-symbols.ts",
  "src/driver/run-cache.ts",
]

/**
 * The lanes. `jobs` are ci.yml job ids and `names` their `name:` templates,
 * verbatim (the suite pins both against ci.yml); `minutes` is the runner time the
 * lane's rows took on run 44273081341 (the saving a skip buys); `reads` is
 * the lane's read set, which wins over `inert`; `unread` (optional) is what the
 * lane provably skips inside `reads`, and wins over both; `control` (optional)
 * is which `CONTROL` files its job is built from; `harness` (optional) marks a
 * lane that tests the compiler, and is the test files its own commands are:
 * `decide` turns it off for a change that leaves both the compiler and those
 * alone (`COMPILER_FREE`).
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
    harness: CMP_HARNESS,
  },
  {
    name: "elision",
    control: SEED_FILES,
    jobs: ["nish-cmp-elision"],
    // biome-ignore lint/suspicious/noTemplateCurlyInString: a GitHub Actions expression, matched verbatim
    names: ["nish-cmp elision (${{ matrix.seed.asset }})"],
    minutes: 7.1,
    // It failed on six recorded pull requests and never as the only job, so
    // one runs it only for the pass whose elisions it checks, for the check,
    // and for the list of rows it is built from.
    pullRequests: false,
    pullRequestPaths: [
      ...SEED_FILES,
      "src/analysis/bounds.ts",
      "src/analysis/ranges.ts",
      "tests/differential/soundness.js",
    ],
    // tests/differential/soundness.js over tests/cases and the differential corpus.
    reads: [...COMPILER, ...CORPUS],
    inert: [...INERT, "tests/**"],
    harness: CMP_HARNESS,
  },
  {
    name: "bootstrap",
    control: SEED_FILES,
    jobs: ["bootstrap"],
    // biome-ignore lint/suspicious/noTemplateCurlyInString: a GitHub Actions expression, matched verbatim
    names: ["bootstrap (${{ matrix.seed.asset }})"],
    minutes: 6.4,
    // No recorded pull request failed it: the `test` job builds the compiler
    // from the seed too, and for a change to `src/` or `std/` runs the fixed
    // point itself while this is off (`delegateFlags`). A pull request runs it for its own scripts and
    // contract, and for the list of rows it is built from.
    pullRequests: false,
    pullRequestPaths: [
      ...SEED_FILES,
      "scripts/bootstrap.sh",
      "scripts/check-hardening.mjs",
      "scripts/fetch-seed.sh",
      "scripts/nish-compiler.sh",
      "scripts/verify-binaries.sh",
      "tests/nish/**",
      "tests/self/bootstrap.js",
    ],
    // scripts/bootstrap.sh --verify, scripts/check-hardening.mjs and the
    // tests/nish/cli.ts contract, whose built binary compiles fixtures from
    // tests/cases and tests/link. The `test` job's fixed point is delegated
    // here while this lane is on (`delegateFlags`), so this set holds what
    // that check reads (the suite pins it).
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
    harness: [...SEED_BUILD, "tests/nish/**"],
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
    // which the `test` job delegates here while this lane is on (`delegateFlags`).
    reads: [...COMPILER, ...RUN_JS, "bench/**", "examples/**"],
    unread: RUN_JS_UNREAD,
    inert: [...INERT, "CHANGELOG.md", "changelog/**"],
    harness: [...SEED_BUILD, "tests/fuzz/**"],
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
    name: "rust",
    jobs: ["rust"],
    names: ["rust"],
    // An estimate until a run records the job: a toolchain, a seed fetch and
    // the section.
    minutes: 4,
    // tests/run.js "rust", which skips on every shard for want of a toolchain,
    // so this lane is not deferred, and `harness` holds what the section reads
    // of its own. The modules tests/run.js only imports for other sections are
    // left to the shards, which fail to start without them. So is the guide's
    // page: a shard holds its code to tests/rust/guide.md, which the job builds.
    // The libraries it builds import std/, which no shard links to a Rust host.
    reads: [...COMPILER, ...RUN_JS, "bench/**", "examples/**"],
    unread: RUN_JS_UNREAD,
    inert: [...INERT, "CHANGELOG.md", "changelog/**"],
    harness: [
      ...SEED_BUILD,
      "tests/run.js",
      "tests/pool.js",
      "tests/suite/harness.js",
      "tests/suite/sections.js",
      "tests/suite/link.js",
      "std/**",
      "tests/rust/**",
      "tests/hpp/**",
      "tests/link/rust_static_library/**",
    ],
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
    // backend, and draws in macOS's Chrome. It is a release check, by the
    // owner's decision on #4214: with no `pullRequestPaths`, an edit to
    // the gfx runtime, std/gfx, the page modules or the link recipe does not
    // run it on a pull request, which needs `ci:full` or a case that fails
    // closed (the header lists them). It waits for the Release PR.
    pullRequests: false,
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
    // Measured once (docs/wp10-ci.md): a seed fetch, two links and up to a
    // minute of a locked keychain's dialog.
    minutes: 8,
    // The one job that runs nish/credential's Keychain backend, so a pull
    // request that changes the store, the encoder its command line is built
    // with, the runtime's process spawn or the program it drives still runs it.
    // It is also the one job that compiles and links runtime-keychain.c and
    // reads real trust settings, so the readers of the system's roots, the
    // compiler's choice of the macOS twin and of the runtime's units, the script
    // that adds the frameworks to the link and that program run it too.
    pullRequests: false,
    pullRequestPaths: [
      "std/credential.ts",
      "std/crypto/base64url.ts",
      "runtime/runtime-os.c",
      "tests/link/std_credential_keychain/**",
      "std/crypto/pki-roots.ts",
      "std/crypto/pki-roots-host.ts",
      "std/crypto/pki-roots-host.darwin.ts",
      "std/crypto/pki-roots-records.ts",
      "runtime/runtime-keychain.c",
      "src/checker/std-modules.ts",
      "src/codegen/target.ts",
      "src/driver/compilation.ts",
      "src/driver/run-cache.ts",
      "scripts/build.sh",
      "tests/link/crypto_pki_roots_keychain/**",
    ],
    // tests/run.js "credential-keychain" (tests/link/std_credential_keychain/main.ts)
    // and "keychain-roots" (tests/link/crypto_pki_roots_keychain/main.ts, and
    // the certificates it makes itself);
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
  {
    name: "claims",
    jobs: ["claims"],
    names: ["claims"],
    // An estimate until a run records the job: a seed fetch, the stage1 build,
    // the proofs and the mutants of what the change touched.
    minutes: 8,
    // ci.yml holds the job. No test in tests/claims reads the pr-*.yml
    // workflows yet: they are here for the ones that will, since a change to
    // them alone turns no other lane on.
    control: [".github/workflows/ci.yml", ".github/workflows/pr-*.yml"],
    // vector proves claims/*.ts against std/ and mutates what they cover, and
    // `scripts/claims.mjs exports` reads contracts/. The script imports
    // tests/pool.js. tests/self/ and allow-panics.js key the compiler cache. It tests std/ as much as the
    // compiler, so it takes no `harness`.
    reads: [
      ...COMPILER,
      "tests/self/**",
      "tests/allow-panics.js",
      "tests/pool.js",
      ...CLAIMS,
      "contracts/**",
      ".vector-version",
    ],
    inert: [...INERT, "tests/**", "examples/**", "bench/**", "CHANGELOG.md", "changelog/**"],
  },
]

/** Why a pull request turns a `pullRequests: false` lane off. */
export const DEFERRED =
  "this pull request changes none of their own paths, so they are left to the Release PR and the release (add ci:full to run them here)"

/**
 * The documents: prose the suite may open and mostly does not. Whether it
 * opens one is not listed here but asked of `tests/section-reads.json`
 * ({@link documentReaders}), so a section that starts to open a note is chosen
 * for it by its row alone. A document no row names runs no section.
 */
export const DOCUMENTS = ["**/*.md", "docs/**/*.txt", ".claude/plans/**", "docs/reference/**"]

/**
 * The directories of {@link DOCUMENTS} whose new, renamed and deleted files
 * are as unread as their old ones: no code file names one of them or lists
 * the directory but for a row that says so, which `node tests/run.js ci-scope`
 * proves. One that a row does name, as `diagnostics` does its pages of
 * `docs/reference/`, is no such file. A document new anywhere else runs
 * {@link SCANNERS}, so the proof sees its name before a change to that
 * document alone can skip.
 */
export const DOCUMENT_DIRS = [".claude/plans/**", ".claude/*.md", "docs/reference/**"]

/**
 * The sections whose row has all of `src/`, and look at the code there alone:
 *
 * - `bench`, `cliChecks` and `stdPanics` copy it, for a script that reads the
 *   `.ts` files of the copy;
 * - `classPrivate` and `localNames` list it at every depth, which looks at
 *   each entry, and open the `.ts` files;
 * - `runtimeChecks` compiles it and reads some of its modules; its row is by
 *   hand, and names the directory whole.
 */
const SRC_COPIES = ["bench", "classPrivate", "cliChecks", "localNames", "runtimeChecks", "stdPanics"]

/**
 * The sections whose row has all of `runtime/`. `releaseChecks` packs it into a
 * package and asks for its files by name; the others copy it beside a compiler
 * they start, or build its C.
 */
const RUNTIME_COPIES = [
  "fnref",
  "gfx",
  "outputKey",
  "playground",
  "releaseChecks",
  "runCache",
  "runtimeCache",
  "runtimeChecks",
  "sanitizers",
  "sqliteObjects",
  "stdRelativeImport",
  "tlsRecordSizeLimit",
]

/** Those of {@link RUNTIME_COPIES} whose row names modules of `std/` one by one. */
const LISTS_STD = ["fnref", "gfx", "runtimeChecks", "sanitizers", "tlsRecordSizeLimit"]

/**
 * The sections whose row has all of `std/`: those of {@link RUNTIME_COPIES}
 * whose row does not list its modules, for the same reasons; the scripts that
 * read the `.ts` files of a copy; `licences`, which looks for copied notices
 * in the `.ts` files; and `caseMapping`, which looks for the names they
 * declare.
 */
const STD_COPIES = [
  ...RUNTIME_COPIES.filter((key) => !LISTS_STD.includes(key)),
  "bench",
  "caseMapping",
  "cliChecks",
  "licences",
  "stdPanics",
  "wasmSymbols",
]

/**
 * The documents among the sources that a section opens without reading them: it
 * copies, packs or lists the whole directory the document is in. Each is given
 * with that directory's `glob`, every section whose row has it (`sections`),
 * and the sections that do read the document (`readers`), which an edit to it
 * still runs.
 *
 * It holds for these sections and for that glob alone ({@link documentReaders}).
 * A row that names the document, or one more row with the glob, makes it a
 * document that is read as any file of its directory is; `node tests/run.js
 * ci-scope` fails on either, and on code that names it. It cannot see one of
 * the `sections` start to open the document through its own copy or listing:
 * whoever widens one that way moves it to `readers`.
 *
 * A document of `src/`, `std/` or `runtime/` that is not here runs what a
 * source beside it runs, with every link program that has no key.
 */
export const COPIED = {
  "src/README.md": { glob: "src/**", sections: SRC_COPIES, readers: [] },
  "std/README.md": { glob: "std/**", sections: STD_COPIES, readers: [] },
  "std/molecules/README.md": { glob: "std/**", sections: STD_COPIES, readers: [] },
  "runtime/gfx/README.md": { glob: "runtime/**", sections: RUNTIME_COPIES, readers: [] },
  // Its hashes of the two vendored files are held to the files.
  "runtime/sqlite/README.md": {
    glob: "runtime/**",
    sections: RUNTIME_COPIES.filter((key) => key !== "sqliteObjects"),
    readers: ["sqliteObjects"],
  },
  // The notice THIRD_PARTY_NOTICES.md says the package carries.
  "runtime/sqlite/LICENSE.md": { glob: "runtime/**", sections: RUNTIME_COPIES, readers: ["licences"] },
}

/**
 * Files kept to be compared with: other implementations' sources, the text of
 * standards, their vectors. One no row names runs the sections that read its
 * directory, which is none for `.refcache/` and `rfcs/`.
 */
const REFERENCE_DIRS = [".refcache/**", "rfcs/**", "specs/**", "tests/json-schema-suite/**"]

/**
 * The sections that check the text of every test file: `arrowCorpus` for a
 * function no arrow spells, in the `.ts` files and in the programs the
 * harnesses hold, and `licences` for a copied notice. A test file chosen by a
 * rule of its own runs them too.
 */
const TEXT_CHECKS = ["arrowCorpus", "licences"]

/** The output differences that `nish-cmp` allows, one file to a pull request. */
const DECLARATIONS = ["tests/nish-cmp/*.js"]

/**
 * What a declaration runs beside the `nish-cmp` job: the section that checks
 * them, the one that looks in every code file for the name of a document, and
 * {@link TEXT_CHECKS}.
 */
const DECLARATION_CHECKS = ["selfHosting", "ciScope", ...TEXT_CHECKS]

/** The lanes a pull request leaves to the Release PR and the release. */
export const deferredLanes = () => LANES.filter((l) => l.pullRequests === false).map((l) => l.name)

/**
 * The matrix jobs whose other platforms' rows a pull request leaves to the
 * Release PR under `rows=native`: the jobs with a row per seed, of which only
 * x86_64-linux's runs. `nish-cmp`'s aarch64-linux row failed alone on two early
 * pull requests (#1658, #1714), a difference each had to declare; on the next
 * 145 it failed on, the x86_64-linux row failed with it every time
 * (docs/wp10-ci.md, "Scoped lanes").
 */
export const NATIVE_ROW_JOBS = ["bootstrap", "nish-cmp", "nish-cmp-elision"]

/** The one seed asset a `rows=native` run keeps. */
export const NATIVE_ASSET = "x86_64-linux"

/**
 * Whether a job, by its display name, is a row `rows=native` leaves out.
 *
 * @param {string} display the job's display name, e.g. `bootstrap (aarch64-linux)`
 * @returns {boolean} true for a non-x86_64-linux row of a `NATIVE_ROW_JOBS` job
 */
export const otherPlatformRow = (display) => {
  const m = /^(bootstrap|nish-cmp|nish-cmp elision) \(([^()]+)\)$/.exec(display)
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
 * list package.json ships. A change to `CONTROL` runs them on the first `test`
 * shard, one run each, beside whatever else the pull request selects.
 */
export const FOCUS = ["ci.yml", "wp12", "wp19", "third-party-licence"]

/** The `FOCUS` filters in words, for a reason or a summary. */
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

/** The directories whose programs `importGraph` reads: what a change to `std/` or to a program can reach. */
const GRAPH_DIRS = ["std/", "src/", "examples/", "docs/cookbook/", "tests/cases/", "tests/link/"]

/**
 * The `std/` modules the compiler loads for a program that imports none of
 * them. `node tests/run.js ci-scope` holds this against every module the
 * checker binds that way. A change to one, or to a file one imports, runs
 * everything: no import says which programs read it.
 */
export const IMPLICIT_MODULES = [
  "array",
  "async",
  "case",
  "collections",
  "date",
  "failure",
  "json-constraints",
  "math",
  "sort",
  "temporal",
]

/** The `nish:` modules that are a file of `std/`; every other one is the compiler's own. */
const NISH_FILES = { "nish:region": "std/region.ts", "nish:secret": "std/secret.ts" }

/** The suite's own machinery, whose imports are in every run. */
const HARNESS = ["tests/suite/harness.js", "tests/suite/sections.js"]

/** The files a module takes in with no import statement: `std/temporal-tzdata.ts` is swapped for the embedded one, which holds the zones. */
const UNSEEN_EDGES = [
  ["std/temporal-tzdata.ts", "std/temporal-tzdata-embedded.ts"],
  ["std/temporal-tzdata.ts", "std/temporal-tzdata.zones"],
]

/** An import or re-export at the start of a line: `import "x"`, then `import … from "x"` and `export … from "x"`. */
const BARE_IMPORT = /^import\s*["']([^"'\n]+)["']/gm
const FROM_IMPORT =
  /^(?:import|export)\s*(?:type\s+)?(?:[\w$]+\s*,?\s*)?(?:\{[^}]*\}|\*(?:\s*as\s+[\w$]+)?)?\s*from\s*["']([^"'\n]+)["']/gm

/** A path of this repository in a string, which a test program opens or hands the compiler. */
const PATH_STRING = /"((?:tests|examples|bench|docs|std|scripts|runtime)\/[^"\n]+)"/g

/**
 * The modules a program imports, in no particular order.
 *
 * @param {string} text the program
 * @returns {string[]} each specifier once
 */
export const importsOf = (text) => [
  ...new Set([...text.matchAll(BARE_IMPORT), ...text.matchAll(FROM_IMPORT)].map((m) => m[1])),
]

/**
 * The file an import names.
 *
 * @param {string} from the importing file
 * @param {string} spec what it imports
 * @param {Set<string>} files every tracked file
 * @param {Record<string, string | {default?: string}>} exported package.json's `exports`
 * @returns {string | null | undefined} the file; null for a module of the compiler or of another
 *   package; undefined when it names a file there is none of
 */
const resolveImport = (from, spec, files, exported) => {
  if (spec.startsWith("nish:")) {
    return NISH_FILES[spec] ?? null
  }
  if (spec.startsWith("nish/")) {
    const name = spec.slice("nish/".length)
    if (files.has(`std/${name}.ts`)) {
      return `std/${name}.ts`
    }
    const entry = exported[`./${name}`]
    const target = (typeof entry === "string" ? entry : entry?.default)?.replace(/^\.\//, "")
    return files.has(target) ? target : undefined
  }
  if (!spec.startsWith(".")) {
    return null
  }
  const at = path.posix.join(path.posix.dirname(from), spec)
  return [at, `${at}.ts`, at.replace(/\.js$/, ".ts"), `${at}/index.ts`].find((p) => files.has(p))
}

/**
 * Which file reads which, over the programs of `GRAPH_DIRS`: every import,
 * the target variants of a module (`x.wasm32.ts` beside `x.ts`), and, for a
 * case or a link program, every path of this repository it names in a string
 * or in its `.args`.
 *
 * @param {string} dir the repository's root
 * @param {string[]} files every tracked file
 * @returns {{edges: Map<string, string[]>, unresolved: string[]}} what each file reads, and each
 *   import that names no file, as `file: specifier`
 */
export const importGraph = (dir, files) => {
  const known = new Set(files)
  const exported = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8")).exports
  const edges = new Map()
  const unresolved = []
  const add = (from, to) => edges.set(from, [...(edges.get(from) ?? []), to])
  const named = (file, word) => {
    const name = word.replace(/\/$/, "")
    for (const to of known.has(name) ? [name] : files.filter((f) => f.startsWith(`${name}/`))) {
      add(file, to)
    }
  }
  for (const file of files.filter((f) => GRAPH_DIRS.some((d) => f.startsWith(d)))) {
    const at = path.join(dir, file)
    const test = file.startsWith("tests/")
    // A link stays inside its own program, whose files all count as the program.
    if (!(file.endsWith(".ts") || (test && file.endsWith(".args"))) || fs.lstatSync(at).isSymbolicLink()) {
      continue
    }
    const text = fs.readFileSync(at, "utf8")
    if (file.endsWith(".args")) {
      for (const word of text.split(/\s+/).filter((w) => w.startsWith("tests/"))) {
        named(file, word)
      }
      continue
    }
    for (const spec of importsOf(text)) {
      const to = resolveImport(file, spec, known, exported)
      if (to === undefined) {
        unresolved.push(`${file}: ${spec}`)
      } else if (to !== null) {
        add(file, to)
      }
    }
    if (test) {
      for (const [, word] of text.matchAll(PATH_STRING)) {
        named(file, word)
      }
    }
    const variant = /^(.*)\.(?:wasm32|windows)\.ts$/.exec(file)
    if (variant !== null && known.has(`${variant[1]}.ts`)) {
      add(`${variant[1]}.ts`, file)
    }
  }
  for (const [from, to] of UNSEEN_EDGES) {
    add(from, to)
  }
  return { edges, unresolved }
}

/** Every file reached from `starts` over `edges`, the starts included. */
const reached = (starts, edges) => {
  const seen = new Set(starts)
  for (const file of seen) {
    for (const next of edges.get(file) ?? []) {
      seen.add(next)
    }
  }
  return seen
}

/**
 * The section keys a file of `tests/suite/` holds.
 * A file that tests this reading has such calls in its strings, so a name that
 * is no section is left out: `tests/run.js` would refuse the whole run for it.
 *
 * @param {string} text the file
 * @param {string[]} sections every section's key
 * @returns {string[]} each key once
 */
const areaKeys = (text, sections) => {
  const named = [...text.matchAll(/\b(?:picks|dealtHere)\(\s*"(\w+)"\s*\)/g)].map((m) => m[1])
  return [...new Set(named)].filter((key) => sections.includes(key))
}

/**
 * The files each file loads by a static import, itself first.
 *
 * @param {string} dir the repository's root
 * @param {string[]} starts the files to begin at
 * @param {(file: string) => boolean} within whether to go on through a file
 * @returns {Set<string>} each file once
 */
const loads = (dir, starts, within = () => true) => {
  const seen = new Set(starts)
  for (const file of seen) {
    const at = path.join(dir, file)
    if (!/\.m?js$/.test(file) || !within(file) || !fs.existsSync(at)) {
      continue
    }
    for (const spec of importsOf(fs.readFileSync(at, "utf8")).filter((s) => s.startsWith("."))) {
      seen.add(path.posix.join(path.posix.dirname(file), spec))
    }
  }
  return seen
}

/** Every file git tracks in the checkout `dir`. */
const trackedFiles = (dir) =>
  execFileSync("git", ["ls-files", "-z"], { cwd: dir, encoding: "utf8", maxBuffer: 1 << 28 })
    .split("\0")
    .filter(Boolean)

/**
 * What the selection reads of a checkout. It throws on whatever it cannot
 * read, and `decide` then runs everything.
 *
 * @param {string} [dir] the repository's root
 * @returns {object} the tracked files, `tests/section-reads.json`, `tests/shard-costs.json`, the
 *   suite's keys, cases and link programs, and the import graph both ways
 */
export const readTree = (dir = root) => {
  const files = trackedFiles(dir)
  const json = (name) => JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"))
  const reads = json("tests/section-reads.json")
  const costs = json("tests/shard-costs.json")
  const ownSeconds = json("tests/runner-costs.json").link
  const { edges } = importGraph(dir, files)
  const importers = importersIn(edges)
  const sections = sectionKeys(dir)
  const areas = Object.fromEntries(
    files
      .filter((f) => /^tests\/suite\/[^/]+\.js$/.test(f))
      .map((f) => [f, areaKeys(fs.readFileSync(path.join(dir, f), "utf8"), sections)])
  )
  // A file the harness loads is in every run; one an area loads is that area's.
  const harness = loads(dir, HARNESS)
  const helpers = new Map()
  for (const [area, keys] of Object.entries(areas)) {
    for (const file of harness.has(area) ? [] : loads(dir, [area], (f) => !harness.has(f))) {
      if (file !== area && !harness.has(file)) {
        helpers.set(file, [...(helpers.get(file) ?? []), ...keys])
      }
    }
  }
  const stems = (re) => new Set(files.flatMap((f) => re.exec(f)?.[1] ?? []))
  const tree = {
    files: new Set(files),
    startup: reads.startup,
    rows: reads.sections,
    costs,
    ownSeconds,
    sections,
    areas,
    harness,
    helpers,
    cases: stems(/^tests\/cases\/([^/]+)\.ts$/),
    links: stems(/^tests\/link\/([^/]+)\/main\.ts$/),
    refused: stems(/^tests\/link\/([^/]+)\/expected\.err$/),
    importers,
    implicit: reached(
      IMPLICIT_MODULES.map((m) => `std/${m}.ts`),
      edges
    ),
  }
  // A table that lacks a section would leave it out of every selection.
  const unread = tree.sections.filter((key) => tree.rows[key] === undefined)
  if (unread.length > 0 || tree.sections.length === 0 || tree.links.size === 0 || tree.cases.size === 0) {
    throw new Error(`tests/section-reads.json has no row for ${unread.join(", ") || "any section"}`)
  }
  return tree
}

/** What every section reads or runs through, so a change to one runs everything. */
const SUITE_WIDE = ["tests/run.js", ...HARNESS, "tests/link-results.js"]

/** What the suite's start-up reads that is chosen by a rule of its own: a program, a module or a section. */
const STARTUP_APART = ["std/**", "tests/cases/**", "tests/link/**", "tests/suite/*.js"]

/**
 * The sections that only scan text. A start-up file that no other section
 * reads and no file of the suite imports has no reader this script can name.
 */
const SCANNERS = ["arrowCorpus", "ciScope", "licences", "workflowPermissions"]

/** The compiler's own sources, and the native runtime's. */
const COMPILER_SOURCE = "src/**/*.ts"
const RUNTIME_SOURCE = ["runtime/**/*.c", "runtime/**/*.h"]

/** `row` less the glob by which the section `key` only copies or lists the document `file` ({@link COPIED}). */
const lessCopy = (key, row, file) => {
  const copied = COPIED[file]
  return copied?.sections.includes(key)
    ? { ...row, files: row.files?.filter((glob) => glob !== copied.glob) }
    : row
}

/**
 * The sections whose row says they open a document. A row nobody traced, and
 * the one that names everything, are too wide to say so; one that has it in a
 * copy of its directory ({@link COPIED}) does not read it, and one listed there
 * as a reader does, whatever its row.
 *
 * @param {string} file the document
 * @param {ReturnType<typeof readTree>} tree the checkout
 * @returns {string[]} their keys, or `startup` alone when the suite opens it before any
 */
export const documentReaders = (file, tree) =>
  readsFile(tree.startup, file)
    ? ["startup"]
    : tree.sections.filter((key) => {
        const row = tree.rows[key]
        return (
          COPIED[file]?.readers.includes(key) ||
          (row.traced !== false && row.everything !== true && readsFile(lessCopy(key, row, file), file))
        )
      })

/** Whether a file is a document no section opens; one inside a program is that program's. */
const unreadDocument = (file, tree) =>
  matches(file, DOCUMENTS) && programOf(file, tree) === null && documentReaders(file, tree).length === 0

/**
 * The sections an edit to a document of {@link COPIED} runs, or null for a file
 * that is none and for one some other section reads too.
 */
const copiedReaders = (file, tree) => {
  const known = Object.hasOwn(COPIED, file) ? COPIED[file].readers : null
  return known !== null && documentReaders(file, tree).every((key) => known.includes(key)) ? known : null
}

/**
 * What a change to the compiler runs: every golden case, and the sections that
 * hold its output, its diagnostics, its own build and its costs. Nearly every
 * section and link program compiles something, so "whatever reads it" is the
 * whole suite; these are the ones that failed on the pull requests that
 * changed `src/` (docs/wp10-ci.md, "What a change to the compiler runs"). The
 * link programs are left to `nish-cmp`, which compiles each with the reference
 * compiler and this one and compares the two, and to the Release PR's run.
 */
export const COMPILER_CORE = [
  "arrowCorpus",
  "bench",
  "cSymbols",
  "classPrivate",
  "cliChecks",
  "diagnostics",
  "gatheredGuard",
  "panicKinds",
  "performance",
  "releaseChecks",
  "selfHosting",
  "sizeBudgets",
  "stdPanics",
  "wasiLinks",
  "wasmSymbols",
]

/** The part of the compiler one more section is the test of. */
const COMPILER_AREAS = [{ files: ["src/emit-ts/**"], sections: ["emitTs"] }]

/** What a change to a C unit every native program links runs, beside its own area: every golden case, and these. */
const RUNTIME_CORE = [
  "bench",
  "cSymbols",
  "hardening",
  "runtimeChecks",
  "sanitizers",
  "sizeBudgets",
  "wasiLinks",
]

/** The sections that open sockets, and those that run threads. */
const NET_SECTIONS = [
  ...[
    "hostSocket",
    "netDualStack",
    "netHttp2TlsClock",
    "netHttpServerFlush",
    "netLimits",
    "netLoop",
    "netMss",
  ],
  ...[
    "netReadSplit",
    "netSetOption",
    "netStartup",
    "netTcp",
    "netTcpConnect",
    "netTlsTcp",
    "netUdp",
    "netUnix",
  ],
]
const THREAD_SECTIONS = [
  ...["fsExistsSyncThreadsLl", "histogramAtomic", "parDstShort", "parMapVector", "threadChannelStringMany"],
  "threadWasi",
]

/**
 * What each file of `runtime/` is the code of: the sections that test it and
 * the first words of the link programs that do. A C unit is in almost every
 * section's row, because almost every section links a native program, so the
 * rows cannot say. `core` adds {@link RUNTIME_CORE} and the golden cases, and
 * `cases` the golden cases alone. A C file this names none of runs the core
 * and every link program; any other file's readers are its rows', and what this
 * adds to them.
 */
export const RUNTIME_AREAS = [
  {
    files: ["runtime/runtime.c", "runtime/nish.h"],
    core: true,
    sections: ["arenaUsingExitPaths", "arrayChecks", "builderRuntime", "gfxDemos", "simd"],
    links: ["arena", "arr", "builder", "closure", "region", "rt", "struct"],
  },
  {
    files: ["runtime/runtime-text.c"],
    core: true,
    sections: ["builderRuntime", "stdTextIndexOf"],
    links: ["builder", "json", "std_bytes", "std_json", "std_text"],
  },
  {
    files: ["runtime/runtime-net.c", "runtime/runtime-uring.c"],
    core: true,
    sections: NET_SECTIONS,
    links: ["httparena", "net", "std_dns", "std_http", "std_http1", "tfb"],
  },
  { files: ["runtime/runtime-async.c"], core: true, sections: NET_SECTIONS, links: ["async", "net"] },
  { files: ["runtime/runtime-keychain.c"], core: true, sections: [], links: ["crypto_pki_roots"] },
  {
    files: ["runtime/runtime-parallel.c", "runtime/runtime-cross.c"],
    core: true,
    sections: ["gfxDemos", ...THREAD_SECTIONS],
    links: ["atomic", "par", "parallel", "sync", "thread"],
  },
  {
    files: ["runtime/runtime-os.c"],
    core: true,
    sections: ["osHost", "rt4Nofollow", "spawnFds"],
    links: ["cli", "fs", "spawn", "std_cli", "std_host"],
  },
  {
    files: ["runtime/runtime-host.c"],
    core: true,
    sections: ["hostSocket", "osHost"],
    links: ["std_host", "std_temporal", "temporal"],
  },
  {
    files: ["runtime/runtime-region.c"],
    core: true,
    sections: ["arenaRemoved", "arenaUsingExitPaths"],
    links: ["arena", "region"],
  },
  {
    files: ["runtime/runtime-sandbox.c"],
    core: true,
    sections: ["capabilities", "sandbox", "sandboxGrants"],
    links: ["caps", "sandbox"],
  },
  { files: ["runtime/runtime-shm.c"], core: true, sections: [], links: ["std_shm", "sync"] },
  {
    files: ["runtime/runtime-term.c"],
    core: true,
    sections: ["stdTerm", "term", "termIo", "termWasi"],
    links: ["std_term"],
  },
  {
    files: ["runtime/runtime-aes.c", "runtime/runtime-chacha20.c", "runtime/runtime-sha256.c"],
    core: true,
    sections: ["cryptoChecks", "simd"],
    links: ["chacha20", "crypto", "sha256"],
  },
  {
    files: ["runtime/runtime-checksum.c"],
    core: true,
    sections: ["simd"],
    links: ["compress", "std_compress", "std_gzip"],
  },
  {
    files: ["runtime/runtime-bytes.c"],
    core: true,
    sections: ["jsonTokLanes", "nishSimd", "simd", "stdJsonTokenizer", "wasmSymbols"],
    links: ["json", "std_bytes", "std_json"],
  },
  {
    files: ["runtime/runtime-simd.c"],
    core: true,
    sections: ["cpuLevel", "nishSimd", "simd", "wasmSymbols"],
    links: ["simd"],
  },
  // Linked by nothing but its own programs, so its rows are its readers.
  { files: ["runtime/runtime-wasm.c"], sections: ["wasiLinks", "wasmSymbols"], links: ["wasm"] },
  { files: ["runtime/page-libc.c", "runtime/page-libc/*"], sections: ["pageC"], links: [] },
  { files: ["examples/jolt-page/*"], sections: ["pageJolt"], links: [] },
  { files: ["examples/box3d-page/*"], sections: ["pageBox3d"], links: [] },
  {
    files: ["runtime/sqlite/*"],
    sections: ["sqliteObjects", "sqliteWalFull"],
    links: ["sqlite", "std_sqlite"],
  },
  {
    files: ["runtime/gfx/*"],
    sections: ["gfx", "gfxDemos", "gfxMat4Alloc", "gfxPageScope", "uiPrograms"],
    links: ["gfx"],
  },
  // The declarations `tsc` holds every case to, and what a case runs under Node on.
  { files: ["runtime/**/*.d.ts", "runtime/**/*.d.mts"], sections: ["releaseChecks"], links: [] },
  {
    files: [
      "runtime/nish.mjs",
      "runtime/shim.mjs",
      "runtime/core.mjs",
      "runtime/node.mjs",
      "runtime/core/*.mjs",
    ],
    cases: true,
    sections: [],
    links: [],
  },
]

/**
 * The files that hold the loop over every golden case and the loop over every
 * link program. A change to the first runs every case, which is four minutes
 * of one machine. The programs are most of an hour, and a change to
 * their file is nearly always to a section beside the loop, so it runs one in
 * {@link LINK_SAMPLE}: enough to fail on a loop that is broken.
 */
const CASES_AREA = "tests/suite/cases.js"
const LINK_AREA = "tests/suite/link.js"
const LINK_SAMPLE = 10

/** The link programs a change to {@link LINK_AREA} runs, whether or not they moved. */
const linkSample = (tree) => [...tree.links].sort().filter((_, i) => i % LINK_SAMPLE === 0)

/**
 * What decides how a link program is built, run, keyed or listed. A key says
 * nothing about a change to one of these, so such a change runs every program
 * and the `moved` job does not compare (docs/wp10-ci.md, "Only the link
 * programs that moved").
 */
const KEY_JUDGES = [
  ".github/workflows/ci.yml",
  ".github/actions/**",
  "package-lock.json",
  "scripts/build.sh",
  "scripts/fetch-seed.sh",
  "scripts/output-moved.mjs",
  "tests/link-groups.js",
  "tests/link-results.js",
  "tests/output-key.js",
  "tests/suite/harness.js",
  "tests/suite/link-groups.js",
]

/** What every link program is built with: a change here runs each one with no output key. */
const BUILT_WITH = ["src/**", "std/**", "runtime/**"]

/** What a link program is compiled from or linked with: a change here may move one no list names. */
const LINK_SOURCES = [...BUILT_WITH, "tests/link/**"]

/** The section that fails when a file's sections are not called from `tests/run.js`. */
const CALLS_CHECKED = "ciScope"

/**
 * Whether a change to `tests/run.js` comes with one to a file of sections. The
 * file is the list of calls that starts each section in its order, and a new
 * section adds its import and its call there, so the sections of the other
 * file are what it changes, with {@link CALLS_CHECKED}. A change to the list
 * alone runs everything, and so does one with the harness, by a rule of its own.
 */
const callsSection = (files) =>
  files.some((f) => /^tests\/suite\/[^/]+\.js$/.test(f.path) && f.status !== "removed")

/** The self-hosting section, whose row is `everything`, so it is chosen by {@link SELF_HOSTED} instead. */
const SELF_HOSTING = "selfHosting"

/** The self-hosting section's own files, which its `everything` row cannot name. */
const SELF_HOSTED_OWN = [
  ...["tests/self/**", "tests/lexer/**", "tests/parser/**"],
  // The comparison with the last release and its declared differences, whose own checks this section runs.
  ...["tests/nish-cmp*.js", "tests/nish-cmp/*.js"],
]

/**
 * What else changes an answer of the self-hosting section: the corpus its
 * goldens are made from (`CORPUS_DIRS` of `tests/self/corpus.js`), and the
 * scripts, baselines and differential tests it runs and reads. Kept wide, and
 * apart from {@link SELF_HOSTED_OWN}: a file only this list holds is one no
 * row names, so it still runs everything.
 */
const SELF_HOSTED = [
  "std/**",
  "scripts/**",
  "tests/*",
  "tests/differential/**",
  ...["tests/cases", "examples", "docs/cookbook", "bench", "tests/differential/corpus"].flatMap((d) => [
    `${d}/*.ts`,
    `${d}/*.args`,
    `${d}/*.err`,
    `${d}/*/main.ts`,
  ]),
]

/** What the `examples` job reads, beside the `std/` modules its programs import. */
const EXAMPLES_READS = [
  "examples/**",
  "docs/cookbook/**",
  "docs/IR_COOKBOOK.md",
  "scripts/**",
  "tests/smoke/**",
  "tests/allow-panics.js",
  // What every one of them is compiled by, and links or runs on.
  "src/**",
  "runtime/**",
]

/** The statuses under which a file is new, so the directory it is in lists differently. */
const NEW = ["added", "copied"]

/**
 * The case or the link program a file belongs to, as a list and a name, or
 * null. A case may have a dot in its name, so a file is the longest one's that
 * its own name starts with.
 */
const programOf = (file, tree) => {
  const [, name] = /^tests\/cases\/([^/]+)$/.exec(file) ?? []
  const [, link] = /^tests\/link\/([^/]+)\//.exec(file) ?? []
  for (let at = name?.lastIndexOf(".") ?? -1; at > 0; at = name.lastIndexOf(".", at - 1)) {
    if (tree.cases.has(name.slice(0, at))) {
      return ["cases", name.slice(0, at)]
    }
  }
  return tree.links.has(link) ? ["links", link] : null
}

/**
 * What a change to the compiler or the runtime runs whatever its rows say, as
 * the lists of a {@link Selection}; empty for any other file. A module of
 * {@link IMPLICIT_MODULES} is part of programs that do not import it, so it is
 * tested as the compiler is.
 */
const coreOf = (file, tree) => {
  const own = { sections: [], links: [], cases: [] }
  if (matches(file, [COMPILER_SOURCE]) || tree.implicit.has(file)) {
    own.sections.push(...COMPILER_CORE)
    own.cases.push(...tree.cases)
    own.sections.push(...COMPILER_AREAS.filter((a) => matches(file, a.files)).flatMap((a) => a.sections))
  }
  const areas = RUNTIME_AREAS.filter((a) => matches(file, a.files))
  const unknown = areas.length === 0 && matches(file, RUNTIME_SOURCE)
  for (const area of unknown ? [{ core: true, sections: [], links: null }] : areas) {
    const ofArea = (name) => area.links === null || area.links.some((word) => name.startsWith(`${word}_`))
    own.sections.push(...(area.core ? RUNTIME_CORE : []), ...area.sections)
    own.links.push(...[...tree.links].filter(ofArea))
    own.cases.push(...(area.core || area.cases ? tree.cases : []))
  }
  own.sections = own.sections.filter((key) => tree.sections.includes(key))
  return own
}

/** Who imports whom: `edges` the other way round. */
const importersIn = (edges) => {
  const importers = new Map()
  for (const [from, tos] of edges) {
    for (const to of tos) {
      importers.set(to, [...(importers.get(to) ?? []), from])
    }
  }
  return importers
}

/**
 * A module of `std/` with every one that imports it, and theirs; any other
 * file alone. A section that reads one of them compiles this one with it, so
 * a module's new import starts what reaches it with no row to rewrite.
 */
const takenInBy = (file, importers) =>
  file.startsWith("std/") ? [...reached([file], importers)].filter((f) => f.startsWith("std/")) : [file]

/**
 * Whether a change to a file of `std/` starts the section with a row, for the
 * check that each section reads nothing else of it (tests/suite/std-reads.js).
 *
 * @param {string} dir the repository's root
 * @returns {(row: object, file: string) => boolean} the answer for one row and one file
 */
export const stdCover = (dir) => {
  let importers
  return (row, file) => {
    if (readsFile(row, file)) {
      return true
    }
    importers ??= importersIn(importGraph(dir, trackedFiles(dir)).edges)
    return takenInBy(file, importers).some((f) => readsFile(row, f))
  }
}

/** Each row less its entries that hold all of `src/` or `runtime/` or a directory of it, made once. */
const nearRows = new WeakMap()
const nearRow = (row) => {
  let near = nearRows.get(row)
  if (near === undefined) {
    const wide = (glob) => /^(?:src|runtime)\/(?:.*\/)?\*\*$/.test(glob)
    near = { ...row, files: row.files?.filter((glob) => !wide(glob)) }
    nearRows.set(row, near)
  }
  return near
}

/**
 * The sections whose row names a file, or a module of `std/` that takes it in
 * ({@link takenInBy}), less `selfHosting`. A row that holds all of `src/` or
 * `runtime/`, or a directory of it, only says that the section compiles or
 * links something, so for a file of those a row counts when it names the file
 * closer than by `**`; and none does for a C unit of {@link RUNTIME_CORE}'s.
 */
const readersOf = (file, tree) => {
  if (RUNTIME_AREAS.some((a) => a.core && matches(file, a.files))) {
    return []
  }
  const names = takenInBy(file, tree.importers)
  return tree.sections.filter(
    (key) => key !== SELF_HOSTING && names.some((name) => readsFile(nearRow(tree.rows[key]), name))
  )
}

/**
 * The sections whose row names a file of the {@link REFERENCE_DIRS} directory
 * `file` is in; none for a file in none. `known` keeps each directory's answer,
 * since a change often adds many files to one.
 */
const referenceReaders = (file, tree, known) => {
  const dir = REFERENCE_DIRS.find((glob) => matches(file, [glob]))
  if (dir !== undefined && !known.has(dir)) {
    const kept = [...tree.files].filter((f) => matches(f, [dir]))
    known.set(dir, new Set(kept.flatMap((f) => readersOf(f, tree))))
  }
  return known.get(dir) ?? []
}

/**
 * The sections a new file runs for the listing it changes. Every section that
 * lists the whole checkout is among them, except for a file no row names
 * (`unnamed`: a document or a reference file, since any other runs the whole
 * suite): of those sections only {@link SCANNERS} look at names that are not a
 * module's, and for {@link DOCUMENT_DIRS} not even they do.
 */
const listersOf = (file, old, tree, unnamed) => {
  const dirs = changedListings(file, old)
  const scanned = !matches(file, DOCUMENT_DIRS)
  return tree.sections.filter((key) => {
    const row = tree.rows[key]
    const byGlob = !unnamed || (scanned && SCANNERS.includes(key))
    return dirs.some((dir) => (byGlob ? listsDirectory(row, dir) : (row.lists ?? []).includes(dir)))
  })
}

/** Every directory that holds one of `files`, at any depth. */
const directoriesOf = (files) => {
  const dirs = new Set()
  for (const file of files) {
    for (let dir = path.posix.dirname(file); dir !== "." && !dirs.has(dir); dir = path.posix.dirname(dir)) {
      dirs.add(dir)
    }
  }
  return dirs
}

/**
 * The directories whose listing a new file changes: its own, and the parent
 * of each directory that holds nothing but new files. `old` is every
 * directory that holds a file the change did not add.
 */
const changedListings = (file, old) => {
  const dirs = [path.posix.dirname(file)]
  for (let dir = dirs[0]; dir !== "." && !old.has(dir); dir = path.posix.dirname(dir)) {
    dirs.push(path.posix.dirname(dir))
  }
  return dirs
}

/**
 * The selection that runs everything.
 *
 * @param {string} reason why
 * @param {boolean} [closed] whether it is because the script could not tell, so that no job may be
 *   left out on the strength of the paths alone
 * @returns {Selection} the selection
 */
const wholeSuite = (reason, closed = false) => ({
  everything: reason,
  closed,
  sections: [],
  links: [],
  cases: [],
  words: [],
  examples: true,
  why: [],
})

/** Whether a selection names nothing. */
const selectsNothing = (own) => Object.values(own).every((names) => names.length === 0)

/**
 * What the suite runs for a change: the sections, link programs and golden
 * cases that read one of its files, by the reads `scripts/section-reads.mjs`
 * recorded and by the import graph (docs/wp10-ci.md, "The related checks").
 *
 * A file nothing is known to read, a deleted one and a renamed one run
 * everything. A section that only lists a directory runs for a file added to
 * it and not for one edited there, and such a listing alone is not a reader.
 * Five kinds of file never reach that: a document no section opens, a
 * reference file, a declared difference, a file of a new link program and a
 * claim or a test of one.
 *
 * @typedef {object} Selection
 * @property {string | null} everything why the whole suite runs, or null
 * @property {boolean} closed whether that is because the script could not tell
 * @property {string[]} sections the section keys
 * @property {string[]} links the link programs
 * @property {string[]} cases the golden cases
 * @property {string[]} words the `FOCUS` filters, when a file of `CONTROL` changed
 * @property {boolean} examples whether the `examples` job runs
 * @property {string[]} why one line per changed file that chose something
 *
 * @param {{path: string, status?: string, previous?: string}[]} files the changed files
 * @param {ReturnType<typeof readTree>} tree the checkout
 * @returns {Selection} what runs; nothing at all when the suite reads none of the files
 */
const relatedChecks = (files, tree) => {
  const picked = { sections: new Set(), links: new Set(), cases: new Set() }
  const added = new Set(files.filter((f) => NEW.includes(f.status ?? "")).map((f) => f.path))
  const old = directoriesOf(added.size === 0 ? [] : [...tree.files].filter((f) => !added.has(f)))
  const references = new Map()
  const why = []
  let words = []
  let examples = false
  const pick = (p, own) => {
    for (const [list, names] of Object.entries(own)) {
      for (const name of names) {
        picked[list].add(name)
      }
    }
    if (!selectsNothing(own)) {
      why.push(`${p}: ${related(own)}`)
    }
  }
  for (const file of files) {
    const p = file.path
    const both = [p, file.previous].filter(Boolean)
    if (both.every((f) => matches(f, CONTROL) || matches(f, FOCUS_NOTES))) {
      words = FOCUS
      why.push(`${p}: ${FOCUS.join(", ")}`)
      continue
    }
    if (both.every((f) => matches(f, CLAIMS))) {
      pick(p, { sections: CLAIMS_CHECKS })
      continue
    }
    const moved = file.status === "removed" || file.status === "renamed" || both.length > 1
    if (both.every((f) => unreadDocument(f, tree) && (!moved || matches(f, DOCUMENT_DIRS)))) {
      examples ||= matches(p, EXAMPLES_READS)
      pick(p, { sections: added.has(p) ? listersOf(p, old, tree, true) : [] })
      continue
    }
    const copied = moved || added.has(p) ? null : copiedReaders(p, tree)
    if (copied !== null) {
      examples ||= matches(p, EXAMPLES_READS)
      pick(p, { sections: copied })
      continue
    }
    if (moved) {
      return wholeSuite(`${p} is ${file.status === "removed" ? "deleted" : "renamed"}`, true)
    }
    const calls = p === "tests/run.js" && callsSection(files)
    if (!calls && (matches(p, SUITE_WIDE) || tree.harness.has(p))) {
      return wholeSuite(`${p} is read by the whole suite`)
    }
    const program = programOf(p, tree)
    if (matches(p, DECLARATIONS)) {
      pick(p, { sections: DECLARATION_CHECKS })
      continue
    }
    if (program?.[0] === "links" && !old.has(`tests/link/${program[1]}`) && added.has(p)) {
      pick(p, { sections: TEXT_CHECKS, links: [program[1]] })
      continue
    }
    const own = coreOf(p, tree)
    if (calls) {
      own.sections.push(CALLS_CHECKED)
    }
    own.sections.push(...(tree.areas[p] ?? []), ...readersOf(p, tree))
    if (!matches(p, SELF_HOSTED_OWN)) {
      own.sections.push(...(tree.helpers.get(p) ?? []))
    }
    // Its own program, and what reads it through imports: its importers, and theirs.
    for (const user of reached([p], tree.importers)) {
      const [list, name] = programOf(user, tree) ?? []
      own[list]?.push(name)
      examples ||= user !== p && (user.startsWith("examples/") || user.startsWith("docs/cookbook/"))
    }
    if (matches(p, SELF_HOSTED_OWN)) {
      own.sections.push(SELF_HOSTING)
    }
    if (p === CASES_AREA) {
      own.cases.push(...tree.cases)
    }
    if (p === LINK_AREA) {
      own.links.push(...linkSample(tree))
    }
    if (p.startsWith("tests/suite/") && tree.areas[p]?.length === 0) {
      return wholeSuite(`${p} holds no section this script can name`, true)
    }
    const early = !calls && !matches(p, [...STARTUP_APART, COMPILER_SOURCE]) && readsFile(tree.startup, p)
    if (early && own.links.length === 0 && own.sections.every((key) => SCANNERS.includes(key))) {
      return wholeSuite(`${p} is read before the first section`)
    }
    const unnamed = selectsNothing(own)
    if (unnamed) {
      own.sections.push(...referenceReaders(p, tree, references))
    }
    if (selectsNothing(own) && !matches(p, REFERENCE_DIRS)) {
      return wholeSuite(`no row of tests/section-reads.json names ${p}`, true)
    }
    // Read by their whole directories, so this names no file.
    const refusal = program?.[0] === "links" && tree.refused.has(program[1])
    if ((!calls && matches(p, SELF_HOSTED)) || refusal) {
      own.sections.push(SELF_HOSTING)
    }
    if (added.has(p)) {
      own.sections.push(...listersOf(p, old, tree, unnamed))
    }
    examples ||= matches(p, EXAMPLES_READS) || tree.implicit.has(p)
    pick(p, own)
  }
  const judge = files.flatMap((f) => [f.path, f.previous].filter(Boolean)).find((p) => matches(p, KEY_JUDGES))
  if (judge !== undefined) {
    pick(`${judge} (decides how every link program is built or keyed)`, { links: [...tree.links] })
  }
  return {
    everything: null,
    closed: false,
    sections: [...picked.sections].sort(),
    links: [...picked.links].sort(),
    cases: [...picked.cases].sort(),
    words,
    examples,
    why,
  }
}

/** The lists of a selection in words: a few names each, then how many. */
const related = (lists) =>
  Object.entries({ sections: "sections", links: "link programs", cases: "golden cases" })
    .map(([list, name]) => [name, [...new Set(lists[list] ?? [])].sort()])
    .filter(([, names]) => names.length > 0)
    .map(([name, names]) => (names.length > 6 ? `${names.length} ${name}` : `${name} ${names.join(", ")}`))
    .join("; ")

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
 * @param {ReturnType<typeof readTree>} [change.tree] the checkout to select from, this one when absent
 * @param {boolean} [change.draft] whether it is a draft (`isDraft`); anything but `true` is not
 * @returns {{full: string | null, lanes: Record<string, boolean>, rows: "all" | "native", deferred: string[], suite: Selection, runner: boolean, compare: boolean, sample: boolean, unkeyed: boolean, draft: boolean}}
 *   `full` is why every lane its read set selects runs, or null; `rows` is whether the matrix jobs
 *   take every seed's row or only x86_64-linux's; `deferred` names the lanes its read set ran
 *   and the deferral turned off; `suite` is what the `test` shards run and whether `examples` does;
 *   `runner` is whether the `runner` job does, which only a run of everything selects;
 *   `compare` is whether the `moved` job lists the link programs that differ from the base's,
 *   for the shards to run in place of the ones `suite` names; `sample` is whether they run one
 *   in ten beside them, because the loop over the programs changed; `unkeyed` is whether they run
 *   every program with no output key, and not only those `suite` names, which is true whenever
 *   the change is to `BUILT_WITH` or cannot be told; `draft` is whether this run is a draft's,
 *   which `ci-gate` never passes
 */
export const decide = (change) => {
  const ready = decideReady(change)
  // What runs everything whatever the change is (`ci:full` for one) wins over a draft.
  if (change.draft !== true || byReadSet(change).everything) {
    return { ...ready, draft: false }
  }
  // The `quick` sections the ready run would have, and no job that costs more.
  const { quick } = planTests(ready.suite, ready.lanes, change.tree ?? checkout)
  const none = Object.fromEntries(LANES.map((l) => [l.name, false]))
  return {
    full: null,
    lanes: none,
    rows: "native",
    deferred: [],
    suite: { ...NOTHING, sections: quick, why: ready.suite.why },
    runner: false,
    compare: false,
    sample: false,
    unkeyed: false,
    draft: true,
  }
}

/** A selection that runs nothing. */
const NOTHING = { everything: null, sections: [], links: [], cases: [], words: [], examples: false }

/** `decide` for a pull request that is not a draft. */
const decideReady = (change) => {
  const { full, lanes, everything } = byReadSet(change)
  // A file list it cannot read defers nothing: whether a pull request
  // changes a deferred lane's own paths is a fact about that list.
  if (everything || full !== null) {
    return {
      full,
      lanes,
      rows: "all",
      deferred: [],
      suite: wholeSuite(full, true),
      runner: everything,
      compare: false,
      sample: false,
      unkeyed: true,
    }
  }
  const paths = change.files.flatMap((f) => [f.path, f.previous].filter(Boolean))
  let suite = select(change)
  const jobs = paths.some(editsJobs) ? (change.jobs ?? null) : []
  if (jobs === null) {
    return {
      full: "which jobs this change to ci.yml edits is unknown",
      lanes: Object.fromEntries(LANES.map((l) => [l.name, true])),
      rows: "all",
      deferred: [],
      suite: { ...withQuick(suite), examples: true },
      runner: false,
      compare: false,
      sample: false,
      unkeyed: true,
    }
  }
  suite.examples ||= jobs.includes("examples")
  if (jobs.includes("quick")) {
    suite = withQuick(suite)
  }
  const deferred = []
  for (const lane of LANES) {
    const spare = (p) => inertFor(lane, p) || (matches(p, COMPILER_FREE) && !matches(p, lane.harness))
    // The lanes a seed file selects are the ones that take the `seeds` job's rows.
    if (lane.jobs.some((j) => jobs.includes(j)) || (lane.control === SEED_FILES && jobs.includes("seeds"))) {
      lanes[lane.name] = true
    } else if (lane.harness && !suite.closed && paths.every(spare)) {
      lanes[lane.name] = false
    } else if (
      lane.pullRequests === false &&
      lanes[lane.name] &&
      !paths.some((p) => matches(p, lane.pullRequestPaths ?? []))
    ) {
      lanes[lane.name] = false
      deferred.push(lane.name)
    }
  }
  // `windows-native` runs the programs this section cross-compiles.
  if (lanes.windows && runsSuite(suite)) {
    suite.sections = [...new Set([...suite.sections, WINDOWS_SECTION])].sort()
  }
  // An edit to the seeds, or to a job with a row per seed, may break any row.
  const everyRow =
    paths.some((p) => matches(p, SEED_FILES)) || [...NATIVE_ROW_JOBS, "seeds"].some((j) => jobs.includes(j))
  return {
    full,
    lanes,
    rows: everyRow ? "all" : "native",
    deferred,
    suite,
    runner: false,
    compare: comparesLinks(paths, suite),
    sample: paths.includes(LINK_AREA),
    unkeyed: compiledFrom(paths, BUILT_WITH),
  }
}

/** Whether the `moved` job compares the link programs with the base's for a change to `paths`. */
const comparesLinks = (paths, suite) =>
  !paths.some((p) => matches(p, KEY_JUDGES)) &&
  (suite.everything !== null || suite.links.length > 0 || compiledFrom(paths, LINK_SOURCES))

/** Whether one of `paths` is in `globs`, less the documents there that nothing compiles ({@link COPIED}). */
const compiledFrom = (paths, globs) => paths.some((p) => matches(p, globs) && !Object.hasOwn(COPIED, p))

/** The programs and the prose a compiler reads or never sees: none is part of one, but for the `std/` modules `relatedChecks` names. */
const COMPILER_FREE = [".claude/**", "docs/**", "*.md", "examples/**", "bench/**", "std/**", "tests/**"]

/** This checkout, read once: `decide` is asked many times over one. */
let checkout = null

/** What the suite runs for a change, and everything when the checkout cannot be read. */
const select = ({ files, tree }) => {
  try {
    checkout ??= tree ? null : readTree()
    return relatedChecks(files, tree ?? checkout)
  } catch (err) {
    return wholeSuite(`the checkout could not be read (${err.message.replace(/[\r\n]+/g, " ")})`, true)
  }
}

/** The section whose Windows programs the `windows-native` job runs. */
const WINDOWS_SECTION = "sqliteLink"

/**
 * The checks a shard hands to another job of this run, as `tests/run.js`
 * flags. One goes only while that job runs: the shard does the work itself
 * otherwise. The timing of the crypto bench goes to the Release PR's own run
 * of this same job, so it always does.
 *
 * @param {Record<string, boolean>} lanes `decide`'s `lanes`
 * @param {string[]} quick the sections the `quick` job of this run has (`planTests`)
 * @returns {string} the flags, separated by spaces
 */
export const delegateFlags = (lanes, quick) =>
  [
    ...(lanes.bootstrap ? ["--delegate-fixed-point"] : []),
    ...(lanes.fuzz ? ["--delegate-sanitizers"] : []),
    "--delegate-bench-timing",
    ...(quick.length > 0 ? [`--delegate-quick=${quick.join(",")}`] : []),
  ].join(" ")

/**
 * `--delegate-ir-checks` for the `runtime-net` job, which leaves the checks of
 * each program's compile to the `test` shards. A plan of lists may not run
 * every program that job runs, so only a run of the whole suite takes them.
 *
 * @param {ReturnType<typeof planTests>} planned the plan
 * @returns {string} the flag, or nothing
 */
export const delegateIr = ({ shards, plan }) =>
  shards.length === SHARDS && shards.every((n) => plan[`s${n}`].args === `--shard ${n}/${SHARDS}`)
    ? "--delegate-ir-checks"
    : ""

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

/**
 * Whether a run is a draft's: only when the event says so and the pull request
 * still is one. Each alone may be old. A re-run keeps the event of the first
 * run, from before the pull request was made ready, and the API may answer
 * from before the event that made it ready. Anything else, a field that is
 * missing included, is not a draft and runs what a ready pull request does.
 *
 * @param {unknown} event the pull request in the event's payload
 * @param {unknown} live the pull request as the API has it now
 * @returns {boolean} true when both say `draft: true`
 */
export const isDraft = (event, live) => event?.draft === true && live?.draft === true

/** The lanes whose jobs take their matrix from the `seeds` job, which runs only for them. */
const SEED_LANES = ["bootstrap", "nish_cmp", "elision"]

/** The jobs that find the link programs that moved, which run or are skipped together. */
const COMPARING = ["link-keys", "moved"]

/** What the gate says when the shards did not start for want of the list `moved` makes. */
export const NOT_COMPARED =
  "it left no list: the comparison of the link programs with the base commit did not finish, so which of them this change needs is unknown and no test shard started: " +
  "re-run the failed jobs, or add the ci:full label and re-run all jobs to run every link program without it"

/** What the gate says of a draft's run, whatever its jobs did. */
export const DRAFT_GATE =
  "draft: this run left out the test shards and the side lanes, so it can merge nothing"

/**
 * What to do about a draft's red gate, for the agent or the person who reads it.
 *
 * @param {string} repo `owner/name`
 * @param {string} ref GITHUB_REF, `refs/pull/<n>/merge` on a pull request
 * @returns {string} one line
 */
export const draftAdvice = (repo, ref) => {
  const pr = /^refs\/pull\/(\d+)\//.exec(ref)?.[1] ?? "<number>"
  return `nothing to fix for the gate itself: it is red on every draft without ci:full. When the review has converged, make the pull request ready, which starts the run that can merge it: gh api -X POST repos/${repo || "<owner>/<repo>"}/pulls/${pr}/ccr/ready_for_review (or "Ready for review" on its page). If that is refused, ask a person to press that button. The ci:full label makes the next push, or a re-run of all jobs, run everything on the draft`
}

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
    ...(outputs?.quick === "[]" ? ["quick"] : []),
    ...(outputs?.shards === "[]" ? ["test"] : []),
    ...(off("compare") ? COMPARING : []),
    ...(off("examples") ? ["examples"] : []),
    ...(off("runner") ? ["runner"] : []),
  ]
}

/**
 * The `ci-gate` verdict: `scope` and every job it selected succeeded, and
 * every other job was skipped. A selected job that is skipped means something
 * it needs failed, or its `if:` and this script disagree; either fails.
 *
 * A draft's run always fails, and `DRAFT_GATE` is the only line when nothing
 * else is wrong. GitHub finds the required check by its name on the head
 * commit and takes a skipped one for a pass, and making a pull request ready
 * leaves the head as it is: a green or skipped gate here would be the green of
 * the ready pull request until its own run starts. A `scope` that does not say
 * whether it is a draft fails as well.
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
  // The `moved` job found nothing left for the shards, whatever `scope` chose.
  const dealtNone = needs.moved?.outputs?.shards === "[]" ? ["test"] : []
  const off = new Set([...unselected(needs.scope.outputs), ...dealtNone, ...expectSkip])
  const bad = []
  for (const [job, v] of Object.entries(needs)) {
    const result = v?.result ?? "no result"
    if (off.has(job) && result !== "skipped") {
      bad.push(`${job}: ${result}, but this run did not select it`)
    } else if (job === "moved" && !off.has(job) && (result !== "success" || !v.outputs?.shards)) {
      bad.push(`${job}: ${result}, and ${NOT_COMPARED}`)
    } else if (!off.has(job) && result !== "success") {
      bad.push(`${job}: ${result}${result === "skipped" ? ", but this run selected it" : ""}`)
    }
  }
  const { draft } = needs.scope.outputs ?? {}
  if (draft !== "false") {
    bad.push(draft === "true" ? DRAFT_GATE : "scope: it did not say whether this is a draft")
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

/** How many ways a run of the whole suite is split (`--shard N/9`), and the most machines any run takes. */
const SHARDS = 9

/**
 * What a shard of the `test` job needs beside the suite: ci.yml installs a
 * tool, or runs a step of its own, on the shard whose `needs` in the plan has
 * its name. `sections` are the section keys that use it; `shard` is where a run
 * of the whole suite has them, which for a section the harness pins is the
 * harness's to say (the suite holds the two equal).
 */
export const NEEDS = {
  wine: { sections: [WINDOWS_SECTION], shard: 3 },
  ndk: { sections: ["android"], shard: 4 },
  simd: { sections: ["simd"], shard: 2 },
  browser: { sections: ["playground", "hostDatagramE2e", "gameInstall", "realtimeBench"], shard: 1 },
  landlock: { sections: ["sandbox"], shard: 1 },
  "par-map-vector": { sections: ["parMapVector"], shard: 1 },
  "cpu-level": { sections: ["cpuLevel"], shard: 1 },
  hardening: { sections: ["hardening"], shard: 1 },
  // The compiler kept as build/nish, and the two checksum benchmarks it builds.
  bench: { sections: ["bench"], shard: 1 },
}

/**
 * The sections the `quick` job runs, by key: the ones most bookkeeping
 * mistakes fail, which the `test` shards and `nish-cmp` wait for. The job has
 * eight minutes, set-up included (docs/wp10-ci.md, "Quick checks before the
 * shards", has what each costs and which sections did not fit). No shard runs
 * one of these: neither its share of the plan nor its `FOCUS` filters.
 */
export const QUICK = ["cSymbols", "ciScope", "diagnostics", "licences", "performance", "sectionReads"]

/** A selection with every section of `QUICK`, for a change to the job itself. */
const withQuick = (suite) => ({ ...suite, sections: [...new Set([...suite.sections, ...QUICK])].sort() })

/** The names of `NEEDS` that some sections have. */
export const needsOf = (sections) =>
  Object.keys(NEEDS).filter((n) => NEEDS[n].sections.some((s) => sections.includes(s)))

/** Seconds of a golden case, and of the `FOCUS` filters. */
const CASE_COST = 0.06
const FOCUS_COST = 150

/** What a member of a shared program costs beside building alone (docs/ci-by-output.md, "A shared program for many tests"). */
const SHARED_COST = 0.3

/** The lane whose job a section hands its dearest check to: with it off, a shard takes the check back (`delegateFlags`). */
const HANDED_TO = { sanitizers: "fuzz", selfHosting: "bootstrap" }

/**
 * Seconds of a shard per second a link program takes by itself, and the least
 * that a program which links and one the compiler refuses take. The first is
 * from 22 shards of pull request runs with more than 90 programs each
 * (docs/wp10-ci.md, "What a shard is dealt by").
 */
const LINK_SHARE = 1.1
const LINK_LEAST = 0.5
const REFUSED_COST = 0.05

/**
 * What a shard's items cost, and what a shard of the whole suite does, which is
 * the most any other shard takes unless one item alone is longer.
 *
 * A section costs its row in `tests/shard-costs.json`, else in `OWN_ROWS`, else
 * an even share of what those leave of `shardOne`. A link program costs its own
 * seconds in `tests/runner-costs.json`, not its row in the first table: that
 * row is the wait for its line in a run of every program, near 0 for one that
 * ended behind a slower one, and a few programs do not wait for the same ones.
 *
 * @param {ReturnType<typeof readTree>} tree the checkout
 * @param {Record<string, boolean>} lanes `decide`'s `lanes`
 */
export const costsOf = (tree, lanes) => {
  const { link: _, shardOne, ...dealt } = tree.costs
  const sum = (values) => values.reduce((a, b) => a + b, 0)
  const own = tree.sections.filter((key) => dealt[key] === undefined && OWN_ROWS[key] !== undefined)
  const rows = { ...dealt, ...Object.fromEntries(own.map((key) => [key, OWN_ROWS[key]])) }
  const without = tree.sections.filter((key) => rows[key] === undefined)
  const rest = Math.max(0, shardOne - sum(own.map((key) => OWN_ROWS[key]))) / without.length
  const ofLinks = (names) =>
    sum(
      names.map((name) =>
        tree.refused.has(name)
          ? REFUSED_COST
          : Math.max(LINK_LEAST, LINK_SHARE * (tree.ownSeconds[name] ?? 0))
      )
    )
  return {
    ofLinks,
    ofSection: (key) => (rows[key] ?? rest) + (lanes[HANDED_TO[key]] === false ? TAKEN_BACK[key].seconds : 0),
    ofCases: (names) => CASE_COST * names.length,
    capacity: (sum(Object.values(dealt)) + ofLinks([...tree.links]) + shardOne) / SHARDS,
  }
}

/** A machine's lists, or an item's, with what is in them. */
const listsWith = (lists = {}) => ({ sections: [], links: [], cases: [], words: [], cost: 0, ...lists })

/**
 * Deals items over as few machines as their cost needs, the dearest first and
 * each to the machine with the least. While there are fewer than `SHARDS`, none
 * takes more than a shard of the whole suite does, unless one item is dearer.
 *
 * @param {ReturnType<typeof listsWith>[]} items what to deal
 * @param {string[]} words the `FOCUS` filters, which the first machine starts with
 * @param {number} capacity what a shard of the whole suite costs
 * @returns {ReturnType<typeof listsWith>[]} the machines
 */
const spread = (items, words, capacity) => {
  const first = words.length > 0 ? FOCUS_COST : 0
  if (items.length === 0 && first === 0) {
    return []
  }
  const label = (item) => item.sections[0] ?? item.links[0] ?? ""
  const order = [...items].sort((a, b) => b.cost - a.cost || (label(a) < label(b) ? -1 : 1))
  const most = Math.max(capacity, first, ...items.map((item) => item.cost))
  for (let n = 1; ; n++) {
    const shards = Array.from({ length: n }, () => listsWith({ sections: [], links: [], cases: [] }))
    Object.assign(shards[0], { words, cost: first })
    for (const item of order) {
      const to = shards.reduce((a, b) => (b.cost < a.cost ? b : a))
      for (const list of ["sections", "links", "cases"]) {
        to[list].push(...item[list])
      }
      to.cost += item.cost
    }
    // No machine is left empty: a filter alone needs one, and so does an item.
    if (n >= SHARDS || shards.every((s) => s.cost <= most)) {
      return shards
    }
  }
}

/** A chosen section as an item, with the link programs it builds itself (`SECTION_LINKS`) taken from `left`, so that each runs once. */
const sectionItem = (key, left, costs) => {
  const links = (SECTION_LINKS[key] ?? []).filter((name) => left.delete(name))
  return listsWith({ sections: [key], links, cost: costs.ofSection(key) + costs.ofLinks(links) })
}

/**
 * Deals a selection over as few machines as its cost needs (`spread`), its
 * sections and its link programs together: dealt apart, a machine that only the
 * programs need stays short beside the ones the sections filled.
 *
 * Each shard has exact lists and no `--shard`, so nothing in it depends on
 * the shard's number.
 *
 * @param {Pick<Selection, "sections" | "links" | "cases" | "words">} selection what to run, not one of everything
 * @param {ReturnType<typeof readTree>} tree the checkout
 * @param {Record<string, boolean>} lanes `decide`'s `lanes`
 * @param {string[][]} [shared] the programs built as one, by the program they share: each stays on one machine
 * @returns {ReturnType<typeof listsWith>[]} each shard's lists
 */
const dealRelated = ({ sections, links, cases, words }, tree, lanes, shared = []) => {
  const costs = costsOf(tree, lanes)
  const left = new Set(links)
  const items = sections.map((key) => sectionItem(key, left, costs))
  if (cases.length > 0) {
    items.push(listsWith({ cases, cost: costs.ofCases(cases) }))
  }
  for (const members of shared) {
    items.push(listsWith({ links: members, cost: SHARED_COST * costs.ofLinks(members) }))
    for (const name of members) {
      left.delete(name)
    }
  }
  items.push(...[...left].map((name) => listsWith({ links: [name], cost: costs.ofLinks([name]) })))
  return spread(items, words, costs.capacity)
}

/** The longest plan, in characters: `ci-gate` reads every job's outputs from one variable, which Linux caps at 128 KiB. */
const PLAN_LIMIT = 90_000

/**
 * Exact lists as `tests/run.js` arguments. Every case is `*`, whose names alone
 * would pass `PLAN_LIMIT`.
 *
 * @param {{sections: string[], links: string[], cases: string[]}} lists a shard's, or a whole `Selection`
 * @param {ReturnType<typeof readTree>} [tree] the checkout they were selected from
 * @returns {string} the arguments, separated by spaces; empty for empty lists
 */
export const exactArgs = ({ sections, links, cases }, tree = checkout) => {
  const lists = { sections, links, cases: cases.length === tree.cases.size ? ["*"] : cases }
  return Object.entries(EXACT_FLAGS)
    .filter(([list]) => lists[list].length > 0)
    .map(([list, flag]) => `${flag} ${lists[list].join(",")}`)
    .join(" ")
}

/**
 * What the `test` job runs: its shards, and for each, by its number (`s1`),
 * the arguments of its suite run (empty for none), the filters it runs one at
 * a time beside that, and the names of `NEEDS` ci.yml's steps go by. And the
 * sections the `quick` job runs before it: those of `QUICK` the change
 * selects, which no shard is dealt.
 *
 * @param {Selection} suite `decide`'s `suite`
 * @param {Record<string, boolean>} lanes `decide`'s `lanes`
 * @param {ReturnType<typeof readTree>} [tree] the checkout `suite` was selected from
 * @returns {{shards: number[], plan: Record<string, {args: string, words: string, needs: string[]}>, quick: string[]}} the plan
 */
export const planTests = (suite, lanes, tree = checkout) => {
  const plan = (shards) => ({
    shards: shards.map((_, i) => i + 1),
    plan: Object.fromEntries(shards.map((s, i) => [`s${i + 1}`, s])),
  })
  const whole = () => ({
    ...plan(
      Array.from({ length: SHARDS }, (_, i) => ({
        args: `--shard ${i + 1}/${SHARDS}`,
        words: "",
        needs: Object.keys(NEEDS).filter((n) => NEEDS[n].shard === i + 1),
      }))
    ),
    quick: QUICK,
  })
  if (suite.everything !== null) {
    return whole()
  }
  const quick = QUICK.filter((key) => suite.sections.includes(key))
  const dealt = plan(
    dealRelated(withoutSections(suite, quick), tree, lanes).map((lists) => ({
      args: exactArgs(lists, tree),
      words: lists.words.join(" "),
      needs: needsOf(lists.sections),
    }))
  )
  return JSON.stringify(dealt).length > PLAN_LIMIT ? whole() : { ...dealt, quick }
}

/** Where the `test` job has the files of `dealMoved`'s lists. */
const MOVED_DIR = "build/moved"

/** A shard's arguments read back into lists: the inverse of `exactArgs`. */
const listsOf = (args, tree) => {
  const words = args.split(" ")
  const [sections, links, cases] = ["sections", "links", "cases"].map((list) => {
    const at = words.indexOf(EXACT_FLAGS[list])
    return at < 0 ? [] : words[at + 1].split(",")
  })
  return { sections, links, cases: cases[0] === "*" ? [...tree.cases] : cases }
}

/**
 * Deals the shards again once the `moved` job knows which link programs
 * differ from the base's. The sections, golden cases and filters are the ones
 * `scope` chose, dealt afresh with the programs, so a shard's number here says
 * nothing of what `scope` gave it and ci.yml's steps go by this plan's `needs`.
 * The programs are the moved ones, whatever `scope` chose, those with no key,
 * and the sample a change to the loop over them runs. Of those with no key it
 * takes every one when the change is to `BUILT_WITH`, since nothing shows that
 * their output stayed, and only the ones `scope` chose otherwise. A plan of the
 * whole suite is dealt as exact lists, since `--shard` runs every program.
 *
 * @param {Record<string, {args: string, words: string, needs: string[]}>} plan `planTests`' `plan`
 * @param {{name: string, because: "output" | "link" | "no key"}[]} moved the programs that differ or have no key
 * @param {object} from what they are dealt by
 * @param {ReturnType<typeof readTree>} from.tree the checkout
 * @param {string[]} from.quick the sections the `quick` job runs
 * @param {Record<string, boolean>} from.lanes `decide`'s `lanes`
 * @param {Record<string, string[]>} from.groups the programs that may share one, by group
 * @param {number} from.least the fewest programs that share one
 * @param {boolean} [from.sample] `decide`'s `sample`
 * @param {boolean} [from.unkeyed] `decide`'s `unkeyed`, and true when absent
 * @returns {{shards: number[], plan: typeof plan, files: Record<string, string[]>, left: string[], sampled: string[]}}
 *   the new plan, the lists its arguments name by file, the programs with no key that do not run,
 *   and the ones of the sample that did not move
 */
export const dealMoved = (
  plan,
  moved,
  { tree, quick, lanes, groups, least, sample = false, unkeyed = true }
) => {
  const stray = moved.find(({ name }) => !tree.links.has(name))
  if (stray) {
    throw new Error(`the moved list names ${stray.name}, which is no link program`)
  }
  const whole = Object.values(plan).some(({ args }) => args.startsWith("--shard "))
  const given = Object.values(plan).map(({ args }) => listsOf(whole ? "" : args, tree))
  const listed = (list) => given.flatMap((shard) => shard[list])
  const sections = whole ? tree.sections.filter((key) => !quick.includes(key)) : listed("sections")
  const cases = whole ? [...tree.cases] : listed("cases")
  const chosen = new Set(listed("links"))
  const runs = moved.filter(
    ({ name, because }) => because !== "no key" || unkeyed || whole || chosen.has(name)
  )
  const sampled = sample ? linkSample(tree).filter((name) => !moved.some((m) => m.name === name)) : []
  // Only its link inputs moved, so the compiler's output is the base's and it may share a program.
  const share = new Set(runs.filter(({ because }) => because === "link").map(({ name }) => name))
  // A program that a section runs with is on that section's shard, not with its group.
  const taken = new Set(sections.flatMap((key) => SECTION_LINKS[key] ?? []))
  const shared = Object.values(groups)
    .map((members) => members.filter((name) => share.has(name) && !taken.has(name)))
    .filter((members) => members.length >= least)
  const dealt = dealRelated(
    {
      sections,
      cases,
      links: [...new Set([...runs.map(({ name }) => name), ...sampled])],
      words: Object.values(plan).flatMap(({ words }) => words.split(" ").filter(Boolean)),
    },
    tree,
    lanes,
    shared
  )
  const files = {}
  const next = {}
  for (const [i, { links, words, ...own }] of dealt.entries()) {
    const number = i + 1
    const everyCase = own.cases.length === tree.cases.size
    const args = [exactArgs({ ...own, links: [], cases: everyCase ? own.cases : [] }, tree)].filter(Boolean)
    for (const [flag, name, names] of [
      [EXACT_FLAGS.cases, `cases-${number}.txt`, everyCase ? [] : own.cases],
      [EXACT_FLAGS.links, `links-${number}.txt`, links],
      ["--share", `share-${number}.txt`, links.filter((link) => share.has(link))],
    ]) {
      if (names.length > 0) {
        args.push(`${flag} @${MOVED_DIR}/${name}`)
        files[name] = [...names].sort()
      }
    }
    next[`s${number}`] = { args: args.join(" "), words: words.join(" "), needs: needsOf(own.sections) }
  }
  return {
    shards: dealt.map((_, i) => i + 1),
    plan: next,
    files,
    left: moved.filter((m) => !runs.includes(m)).map((m) => m.name),
    sampled,
  }
}

/** A selection less some sections. */
const withoutSections = (suite, keys) => ({
  ...suite,
  sections: suite.sections.filter((key) => !keys.includes(key)),
})

/**
 * Whether a selection runs any section, program or case, not only filters.
 *
 * @param {Selection} suite `decide`'s `suite`
 * @returns {boolean} true when it runs one
 */
export const runsSuite = (suite) =>
  suite.everything !== null || [suite.sections, suite.links, suite.cases].some((l) => l.length > 0)

/** Whether a selection is the `FOCUS` filters alone. */
const focused = (suite) => suite.words.length > 0 && !runsSuite(suite)

/**
 * `suite` with one link program more when no shard would run and the `moved`
 * job may add the ones with no key: a matrix it adds shards to must not start
 * out empty. That job's list replaces the program, so it runs only when it
 * is on it.
 */
const withStandIn = ({ suite, compare, unkeyed }, lanes, tree) =>
  compare && unkeyed && planTests(suite, lanes, tree).shards.length === 0
    ? { ...suite, links: [[...tree.links].sort()[0]] }
    : suite

/**
 * What the `scope` job plans from a decision: the lanes as it writes them, the
 * suite it plans for, and that plan. Apart from {@link emit} so that the suite
 * can hold it to a checkout made for the question.
 *
 * @param {ReturnType<typeof decide>} decision the decision
 * @param {ReturnType<typeof readTree>} [tree] the checkout it was made on
 * @returns {{built: boolean, written: Record<string, boolean>, suite: Selection, planned: ReturnType<typeof planTests>}}
 *   `built` is whether a shard builds the programs `windows-native` runs
 */
export const planDecision = (decision, tree = checkout) => {
  const { lanes } = decision
  const built = decision.suite.everything !== null || decision.suite.sections.includes(WINDOWS_SECTION)
  const written = { ...lanes, windows: lanes.windows && built }
  const suite = withStandIn(decision, written, tree)
  return { built, written, suite, planned: planTests(suite, written, tree) }
}

/**
 * Writes the decision for the `scope` job, or prints it.
 *
 * @param {ReturnType<typeof decide>} result the decision
 * @returns {void}
 */
const emit = (decision) => {
  const { full, lanes, rows, deferred: deferredOff, runner, compare, sample, unkeyed, draft } = decision
  const { built, written, suite, planned } = planDecision(decision)
  const { shards, plan, quick } = planned
  const sharded = withoutSections(suite, quick)
  const { examples } = suite
  const off = Object.keys(lanes).filter((k) => !lanes[k] && !deferredOff.includes(k))
  const parts = []
  if (off.length > 0) {
    parts.push(`lanes off: ${off.join(", ")}; no changed path is one they are for`)
  }
  if (deferredOff.length > 0 || rows === "native") {
    parts.push(
      `deferred: ${[...deferredOff, ...(rows === "native" ? ["the other platforms' bootstrap, nish-cmp and nish-cmp elision rows"] : [])].join(", ")}; ${DEFERRED}`
    )
  }
  if (suite.everything === null && quick.length > 0) {
    parts.push(`the quick job runs ${quick.join(", ")}`)
  }
  if (suite.everything !== null && suite.everything !== full) {
    parts.push(`the test shards run the whole suite: ${suite.everything}`)
  } else if (focused(sharded)) {
    parts.push(`the test shards skip but for ${focusWords}`)
  } else if (!runsSuite(sharded)) {
    parts.push(
      quick.length > 0
        ? "the test shards skip: nothing else reads a changed path"
        : "the test shards skip: no row of tests/section-reads.json names a changed path"
    )
  } else if (suite.everything === null) {
    parts.push(`the test shards run only what reads a changed path: ${related(sharded)}`)
  }
  if (lanes.windows && !built) {
    parts.push("windows skips all the same: it runs the programs a shard of the suite builds")
  }
  // `full` alone is the reason when every lane runs; on a pull request that
  // still defers, the deferral is said too.
  let why = parts.length > 0 ? parts.join("; ") : "every lane reads a changed path"
  if (full !== null) {
    why = parts.length === 0 ? full : `${full}; ${parts.join("; ")}`
  }
  if (draft) {
    why = `the pull request is a draft, so only lint and the quick job (${quick.join(", ") || "no section"}) run; making it ready starts the rest`
  }
  const lines = [
    ...Object.entries(written).map(([k, v]) => `${k}=${v}`),
    `rows=${rows}`,
    `quick=${JSON.stringify(quick)}`,
    `shards=${JSON.stringify(shards)}`,
    `plan=${JSON.stringify(plan)}`,
    // A matrix the `moved` job adds shards to must not start out empty.
    `compare=${compare && shards.length > 0}`,
    `sample=${sample}`,
    `unkeyed=${unkeyed}`,
    `delegate=${delegateFlags(written, quick)}`,
    `delegate_ir=${delegateIr(planned)}`,
    `examples=${examples}`,
    `runner=${runner}`,
    `draft=${draft}`,
    `why=${why.replace(/[\r\n]+/g, " ")}`,
  ]
  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `${lines.join("\n")}\n`)
  }
  if (process.env.GITHUB_STEP_SUMMARY) {
    const table = Object.entries({ ...written, examples, runner }).map(
      ([k, v]) => `| ${k} | ${v ? "runs" : "skipped"} |`
    )
    const chosen = suite.why.slice(0, WHY_LINES).map((line) => `- ${line}`)
    if (suite.why.length > WHY_LINES) {
      chosen.push(`- and ${suite.why.length - WHY_LINES} more changed files`)
    }
    fs.appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      `### CI scope\n\n${why}\n\n| Lane | |\n| --- | --- |\n${table.join("\n")}\n\nQuick sections: ${quick.join(", ") || "none"}\n\nTest shards: ${shards.join(", ") || "none"}\n\n${chosen.length > 0 ? `What each changed file runs:\n\n${chosen.join("\n")}\n\n` : ""}Seed rows: ${rows}\n\nTo run every job, add the ci:full label to the pull request, or set the NISH_CI_SCOPE repository variable to full, and use Re-run all jobs (re-running only the failed jobs does not repeat this one).\n`
    )
  }
  console.log(lines.join("\n"))
}

/**
 * What the `moved` job's last step writes: `dealMoved`'s plan as outputs, the
 * lists its arguments name as files beside the comparison, and the counts in
 * the step summary. `drop` and `more` are the shards to take from `scope`'s
 * and to add to them, as the matrix's `exclude` and `include`.
 *
 * @param {string} file what `tests/output-key.js` wrote: the programs that moved, and why
 * @param {Record<string, string>} scope the `scope` job's outputs
 */
const emitMoved = async (file, scope) => {
  // Loaded here because `ci-gate` checks out this script without it.
  const { readGroups, SHARE_MIN } = await import("../tests/link-groups.js")
  const { programs, moved } = JSON.parse(fs.readFileSync(file, "utf8"))
  const plan = JSON.parse(scope.plan)
  const before = JSON.parse(scope.shards)
  const quick = JSON.parse(scope.quick)
  const lanes = Object.fromEntries(Object.entries(scope).map(([name, value]) => [name, value !== "false"]))
  // Anything but a plain no runs them all, a missing output included.
  const unkeyed = scope.unkeyed !== "false"
  const dealt = dealMoved(plan, moved, {
    tree: readTree(root),
    quick,
    lanes,
    groups: readGroups(),
    least: SHARE_MIN,
    sample: scope.sample === "true",
    unkeyed,
  })
  for (const [name, names] of Object.entries(dealt.files)) {
    fs.writeFileSync(path.join(path.dirname(file), name), `${names.join("\n")}\n`)
  }
  const { shards } = dealt
  const lines = [
    `shards=${JSON.stringify(shards)}`,
    `plan=${JSON.stringify(dealt.plan)}`,
    `drop=${JSON.stringify(before.filter((n) => !shards.includes(n)).map((shard) => ({ shard })))}`,
    `more=${JSON.stringify(shards.filter((n) => !before.includes(n)).map((shard) => ({ os: "ubuntu-latest", shard })))}`,
  ]
  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `${lines.join("\n")}\n`)
  }
  const count = (because) => moved.filter((m) => m.because === because).length
  const summary = [
    "### Link programs that moved",
    "",
    `${programs} compared with the base commit's: ${moved.length - dealt.left.length} for the test shards to run, ` +
      `${programs - moved.length - dealt.sampled.length} skipped because their key is the base's, ` +
      `${dealt.left.length} skipped with no key because no changed path selects them.`,
    ...(dealt.sampled.length > 0
      ? [`${dealt.sampled.length} more run as the sample a change to ${LINK_AREA} takes.`]
      : []),
    "",
    "| Why it may run | Programs |",
    "| --- | --- |",
    `| the compiler's output moved | ${count("output")} |`,
    `| only what it links or reads moved | ${count("link")} |`,
    `| no key${unkeyed ? "" : ", so only where a changed path selects it"} | ${count("no key")} |`,
    "",
    `Test shards: ${shards.join(", ") || "none"}`,
  ]
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summary.join("\n")}\n`)
  }
  console.log([...lines, ...summary].join("\n"))
}

/** How many changed files the step summary explains. */
const WHY_LINES = 60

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
    if (bad.includes(DRAFT_GATE)) {
      const title =
        bad.length === 1 ? "This is a draft and its cheap jobs are green" : "This is a draft and a job failed"
      const advice = draftAdvice(env.GITHUB_REPOSITORY ?? "", env.GITHUB_REF ?? "")
      // The annotation is what the check run's own page and the API show.
      const said = bad.length === 1 ? advice : `first fix ${bad.slice(0, -1).join("; ")}. Then: ${advice}`
      console.log(`::error title=${title}::${said}`)
      if (env.GITHUB_STEP_SUMMARY) {
        fs.appendFileSync(env.GITHUB_STEP_SUMMARY, `### ${title}\n\n${said}\n`)
      }
    }
    let verdict = "ci-gate: FAILED"
    if (bad.length === 0) {
      verdict = "ci-gate: every selected job succeeded and every other was skipped"
    } else if (bad.join() === DRAFT_GATE) {
      verdict = "ci-gate: red because this is a draft, and for no other reason"
    }
    console.log(verdict)
    process.exitCode = bad.length === 0 ? 0 : 1
    return
  }
  if (args[0] === "--moved") {
    await emitMoved(args[1], JSON.parse(env.SCOPE ?? ""))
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
    // A list given by hand is nobody's draft, whatever run it is asked in.
    emit(decide({ ...base, event: base.event || "pull_request", files }))
    return
  }
  let fetched = { files: null, truncated: false }
  if (SCOPED_EVENTS.has(base.event)) {
    try {
      const repo = env.GITHUB_REPOSITORY ?? ""
      const event = payloadPull(env.GITHUB_EVENT_PATH)
      const pr = env.PR_NUMBER || String(event?.number ?? "")
      const token = env.GITHUB_TOKEN ?? ""
      base.labels = [...base.labels, ...(await fetchLabels(repo, pr, token))]
      fetched = await fetchFiles(repo, pr, token)
      const paths = fetched.files.flatMap((f) => [f.path, f.previous].filter(Boolean))
      if (paths.some(editsJobs)) {
        fetched.jobs = await fetchJobs({ repo, sha: env.GITHUB_SHA ?? "", token, paths })
      }
      // Last, so that a run that could not read the change is no draft's.
      if (event?.draft === true) {
        fetched.draft = isDraft(
          event,
          await (await readRepo({ repo, token, get: fetch }, `pulls/${pr}`)).json()
        )
      }
    } catch (err) {
      fetched = { files: null, truncated: false }
      console.error(`ci-scope: ${err.message}; every lane runs`)
    }
  }
  emit(decide({ ...base, ...fetched }))
}

/**
 * The pull request in the event payload the runner wrote, so a step needs no
 * `${{ github.event... }}` of its own; undefined when there is none.
 *
 * @param {string | undefined} file GITHUB_EVENT_PATH
 * @returns {{number?: number, draft?: boolean} | undefined} the pull request
 */
const payloadPull = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file ?? "", "utf8"))?.pull_request
  } catch {
    return undefined
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    // Unreachable unless emit itself fails; say so and let the job go red.
    console.error(err)
    process.exitCode = 1
  })
}
