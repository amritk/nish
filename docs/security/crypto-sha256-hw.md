# Security audit: the SHA-256 block kernel (SHA-NI, AVX2 and ARMv8)

Part of the repository security audit (#363). This record says what was
checked in `runtime/runtime-sha256.c`, the C kernel that runs SHA-256's block
function on the CPU's own SHA-256 instructions, and in the branch the compiler
puts in front of `std/crypto/sha256.ts`'s `sha256Compress` to reach it. It
says how it was checked, what was found, and which test pins each property.
Anchors are at #1055, the change that adds the kernel, unless a row names
another commit. The AVX2 body, for an x86-64 CPU with AVX2 and BMI2 and no
SHA-NI, came later; its rows and paragraphs say so, and the `:line` anchors in
Scope are at that change.

## Scope

| File | What |
| --- | --- |
| `runtime/runtime-sha256.c` | the kernel `nish_sha256_compress`, its three block bodies, its constants and the CPU questions |

- `runtime/runtime-sha256.c`: `nish_sha256_compress` (`:361`), its guard
  (`:363`), the inlined block for x86-64 (SHA-NI with SSSE3 and SSE4.1) and
  for AArch64 (the ARMv8 Cryptography Extension's `sha256h`, `sha256h2`,
  `sha256su0` and `sha256su1`), the AVX2 and BMI2 body
  `nish_sha256_block_avx2` (`:233`, x86-64 only, a `noinline` function of its
  own), the round-constant table (`:105`), the CPU questions
  (`nish_sha256_cpu`, `:383` CPUID; `nish_sha256_cpu_avx2`, `:395` CPUID and
  `xgetbv`; `:412` Linux `getauxval`, `:420` macOS `sysctlbyname`, `:428` any
  other AArch64 system), the resolver `nish_sha256_hw` (`:465`) and the
  first-call question it hands to `nish_sha256_resolve` (`:445`, a `noinline`,
  `cold` function, `NISH_SHA256` read at `:450`), the two that
  wipe (`nish_sha256_burn`, `:274`; `nish_sha256_forget`, `:322`), and the wasm32 and
  other-target stubs. Its contract in
  `runtime/nish.h`.
- The lowering: `isSha256Seam` (`src/features/simd/kernels.ts:178`), which picks out
  `sha256Compress` by its module and signature, and `emitKernelArm`
  (`src/codegen/emit.ts:1737`, called at `:1690`), which emits
  `if (nish_sha256_hw() && nish_sha256_compress(h, w, src, at)) {} else <the
  Nish body>`. The kernel answers 0 when the guard fails, so the Nish body runs
  and panics with its own message.
- The link: `scripts/build.sh` names the unit among the runtime halves
  (`:218`) and adds it to a link whose IR calls `nish_sha256_hw` (`:656` to
  `:665`), so a program that never hashes links none of it.
- The tests: `tests/simd/sha256.c` and `tests/simd/sha256-calls.c`,
  `tests/ct-asm-runtime.js`'s `runtime-sha256.c` entry, the end-to-end
  programs `tests/link/sha256_hw_vectors` and `tests/link/sha256_hw_agree`, and
  the `.text*` budget in `tests/runtime-budgets.js`.

Out of scope: the hash itself, `std/crypto/sha256.ts`, and HMAC and HKDF over
it, which [crypto-k1.md](crypto-k1.md) records; the walker the kernel replaces
is that record's. The instructions' own timing (below).

## Threat model

SHA-256's input is secret whenever its caller's is: HMAC hashes its key, XORed
with the pads, as the first block of each of its two hashes, and HKDF, the TLS
1.3 key schedule and HS256 run on HMAC. So the eight state words, every
message word and every intermediate of a block are secret. The array headers
(`len`, `cap`, `data`), the offset `at` and the number of blocks are public:
they follow the message's length, which the protocols send in the clear.

The attacker can time the process, share its core or cache (a co-tenant), and
choose the inputs it hashes, but cannot read its memory while it runs. After it
runs, a later memory disclosure (a core dump, a swapped page, a read past an
array in other code) is in the model, which is what a wipe is for.

## Method

1. Read the kernel against FIPS 180-4 §6.2.2 and the instruction descriptions
   it cites (Intel's "Intel SHA Extensions", 2013; the Arm ARM, DDI 0487), and
   the guard against `sha256Compress`'s own (`std/crypto/sha256.ts:106`).
2. Ran `tests/simd/sha256.c`, which includes the unit and holds the kernel to
   a portable FIPS 180-4 block on 20,000 seeded blocks and states, the
   specification's vectors, and each refused shape (short `h` or `w`, a
   negative `at`, a block ending past the source, a source longer than
   `toI32` reads), each of which must leave the state untouched and answer 0;
   then the resolver under each pin. Natively on x86-64, and on AArch64 through
   qemu-user where binfmt is registered (with `QEMU_CPU=max`). On an x86-64
   with both bodies it runs each from the same seed, 40,040 cases in all
   ("sha256: 40040 cases agree across sha-ni and avx2; the resolver picks
   every pin"), and pins `NISH_SHA256=avx2` to the AVX2 body.
3. Read the `clang -O2` assembly of the unit for x86-64 at the baseline and at
   `x86-64-v3`, and for aarch64, with `tests/ct-asm-runtime.js`: the kernel's
   arguments' contents secret, the headers and `at` public, every branch, call,
   load and store address and variable-latency instruction checked. The x86-64
   kernel spills seven times; the stack model follows each spill and its
   reload. The aarch64 kernel does not spill. The AVX2 body is a callee the
   reading follows, with its labels, so its one loop, on a round counter that
   starts at 0 and steps by 16 to 48, reads as a branch on a public value; a
   callee that loops on a secret is refused (`nish_aes_leaky_callee` in
   `tests/simd/aes-leaky.c`).
4. Linked `sha256_hw_vectors` and `sha256_hw_agree` with the kernel wrapped
   by a counter (`-Wl,--wrap`), ran each with `NISH_SHA256` unset and set to
   `soft`, and compared the two stdouts with each other and with
   `expected.out`, and the call counts with what `/proc/cpuinfo` says the CPU
   has. Linked a SHA-256 module for wasm32 under `--profile wasi` and the
   freestanding `--profile wasm`, and read the IR and the link for
   `nish_sha256_` references.
5. Measured the unit's `.text*` at `-Oz` against its budget: 495 of 512
   bytes at #1055, 4,544 of 4,608 with the AVX2 body (3,869 of them).
6. Built a differential program the same way, counted, and held it to Node's
   OpenSSL-backed crypto under both settings: FIPS 180-4's vectors, the
   lengths either side of each padding boundary (55, 56, 63, 64, 65, 119, 120,
   127, 128 and 129 bytes) and 200 seeded messages of 0 to 1000 bytes;
   `hmacSha256` over the same lengths, keys of 63, 64, 65 and 128 bytes, and
   200 seeded keys of 0 to 200 bytes, 50 HS256 tokens signed and verified, and 10
   `pbkdf2HmacSha256` runs, whose every U_j resumes a hasher with
   `hmacCopySha256`.

   Unset, each path called the kernel on this x86-64 with
   SHA-NI (17319, 2732, 974 and 8774 calls); under `soft`, none did. The
   measurements are below; `bench/sha256-block/README.md` has them in full and
   records each rewrite of `sha256Compress` that was timed and the one that
   shipped.

## Measured

On the review container: Intel(R) Xeon(R) Processor @ 2.10GHz, 4 cores,
`sha_ni avx2 avx512`, TSC 2.100 GHz, OpenSSL 3.0.13, `std/crypto/sha256.ts`
at 96a38347. `node bench/sha256-block/run.mjs` on a 16 KiB message (257
blocks), over three runs (12, 12 and 26 interleaved rounds). Each ns cell is
the median a block, with the run's minimum and spread ((max - min) / median)
in parentheses; the cycle cells are medians:

| Body | ns a block: median (min, spread) | TSC cycles a block |
| --- | --- | --- |
| Nish (`NISH_SHA256=soft`) | 212.4 (185.7, 20.7%) / 218.2 (197.7, 39.6%) / 208.3 (198.6, 20.7%) | 446 / 458 / 437 |
| SHA-NI kernel (the default) | 46.9 (40.2, 62.5%) / 49.1 (43.7, 45.0%) / 49.1 (45.7, 33.3%) | 98 / 103 / 103 |
| OpenSSL scalar (`OPENSSL_ia32cap=~0x1000020000000000:~0x20000120`) | 174.0 (145.3, 25.3%) / 182.1 (164.3, 24.7%) / 182.9 (175.0, 32.2%) | 365 / 382 / 384 |
| OpenSSL AVX2 (`OPENSSL_ia32cap=~0x0:~0x20000000`) | 147.8 (139.1, 17.1%) / 151.2 (139.8, 18.3%) / 149.3 (141.9, 21.3%) | 310 / 317 / 314 |
| OpenSSL SHA-NI (unset) | 41.7 (39.3, 10.0%) / 42.0 (41.4, 5.5%) / 41.5 (38.9, 24.3%) | 88 / 88 / 87 |

`openssl speed -evp sha256 -bytes 8192` under the same masks gives 182.0,
151.8 and 43.1 ns a block, within about 2% of the table; at 64 B it is 10% to
13% higher, the EVP setup of each call. The dispatch, counted as in step 6: with
`NISH_SHA256` unset the kernel ran 17319 times for `sha`, 2732 for `hmac`,
974 for `hs256` and 8774 for `pbkdf2`, and every mode printed Node's lines;
under `NISH_SHA256=soft` it ran 0 times in each, with the same lines.

On a CPU without SHA-NI (target B, Cascade Lake), with clang, GNU `objdump` 2.32
or later, `taskset`, the libcrypto headers and `libcrypto.a`, the `openssl` CLI
and the seed that builds the compiler:

```bash
set -o pipefail
git checkout main && npm ci && bash scripts/fetch-seed.sh --force && npm run build
taskset -c 3 node bench/sha256-block/run.mjs --compiler build/nish --rounds 15 \
  --avx2 --multibuffer --variant oldmaj+oldsigma --variant v3 \
  | tee build/sha256-block-B.txt
node tests/run.js "sha256 kernel"
```

There the default column runs the AVX2 body, since Cascade Lake has AVX2
and BMI2, and the "sha256 kernel" checks expect a kernel call by default and
none under `NISH_SHA256=soft`. A CPU with neither SHA-NI nor AVX2 and BMI2
runs the Nish body by default, and those checks expect no kernel call under
either setting.

The Nish rows above and in the next table are from before that body's Maj and Σ
were rewritten. On the same CPU model, the new body takes a median 182.7 ns a
block against the old one's 197.9 and OpenSSL's scalar 172.2 (26 interleaved
rounds, spreads 24% to 29%, band ±0.7%): 6.1% behind OpenSSL where it was 14.9%.
The rewrite adds no branch and no memory index: on x86-64 the compiled body
branches four times, on the lengths and offsets it checks before the rounds. No
`ct_asm` fixture reads it, before or after
([ct-verification.md](ct-verification.md#functions-still-held-by-discipline-only)).
The kernels are unchanged.

### The AVX2 body, measured

On another review container: Intel(R) Xeon(R) Processor @ 2.30GHz, 4 cores,
`sha_ni avx2 bmi2 avx512f`, TSC 2.300 GHz, OpenSSL 3.0.13. It has SHA-NI, so
the AVX2 body was forced with `NISH_SHA256=avx2`; no CPU without SHA-NI was
available. `node bench/sha256-block/run.mjs --compiler build/nish --avx2`, two
runs of 14 to 16 interleaved rounds each, minimum ns a block on a 16 KiB
message, run 1 / run 2:

| Body | default x86-64 | `--cpu x86-64-v3` |
| --- | --- | --- |
| Nish (`NISH_SHA256=soft`) | 157.5 / 157.5 | 145.0 / 145.1 |
| AVX2 body (`NISH_SHA256=avx2`) | 130.8 / 130.7 (−17.0%) | 129.4 / 129.6 (−10.7%) |
| SHA-NI kernel (the default here) | 36.1 / 36.1 | 36.0 / 36.1 |

A byte copy of the soft build was within ±0.1% of it on both runs. Counted by
single-stepping under `ptrace`, the Nish body runs 3414 instructions a block
and the AVX2 body 2140. The short-message, HMAC, HS256 and PBKDF2 rows are in
[bench/sha256-block/README.md](https://github.com/amritk/nish/blob/main/bench/sha256-block/README.md#the-numbers),
and the JWT rows in
[bench/jwt-verify/README.md](https://github.com/amritk/nish/blob/main/bench/jwt-verify/README.md#the-avx2-body).

### Multibuffer

No multibuffer body ships, and nothing in this record's scope runs one. What one
would need was measured with OpenSSL's 8-lane AVX2 body (`sha256_multi_block`)
beside the bodies here, forced with `NISH_SHA256` because the CPU (Intel(R)
Xeon(R) Processor @ 2.10GHz) has SHA-NI. A step of 8 lanes takes a median 362.8
ns on 16 KiB messages (minimum 289.4, spread 30.1%, 26 interleaved rounds), which
is 2.21 blocks of the AVX2 body and 1.99 of the Nish one, each the median of the
rounds' own ratios. On a CPU without
SHA-NI, 3 messages of equal length must therefore be ready to beat the AVX2 body
(2 to 3 over the rounds), and 2 to 3 to beat the Nish body, before the cost of
gathering them. Against the SHA-NI kernel the median is all 8 (7 to 10 over the
rounds). The table and its limits are in
[bench/sha256-block/README.md](https://github.com/amritk/nish/blob/main/bench/sha256-block/README.md#multibuffer).

## Findings

| Id | Severity | Where (before the fix) | Description | Disposition |
| --- | --- | --- | --- | --- |
| SHA256HW-1 | Low | `runtime/runtime-sha256.c:163` (before the fix: `at < 0 \|\| src->len < 64 \|\| (uint64_t)at > src->len - 64`) | The kernel's guard read the source's length as it is, where `sha256Compress`'s reads it through `toI32`, which saturates at 2^31 - 1. On a source longer than that, an `at` past 2^31 - 65 was refused by the Nish guard and run by the kernel: the two paths disagreed, which the seam's contract forbids, and a driver that handed such an `at` with a shorter backing read past it (the edge case segfaulted, exit 139). No caller in `std/` reaches it: `Sha256.update` steps `at` by 64 from 0 over a length it has already narrowed with `toI32`. | **Fixed** (#1055): the guard refuses `at > INT32_MAX - 64` as well, the Nish guard's bound for every length past 2^31 - 1. Pinned by `tests/simd/sha256.c`'s "a source past 2^31 - 1 bytes, one past the last offset toI32 of its length allows", which faulted before the fix. |
| SHA256HW-2 | Low | `runtime/runtime-sha256.c` (`nish_sha256_compress`, the inlined block) | **What the kernel leaves behind.** Two parts. *Stack:* on x86-64 the SHA-NI body kept the last sixteen message words in an array the compiler put on the stack and never wiped, 64 bytes at `-Oz` (the default profile), `-O2` and `-O3`, and the AVX2 body left up to 9 bytes of its spills at some levels; for HMAC that block is derived from the key. An earlier version of this row said the kernel keeps no buffer, which was wrong. *Registers:* the state words, message words and round intermediates pass through XMM, NEON or general registers, and used to stay there until later code overwrote them. Neither body writes a secret anywhere else: the SHA-NI and ARMv8 bodies never write `w`, and the AVX2 body writes W + K for the 64 rounds into `w`, where the Nish path writes W; the callers' wipes reach that and the state in `h` (K1-7). | Fixed. *Stack:* the message words are four named vectors that turn, which need no memory, and after each AVX2 block `nish_sha256_burn` zeroes the 256 bytes below that body's return address, its saved registers and padding included. It is assembly with no frame of its own, so the area starts where that body's frame did. The 256 bytes are a measured bound for clang 18, whose frame the suite reads at every level and CPU level; another compiler version is not covered until the suite has run with it. *Registers:* `nish_sha256_forget` zeroes, by number, XMM0 to XMM15 and the general registers a callee may change, or V0 to V7 and V16 to V31 on AArch64, before every return. Not covered: AArch64's general registers, which hold pointers and the round counter, and no state or message word. `tests/simd/sha256-dead-stack.c` runs two blocks over one painted stack and fails on any byte that differs, at `-Oz`, `-O2` and `-O3`. For the AVX2 body a clean run proves the burn only where the same run without it is not clean: at `-Oz`, and at every level for `x86-64-v3`. At `-O2` and `-O3` on baseline x86-64 and `x86-64-v4` that run is clean too, so it proves nothing there in either direction. The AArch64 body has been read in the assembly and not run for this finding, so nothing more is claimed for it. |

The constant-time checker's own gap, found reading this kernel (aarch64's
SHA-256 instructions read as overwriting their destination), is CT-20 in
[ct-verification.md](ct-verification.md), fixed.

No Critical, High or Medium finding. SHA256HW-2
is fixed.

## Constant time

The kernel branches only on the array headers and `at`, in its guard, and its
loads and stores are at addresses those fix: `src->data + at` for sixteen
words, `h->data` for eight, and the whole round-constant table, read in order
from its first word to its last whatever the data. Each block runs the same
instructions in the same order.

The AVX2 body adds one loop, three passes of sixteen rounds over a counter
that starts at 0 and steps by 16, and its loads and stores are at addresses
that counter fixes: `w->data` for the 64 W + K words, written in the
schedule's passes and read back in the rounds, and the round-constant table
in order. `tests/ct-asm-runtime.js` follows the kernel's call into it and
reads the callee with its labels, so the loop's branch is checked to be on the
counter, and a callee whose loop tests a secret is refused
(`nish_aes_leaky_callee`).

The resolver's branches are on the CPU's feature bits and `NISH_SHA256`, never
on data, and its answer is cached once per process. `tests/ct-asm-runtime.js`
holds the assembly to that on x86-64 at both CPU levels and on aarch64, and
holds the unit to exporting only the kernel and the resolver, so a second
kernel cannot go unread
([ct-verification.md](ct-verification.md#the-runtimes-aes-kernels) gives the
model, which this unit shares with `runtime-aes.c`).

The lowered branch adds no secret-dependent instruction: a call to the
resolver, a compare of its answer with zero, the call to the kernel with the
same four operands the Nish function takes, a compare of that answer and the
branch, all on public values. Which body runs depends on the CPU and the pin,
not on the data, and both bodies are held to constant time (the walker by
[crypto-k1.md](crypto-k1.md) and the `ct_asm_*` fixtures).

**What it does not model.** The instructions' own timing: `sha256rnds2`,
`sha256msg1`, `sha256msg2`, `pshufb`, `pblendw` and `palignr`; the AVX2 body's
`rorx`, `andn`, `vpshufb`, `vpalignr`, `vpsrld`, `vpslld`, `vpsrlq`,
`vpxor`, `vpaddd` and `vpshufd`, and the scalar adds, XORs and ANDs; and `sha256h`,
`sha256h2`, `sha256su0` and `sha256su1`, are taken as data-independent. Intel
lists the SHA extensions among the instructions whose latency does not depend
on their data, and Arm lists the SHA-256 instructions among those FEAT_DIT
makes so; the kernel does not set PSTATE.DIT, so on aarch64 that is the cores'
behaviour rather than a guarantee, and a core where it does not hold is outside
this check. A build other than `clang -O2` at the levels read (CT-16).

## What a wipe cannot reach

The kernel leaves no secret state on its stack or in the registers it used
(SHA256HW-2): what the AVX2 body spills is overwritten and the registers are
zeroed before the call returns, and the other two bodies spill none of it. In the caller's memory it writes only the new
state into `h`, which the caller owns, and on the AVX2 body W + K into `w`,
the caller's schedule: HMAC's hashers wipe their state, block and schedule on
the kernel path as on the Nish path (K1-7 in [crypto-k1.md](crypto-k1.md)).
On the SHA-NI and ARMv8 kernels the schedule is simply never written. The
resolver holds no secret.

## Properties verified

| property | pinned by |
| --- | --- |
| The kernel computes FIPS 180-4's block on every path the CPU runs, against a portable block, on 20,000 seeded blocks and the specification's vectors | `simd: ${label}: ${said}` with label `sha256 native ${process.arch}` ("sha256: 40040 cases agree across sha-ni and avx2; the resolver picks every pin" on an x86-64 with SHA-NI and AVX2) |
| A CPU with AVX2 and BMI2 runs the AVX2 body, from the same seed | `simd: sha256 ran the avx2 path, which /proc/cpuinfo says this CPU has` |
| The ARMv8 path is run, not only compiled, on an x86-64 host with qemu-user | `simd: sha256 aarch64 through binfmt (QEMU_CPU=max), the ARMv8 SHA-256 path names armv8-sha2 as the paths it ran` |
| A CPU that has the instructions runs them | `simd: sha256 ran the ${wantSha} path, which /proc/cpuinfo says this CPU has` |
| Each refused shape, SHA256HW-1's included, leaves the state untouched and answers 0 | `tests/simd/sha256.c`'s `refuses(...)` rows, in the same `simd:` check |
| The kernel branches only on public values and loads and stores only at public addresses, on both targets and both x86-64 levels, the AVX2 body it calls included | `ct_asm: runtime-sha256.c nish_sha256_compress on ${target}: no branch on a secret, call, secret-indexed access or secret-dependent latency` |
| A callee's loop that branches on a secret is refused, so the AVX2 body's loop is read, not waved through | `ct_asm: ${r.file} ${r.fn} on ${r.target}: refused for ${r.expect}` with `nish_aes_leaky_callee` ("a branch on a secret in a callee's loop") |
| The unit exports nothing the reading leaves out | `ct_asm: runtime-sha256.c nish_sha256_hw on ${target}: exports exactly the kernels read here and nish_sha256_hw` |
| The kernel and the walker print the same bytes, end to end, and those are the expected ones | `sha256 kernel: ${program} prints the same bytes with NISH_SHA256 unset and with NISH_SHA256=soft, and they are its expected.out` |
| `NISH_SHA256=soft` pins the Nish path | `sha256 kernel: ${program} under NISH_SHA256=soft calls no kernel` |
| `NISH_SHA256=avx2` runs the AVX2 body where the CPU has it, SHA-NI or not, and prints the same bytes | `sha256 kernel: ${program} under NISH_SHA256=avx2 calls the kernel and prints its expected.out`, and the resolver's pins in `tests/simd/sha256.c` |
| Unset, the kernel runs where the CPU has it | `sha256 kernel: ${program} with NISH_SHA256 unset calls the kernel, which /proc/cpuinfo says this CPU runs` |
| A program that never hashes links none of the unit; one that does keeps it | `simd: --profile ${profile} links hello with runtime-sha256.c to the same bytes as without it, and a program that calls the kernel runs it` |
| A wasm32 build references no kernel and runs the Nish path | `sha256 kernel: --profile wasi compiles ${program} to IR and a .wasm that reference no nish_sha256_ symbol, and it prints its expected.out`; `simd: --profile wasi links runtime-sha256.c, and nish_sha256_hw answers 0 there`; `sha256 kernel: the freestanding --profile wasm link of a SHA-256 module compiled for the host adds runtime-sha256.c once, and hashes as Node does` |
| An x86-64 or AArch64 toolchain without the intrinsic headers builds the stubs, not a compile error (#1087) | `runtime-sha256.c for ${triple} with the intrinsic headers hidden is the stub, nish_sha256_compress, nish_sha256_hw and nothing it asks for, where the same build with them selects the kernel`, for `x86_64-linux-gnu` and `aarch64-linux-gnu` |
| HMAC-SHA256, HS256 and `hmacCopySha256` (PBKDF2) take the kernel by default and the Nish body under `NISH_SHA256=soft`, and both match Node's crypto on seeded keys and lengths | `sha256 kernel: the ${mode} differential prints Node's lines with NISH_SHA256 ${setting}, calling the kernel ${kernel ? "at least once" : "never"}` for `sha`, `hmac`, `hs256` and `pbkdf2`, with `NISH_SHA256` unset, `soft` and, on a CPU with AVX2 and BMI2, `avx2` |
| The unit stays small | `${label}: .text* at -Oz fits the ${budget} byte budget` with label `runtime-sha256.c` (495 of 512 bytes at #1055; 4,544 of 4,608 with the AVX2 body) |
| The SHA-256 instructions keep their destination's taint, on aarch64 (CT-20) and x86-64 | `AUDIT_CORNERS` in `tests/ct-asm.js` |
