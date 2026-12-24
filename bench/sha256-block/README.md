# SHA-256's block function

`run.mjs` times one SHA-256 compression in ns and TSC cycles. It compares:

- Nish's own body (`NISH_SHA256=soft`);
- the SHA-NI kernel the compiler puts in front of it (the default);
- OpenSSL's `sha256_block_data_order`, with `OPENSSL_ia32cap` picking its
  scalar, AVX2 and SHA-NI bodies;
- with `--multibuffer`, OpenSSL's 8-lane AVX2 body.

It then times HMAC-SHA256, HS256 sign+verify and PBKDF2 under both
`NISH_SHA256` settings. Those last three show by timing that the seam is
taken through `std/crypto/hmac.ts`. `tests/run.js`'s "sha256 kernel" section
proves the same thing by counting calls.

```bash
node bench/sha256-block/run.mjs --compiler build/seed/bin/nish        # 11+ interleaved rounds
node bench/sha256-block/run.mjs --binary old=<path to an older build of main.ts>
node bench/sha256-block/run.mjs --compiler build/seed/bin/nish --variant oldmaj+oldsigma --variant v3
node bench/sha256-block/run.mjs --compiler build/seed/bin/nish --cpu x86-64-v3  # main.ts and variants at v3
node bench/sha256-block/run.mjs --compiler build/seed/bin/nish --validate       # checksums only, no timing
node bench/sha256-block/run.mjs --compiler build/nish --avx2 --instructions     # counts, no timing
```

`--avx2` adds a `nish (avx2)` column, the AVX2 body forced with
`NISH_SHA256=avx2` ("The AVX2 body" below). It refuses a CPU without AVX2 and
BMI2. `--multibuffer` adds OpenSSL's 8-lane body and the number of ready
messages at which it beats each one-message column ("Multibuffer" below). It
needs AVX2 and a static `libcrypto.a`, because the shared library does not
export that function.

`--instructions` counts instead of timing: cachegrind's instructions for a run
of 2N iterations less a run of N, over N, so the start of the program is out of
the figure. It needs `valgrind` on `PATH`. Glibc's string functions are pinned
and `NISH_SIMD=base`, as `bench/http1-request/run.mjs --instructions` pins them.
Each count is one run, so `--rounds` does nothing; the other options add their
columns as they do to a timed run, and `--validate` wins over it.

**It counts only a body that ran.** Valgrind's CPU has AVX2 and BMI2 but no
SHA-NI, and there `NISH_SHA256` unset falls back to the AVX2 body. So the mode
asks that CPU what it offers (`cpuid.c`, run under cachegrind), prints the
columns it counted, and names `nish (sha-ni)` and `openssl (sha-ni)` as not
counted. "The AVX2 body" below has SHA-NI counts a call, taken with `ptrace`.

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
| `variants.mjs` | The rewrites of `sha256Compress` that "Trying to close the gap" times, and the parts of the old body (`oldmaj`, `oldsigma`), as edits to `sha256.ts` that refuse a file of another shape. |
| `multibuffer.c` | One call of OpenSSL's `sha256_multi_block` with 8 lanes of `size` bytes each, checked against `SHA256()` before it is timed. |
| `cpuid.c` | Which of the SHA-NI and AVX2 bodies the CPU it runs on can take, for `--instructions`. |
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

### The first pass, at 96a38347

These tables are from before Maj and Σ were rewritten. `maj` here is a wider
form than the one that shipped, and `nested` is now the shipped Σ, so
`variants.mjs` has no `nested` part any more: its `oldsigma` part undoes it.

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
the guard's six branches at entry; no round has one. That is the body at
96a38347: the shipped one's guard has four, and they are its only conditional
jumps.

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

Spreads were 12% to 84%. The best variant was 8% to 9.5% faster on the median
in every run, under this page's 10% bar for a rewrite and inside the spread, so
that pass changed nothing.

### What shipped

`sha256Compress` now has two of those ideas, each one expression in a helper:

- Maj is `y ^ ((x ^ y) & (y ^ z))`, where it was `(x & y) ^ (z & (x ^ y))`.
- Σ0 is `rotr(rotr(rotr(x, 9) ^ x, 11) ^ x, 2)` and Σ1 is
  `rotr(rotr(rotr(x, 14) ^ x, 5) ^ x, 6)`, where each was three rotates of `x`.

