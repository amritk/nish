# WP41: a 64×64→128 high product with a wasm fallback

Nish has no 64×64→128 product. Before this package, std built the high half
of a `u64` product from four 32×32 products in two places:
`p256FiatMulxU64Hi` in `std/crypto/p256.ts` and `jsonTokMulHigh` in
`std/json-tokenizer.ts`. `docs/crypto-performance.md` named the missing
product as the larger lever for X25519 (ten 26/25-bit limbs and 100 products
per multiply, against fe51's 25) and for Poly1305.

State and stages: the parent issue
[#2046](https://github.com/amritk/nish/issues/2046), specified by
`.claude/plans/wp41-mul-high.plan.md`.

## The first measurement, and why it was declined

WP41 was first measured on Poly1305 with 64-bit limbs over a wide multiply. It
was 14% to 21% faster natively and 19% to 27% slower on wasm32, so it was
declined, and the roadmap recorded it in one line under "Not built".

The wasm32 loss came from changing the algorithm, not from the product. Wider
limbs halve the number of products only when the product is one instruction.
On wasm32, where it is four, the wider limbs cost more than the 26-bit
schedule they replace. The answer is to keep both algorithms in std and let
the build keep one. `mulHighIsNative()` is a compile-time constant, so LLVM
deletes the path a target does not take.

## Decisions

| Decision | Choice | Why |
| --- | --- | --- |
| Surface | A global builtin `mulHigh(a: u64, b: u64): u64`, declared beside `ctSelect` in `runtime/nish.d.ts` | It follows the `ctSelect`/`ctEq` precedent: a pure function on `u64` with no import. LLVM needs no target intrinsic for it |
| Operands | `u64` only; anything else is NL2823 | The high half is defined for one width. A `u32` caller widens with `toU64` and says so |
| Native lowering | `zext` both operands to `i128`, then `mul`, `lshr 64` and `trunc` | This is portable IR. LLVM picks `mul` (baseline x86-64), `mulx` (where BMI2 is allowed) or `umulh` (AArch64) itself |
| wasm32 lowering | The four 32×32→64 product sequence std wrote by hand, emitted inline, with no `i128` and no `__multi3`. One cross product goes into the middle column whole and only the other is masked (S4) | wasm has no wide multiply. Emitting it inline links no compiler-rt, and with one mask it costs no more than the old helpers ([the counts](#s4-one-cross-product-left-unmasked)) |
| Algorithm fallback | A second builtin, `mulHighIsNative(): boolean`. It is a constant `true` on 64-bit native targets, and `false` on wasm32 and under Node | std keeps both algorithms and the build keeps one. A constant `i1` lets LLVM delete the unused path |
| TypeScript reading | `mulHigh` is `(a * b) >> 64n` over the BigInt that `runtime/nish.mjs` uses for `u64`, and `mulHighIsNative` is `false` | The answers are exact, and Node keeps running the narrow-limb code |
| Attributes | No new attribute in `src/analysis/attributes.ts` | The call is not a panic site, holds no index, and reads no memory |
| Capability | `CAP_NONE` | It touches nothing outside its operands |
| Constant time | `mulHigh` has no data-dependent branch on any lowering. x86 `mul`/`mulx` and AArch64 `umulh` are constant time on the CPUs the CT checker models | This is recorded in each security record a drop-in touches. `tests/ct-asm.js` already models `mulx` (CT-5) |
| Measured bars | Each std stage has a pre-registered bar. A stage that misses its bar lands its measurement and no std change | This has been the repo's rule since WP38: nothing ships on a hunch |
| Rolling freeze | `src/` may not call `mulHigh` until the next release, but std may use it in the same PR | CLAUDE.md |

## The bars

Each bar is measured interleaved, at the base SHA and at the head, on one
machine. "Beyond the band" means outside the spread that a byte-identical copy
of the base shows on the same run.

1. **S1 drop-ins (P-256, JSON tokenizer).**
   - P-256 verify and sign op/s natively at least 1.15x the base at the
     minimum, beyond the band.
   - canada.json tokenize not slower outside its band.
   - No wasm32 P-256 workload slower outside its band.

   A missed bar keeps the builtin and drops the drop-in that missed, with the
   measurement recorded.
2. **S2 X25519 fe51.** Built; see
   [below](#s2-x25519-on-five-51-bit-limbs).
   - x25519 op/s natively at least 1.4x the base at the minimum, beyond the
     band, in two runs.
   - wasm32 x25519 not slower outside its band.
3. **S3 Poly1305 on 64-bit limbs.** Built; see
   [below](#s3-poly1305-on-64-bit-limbs).
   - ChaCha20-Poly1305 seal at 16 KiB and 1 MiB natively at least 10% faster
     than the base at the minimum, beyond the band, in two runs.
   - wasm32 not slower outside its band.
4. **S4 the wasm32 lowering with one cross product unmasked.** Built; see
   [below](#s4-one-cross-product-left-unmasked).
   - `jsonTokEiselLemire`'s wasm32 instruction count no higher than before
     S1.
   - The `mul_high_wasm32` golden shorter by at least the `and` dropped.
   - json tokenize and P-256 on wasm32 not slower outside their band.

For S2 and S3, a missed bar lands no std change, and for S4 no `src/` change:
the measurement is recorded and the stage is marked "measured, not built".

## S2: X25519 on five 51-bit limbs

`std/crypto/x25519.ts` keeps its ten-limb field unchanged and gains a second
one: five limbs of 51 bits in `u64`, which the ladder uses when
`mulHighIsNative()`. That is a build constant, so x86-64 and AArch64 carry the
five-limb ladder, wasm32 keeps the ten-limb one, and Node, which has no wide
multiply either, takes the ten-limb path too. A multiply is 25 wide products
instead of 100 narrow ones, and a square is 15.

A wide product has to be split at bit 51, and splitting it after the multiply
would need a 128-bit sum with a carry out of the low word. Each operand is
shifted up before the multiply instead, `f << 7` and `g << 6`, 13 bits
together. Bit 51 of the product is then bit 64, so `mulHigh` answers the part
above bit 51 and the low word shifted down by 13 answers the rest. Every column
is a sum of plain `u64` halves that cannot wrap, and no carry is found by a
comparison. That also keeps the field free of the compare-and-select a
constant-time reading would have to follow.

The ladder allocates its fifteen field elements once and wipes them all, and no
field operation allocates. Ed25519 stays on the ten-limb field, whose exported
functions keep their names and answers.

Times are microseconds per operation on an
`Intel(R) Xeon(R) Processor @ 2.30GHz` (4 CPUs, clang 18.1.3, Node 22.24.0): 12
rounds, interleaved in rotated order with a byte-identical copy of the base
(`e669202c`). A native run is 4,000 operations pinned to one CPU, built with
`--profile speed`; a wasm32 run is 1,000 operations under Node's WASI, built
with `--profile wasi`. Each cell is the median and the spread; a ratio above 1
is faster than the base, and a ratio column divides medians unless it says
otherwise.

| Run | Workload | Base | Copy | S2 | Copy, ratio | S2, ratio | S2, ratio of minimums |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | x25519 | 83.32 µs (79.77 µs–89.62 µs) | 81.35 µs (79.78 µs–102.11 µs) | 34.38 µs (33.83 µs–36.36 µs) | 1.024x | 2.424x | 2.358x |
| 1 | x25519-base | 80.78 µs (80.12 µs–92.06 µs) | 80.98 µs (79.73 µs–156.70 µs) | 34.37 µs (33.99 µs–69.83 µs) | 0.998x | 2.350x | 2.357x |
| 2 | x25519 | 81.27 µs (80.26 µs–140.37 µs) | 82.08 µs (80.13 µs–130.03 µs) | 34.27 µs (33.95 µs–38.82 µs) | 0.990x | 2.371x | 2.364x |
| 2 | x25519-base | 81.32 µs (79.71 µs–82.40 µs) | 80.69 µs (79.60 µs–97.13 µs) | 34.47 µs (33.89 µs–37.78 µs) | 1.008x | 2.359x | 2.352x |

| Workload, wasm32 | Base | Copy | S2 | Copy, ratio | S2, ratio | S2, ratio of minimums |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| x25519 | 333.94 µs (328.91 µs–600.09 µs) | 336.51 µs (328.71 µs–610.46 µs) | 358.10 µs (328.50 µs–630.82 µs) | 0.992x | 0.933x | 1.001x |
| x25519-base | 406.94 µs (333.30 µs–627.52 µs) | 364.17 µs (331.48 µs–631.15 µs) | 366.18 µs (339.63 µs–641.76 µs) | 1.117x | 1.111x | 0.981x |

The wasm32 module of this bench is the same bytes on both sides (176,734), so
the whole of the wasm32 table is noise: it shows what this machine does to one
program run twice.

| An x25519 caller | Base | S2 |
| --- | ---: | ---: |
| native `.text`, `--profile speed` | 20,850 B | 13,186 B |
| native `.text`, `--profile size` | 10,261 B | 9,594 B |
| wasm32 module, `--profile wasi` | 20,027 B | 20,027 B, the same bytes |

Every bar holds: the smallest native ratio is 2.352x at the minimum, over a bar
of 1.4x and a copy that moved by at most 2.4% at the median, and no caller is
larger.

Each side builds these from its own tree with its own `build/nish`, and the
answers are checked to match:

```
export WASI_SYSROOT=/usr
build/nish bench/crypto/curves/main.ts -o curves/ --link curves.app --profile speed --allow-panics
build/nish bench/crypto/curves/main.ts -o curvesw/ --link curves.wasm --profile wasi --allow-panics
taskset -c 2 ./curves.app x25519 32 4000                      # then x25519-base
node examples/wasi-host.mjs curves.wasm x25519 32 1000        # then x25519-base
```

## S3: Poly1305 on 64-bit limbs

`std/crypto/chacha20poly1305.ts` keeps its five 26-bit limbs and gains a second
representation, chosen by `mulHighIsNative()`: the accumulator is two whole
64-bit words and the few bits above 2^128, and `r` is two words. x86-64 and
AArch64 carry that one; wasm32 and Node keep the 26-bit limbs. A block is four
wide products and two narrow ones instead of twenty-five narrow ones.

The clamp clears the bottom two bits of the high word of `r`, so `r1 * 5 / 4`
is exact, and what `r1` would put at 2^128 comes back in through it during the
multiply. The bits left from 2^130 up come back times five afterwards. The
words are full, so a sum can lose a carry. Each one is found by comparing the
sum with what was just added, as a 0 or 1 that is added to the next word, never
as a branch: `tests/cases/ct_asm_chacha20poly1305` holds the block and the
finish to that in the disassembly for both targets.

Two radixes were written. 44-bit limbs keep the carries out of the way, as S2's
51-bit limbs do, but take nine wide products a block. They were 1.02x to 1.03x
the base at the minimum on the two sizes the bar names, so they missed it and
were deleted.

The two sizes the bar names, sealing, against the base (`b7bcd356`), with a
byte-identical copy of it beside: 12 interleaved rounds a run on an Intel(R)
Xeon(R) Processor @ 2.10GHz, pinned with `taskset -c 2`. A ratio above 1 is
faster, and each is of medians, then of minimums. Every size, both directions, the wasm32 rows, the
spreads and the commands are in
[docs/BENCHMARKS.md](BENCHMARKS.md#poly1305-on-64-bit-limbs-wp41-s3).

| Run | Native seal | Copy | S3 | 44-bit limbs, not kept |
| --- | --- | ---: | ---: | ---: |
| 1 | 16 KiB | 1.013x, 1.000x | 1.150x, 1.160x | 1.025x, 1.026x |
| 1 | 1 MiB | 0.999x, 0.990x | 1.141x, 1.147x | 1.011x, 1.029x |
| 2 | 16 KiB | 0.984x, 0.981x | 1.142x, 1.122x | 1.013x, 1.017x |
| 2 | 1 MiB | 0.994x, 0.999x | 1.147x, 1.142x | 1.014x, 1.021x |

Every bar holds. The smallest native ratio is 1.122x at the minimum, over a bar
of 1.1x and a copy that moved by at most 1.9%. On wasm32 the medians are 0.980x
to 1.043x, against 0.983x to 1.014x for the copy, and the minimums 0.977x to
1.041x, against 0.978x to 1.045x. The 0.980x, `open` at 1 MiB, is just outside
the copy's range; two runs of 90 rounds at that size read 1.000x and 1.002x. A
longer run of the 64-byte messages, where a slower call would show first, reads
0.991x to 1.001x at the median, against 0.980x to 1.010x for the copy. The RFC
8439 vectors and the AEAD tests also pass under Node, in both number modes, from
the TypeScript that `--emit-ts` writes. That was run by hand; no check repeats
it. A seal
caller is no larger on either target. The wasm32 module is not the same bytes: a
message part of one block now calls the block function directly, not a loop over
blocks.

## S4: one cross product left unmasked

S1 masked both cross products into the middle column. S4 adds one of them
whole, as `jsonTokMulHigh` did:

```
mid  = (p00 >> 32) + (p10 & 0xffffffff) + p01
high = p11 + (p10 >> 32) + (mid >> 32)
```

`mid` cannot wrap. Its first two terms are each at most 2^32 − 1 and `p01` is
at most (2^32 − 1)^2 = 2^64 − 2^33 + 1, so the sum is at most 2^64 − 1. That
is one `and`, one shift and one add fewer. `tests/cases/mul_high_basic`
multiplies 2^33 − 1 by 2^64 − 1, which takes `mid` to 2^64 − 2.

`jsonTokEiselLemire`'s wasm32 instructions, disassembled with LLVM 18:

| Commit | `-O2` | `-O3` | `-Oz` |
| --- | ---: | ---: | ---: |
| `1b1415cc`, before S1 | 263 | 263 | 193, with `jsonTokMulHigh` a separate function |
| `07423c78`, S4's base | 276 | 276 | 276 |
| S4 | 262 | 262 | 262 |

Times are `--profile wasi` builds (`-Oz`) under Node 22.24's WASI on an
`Intel(R) Xeon(R) Processor @ 2.60GHz`: 12 rounds, interleaved with a
byte-identical copy of the base (`07423c78`). Each cell is the median and the
spread; a ratio of medians above 1 is faster than the base. A canada.json run
is 12 tokenizations, and a P-256 run is the whole workload, not one operation.

| Workload | Base | Copy | S4 | Copy, ratio | S4, ratio |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokenize canada.json | 110.8 ms (109.1 ms–117.3 ms) | 109.9 ms (108.5 ms–123.6 ms) | 101.2 ms (97.9 ms–107.7 ms) | 1.009x | 1.095x |
| tokenize request body | 2.97 µs (2.94 µs–3.04 µs) | 2.98 µs (2.91 µs–3.21 µs) | 2.97 µs (2.91 µs–3.23 µs) | 0.997x | 1.001x |
| P-256 public-key | 34.9 ms (34.4 ms–36.5 ms) | 34.8 ms (34.3 ms–36.0 ms) | 32.9 ms (32.3 ms–52.2 ms) | 1.003x | 1.061x |
| P-256 sign | 42.4 ms (42.0 ms–44.0 ms) | 42.6 ms (41.9 ms–44.3 ms) | 40.9 ms (40.2 ms–45.9 ms) | 0.996x | 1.038x |
| P-256 verify | 108.2 ms (105.3 ms–124.3 ms) | 105.6 ms (104.9 ms–111.9 ms) | 99.3 ms (98.3 ms–103.4 ms) | 1.025x | 1.090x |

Every bar holds: no row is slower than the base outside its copy's band, and
the request body does not move.

Each side builds these from its own tree with its own `build/nish`, and the
answers are checked to match:

```
export WASI_SYSROOT=/usr
build/nish bench/json-compare/main.ts -o corpus/ --link corpus.wasm --profile wasi --allow-panics
build/nish bench/json-tokenizer/main.ts -o body/ --link body.wasm --profile wasi --allow-panics
build/nish bench/p256.ts -o p256/ --link p256.wasm --profile wasi --allow-panics
node examples/wasi-host.mjs corpus.wasm tokenize bench/json-compare/cache/corpus/canada.json 12 AT
node examples/wasi-host.mjs body.wasm 150000
node examples/wasi-host.mjs p256.wasm 1 public-key   # then sign, verify
```

`AT` is the byte offset of a digit inside a number, which the bench changes
between iterations.
