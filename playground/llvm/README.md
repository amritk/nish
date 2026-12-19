# The playground's own LLVM

The playground compiles a program in the browser in two steps. Nish writes LLVM
IR, then clang's code generator turns it into an object and wasm-ld links it.
Version 1 of the page downloads YoWASP's prebuilt
[`@yowasp/clang`](https://www.npmjs.com/package/@yowasp/clang) for that second
step. YoWASP's build is a general-purpose toolchain: it has every target LLVM
ships and several tools in one multicall module, and the page uses none of
them but WebAssembly.

[`build.sh`](build.sh) builds our replacement: clang and wasm-ld as two
`wasm32-wasip1` modules, with only the WebAssembly target. It builds them at
`-Oz` without assertions, and leaves out the llvm-driver, other tools, runtimes
and headers. Then it measures both builds the same way.

## Pins

| What | Pin |
| --- | --- |
| LLVM release | `llvmorg-22.1.0`, commit `4434dabb69916856b824f68a64b029c67175e532` |
| WASI host patch | [YoWASP/llvm-project](https://github.com/YoWASP/llvm-project) `97196c8eeb1d495fa43bb8af2fb26af5ef5b89fb`, whose parent the script checks is the release commit |
| wasi-sdk | 35 (`wasi-sdk-35.0-x86_64-linux`), sha256 `92848e3c1e3ba924d88489232ab916af7e7ff143ae9dd5f0e437ee0ba4e88d72` |
| Baseline | `@yowasp/clang@22.0.0-git20695-13`, tarball sha1 `2c9ae59d1dec89860b6d4bf221e8964f21354d24` |

Upstream LLVM does not build for a WASI host. YoWASP's fork carries one patch
on the release, "Conditionalize use of POSIX features missing on
WASI/WebAssembly.", so the source is that commit. The script refuses the commit
unless its parent is the release commit, and checks that upstream's
`llvmorg-22.1.0` tag names that commit too.

`node tests/run.js playground-llvm` checks that the script names one LLVM
release and gives every cmake configure `LLVM_TARGETS_TO_BUILD=WebAssembly`.
It also checks that the workflow runs only by hand, and runs each of these
checks against a mutant that drops its guard.

## Running it

In CI, run the **playground-llvm** workflow
([`.github/workflows/playground-llvm.yml`](../../.github/workflows/playground-llvm.yml))
from the Actions tab. It runs only by hand (`workflow_dispatch`), takes a few
hours, writes `sizes.md` to the run's summary, and uploads the `playground-llvm`
artifact.

Locally, on x86-64 Linux with git, curl, cmake, ninja, a host C++ compiler,
gzip and npm:

```sh
bash playground/llvm/build.sh [WORK_DIR]   # WORK_DIR defaults to build/playground-llvm
```

Both write the same four files in `WORK_DIR/out`:

| File | What it is |
| --- | --- |
| `clang.wasm` | clang; the page runs only its `-cc1` code generator |
| `wasm-ld.wasm` | lld, which takes the wasm-ld flavour from the name it is run under |
| `sizes.json` | the pins, the build time, and each file's raw and `gzip -9` size for both builds |
| `sizes.md` | the same sizes as a table, with ours as a share of YoWASP's |

The npm tarball is downloaded only to measure its four `llvm.core*.wasm`
files: nothing from it runs.

## Sizes

**Unmeasured.** No run of the workflow has been recorded yet. Once the owner
runs it, its `sizes.md` goes here with the run's commit, and the swap stage
(S6's `s6-swap`, not in this change) uses it.

| Build | Raw bytes | `gzip -9` bytes |
| --- | --- | --- |
| Ours: `clang.wasm` + `wasm-ld.wasm` | unmeasured | unmeasured |
| YoWASP `@yowasp/clang@22.0.0-git20695-13`, `llvm.core*.wasm` | 74511495 | 22516228 |

The YoWASP row was measured from the pinned tarball with the script's own
`measure` step. Its `llvm.core.wasm` alone is 74467624 bytes, 22500583 gzipped.

The two builds are not the same LLVM. YoWASP's package is a 22.0.0 git snapshot
with several tools in one module; ours is the 22.1.0 release with only clang and
lld. The page downloads all of YoWASP's module, so the comparison is between
what each page would download, not between equal sets of tools.

## Licence

`build.sh` is adapted from [YoWASP/clang](https://github.com/YoWASP/clang)'s
`build.sh` at commit `944dd7c774954180e621cc8e12984023a7f8bcbe`, under the
Apache License, Version 2.0. Its licence text is in
[`LICENSE-yowasp-clang.txt`](LICENSE-yowasp-clang.txt), and the script's header
says what changed. The `THIRD_PARTY_NOTICES.md` row for it is outside this
directory and is left to the stage that ships the page.
