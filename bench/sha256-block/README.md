# SHA-256's block function

`run.mjs` times one SHA-256 compression in ns and TSC cycles. It compares:

- Nish's own body (`NISH_SHA256=soft`);
- the SHA-NI kernel the compiler puts in front of it (the default);
- OpenSSL's `sha256_block_data_order`, with `OPENSSL_ia32cap` picking its
  scalar, AVX2 and SHA-NI bodies.

It then times HMAC-SHA256, HS256 sign+verify and PBKDF2 under both
`NISH_SHA256` settings. Those last three show by timing that the seam is
taken through `std/crypto/hmac.ts`. `tests/run.js`'s "sha256 kernel" section
proves the same thing by counting calls.

```bash
node bench/sha256-block/run.mjs --compiler build/seed/bin/nish        # 11+ interleaved rounds
node bench/sha256-block/run.mjs --binary old=<path to an older build of main.ts>
node bench/sha256-block/run.mjs --compiler build/seed/bin/nish --variant locals+maj+nested --variant v3
node bench/sha256-block/run.mjs --compiler build/seed/bin/nish --cpu x86-64-v3  # main.ts and variants at v3
node bench/sha256-block/run.mjs --compiler build/seed/bin/nish --validate       # checksums only, no timing
```

`--avx2` adds a `nish (avx2)` column, the AVX2 body forced with
`NISH_SHA256=avx2` ("The AVX2 body" below). It refuses a CPU without AVX2 and
BMI2.

The `old=` comparator is `main.ts` built the way `run.mjs` builds it, by a
compiler whose `std/` has the old body (a release from before the change):
`<old>/bin/nish bench/sha256-block/main.ts -o build/sha256-block-old/ --link build/sha256-block-old/sha256-block --profile speed`.

The compiler reads the `std/` beside its own binary, so `--compiler
build/seed/bin/nish` times the seed's bundled `std/crypto/sha256.ts`, not the
tree's. They are the same file until a release changes it.

| File | What it is |
| --- | --- |
| `main.ts` | Runs `main <kernel> <size> <iterations>` under `bench/crypto/README.md`'s contract. The kernels are `block` (`sha256` of a `size`-byte message), `hmac` (`hmacSha256` under a 32-byte key), `hs256` (`jwtSignString` then `JwtVerifier.verifyString`) and `pbkdf2` (`pbkdf2HmacSha256` with `size` iterations, 32 bytes out). |
| `openssl.c` | `block` and `hmac` against libcrypto, built with `clang -O2`. Its `hmac` is the one-shot `HMAC(EVP_sha256(), …)`, which fetches the digest and keys a context on every call. |
| `variants.mjs` | The rewrites of `sha256Compress` that "Trying to close the gap" times, as edits to `sha256.ts` that refuse a file of another shape. |
| `tsc.c` | The TSC's rate: rdtsc around a 500 ms `CLOCK_MONOTONIC` wait, best of five. |

## The OpenSSL masks

OpenSSL 3.0 picks `sha256_block_data_order`'s body from `OPENSSL_ia32cap`:

| Column | Mask | What it clears |
| --- | --- | --- |
| `openssl scalar` | `~0x1000020000000000:~0x20000120` | AVX and SSSE3; AVX2, BMI2 and SHA. This leaves the integer body. |
| `openssl avx2` | `~0x0:~0x20000000` | SHA only. This leaves the AVX2 + BMI2 body (`rorx`). |
| `openssl (sha-ni)` | unset | Nothing. |

An empty `OPENSSL_ia32cap=` is not the same as an unset one: it clears every
capability word, so it times the generic C body. The runner deletes the
variable for the unset column.

## Before (std/crypto/sha256.ts at main 96a38347)

Three runs on the container's CPU: Intel(R) Xeon(R) Processor @ 2.10GHz, 4
cores, `sha_ni avx2 avx512`, TSC 2.100 GHz, OpenSSL 3.0.13. Runs 1 and 2 are
12 interleaved rounds; run 3 is 26, pinned with `taskset -c 3`. The figures
are median ns a block (min, spread), and cyc is median TSC cycles a block. The
16 KiB message is 257 blocks.