Both are the same functions on every input, with no branch and no memory index.

The build is the default x86-64, `NISH_SHA256=soft`. `shipped` is the base and
`oldmaj+oldsigma` is the body it replaced. Counts of `sha256Compress`:

| Variant | Instructions | Stack stores | Stack loads | Register moves |
| --- | --- | --- | --- | --- |
| oldmaj + oldsigma (before) | 3392 | 124 | 124 | 888 |
| oldmaj | 3156 | 123 | 129 | 646 |
| oldsigma | 3322 | 147 | 156 | 827 |
| **shipped** | 3066 | 142 | 153 | 576 |
| ring | 3000 | 136 | 129 | 572 |
| ring + ktable | 1479 | 61 | 114 | 229 |

`ring` keeps the schedule in the first 16 words of `w`. `ktable` then runs
rounds 16 to 63 as a loop of sixteen over a module-level
`const K: readonly u32[]`.

Times are ns a block on the 16 KiB message: 26 interleaved rounds on an Intel(R)
Xeon(R) Processor @ 2.10GHz (avx2, bmi2, sha_ni, avx512f), OpenSSL 3.0.13. The
A-vs-A band is ±0.7%. The host moved between two speeds during the run, which is
what the spread shows; the columns are interleaved, so each one saw both. The
bench code and `std/` of every table here and under "Multibuffer" are those of
the commit "narrow the SHA-256 scalar gap to OpenSSL" on `main`, and every run
was pinned to CPU 3 with `taskset -c 3`.

| Column | min | median | spread | median against shipped |
| --- | --- | --- | --- | --- |
| oldmaj + oldsigma (before) | 158.5 | 197.9 | 27.5% | +8.3% |
| oldmaj | 149.8 | 189.5 | 25.5% | +3.7% |
| oldsigma | 152.3 | 190.9 | 26.0% | +4.5% |
| **shipped** | 144.8 | 182.7 | 24.3% | — |
| shipped, byte copy | 144.4 | 181.5 | 23.9% | −0.7% |
| ring | 143.1 | 179.4 | 23.1% | −1.8% |
| ring + ktable | 152.5 | 190.5 | 26.1% | +4.3% |
| openssl scalar | 135.6 | 172.2 | 28.6% | −5.7% |

So the soft body went from 14.9% behind OpenSSL's scalar body to 6.1% behind it
on the median (16.9% to 6.8% on the minimum), inside the 10 percent of it that
the stage asked for. The rewrite itself takes 7.7% off the median (8.6% off the
minimum), which is under this page's 10% bar for a rewrite. It ships because
that bar protects the source from a rewrite that costs more to read than it
returns, and this one changes three expressions.

The same run on the other cases, `min / median (spread)`:

| Case | before | shipped | median, before to shipped | band | rounds |
| --- | --- | --- | --- | --- | --- |
| block 64 B, ns a block | 245.5 / 302.3 (21.9%) | 236.6 / 268.9 (25.6%) | −11.1% | ±8.1% | 26 |
| hmac-sha256 64 B, ns | 1173.4 / 1286.0 (28.9%) | 1117.2 / 1252.2 (24.2%) | −2.6% | ±6.6% | 24 |
| hs256 sign+verify, ns | 3437.7 / 4235.2 (22.0%) | 3353.7 / 4034.4 (23.5%) | −4.7% | ±0.5% | 18 |
| pbkdf2 1000, µs | 339.7 / 425.8 (38.5%) | 314.6 / 402.9 (37.7%) | −5.4% | ±1.9% | 18 |

The HMAC row is inside its band.

**At `--cpu x86-64-v3` the rewrite is a small loss.** The same machine and pin
(`taskset -c 3`), `--cpu x86-64-v3 --avx2 --variant oldmaj+oldsigma`, `min / median (spread)`:

