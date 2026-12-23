---
name: WP78 — linking a Nish program for another target, and a recipe for releasing one
overview: Before S1, nish --link built only for the machine it ran on; S1 (merged in #3056) passes --target and a sysroot through scripts/build.sh for the other Linux architecture. A macOS host still links only its own architecture. Pass the target through to the runtime and the link with a sysroot (S1 for Linux to Linux, S2 for the other macOS architecture on a macOS host), refuse what cannot work with a clear error, and document a four-platform release workflow for a Nish program (S3); a macOS binary is built on a macOS host, by the owner's decision.
priority: 150
labels: [ready]
issue: 2089
stages:
  - id: s1-linux-cross
    title: WP78 S1 — nish --link --target for the other Linux architecture, with a sysroot
    goal: On a Linux host, nish --link --target aarch64-unknown-linux-gnu (or x86_64 from aarch64) with a glibc sysroot compiles the runtime and SQLite for that triple, links with lld, and the binary runs under qemu-user with the same output as a native build; a cross link without a sysroot or lld is a usage error naming what is missing.
    verification: node tests/run.js cross_link && node tests/run.js link && node tests/run.js wasi && node tests/run.js performance && node scripts/gen-diagnostic-codes.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 2090
    todos:
      - id: s1-build-sh
        content: Add --target and --sysroot to scripts/build.sh, passing --target= and --sysroot= to every clang compile and link, and requiring lld for a foreign Linux triple — see WP78 S1
        status: done
      - id: s1-compile
        content: Pass a non-host --target from src/compile.ts to build.sh with the sysroot from NISH_SYSROOT, and refuse a foreign triple with no sysroot under a new usage diagnostic — see WP78 S1
        status: done
      - id: s1-cache
        content: Add the triple and sysroot to the runtime and SQLite object cache key in src/compile.ts so a cross build never links host objects — see WP78 S1
        status: done
      - id: s1-refusals
        content: Refuse --link with a darwin triple on a Linux host and a Linux triple on a macOS host until S2 and S3 say otherwise, and keep the existing --cpu and --sandbox refusals — see WP78 S1
        status: done
      - id: s1-tests
        content: Add a tests/run.js cross_link section that builds an aarch64 program against the Debian arm64 cross sysroot, runs it under qemu-aarch64, and compares stdout with a native build, plus a tests/link negative per refusal — see WP78 S1
        status: done
      - id: s1-docs
        content: Document cross linking in docs/guide/using-nish/cli.md and a new docs/guide/using-nish/cross-compiling.md routed in scalar.config.json, and regenerate docs/reference/diagnostics — see WP78 S1
        status: done
  - id: s2-macos-arch
    title: WP78 S2 — the other macOS architecture on a macOS host
    goal: On a macOS host, nish --link --target x86_64-apple-darwin or aarch64-apple-darwin builds a Mach-O binary for that architecture against the SDK xcrun reports, with the runtime's CPU-feature kernels compiled for it.
    verification: node tests/run.js cross_link && node tests/run.js link && node tests/run.js ci-scope && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 2091
    todos:
      - id: s2-sdk
        content: Resolve the SDK with xcrun --show-sdk-path in scripts/build.sh for a darwin triple and pass --target= and -isysroot to every compile and the ld64 link — see WP78 S2
        status: pending
      - id: s2-kernels
        content: Check that runtime-sha256.c, runtime-aes.c, runtime-checksum.c and runtime-chacha20.c pick their kernels from the target, not the host, and fix any host test — see WP78 S2
        status: pending
      - id: s2-tests
        content: Add a cross_link case for the macOS lane that builds x86_64 on arm64 and checks the architecture by lipo -verify_arch's exit status — see WP78 S2
        status: pending
      - id: s2-lane
        content: Add a cross-macos job to ci.yml that runs the cross_link section on macos-latest, with its lane in scripts/ci-scope.mjs, a per-command ci-scope test and its docs/wp10-ci.md entry — see WP78 S2
        status: pending
  - id: s3-release-recipe
    title: WP78 S3 — a four-platform release recipe for a Nish program
    goal: Linking for macOS from Linux stays refused with a diagnostic that points to a macOS runner, and docs/guide/using-nish/releasing-binaries.md gives a working GitHub Actions workflow that builds a Nish program for the four prebuilt platforms, checksums and attests the archives, exercised by a CI check on a sample program.
    verification: node tests/run.js cross_link && node tests/run.js link && node tests/run.js diagnostics && node tests/run.js ci-scope && node scripts/gen-reference.mjs --check && node scripts/gen-diagnostic-codes.mjs --check && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs
    issue: 2092
    todos:
      - id: s3-refusal-wording
        content: Make the darwin-triple-on-Linux refusal from S1 say that macOS binaries are built on a macOS host and name the guide page — see WP78 S3
        status: pending
      - id: s3-refusal-cases
        content: Let a tests/link case expect exit status 2, add the negatives S1 left out for NL3066 and NL3068, and keep NL3065 and NL3067 in cross_link where the link harness cannot provoke them — see WP78 S3
        status: pending
      - id: s3-guide
        content: Write docs/guide/using-nish/releasing-binaries.md with a Linux job for both Linux targets and a macOS job for both Mach-O targets, sha256 sums and gh attestation, routed in scalar.config.json — see WP78 S3
        status: pending
      - id: s3-check
        content: Add an examples/ program built by the recipe's commands in an existing scoped CI lane, proving each archive runs on its runner by exit status — see WP78 S3
        status: pending
---

# WP78 — linking a Nish program for another target, and a recipe for releasing one

## Context

**S1 has landed** (#3056, closing #2090): `scripts/build.sh` takes `--target` and `--sysroot`, `src/compile.ts` reads `NISH_SYSROOT`, the refusals are NL3065 (a Linux triple off Linux), NL3066 (no sysroot), NL3067 (no `ld.lld`) and NL3068 (a macOS triple off macOS), and `tests/run.js`'s `cross_link` section checks them. The bullets below describe the state before S1, and their line numbers are from then. A darwin triple on a Darwin host still takes the native link (`crossLinkFor` in src/compile.ts), which is what S2 changes.

`nish --link` hands the IR to `bash scripts/build.sh` (src/compile.ts:3023), which runs `$CC` (default `clang`) with "our IR is target-neutral; clang fills the triple in" (build.sh:444):

- **The host decides everything.** `uname -s` chooses ld64 on Darwin or lld/GNU ld on Linux (build.sh:455, 480–490). There is no `-target` and no `--sysroot` on any line.
- **`--target <triple>` only stamps the IR** (src/compile.ts:967–985; [`src/codegen/target.ts`](../../src/codegen/target.ts):45–52 lists the four native triples and two wasm ones). [The CLI guide](../../docs/guide/using-nish/cli.md) says "`--link` does not need it". Linking a foreign triple is neither refused nor supported. It runs the host toolchain against foreign IR.
- **The runtime is compiled from source** per recipe and cached (`--runtime-objects` / `--runtime-from`, build.sh:145; cache key at compile.ts:3185–3300 holds the recipe and `cc --version`, not a triple).
- **The one cross-link precedent** is the WASI profile: `WASI_SYSROOT` and `wasm-ld` found through `$CC -print-prog-name` (build.sh:1183–1211).
- **Nish's own releases** use a native runner per platform, "nothing cross-compiled" ([`docs/wp12-release.md`](../../docs/wp12-release.md):204), because bootstrap needs stage1 to run. That reason applies to the compiler, not to a user's program.

A generated CLI is shipped as one binary per platform. Today its author needs four runners for four archives. With S1 and S2, two runners (one Linux, one macOS) produce all four.

S2 needs S1's build.sh flags. S3's guide uses whatever S1 and S2 deliver.

## Approach

- **Sysroot-driven, like WASI.** The caller supplies the target's libc headers and libraries (`NISH_SYSROOT`, or `--sysroot` to build.sh); Nish ships none. Debian and Ubuntu package them (`crossbuild-essential-arm64` and `-amd64` install `/usr/aarch64-linux-gnu` and `/usr/x86_64-linux-gnu`).
- **lld is required for a cross link**, where it is optional for a native one, because GNU ld is per-target.
- **Refuse, don't guess.** Every pairing this plan does not support is a usage error (exit 2) with a code from `src/diagnostics/codes.ts`, its `tests/link` negative and its page under `docs/reference/diagnostics/`.
- **This is a `src/` change.** It runs `node tests/run.js wasi` and `node tests/run.js performance` and stays inside the rolling freeze: `src/` uses no construct or builtin the seed lacks.

**Shared (append-only):** `tests/run.js`, `docs/wp10-ci.md`. The one edit inside existing `tests/run.js` code is S3's change to the `tests/link` harness, described there.

**Order.** S2, then S3. Both edit `src/compile.ts` and `.github/workflows/ci.yml`, and S3's recipe needs S2's macOS link, so they never run together. `.github/` has a code owner, so each pull request waits for the owner's merge.

## Acceptance criteria

Derived from the stage goals and the owner's note on #2089.

1. On an arm64 macOS host, `nish --link --target x86_64-apple-darwin` builds a program, its runtime and SQLite into a binary for which `lipo -verify_arch x86_64` exits 0, and a CI job on `macos-latest` shows it.
2. A `--link` without `--target`, or for the host's own triple, runs the same compiler and linker commands as before this plan.
3. Each of the four CPU-feature runtime files picks its kernels from the target's predefined macros, so an x86_64 macOS build made on arm64 holds no ARM kernel.
4. On Linux, `--link --target` with either macOS triple is refused with NL3068, and the message says macOS binaries are built on a macOS host and names the release guide page.
5. NL3066 and NL3068 each have a `tests/link` negative with an `expected.err` that also checks exit status 2, and NL3065 and NL3067 are each provoked by the `cross_link` section.
6. The user guide has a routed page, `releasing-binaries.md`, whose workflow builds the four platforms on two runners, writes sha256 sums and attests the archives, and which states the glibc floor and the `lipo -create` command for a universal binary.
7. CI builds a sample program from `examples/` with that page's commands. Every archive its runner can execute exits 0, and the x86_64 Mach-O one is checked with `lipo`.

## WP78 S1 — nish --link --target for the other Linux architecture, with a sysroot

- `scripts/build.sh` gains `--target <triple>` and `--sysroot <dir>`. When given, every `$CC -c` and the link get `--target=<triple>` and `--sysroot=<dir>`, plus `-fuse-ld=lld`, which is required: no `ld.lld` is a usage error. The runtime objects and SQLite are compiled the same way.
- `src/compile.ts` passes a non-host `--target` through, with the sysroot from `NISH_SYSROOT`. A foreign Linux triple without a sysroot is a new usage diagnostic naming `NISH_SYSROOT`.
- The runtime cache key (compile.ts:3185–3300) gains the triple and the sysroot path, so a cross build never picks up host objects.
- **Refused:** a darwin triple on a Linux host (permanently, by the owner's decision in S3) and a Linux triple on a macOS host (for now; it can follow S1 once it is proven on Linux). The existing refusals stay: `--cpu x86-64-v3` with a non-x86-64 target (compile.ts:1281), `--sandbox` with darwin (compile.ts:1405).
- Tests: a `cross_link` section in `tests/run.js`. On an x86_64 Linux runner with `crossbuild-essential-arm64` and `qemu-user`, it builds a program that prints, reads a file and uses SQLite for `aarch64-unknown-linux-gnu`, runs it with `qemu-aarch64 -L /usr/aarch64-linux-gnu`, and compares stdout and exit status with the native build. Skipping when the sysroot or qemu is absent prints a SKIP line, and CI installs both so it never skips there. One `tests/link` negative per new refusal.
- Docs: the `--target` entry in [`docs/guide/using-nish/cli.md`](../../docs/guide/using-nish/cli.md) and a new `docs/guide/using-nish/cross-compiling.md`, routed in `scalar.config.json`.

## WP78 S2 — the other macOS architecture on a macOS host

**Owns:** `scripts/build.sh`, `src/compile.ts`, `runtime/runtime-sha256.c`, `runtime/runtime-aes.c`, `runtime/runtime-checksum.c`, `runtime/runtime-chacha20.c`, `.github/workflows/ci.yml`, `scripts/ci-scope.mjs`, `docs/guide/using-nish/cross-compiling.md`

- `crossLinkFor` in `src/compile.ts` answers a native link for any darwin triple on a Darwin host today. It passes the other architecture's triple to `scripts/build.sh`, and the triple goes into the runtime and SQLite cache key as S1's does.
- For a darwin triple on a Darwin host, `scripts/build.sh` takes the SDK from `xcrun --show-sdk-path` and passes `--target=<triple>` and `-isysroot <sdk>` to every compile and to the ld64 link. One SDK holds both architectures, so no download is needed.
- The CPU-feature runtime files (`runtime-sha256.c`, `runtime-aes.c`, `runtime-checksum.c`, `runtime-chacha20.c`) must choose their kernels by the target's predefined macros, not a host probe. Read each one and fix any that decides by the host.
- **The CI lane.** No macOS job runs `cross_link` today: the `test` job's macOS rows are off, and `sha256-macos`, `ref32-macos` and `gfx-macos` each run another section. S2 adds a `cross-macos` job on `macos-latest` with `sha256-macos`'s setup steps, running `node tests/run.js cross_link` and failing on a SKIP of the Mach-O case. Its lane in `scripts/ci-scope.mjs` copies the shape of `ref32_macos`, and its `pullRequestPaths` name every file S2 owns that the build reads, so S2's own pull request runs it.
- Tests: in that job, build for `x86_64-apple-darwin` on `macos-latest` (arm64) and check the result with `lipo -verify_arch x86_64` by exit status. Running it needs Rosetta, which the runner may lack, so the test only checks the binary.
- Universal binaries (`lipo -create`) are documented in the guide as one command over the two builds, not a Nish flag.

## WP78 S3 — a four-platform release recipe for a Nish program

**Owns:** `src/compile.ts`, `tests/link/cross_*/**`, `tests/run.js` (the `tests/link` harness), `tests/wordings/nl3068_cross_darwin.*`, `tests/wordings/unreachable.txt`, `docs/guide/using-nish/releasing-binaries.md`, `docs/guide/using-nish/cross-compiling.md`, `examples/release-binaries/**`, `scalar.config.json`, `.github/workflows/ci.yml`, `scripts/ci-scope.mjs`

### S1's missing negatives

S1 checks NL3066 and NL3068 in `tests/wordings/` (`nl3066_cross_no_sysroot`, `nl3068_cross_darwin`) and all four refusals in `cross_link`, but it landed without the `tests/link` negatives the owner's note on #2089 asks for.

- **The harness needs one change first.** A `tests/link` case with an `expected.err` passes only when the compiler exits 1, and these refusals are usage errors that exit 2. S3 adds an optional `expected.status` file beside `expected.err` (default 1) and documents it in the harness's header comment. The change is shown by the new cases failing without it.
- `tests/link` always passes `--link`, so on a Linux host an `args` file reaches NL3068 with either darwin triple, and NL3066 with the other Linux triple. The NL3066 case names one triple, so it holds only on a host of the other architecture with `NISH_SYSROOT` unset. The harness clears that variable for the case and skips it, with a SKIP line, where the triple is the host's own.
- NL3065 (needs a macOS host) and NL3067 (needs a `PATH` without `ld.lld`) stay in `cross_link`, as `tests/wordings/unreachable.txt` says.

### Decided: no Linux-to-macOS linking

Apple's SDK licence permits its use only on Apple-branded hardware, so Nish does not tell users to fetch an SDK onto Linux. The owner has decided that macOS binaries are built on a macOS runner, which with S2 covers both macOS architectures. S1's refusal of a darwin triple on a Linux host stays, and its message points to the guide page below.

The recipe, `docs/guide/using-nish/releasing-binaries.md` (routed in `scalar.config.json`):

- A GitHub Actions workflow: a Linux job building x86_64 and aarch64 (S1) and a macOS job building both Mach-O architectures (S2). Each job archives the binary, writes `sha256` sums, and runs `actions/attest-build-provenance`, the way Nish's own `release.yml` does.
- A note on glibc: a binary linked on `ubuntu-latest` needs that glibc or newer at run time. A musl or static target is out of scope here.
- A CI check builds a small `examples/` program with the recipe's exact commands in the lanes that already link across targets (the `test` shard running `cross_link` on Linux, S2's `cross-macos` job on macOS), and proves each archive its runner can execute runs by exit status. The x86_64 Mach-O archive is checked with `lipo`, because the arm64 runner may lack Rosetta.

## Out of scope

- Windows targets (WP79).
- musl or fully static Linux binaries (a new triple in `src/codegen/target.ts`, its own plan).
- Shipping sysroots or SDKs with Nish.
- Cross-building the compiler itself. Its release chain stays native per platform.

## Tests

| Stage | Cases | Mirror |
| --- | --- | --- |
| S1 | aarch64 build run under qemu matches native output; SQLite program; each refusal | the `wasi` section of `tests/run.js` (sysroot discovery and SKIP lines) |
| S2 | x86_64 Mach-O built on arm64, checked by `lipo -verify_arch`, in a `cross-macos` job; a `ci-scope` test of its lane | the `sha256-macos` job and the `ref32_macos` lane |
| S3 | `tests/link` negatives for NL3066 and NL3068; the recipe's commands on an `examples/` program, each archive run by exit status | `.github/workflows/release.yml`'s staging steps |

## Verification

Per stage, its `verification:` line, plus CLAUDE.md's definition of done: `npm run check`, `npm run lint`, `npm run lint:dead`, `node docs/check-links.mjs`, `node scripts/gen-diagnostic-codes.mjs --check` for a new code, `node tests/run.js wasi` (with `WASI_SYSROOT=/usr`) and `node tests/run.js performance` for the `src/` change, the goldens regenerated with `node tests/self/goldens.js --update`, a `ci-scope` per-command test for any lane whose commands change, and every CI test shard green on the PR head.