| block 16 KiB | run 1 ns | run 1 cyc | run 2 ns | run 2 cyc | run 3 ns | run 3 cyc |
| --- | --- | --- | --- | --- | --- | --- |
| nish soft | 212.4 (185.7, 20.7%) | 446 | 218.2 (197.7, 39.6%) | 458 | 208.3 (198.6, 20.7%) | 437 |
| nish soft, byte copy | 207.5 (189.2, 13.7%) | 436 | 216.7 (196.2, 27.1%) | 455 | 209.2 (202.7, 24.0%) | 439 |
| nish (sha-ni) | 46.9 (40.2, 62.5%) | 98 | 49.1 (43.7, 45.0%) | 103 | 49.1 (45.7, 33.3%) | 103 |
| openssl scalar | 174.0 (145.3, 25.3%) | 365 | 182.1 (164.3, 24.7%) | 382 | 182.9 (175.0, 32.2%) | 384 |
| openssl avx2 | 147.8 (139.1, 17.1%) | 310 | 151.2 (139.8, 18.3%) | 317 | 149.3 (141.9, 21.3%) | 314 |
| openssl (sha-ni) | 41.7 (39.3, 10.0%) | 88 | 42.0 (41.4, 5.5%) | 88 | 41.5 (38.9, 24.3%) | 87 |

The byte-for-byte copy's median lands 2.3%, 0.7% and 0.4% from the soft
column's, which is the noise band. The Nish body is 13.9% to 22.1% (22.1%,
19.8% and 13.9%) slower than OpenSSL's scalar body (212.4 / 174.0, 218.2 / 182.1 and
208.3 / 182.9): the 20% bar for a rewrite was met on one run of three. It is
40% to 44% slower than OpenSSL's AVX2 body. The SHA-NI kernel is 12% to 18%
behind OpenSSL's SHA-NI body.

`openssl speed -evp sha256`, which `run.mjs` runs under the same masks, agrees
with the bench's OpenSSL columns within about 2% at 8 KiB. At 64 B its cells
are 10% to 13% above the bench's, because each `openssl speed` call pays the
EVP setup that the bench's loop does once. In run 3, ns a block (one 1 s run each;
a 64 B message is two blocks, 8 KiB is 129):

| Mask | 64 B | 8 KiB | bench, 64 B | bench, 16 KiB |
| --- | --- | --- | --- | --- |
| openssl scalar | 226.9 | 182.0 | 206.6 | 182.9 |
| openssl avx2 | 203.2 | 151.8 | 184.8 | 149.3 |
| openssl (sha-ni) | 84.7 | 43.1 | 75.1 | 41.5 |

The rows below are ns an operation, as medians from runs 1, 2 and 3:

| Case | nish soft | nish (sha-ni) | openssl scalar | openssl avx2 | openssl (sha-ni) |
| --- | --- | --- | --- | --- | --- |
| block 64 B (2 blocks), ns a block | 342.6 / 347.0 / 335.4 | 203.3 / 202.1 / 199.1 | 214.1 / 211.9 / 206.6 | 188.2 / 188.6 / 184.8 | 75.9 / 76.3 / 75.1 |
| hmac-sha256 64 B, a message | 1700 / 1762 / 1648 | 963 / 941 / 925 | 2144 / 2155 / 2178 | 1962 / 1972 / 1985 | 1363 / 1346 / 1378 |
| hs256 sign+verify | 4800 / 5017 / 4842 | 4130 / 3961 / 3931 | — | — | — |
| pbkdf2, 1000 iterations | 516080 / 545258 / 523228 | 223693 / 230667 / 220338 | — | — | — |

HMAC, HS256 and PBKDF2 all run faster under the default than under
`NISH_SHA256=soft`. So the SHA-NI kernel is taken through `hmacSha256`,
through the JWT key's HMAC, and through `hmacCopySha256`. The short-message
rows cost more per block than the 16 KiB row, and the extra is per-message
work outside the compression. With SHA-NI on a 64 B message, Nish takes 199
to 203 ns a block and OpenSSL takes 75 to 76.

The HMAC row is a cost a message, not a block, and its OpenSSL side is not
the same work as Nish's: `HMAC(EVP_sha256(), …)` fetches the digest and
builds a keyed context on each call, where `hmacSha256` keys a hasher with no
lookup. Read it as what each library's one-shot costs, not as a block
function compared.

## Trying to close the gap

Each variant below is `std/crypto/sha256.ts` with only `sha256Compress`'s body
or its Σ and σ helpers changed. `variants.mjs` makes each one from the file
the compiler reads, and `run.mjs --variant <part>+<part>` builds and times it
beside the base. Every variant prints the base's checksums.