| Case | before | shipped | median, before to shipped | band | rounds |
| --- | --- | --- | --- | --- | --- |
| block 16 KiB, ns a block | 145.4 / 179.9 (22.7%) | 149.2 / 185.8 (22.8%) | +3.3% | ±0.7% | 16 |
| block 64 B, ns a block | 237.9 / 275.5 (22.2%) | 239.3 / 293.7 (20.9%) | +6.6% | ±1.5% | 16 |
| hmac-sha256 64 B, ns | 1146.2 / 1391.2 (22.5%) | 1163.5 / 1425.7 (28.4%) | +2.5% | ±1.3% | 16 |
| hs256 sign+verify, ns | 3370.5 / 3899.4 (20.0%) | 3401.8 / 3915.6 (19.2%) | +0.4% | ±0.6% | 20 |
| pbkdf2 1000, µs | 347.6 / 438.4 (22.6%) | 355.0 / 444.5 (27.5%) | +1.4% | ±0.1% | 20 |

The cause is the nested Σ. A second run split the two changes (18 rounds on the
16 KiB message, band ±2.0%). The host changed speed inside it, so its medians
do not order the columns and the minima are the figure to read:

| Column at v3 | Instructions | min | median | spread |
| --- | --- | --- | --- | --- |
| oldmaj + oldsigma (before) | 2841 | 145.5 | 147.3 | 28.1% |
| oldmaj (new Σ only) | 2841 | 152.5 | 168.6 | 25.2% |
| oldsigma (new Maj only) | 2767 | 143.7 | 169.6 | 23.9% |
| **shipped** | 2769 | 149.4 | 155.8 | 26.6% |

Cachegrind (valgrind 3.22.0, `NISH_SHA256=soft`) on the same two builds gives, for
one iteration of each case, the difference between a short and a long run over the
iterations between them (20 and 120 for the 16 KiB block, for instance):

```bash
node bench/sha256-block/run.mjs --compiler build/nish --cpu x86-64-v3 --avx2 --variant oldmaj+oldsigma --validate
for n in 20 120; do
  NISH_SHA256=soft valgrind --tool=cachegrind --cache-sim=yes --cachegrind-out-file=/dev/null \
    build/bench/sha256-block/sha256-block block 16384 $n   # variant-oldmaj+oldsigma/sha256-block for before
done
```

| Case, before → shipped | Instructions | Data references | L1 data misses |
| --- | --- | --- | --- |
| block 16 KiB | 737,009 → 713,108 | 96,329 → 106,866 | 7.5 → 7.5 |
| block 64 B | 6,179 → 5,993 | 958 → 1,040 | 7.1 → 7.1 |
| hmac-sha256 64 B | 15,861 → 15,396 | 2,522 → 2,727 | 15.5 → 15.5 |
| hs256 sign+verify | 51,545 → 50,987 | 12,815 → 13,061 | 22.4 → 22.5 |
| pbkdf2 1000 | 6,949,051 → 6,762,864 | 1,180,375 → 1,262,456 | 22.8 → 22.6 |

L1 instruction misses are 0.04 or fewer an iteration on both sides, but for
hs256's 31. So the slower rows run fewer instructions and miss no more: neither
more work nor more cache misses explains them. The 41 more data references a
block are stack spills, 299 `rsp` loads and stores in the body against 257. They
come with the new Maj, whose build alone has 299 as well and the lowest minimum
of the four. The new Σ alone has 246 and the highest.

What cachegrind does not count is latency. The nested Σ is one chain of three
rotates and two XORs, five cycles deep, where three rotates of `x` side by side
are three deep. On the default build the nesting pays for that by saving register
copies, because `rol` overwrites its operand. At v3 `rorx` does not, so the
nesting saves nothing: one Σ1 and the move that feeds it back is 6 instructions
in either form, and llvm-mca 18 gives 100 of them 403 cycles before and 603
after:

```bash
printf 'rorxl $6,%%edi,%%eax\nrorxl $11,%%edi,%%ecx\nxorl %%eax,%%ecx\nrorxl $25,%%edi,%%eax\nxorl %%ecx,%%eax\nmovl %%eax,%%edi\n' \
  | llvm-mca -mcpu=icelake-server | grep 'Total Cycles'   # three rotates of x
printf 'rorxl $14,%%edi,%%eax\nxorl %%edi,%%eax\nrorxl $5,%%eax,%%eax\nxorl %%edi,%%eax\nrorxl $6,%%eax,%%eax\nmovl %%eax,%%edi\n' \
  | llvm-mca -mcpu=icelake-server | grep 'Total Cycles'   # nested
```

