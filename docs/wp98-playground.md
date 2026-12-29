# WP98: the playground

The playground is a page where someone types a Nish program, presses Run and
sees what `nish run` prints, with nothing to install. It runs the native
wasm32 route: the compiler (itself wasm) writes LLVM IR, LLVM and `wasm-ld`
(also wasm) build a wasm32 program from it, and a worker runs that program
under [`web/wasi.mjs`](../web/wasi.mjs). The plan is
[`.claude/plans/wp98-playground.plan.md`](../.claude/plans/wp98-playground.plan.md);
its issue is [#2782](https://github.com/amritk/nish/issues/2782), and the
feature run that builds it is tracked in
[#3444](https://github.com/amritk/nish/issues/3444).

## S1: LLVM in the browser, measured

**Outcome: YoWASP ships v1.** `@yowasp/clang` 22.0.0-git20695-13 (clang
22.1.6, an assertions build) read the wasm32 IR of all three programs below
with no error and no warning other than the one `nish` already silences
(`-Woverride-module`). It built them with the playground's two commands, and
each module printed the same stdout and exited with the same status as
`build/nish --profile wasi`'s build. Nish's typed-pointer IR (`double*`,
`i8*`) parses as opaque pointers, so no `src/` change is needed for LLVM 22. S6 (our
own WebAssembly-only LLVM) stays the follow-up for size, not a blocker.

Every figure in this section was measured at commit `857ba2b8` (`nish
0.72.0` from `npm run build`), with `@yowasp/clang` 22.0.0-git20695-13
pinned in a scratch directory outside the repo, under Node v22.23.5, on
`Intel(R) Xeon(R) Processor @ 2.30GHz` (4 cores). The harness is in
[the appendix](#the-harness).

### The programs and their IR

| Program | Why | Flags | IR |
| --- | --- | --- | --- |
| `examples/merge-patch.ts` | `nish/json`, `json-typed`, `json-tokenizer` | | 5 modules, 1,017,146 bytes |
| `examples/wordcount.ts` | the global `Map`, `nish/map`'s `getOrInsert` and `reserve` | | 112,711 bytes |
| `tests/differential/corpus/f64_libm.ts` | `sin`, `cos`, `exp`, `log`, `pow` on f64 | `--number-mode f64` (its `.args`) | 17,838 bytes |

Each program's IR was written with `build/nish <prog> --target wasm32-wasi
--allow-panics -o <file>.ll` (`-o <dir>/` for merge-patch, which writes one
`.ll` per module). It is the IR `--profile wasi` links byte for byte except
for two header lines: `--target` writes `target datalayout` and `target
triple = "wasm32-wasi"`, and `--profile wasi` leaves both to clang's
`--target`. That holds for every module of all three programs (`diff` shows
those two lines and nothing else).

### The two commands

The playground builds a program with the two commands `nish --profile wasi`
runs (captured with a `CC` wrapper), the runtime compiled once ahead of time:

```sh
clang -Wno-override-module --target=wasm32-wasip1 -Oz -DNDEBUG -ffp-contract=off \
  -ffunction-sections -fdata-sections -c main.ll
wasm-ld -m wasm32 /usr/lib/wasm32-wasip1/crt1-command.o --gc-sections --strip-all \
  main.o <18 runtime objects> -L/usr/lib/wasm32-wasip1 -lc \
  /usr/lib/wasm32-unknown-wasip1/libclang_rt.builtins.a -o out.wasm
```

The paths are YoWASP's: it mounts its sysroot at `/usr`, with wasi-libc under
`lib/wasm32-wasip1/` and compiler-rt under `lib/wasm32-unknown-wasip1/`. Two
differences from the system toolchain follow from that:

- **Use `wasm32-wasip1`, not `wasm32-wasi`, as the target.** With
  `--target=wasm32-wasi`, YoWASP's `clang -c` works (it warns
  `-Woverride-module`, which the flag above silences), but a driver link
  looks for `crt1.o`, `-lc` and `/usr/lib/wasm32-unknown-wasi/libclang_rt.builtins.a`
  and fails on all three: the sysroot has only the `wasip1` directories.
  With `--target=wasm32-wasip1`, a one-call driver link of `main.ll` and the
  runtime objects works too, and gives the same 24,526-byte module for
  wordcount as the two commands.
- **The runtime is the 18 files `nish --profile wasi` compiles**:
  `runtime.c`, `runtime-text.c`, `-os`, `-parallel`, `-cross`, `-host`, `-net`,
  `-uring`, `-simd`, `-aes`, `-sha256`, `-chacha20`, `-checksum`, `-term`,
  `-bytes`, `-sandbox`, `-shm` and `-region`. YoWASP's clang compiles them
  with the flags above (`-c`, no `-Wno-override-module`) with no warning, in
  2.2 s in one call.

### Parity with `nish --profile wasi`

Each linked module ran under `web/wasi.mjs` (`WasiHost`, no arguments, no
files). The reference is `WASI_SYSROOT=/usr build/nish <prog> --profile wasi
--allow-panics --link <out>.wasm`, built with the system's clang 18.1.3,
LLD 18.1.3 and Ubuntu's `wasi-libc` and `libclang-rt-18-dev-wasm32`, the
packages CI installs.

| Program | Reference: exit, stdout | YoWASP: exit, stdout | Reference module | YoWASP module |
| --- | --- | --- | --- | --- |
| merge-patch | 0, 770 bytes, `8440ddfb8a8bda63` | 0, same sha-256 | 39,457 bytes | 38,657 bytes |
| wordcount | 0, 192 bytes, `bb1b188edd3fa3bd` | 0, same sha-256 | 24,261 bytes | 24,526 bytes |
| f64_libm | 0, 3,248 bytes, `91a60ec59cd17007` | 0, same sha-256 | 51,873 bytes | 50,547 bytes |

The stdout column gives the first 16 hex digits of its sha-256. The modules
differ in bytes, as the plan expects: LLVM 22 and YoWASP's wasi-libc against
LLVM 18 and Ubuntu's. f64_libm prints 3,248 bytes of `sin`, `cos`, `exp`,
`log` and `pow` results, and they match to the bit: both builds take their
maths from wasi-libc's libm. Each YoWASP process builds its program twice,
and the two modules were the same bytes in every round.

### Download

What a page fetches for YoWASP, per file of the package. Gzipped is
`gzip -9` of the file.

| File | Raw | Gzipped |
| --- | ---: | ---: |
| `gen/llvm.core.wasm` | 74,467,624 | 22,500,583 |
| `gen/llvm-resources.tar` (the sysroot) | 29,634,560 | 4,246,570 |
| `gen/bundle.js` | 253,926 | 24,884 |
| `gen/llvm.core2.wasm` | 37,626 | 13,556 |
| `gen/llvm.core3.wasm` | 5,458 | 1,606 |
| `gen/llvm.core4.wasm` | 787 | 483 |
| **Total** | **104,399,981** | **26,787,682** |

The link reads three files of the sysroot. Most of the tar is C and C++
headers (21.3 MB raw) and libc++, which compiling IR never opens:

| Link input | Raw | Gzipped |
| --- | ---: | ---: |
| `lib/wasm32-wasip1/libc.a` | 1,051,228 | 378,493 |
| `lib/wasm32-unknown-wasip1/libclang_rt.builtins.a` | 203,902 | 53,167 |
| `lib/wasm32-wasip1/crt1-command.o` | 788 | 587 |
| The 18 runtime objects (YoWASP clang, one `tar`) | 112,622 | 27,912 |

So a page that repacks the sysroot down to these three files fetches about
0.43 MB gzipped instead of 4.25 MB. That repack is for S2 to try: it is not
measured here, and the bundle may expect other files in the tar.

### Time per build

Five interleaved rounds. In each round and for each program, one fresh Node
process ran YoWASP's two builds back to back, and one Python process ran the
same two commands with the system's native clang 18.1.3 and `wasm-ld` 18.1.3
(x86-64 binaries), over runtime objects that clang 18 compiled ahead of time.
The order of the two sides flipped every round.

- **Cold** is YoWASP's first build in its process: reading the package from
  local disk, compiling `llvm.core.wasm` and unpacking the sysroot are
  included; the download is not.
- **Warm** is the second build in the same process.
- merge-patch's five modules are one `clang -c` call under YoWASP, which runs
  them one after another, and five clang processes in a row natively.

Milliseconds, median (min–max) of 5 rounds:

| Program | YoWASP cold | YoWASP warm | Native clang 18 |
| --- | ---: | ---: | ---: |
| merge-patch, `clang -c` | 2,539 (2,361–2,590) | 1,679 (1,499–1,692) | 737 (659–747) |
| merge-patch, `wasm-ld` | 43 (39–46) | 26 (25–28) | 27 (25–37) |
| **merge-patch, build** | **2,584 (2,401–2,630)** | **1,705 (1,524–1,720)** | **774 (684–775)** |
| wordcount, `clang -c` | 926 (871–942) | 299 (266–317) | 97 (96–112) |
| wordcount, `wasm-ld` | 49 (46–52) | 36 (33–37) | 25 (23–28) |
| **wordcount, build** | **972 (921–991)** | **336 (299–354)** | **123 (121–140)** |
| f64_libm, `clang -c` | 598 (580–616) | 60 (53–69) | 27 (25–27) |
| f64_libm, `wasm-ld` | 47 (45–50) | 33 (30–47) | 24 (22–25) |
| **f64_libm, build** | **648 (627–662)** | **96 (87–113)** | **50 (49–52)** |

CPU: `Intel(R) Xeon(R) Processor @ 2.30GHz`, 4 cores, Node v22.23.5;
commit `857ba2b8`, `@yowasp/clang` 22.0.0-git20695-13.

**A-vs-A band.** A second run of 5 rounds ran each side twice per round and
program. The two copies' medians differed by 7.5% at most (merge-patch,
YoWASP warm), and by 6.7% at most in every other row. Every YoWASP-against-
native gap above is far outside that band: a warm YoWASP build takes 1.9 to
2.7 times the native one.

What the times say for the page: a warm build takes 0.1 to 1.7 s, almost all
of it `clang -c`, which grows with the IR (1 MB of IR is 1.7 s); `wasm-ld`'s
medians stay under 50 ms. The first build takes 0.55 to 0.88 s longer than
the warm one, before any download; that gap holds compiling LLVM's wasm and
unpacking the sysroot, and this run does not split it further. Whether a
browser's wasm engine matches Node's on these is for S3 to measure.

### Peak memory

`process.resourceUsage().maxRSS` of the YoWASP process after both builds,
and `ru_maxrss` of `RUSAGE_CHILDREN` for the native side (the largest single
clang or `wasm-ld` process), over the same 5 rounds. MiB, median (min–max):

| Program | YoWASP process | Native, largest child |
| --- | ---: | ---: |
| merge-patch | 486 (460–492) | 84 (84–84) |
| wordcount | 461 (459–488) | 80 (80–80) |
| f64_libm | 485 (459–486) | 78 (78–78) |

CPU: `Intel(R) Xeon(R) Processor @ 2.30GHz`, 4 cores, Node v22.23.5;
commit `857ba2b8`, `@yowasp/clang` 22.0.0-git20695-13.

The YoWASP figure is the whole Node process, LLVM's wasm code and its linear
memory included, so it changes little with the program. A page worker
holding LLVM should expect about half a gigabyte.

### IR LLVM 22 refuses

None. The three programs' IR compiled with an empty stderr apart from
`-Woverride-module`, typed pointers included: lines naming `double*`, `i8*`,
`i32*` or `i64*` number 5,494 across merge-patch's modules, 784 in wordcount
and 149 in f64_libm.

### The harness

The YoWASP side, run as `node yo.mjs <program>` from a directory holding
`ir/<program>.ll` (or `ir/<program>/` for several modules) and `rt/`, the
18 runtime objects, with `@yowasp/clang` installed beside it:

```js
import { readFileSync, readdirSync, statSync } from "node:fs"
const { runClang, runLLVM } = await import("@yowasp/clang")
const prog = process.argv[2]
const lls = statSync(`ir/${prog}`, { throwIfNoEntry: false })?.isDirectory()
  ? readdirSync(`ir/${prog}`).map((f) => [f, readFileSync(`ir/${prog}/${f}`)])
  : [["main.ll", readFileSync(`ir/${prog}.ll`)]]
const rt = readdirSync("rt").map((f) => [f, readFileSync(`rt/${f}`)])
const CC = ["clang", "-Wno-override-module", "--target=wasm32-wasip1", "-Oz", "-DNDEBUG",
  "-ffp-contract=off", "-ffunction-sections", "-fdata-sections", "-c"]
const LIB = "/usr/lib/wasm32-wasip1"
async function build() {
  const a = performance.now()
  const objs = await runClang([...CC, ...lls.map(([f]) => f)], Object.fromEntries(lls))
  const b = performance.now()
  const os = lls.map(([f]) => f.replace(/\.ll$/, ".o"))
  const tree = Object.fromEntries([...os.map((o) => [o, objs[o]]), ...rt])
  const out = await runLLVM(["wasm-ld", "-m", "wasm32", `${LIB}/crt1-command.o`,
    "--gc-sections", "--strip-all", ...os, ...rt.map(([f]) => f), `-L${LIB}`, "-lc",
    "/usr/lib/wasm32-unknown-wasip1/libclang_rt.builtins.a", "-o", "out.wasm"], tree)
  return { cc: b - a, ld: performance.now() - b, wasm: out["out.wasm"] }
}
const cold = await build()
const warm = await build()
const ms = ({ cc, ld }) => ({ cc, ld })
console.log(JSON.stringify({ cold: ms(cold), warm: ms(warm), maxRssKiB: process.resourceUsage().maxRSS }))
```

The native side runs the same two commands with `--target=wasm32-wasi`,
`/usr/lib/wasm32-wasi` and
`/usr/lib/llvm-18/lib/clang/18/lib/wasi/libclang_rt.builtins-wasm32.a`, one
`clang -c` per module.

## Errors without pressing Run, measured

[WP116](../.claude/plans/wp116-code-editor.plan.md) S8 checks a program
shortly after typing stops, in a worker of its own
(`playground/worker/check.mjs`). A check is the build's compile step alone
(`createChecker` in `playground/pipeline.mjs`), so it downloads `nish.wasm`
and the library modules a build reads, and nothing of LLVM. Those are the
modules the program imports, the seven the compiler may add on its own
(`IMPLICIT` in `web/modules.mjs`), and what each of them imports, so a program
that imports nothing downloads some too.

Each check was timed in the worker, in headless Chromium, from the text it
holds to the diagnostics, with downloads left out. One worker made every
check, a fresh instance of the compiled module each time. The programs are
the playground's examples and a generated one of 2,000 lines that imports
nothing. Five interleaved rounds, each checking every program twice and
starting one program later than the round before.

Milliseconds, median (min–max) of 5 rounds:

| Program | Lines | Check | A-vs-A |
| --- | ---: | ---: | ---: |
| `hello.ts` | 19 | 43.2 (40.6–45.2) | 1.9% |
| `json.ts` | 60 | 164.0 (162.2–195.3) | 4.5% |
| `stdin.ts` | 31 | 45.5 (43.7–49.3) | 1.3% |
| `word-count.ts` | 40 | 52.1 (49.1–60.0) | 2.7% |
| 2,000 lines | 2,000 | 67.1 (63.8–76.1) | 2.4% |

CPU: `Intel(R) Xeon(R) Processor @ 2.30GHz`, 4 cores, Node v22.24.0,
Chromium 159.0.8154.112; `nish.wasm` built from `23c6f733`, the worker as it
landed with this section.

**A-vs-A band.** The last column is the gap between the medians of
the two copies of one check: 4.5% at most.

What the times say for the pause:

- No example is near the 500 ms the plan set as the limit for a note, so the
  pause stays at 300 ms, and a check adds 43 to 164 ms to it on this machine.
- The pause is twice the last check's time once that is longer, so
  after a check of `json.ts` it is 328 ms. The cost follows the library a
  program imports more than its own length: 60 lines that import `nish/json` take 2.4 times
  as long as 2,000 lines that import nothing.
- A worker's first check of `hello.ts` took 79 ms in the same run (one
  sample). That figure and the 2 s limit both leave out compiling `nish.wasm`,
  which each new worker does once: 14 ms (9–17, 5 samples) in the same run.
- A check that computes for 2 s is ended with its worker. That is twelve times
  the slowest median here, so it leaves room for a phone; no phone was timed.

Run it again with a built `dist/`:

```sh
node playground/build.mjs --out build/playground/dist
node tests/playground/check-time.mjs playground/build.mjs build/playground/dist
```