| Variant | What changed |
| --- | --- |
| base | `main` at 96a38347 |
| locals | the schedule in 16 rolling locals instead of `w[]` |
| maj | Maj as `y ^ (xy & yz)`, carrying `x ^ y` into the next round |
| nested | Σ0 and Σ1 as three nested rotates (`rotr(rotr(rotr(e, 14) ^ e, 5) ^ e, 6)`) |
| snested | σ0 and σ1 as two nested rotates |
| v3 | built with `--cpu x86-64-v3` (`rorx`) |

`run.mjs` counts each build's `sha256Compress` the way this does by hand:

```bash
clang -O3 [-march=x86-64-v3] -c build/bench/sha256-block/variant-<spec>/ir/sha256.ll -o sha256.o
objdump -d --no-show-raw-insn --disassemble=nish.sha256Compress sha256.o
```

Instructions are the disassembled lines. A stack store has an `%rsp`-based
memory operand (`0x8(%rsp)`, `(%rsp,%rax,4)`) as its last operand and a stack
load has one elsewhere; operands are split on the commas outside parentheses. No
build below has an indexed stack operand, so the counts are the same either way. A register move is a `mov`,
`movl` or `movq` from one register to another.

| Variant | Instructions | Stack stores | Stack loads | Register moves |
| --- | --- | --- | --- | --- |
| base | 3450 | 129 | 138 | 905 |
| locals | 3360 | 130 | 122 | 898 |
| maj | 3414 | 157 | 175 | 870 |
| nested | 3189 | 125 | 130 | 656 |
| locals + maj + nested | 3023 | 147 | 131 | 601 |
| locals + maj + nested + snested | 2884 | 128 | 106 | 497 |
| v3 | 2864 | 122 | 115 | 339 |
| v3 + locals + maj + nested | 2623 | 129 | 112 | 249 |

The base body is fully unrolled, with K as immediates: 10.8 KB of code, 576
`rol` (no `ror`, no `rorx` at the baseline), 96 `shr`, 15 `bswap`, 64 stores
of the schedule to the heap and a 0xf8-byte frame. Its only bounds checks are
the guard's six branches at entry; no round has one.