It ships as it is because that build does not run this body unless told to.
`--cpu x86-64-v3` needs a CPU with AVX2 and BMI2, and such a CPU runs the AVX2 or
the SHA-NI kernel. Only `NISH_SHA256=soft` puts the Nish body there.

### What is left, and the K table

The first pass blamed the compiler: `const K: u32[] = [...]` at module level was
refused. A `readonly u32[]` one compiles now, and it does not help. With the
table the body is half the size (1479 instructions against 3000) and 6.2% slower
on the median than the same body without it. Each of the 48 looped rounds loads
its constant, where the unrolled body has it as an immediate.

The 16-word schedule on its own (`ring`) is 1.8% faster. That is too little to
change how the schedule is written, so it stays a variant.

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

This section's soft figures (157.5 ns and 3414 instructions a block) are from
before "What shipped" above. The kernel has not changed; the body it is compared
with is now 7.7% faster on the default build.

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
57.6. The Nish AVX2 body is level with OpenSSL's scalar body on 16 KiB,
and 14% behind its AVX2 body, which schedules two blocks at once in ymm
registers. OpenSSL's scalar body rotates with `ror`, not `rorx`:
`objdump -d --disassemble=sha256_block_data_order` on 3.0.13's `libcrypto.a`
shows 256 of the first and none of the second. The shared library has no symbols
to find it by.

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

An 8-lane AVX2 body hashes one block of each of 8 messages at once. A call costs
the same however many lanes hold a message, so it pays once enough messages are
ready together. `--multibuffer` measures how many, with OpenSSL's own 8-lane
body (`sha256_multi_block`, which TLS uses) standing in for one Nish does not
have:

```bash
taskset -c 3 node bench/sha256-block/run.mjs --compiler build/nish --avx2 --multibuffer
```

One 8-lane step, a block in each lane, took 289.4 ns at the minimum and 362.8 ns
on the median (spread 30.1%, 26 rounds, in the 16 KiB run under "What shipped").
`k` is the smallest number of equal messages for which that call is quicker than
hashing them one after another; the range is the smallest and largest `k` of any
round.

The third column is not the ratio of the medians beside it. It is the median of
the rounds' own ratios, each an 8-lane call over the one-message time of the same
round, so a change of clock speed between rounds cancels: 362.8 over 146.0 is
2.48, where the rounds' median is 2.52. `k` itself is computed from the two
medians, and its range from the rounds' ratios.

| One-message body | median ns a block | 8-lane step, in its blocks | messages needed (range) |
| --- | --- | --- | --- |
| Nish soft | 182.7 | 1.99 | 2 (2–3) |
| Nish AVX2 kernel | 164.4 | 2.21 | 3 (2–3) |
| OpenSSL scalar | 172.2 | 2.12 | 3 (2–3) |
| OpenSSL AVX2 | 146.0 | 2.52 | 3 (2–4) |
| Nish SHA-NI kernel | 46.8 | 7.70 | 8 (7–10) |
| OpenSSL SHA-NI | 39.8 | 9.01 | 10 (8–12), more than the 8 lanes there are |

So on a CPU without SHA-NI, **3 messages must be ready** for 8 lanes to beat the
AVX2 body a Nish program runs there, and 2 to 3 to beat the soft body, whose
median sits on the edge of 2. With SHA-NI there is next to nothing to gain:
the median needs all 8 lanes full against the Nish kernel, more than 8 in some
rounds, and more than 8 on the median against OpenSSL's.

What this figure rests on:

- **The 8-lane body was seen to run.** Under the `openssl avx2` mask, a gdb
  breakpoint on each `sha256_multi_block*` symbol of the `multibuffer` binary
  stops in `sha256_multi_block_avx2` on every one of the 8 calls of a
  3-iteration run, and never in `sha256_multi_block_shaext`. Without the mask
  all 8 stop in `_shaext`, two lanes at a time. That was a check by hand:
  `run.mjs` sets the mask and requires AVX2, and does not look at the body.
- **The CPU has SHA-NI.** No CPU without it was available, so the one-message
  bodies were forced with `NISH_SHA256` and `OPENSSL_ia32cap`. All of them and
  the 8-lane body ran on the same core in the same rounds. Skylake-SP and Cascade
  Lake may give another ratio, and may lower the clock under AVX2; "Rerunning on
  target B" is the check.
- **It counts the block function alone.** Collecting the messages, laying their
  schedules out across lanes and splitting the digests back out are extra. On
  64 B messages the run gives 2 (2–2) for both Nish bodies, but those columns
  include `sha256()`'s own work around its two blocks and the 8-lane one does
  not, so the 16 KiB row is the one to use.
- **The 8-lane body reads more memory.** Its call streams 8 messages of 16 KiB,
  128 KiB in all, which does not fit a level 1 cache; the others stream one of
  16 KiB. That can only slow the 8 lanes, so it can only raise the number of
  messages needed.
- **The messages are equal in length.** With unequal ones, lanes go idle when the
  short messages finish.

A server sees about 3 requests per epoll wake, which is the smallest number that
wins here. On the block function alone 8 lanes would then take 2.21 blocks' time
where the AVX2 kernel takes 3. That is before the collecting and laying out that
this figure leaves out, and only when the 3 messages are equal in length and
hashed together. A wake with 2 loses on the median. It is not built.

## What is left, ranked

Ranked by what the code costs its caller today, as a share of that case. A cut
saves part of that cost, not all of it. None of these was built. Rows 1, 2, 4
and 5 are instruction counts, not timings, and an instruction saved is not time
saved ("The AVX2 body" above ran 37% fewer in 17% less time). They leave the
bench's own loop out of both the cost and the case ("What the shares are of"
below).