Times are median ns a block on the 16 KiB message, `NISH_SHA256=soft`, pinned
to one core with `taskset -c 3`. Runs A and B are 21 interleaved rounds of
1500 iterations, from builds made by hand; run C is `run.mjs --rounds 15
--variant …` (26 rounds, 3511 iterations, the copy's band ±0.4%), whose
whole output is reproduced by the commands under "Rerunning on target B":

| Variant | run A | run B | run C | C against base |
| --- | --- | --- | --- | --- |
| base | 209.9 | 208.5 | 208.3 | — |
| base, byte copy | 209.9 | 209.3 | 209.2 | +0.4% |
| locals | — | — | 204.6 | -1.8% |
| maj | — | — | 207.3 | -0.5% |
| nested | — | — | 196.2 | -5.8% |
| locals + maj + nested | 190.1 | 191.7 | 189.2 | -9.2% |
| locals + maj + nested + snested | 192.1 | 189.8 | 193.8 | -7.0% |
| v3 | — | 190.7 | 191.2 | -8.2% |
| v3 + locals + maj + nested | — | 195.1 | 196.2 | -5.8% |

Spreads were 12% to 84%. The best variant is 8% to 9.5% faster on the median
in every run, under the 10% bar and inside the spread, and the build flag
alone gives as much. On the 64 B message every variant is within 2% of the
base. So `sha256Compress` is unchanged.

What would move it is a compiler change, not a source one: module-level
constant arrays. With a `u32[]` K table, rounds 16 to 63 could be a loop and
the body would shrink from 10.8 KB toward the size of the µop cache. Today
`const K: u32[] = [...]` at module level is refused ("Module constant must be
a number, boolean, or string, not u32[]"), and `w` cannot carry the table,
because HMAC wipes the schedule.

## The dispatch, counted

`tests/run.js`'s "sha256 kernel" section builds a differential program with
`nish_sha256_compress` wrapped by a counter (`-Wl,--wrap`). It runs each mode
under both settings, and Node's crypto must print the same lines. The counts
on this CPU:

| Mode | What it runs | `NISH_SHA256` unset | `NISH_SHA256=soft` |
| --- | --- | --- | --- |
| sha | FIPS 180-4's five vectors, the padding edges (55, 56, 63, 64, 65, 119, 120, 127, 128, 129 B), 200 seeded lengths 0..1000 | 17319 | 0 |
| hmac | `hmacSha256` over the same edges under a 32 B key, keys of 63, 64, 65 and 128 B, then 200 seeded keys 0..200 B and messages 0..1000 B | 2732 | 0 |
| hs256 | 50 `jwtSignString` + `verifyString` under an HS256 key | 974 | 0 |
| pbkdf2 | 10 `pbkdf2HmacSha256` runs (`hmacCopySha256` per U_j) | 8774 | 0 |

## The AVX2 body

The question: does a C body pay on a CPU with AVX2 and BMI2 and no SHA-NI
(Skylake-SP to Cascade Lake servers, the Xeon Platinum 8260 among them)? Those
CPUs run the Nish body today for every hash, HMAC and HS256 verify. It ships
in `runtime/runtime-sha256.c` as `nish_sha256_block_avx2`, behind the same
`nish_sha256_hw` seam as the SHA-NI kernel.

### The body

- **The schedule.** It computes four schedule words per step in an xmm
  register, with σ0 and σ1 as shifts and ors, and stores W + K (not W) into
  the caller's `w`, so each round reads one word instead of adding two. σ1
  runs in two halves, because the upper two words of each step depend on the
  lower two.
- **The rounds.** They stay scalar on `rorx` and `andn`, eight at a time with
  the names turning instead of the values. Ch is `(e & f) + andn(e, g)`, two
  terms that share no bit. Maj is `b ^ ((a ^ b) & (b ^ c))`, with `b ^ c`
  carried from the round before. The schedule for the next sixteen rounds
  is computed between the eight rounds before it, so the vector work overlaps
  the round chain. This is the shape Intel's "Fast SHA-256 Implementations on
  Intel Architecture Processors" (Guilford et al., 2012) describes, written
  from FIPS 180-4.
- **No stack buffer.** The only stack stores in its `clang -O2` assembly are
  its three pointer arguments. The 64 words of W + K go to the caller's `w`,
  the array the Nish body writes W into, and `std/crypto/hmac.ts` already
  wipes that.
- **Constant time.** It has no branch or memory index that depends on the
  data. `tests/ct-asm-runtime.js` holds it to that at `-O2`, both for the
  default x86-64 and at `x86-64-v3`.
- **The CPU check.** CPUID leaf 1 must report AVX and OSXSAVE, `xgetbv` must
  show XMM and YMM state enabled, and CPUID leaf 7 must report AVX2, BMI1
  and BMI2.
- **The resolver.** It answers 3 when the SHA-NI check fails and the AVX2
  check passes, so SHA-NI stays preferred. `NISH_SHA256=avx2` asks for 3
  even on a SHA-NI CPU, and gets the Nish body on a CPU without AVX2.
  `soft` still forces the Nish body.
- **Builds.** It is `__attribute__((target("avx2,bmi,bmi2"), noinline))`,
  so baseline x86-64 builds compile it without `-mavx2`. Because it is a
  function of its own, the SHA-NI body stays legacy-SSE encoded for CPUs with
  SHA and no AVX, such as Goldmont. AArch64 and wasm32 builds never see it.

The earlier attempt (#1186) stored W and added K in every round. It was
measured −5.3% and −9.9% on the 64-byte block at the default build, and
about level at `x86-64-v3`, and was not built. This body is the one
measured below.

### The numbers

The CPU: Intel(R) Xeon(R) Processor @ 2.30GHz (avx2 yes, bmi2 yes, sha_ni
yes, avx512f yes), TSC 2.300 GHz, 4 cores, OpenSSL 3.0.13. It has SHA-NI, so
`nish (avx2)` is the body forced with `NISH_SHA256=avx2`, not measured on a
CPU without SHA-NI. Each run is `run.mjs --compiler build/nish --avx2` with
14–16 interleaved rounds. Each cell is a minimum ns, and "vs soft" is the
change against `nish-soft`'s minimum (run 1 / run 2). The band is
`nish-soft-copy` against `nish-soft`.

`main.ts` built for the default x86-64:

| Case | nish-soft | nish (avx2) | vs soft | band | nish (sha-ni) |
| --- | --- | --- | --- | --- | --- |
| block 16 KiB | 157.5 / 157.5 | 130.8 / 130.7 | −17.0% / −17.0% | ±0.0% / ±0.1% | 36.1 / 36.1 |
| block 64 B | 243.2 / 248.7 | 224.5 / 227.5 | −9.0% / −9.0% | ±0.4% / ±0.4% | 143.3 / 157.5 |
| hmac-sha256 64 B | 1183.3 / 1199.5 | 1082.5 / 1084.5 | −9.9% / −9.6% | — | 653.7 / 689.2 |
| hs256 sign+verify | 3436.0 / 3443.8 | 3288.5 / 3308.6 | −3.8% / −3.8% | — | 2793.4 / 2815.1 |
| pbkdf2 1000 (µs) | 338.1 / 338.4 | 292.1 / 292.1 | −13.6% / −13.7% | — | 140.6 / 140.8 |

`main.ts` built with `--cpu x86-64-v3`, as a server build would be:

| Case | nish-soft | nish (avx2) | vs soft | band | nish (sha-ni) |
| --- | --- | --- | --- | --- | --- |
| block 16 KiB | 145.0 / 145.1 | 129.4 / 129.6 | −10.7% / −10.7% | ±0.0% / ±0.0% | 36.0 / 36.1 |
| block 64 B | 239.2 / 238.5 | 226.5 / 226.8 | −5.1% / −5.0% | ±0.8% / ±0.2% | 154.3 / 158.8 |
| hmac-sha256 64 B | 1154.1 / 1152.7 | 1080.4 / 1081.7 | −6.6% / −6.7% | — | 685.4 / 692.7 |
| hs256 sign+verify | 3410.7 / 3409.4 | 3321.7 / 3305.8 | −2.3% / −2.6% | — | 2774.7 / 2787.6 |
| pbkdf2 1000 (µs) | 338.0 / 338.4 | 309.5 / 309.5 | −8.3% / −8.5% | — | 153.3 / 153.1 |

The bands of the last three rows are their `vs soft` column's own copy
(±0.2% or less on every row). OpenSSL on the same runs, as 16 KiB / 64 B
minimum ns a block: scalar 134.9 / 157.5, AVX2 114.2 / 141.2, SHA-NI 31.9 /
57.6. The Nish AVX2 body is level with OpenSSL's scalar body (which already
uses `rorx` on this CPU) on 16 KiB, and 14% behind its AVX2 body, which
schedules two blocks at once in ymm registers.

Per call, for `bench/crypto/hash`'s program at the default build, with
`NISH_SHA256` set to `soft`, to `avx2`, and left unset (SHA-NI) on one
binary. Time is the median ns a call of 11 interleaved rounds of about
200 ms each, and the band is half the spread of those rounds. Instructions
are counted by single-stepping the process under `ptrace`, so the SHA-NI
column is real and not valgrind's:

| Call | soft ns | avx2 ns | sha-ni ns | soft ins | avx2 ins | sha-ni ins |
| --- | --- | --- | --- | --- | --- | --- |
| `sha256` 64 B | 500.9 (±11.4%) | 458.4 (−8.5%, ±2.3%) | 319.8 (±4.1%) | 7268 | 4720 (−35%) | 1330 |
| `sha256` 1 KiB | 2871.5 (±1.8%) | 2389.9 (−16.8%, ±1.8%) | 834.7 (±3.9%) | 58485 | 36816 (−37%) | 7913 |
| `sha256` 64 KiB | 161248.3 (±0.2%) | 133002.9 (−17.5%, ±0.1%) | 36564.1 (±4.1%) | 3499765 | 2193957 (−37%) | 451443 |
| `hmacSha256` 64 B | 1177.4 (±3.0%) | 1075.6 (−8.6%, ±2.2%) | 653.3 (±6.7%) | 18351 | 12002 (−35%) | 3484 |

The soft 64 B row's band is wide (±11.4%), so its −8.5% is read with the
sha256-block 64 B row above (−9.0%, ±0.4%) rather than on its own.

That is 3414 instructions a block for the Nish body and 2140 for the AVX2
body (the 64 KiB call less the 1 KiB one, over their 1008 blocks).

### Why it is smaller at v3 and on one block

- **The v3 body already has `rorx` and `andn`.** At `--cpu x86-64-v3`, LLVM
  gives the Nish body the same instruction choices, which leaves the AVX2
  body the schedule and the W + K add to win: −10.7% a block instead of −17%.
- **One block is mostly not the block function.** A 64-byte `sha256`
  compresses two blocks (the message and its padding) and spends the rest
  in padding and the digest. HS256 verify adds base64url, JSON and the
  compare around its HMAC.
- **The rounds are one dependency chain.** It runs 37% fewer instructions
  than the Nish body in 17% less time. The chain through `a` and `e` sets the
  time, and the schedule, the part a vector unit can take, ran partly in its
  shadow already.

### What shipping it took

- **The `.text` budget.** `tests/runtime-budgets.js` holds
  `clang -Oz -c runtime/runtime-sha256.c`'s `.text` (its row in
  `docs/wp7-runtime.md` has the measurement).
- **The call check.** `tests/ct-asm-runtime.js` refuses a call inside a
  listed kernel unless it can follow it, and `nish_sha256_compress` is
  listed. The check follows the compress function's call into the AVX2 body
  and reads that body with its labels, so the body's loop on its public round
  counter passes as a kernel's own loop does.
- **The instructions gate.** `bench/run.mjs --instructions` pins
  `NISH_SHA256=soft`, so its crypto rows count the Nish body. The first
  call's question lives in a `noinline`, `cold` function of its own, so the
  link's LTO still inlines `nish_sha256_hw` into `sha256Absorb`; out of line,
  it cost crypto-sha256 about six instructions a block.

### Rerunning it

```bash
npm run build
node bench/sha256-block/run.mjs --compiler build/nish --avx2 --validate
node bench/sha256-block/run.mjs --compiler build/nish --avx2 > build/sha256-avx2-default.txt
node bench/sha256-block/run.mjs --compiler build/nish --avx2 --cpu x86-64-v3 > build/sha256-avx2-v3.txt
```

On a CPU without SHA-NI, such as Cascade Lake, `nish (sha-ni)` also runs the
AVX2 body, since that is the best the CPU has. There the row to read is
`nish (avx2)` against `nish-soft` on the 64 B row, at `--cpu x86-64-v3`.

## Multibuffer

A 4- or 8-lane AVX2 body hashes one block of each of 4 or 8 messages at
once. It pays only when that many messages are ready together. A server sees
about 3 requests per epoll wake, so an 8-lane body would run at most 3 lanes
full. On this CPU the default path is already the SHA-NI kernel at 47 ns a
block, against OpenSSL's one-lane AVX2 body at 148. An 8-lane body would have
to finish 8 blocks in 376 ns to match SHA-NI, with all 8 lanes full. It is
not built. It is worth measuring only on a CPU without SHA-NI (target B).

## Rerunning on target B (Cascade Lake)

Prerequisites: clang, GNU binutils' `objdump` (2.32 or later, for
`--disassemble=SYM`), `taskset` (util-linux), the libcrypto headers
(`libssl-dev`), the `openssl` CLI, and a seed whose compiler has the SHA-NI kernel and reads
`NISH_SHA256` (0.33.0 or later; `fetch-seed.sh` takes the last release).

```bash
set -o pipefail
git checkout main && npm ci
bash scripts/fetch-seed.sh --force
grep -o 'sha_ni\|avx2\|bmi2' /proc/cpuinfo | sort -u   # Cascade Lake has no sha_ni
taskset -c 3 node bench/sha256-block/run.mjs --compiler build/seed/bin/nish --rounds 15 \
  --variant locals --variant maj --variant nested --variant locals+maj+nested \
  --variant locals+maj+nested+snested --variant v3 --variant v3+locals+maj+nested \
  | tee build/sha256-block-B.txt
```

`--compiler build/seed/bin/nish` times the seed's bundled `std/`, so a
`sha256.ts` change on `main` that has not been released is not in it.

Cascade Lake has no SHA extension, so its default column takes the Nish body.
The `nish (sha-ni)` and `openssl (sha-ni)` columns then time the same bodies
as `nish-soft` and `openssl avx2`. On target B, read:

- whether the gap is real there: `nish-soft` against `openssl scalar` and
  `openssl avx2` on the 16 KiB row, with the `openssl speed` table as a check
  on the OpenSSL columns;
- whether a rewrite clears the bar: each `variant` row's "vs soft" on the
  16 KiB row, against 10% and against the band the copy row gives.