| # | Candidate | Where the fix lives | Cost today | Who gains |
| --- | --- | --- | --- | --- |
| 1 | `base64urlEncode` writing a `u8[]` and ending in one `String.fromBytes`, instead of a `string` a character and a `join`. Candidate 1 of [`bench/runtime-copies`](../runtime-copies/README.md#what-is-left-ranked). The character byte must stay stored, never used as an address | `std/crypto/base64url.ts` | 25.6% of `hs256`: 11,718 of 45,800 instructions an iteration, with what it calls | whoever signs a JWT or encodes base64url; a verify does not call it |
| 2 | The AVX2 body scheduling two blocks at once in ymm registers, as OpenSSL's does | `runtime/runtime-sha256.c`, inside its `.text` budget | 296 of the body's 2,085 instructions a block, 14%, are over OpenSSL's 1,789; in time the 16 KiB case is 14% behind ("The AVX2 body") | messages of two blocks or more on a CPU with AVX2 and no SHA-NI |
| 3 | The SHA-NI kernel's distance from OpenSSL's | `runtime/runtime-sha256.c` | 36.1 against 31.9 ns a block at the minimum, 12% of the 16 KiB case's time ("The AVX2 body"). What the 4 ns are is not measured, and `--instructions` cannot count this body | every hash on a CPU with SHA-NI |
| 4 | The work around the compressions of a short message: the constructor, padding, `sha256Absorb` and the digest | `std/crypto/sha256.ts` | 333 of 4,567 instructions, 7% of a 64 B `sha256` on the AVX2 body. The runtime's `nish_sha256_compress`, which picks the body, is 60 more and not in this row | short hashes, and more so under SHA-NI, where the blocks are cheaper |
| 5 | `nish_array_grow` outside `base64urlEncode`: the JWT code inlined into the bench's `main` grows arrays 23 times an iteration. Part of candidate 3 of `bench/runtime-copies` | `std/crypto/jwt.ts` | 2.6% of `hs256`: 1,177 of 45,800 instructions an iteration; one allocation an array stays | JWT signing |

The 8-lane body is not in the list: "Multibuffer" above says when it would pay
and that it is not built.

Whole iterations, the bench's loop included, from `--avx2 --instructions` with
`build/nish` at d920e4c6b (Intel Xeon @ 2.60GHz, valgrind 3.22.0, OpenSSL
3.0.13, default `--cpu`). Each is the median of five runs, and no count moved by
more than 0.7 instructions an iteration between them. The unit is a block for
the first row and an iteration for the rest:

| Case | nish-soft | nish (avx2) | openssl scalar | openssl avx2 |
| --- | ---: | ---: | ---: | ---: |
| block 16 KiB, a block | 3,080.8 | 2,136.8 | 2,799.9 | 1,790.7 |
| block 64 B | 6,613.6 | 4,725.6 | 6,090.0 | 4,472.0 |
| hmac-sha256 64 B | 16,745.4 | 12,025.5 | 27,701.1 | 23,656.0 |
| hs256 sign+verify | 52,572.9 | 46,908.9 | — | — |
| pbkdf2 1000 | 6,889,811.6 | 4,999,923.6 | — | — |

### What the shares are of

The table above cannot say which code an instruction belongs to, so rows 1, 2, 4
and 5 are callgrind's `Ir` of a `-g` build of the same tree, under the same
settings, a run of 2N iterations less a run of N. Five runs of each differed by
at most 0.3 instructions an iteration:

| Instructions an iteration | block 16 KiB | block 64 B | hs256 |
| --- | ---: | ---: | ---: |
| all | 549,146.8 | 4,725.7 | 46,809.1 |
| the bench's own loop | 159 | 159 | 1,009 |
| the case, all less the loop | 548,988 | 4,567 | 45,800 |
| of it, the AVX2 body | 535,845 | 4,170 | 12,510 |

- **The bench's loop** is `tweak` and the checksum's `fold` in the block cases.
  In `hs256` it is `foldText` over the token and the claims' two numbers made
  into text. Joining the claims template is still in the case: the profile does
  not part it from the joins `jwtSignString` inlines, and the two together are
  at most 458 instructions, 1%.
- **Row 2** is the two bodies alone, over the 16 KiB case's 257 blocks: 535,845
  instructions against 459,818 in OpenSSL's block function under the `openssl
  avx2` mask. The first table's 2,136.8 a block also holds `sha256Absorb` and
  `nish_sha256_compress`, which a wider body would not change.
- **Row 4** is the self `Ir` of `sha256`, the `Sha256` constructor,
  `sha256Absorb` and `digestInto`.
- **Rows 1 and 5** are inclusive. All 23 of row 5's calls come from lines of
  `std/crypto/jwt.ts`, none from the bench.

## Rerunning on target B (Cascade Lake)

Prerequisites: clang, GNU binutils' `objdump` (2.32 or later, for
`--disassemble=SYM`), `taskset` (util-linux), the libcrypto headers
(`libssl-dev`, whose `libcrypto.a` the 8 lanes link), the `openssl` CLI, and the
seed that builds the compiler.

```bash
set -o pipefail
git checkout main && npm ci
bash scripts/fetch-seed.sh --force && npm run build
grep -o 'sha_ni\|avx2\|bmi2' /proc/cpuinfo | sort -u   # Cascade Lake has no sha_ni
taskset -c 3 node bench/sha256-block/run.mjs --compiler build/nish --rounds 15 \
  --avx2 --multibuffer --variant oldmaj+oldsigma --variant oldmaj --variant oldsigma \
  --variant ring --variant ring+ktable --variant v3 \
  | tee build/sha256-block-B.txt
```

`--compiler build/nish` times the checkout's `std/`. `--compiler
build/seed/bin/nish` would time the last release's, where a `sha256.ts` change
that has not been released is missing.

Cascade Lake has no SHA extension, so its default column takes the AVX2 body.
The `nish (sha-ni)` and `openssl (sha-ni)` columns then time the same bodies
as `nish (avx2)` and `openssl avx2`. On target B, read:

- whether the gap is real there: `nish-soft` against `openssl scalar` and
  `openssl avx2` on the 16 KiB row, with the `openssl speed` table as a check
  on the OpenSSL columns;
- whether a rewrite clears the bar: each `variant` row's "vs soft" on the
  16 KiB row, against 10% and against the band the copy row gives;
- how many messages an 8-lane body needs: the multibuffer table's `nish (avx2)`
  row for 16 KiB, which is 3 here.
