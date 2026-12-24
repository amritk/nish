# jwt-verify

What an HS256 token costs to verify, and where the base64url decode inside
that goes. `main.ts` says what each kernel times. In short:

| kernel | times |
| --- | --- |
| `verify` | `JwtVerifier.verify` on a whole token: header and signature decoded, the HMAC over the signing input, the tag compared with `timingSafeEqualAt`, the claims decoded and checked |
| `midstate` | the HMAC alone over the signing input, from a precomputed key midstate (`hmacCopySha256`), as a server that keys once does it |
| `decode-server` | the three segments decoded by an if-chain sextet, one character at a time, into buffers the caller owns: the decoder a JWT server ships |
| `decode-std` | the same segments, each already a string, decoded by `nish/crypto/base64url`'s `base64urlDecode` |
| `decode-old` | the same, decoded by `./old.ts`: `base64urlDecode` as it was on main before this bench (`freeze.mjs` writes it) |

There are two token shapes:

- **148 B:** the token the server issues: a 50-byte claims body (`sub`,
  `iat`, `exp`) under `{"alg":"HS256","typ":"JWT"}`, and a 104-byte signing
  input, which `main.ts` asserts. That input is two blocks after the ipad
  midstate, so a verify takes three compressions with the outer block. A
  `role` claim does not fit in 104 B. `"role":"user"` makes the input 123 B,
  which needs a fourth compression.
- **507 B:** 319 bytes of claims (`iss`, `aud`, `jti` and more) and a 463-byte
  signing input: the long case, a little over the ~300 B of claims the plan
  names.

## Running it

```
npm run build
node bench/jwt-verify/run.mjs --validate      # checksums only, no timing
node bench/jwt-verify/run.mjs --base <rev>    # a full run, with a before column
node bench/jwt-verify/run.mjs --only decode --instructions
```

Each case calibrates one iteration count to about 200 ms a run. Every column
runs that count in at least 11 interleaved rounds. A column's row gives its
min, median and max ns/op over the rounds, and its spread: max less min over
the median, a build's own scatter beside the copy's band.

The columns are:

- `nish`, the baseline `--profile speed` build;
- `nish-copy`, the same bytes run again;
- `v3`, the `--cpu x86-64-v3` build;
- `base`, `--base`'s build;
- one column per `--binary`.

A hashing case adds `nish soft` and `v3 soft`, the same builds under
`NISH_SHA256=soft`, the portable SHA-256 a CPU with neither SHA-NI nor AVX2
runs, and `nish avx2` and `v3 avx2`, the same builds under
`NISH_SHA256=avx2`. That is the AVX2 and BMI2 body a CPU without SHA-NI runs,
such as the Xeon Platinum 8260, forced here on a CPU that has SHA-NI. Each is
given against its soft column (`nish avx2` against `nish soft`, `v3 avx2`
against `v3 soft`) and `v3 soft` against `nish soft`. On a CPU without AVX2
and BMI2 the avx2 columns run the portable code.

**The band** is `nish-copy` against `nish`: the same bytes, so any
difference between them is noise. It covers only byte-identical binaries. Two
builds that differ only in where their code lands can sit further apart than
the band (the `base` column does, on `verify`, with the same instruction
count), so a claim that a column did *not* move rests on its instruction
count. A change counts only outside the band, and only when it repeats on a
second run.

Every column must print the case's pinned checksum.

`--instructions` counts instructions under callgrind: (a 12,000-iteration run
− a 2,000-iteration one) / 10,000.

## Last measured

Measured on an Intel Xeon @ 2.10 GHz (4 threads; avx2, bmi2, sha_ni and
avx512f all present), `--profile speed`, with `--base 1d92417`: main before
the decoder was rewritten. Runs A and B are full runs of 12 rounds (the
hashing cases) or 16 (the decode cases). Each cell is the median ns a token.
`nish` carries that case's band in brackets, and `base` its distance from
`nish`:

| case | nish A | base A | nish B | base B | instructions nish / v3 / base |
| --- | --- | --- | --- | --- | --- |
| decode-std 148 B | 426 (±0.4%) | 701 (+64.7%) | 367 (±6.1%) | 777 (+111.6%) | 4,428 / 3,780 / 9,295 |
| decode-std 507 B | 1,166 (±0.3%) | 2,446 (+109.7%) | 1,151 (±26.2%) | 2,637 (+129.2%) | 13,595 / 11,096 / 31,050 |
| decode-server 148 B | 414 (±3.0%) | 396 (−4.2%) | 425 (±7.1%) | 404 (−4.9%) | 5,421 / 5,075 / 5,421 |
| decode-server 507 B | 1,364 (±0.6%) | 1,299 (−4.8%) | 1,420 (±22.5%) | 1,508 (+6.2%) | 17,971 / 16,676 / 17,971 |
| verify 148 B | 1,282 (±4.8%) | 1,333 (+3.9%) | 1,380 (±5.7%) | 1,411 (+2.3%) | 24,317 / 21,966 / 24,317 |
| verify 507 B | 4,667 (±17.6%) | 3,985 (−14.6%) | 3,668 (±1.7%) | 3,753 (+2.3%) | 70,504 / 63,688 / 70,504 |
| midstate 104 B | 424 (±4.4%) | 425 (+0.3%) | 473 (±4.8%) | 471 (−0.3%) | 12,910 / 10,836 / 12,910 |
| midstate 463 B | 734 (±2.7%) | 761 (+3.8%) | 709 (±3.0%) | 737 (+4.0%) | 33,394 / 27,804 / 33,394 |

Run B's bands on the 507 B decode cases were ±22–26%, too wide to settle the
std-against-server question. Run C repeated only those cases
(`--only decode-s`):

| case | nish C | base C |
| --- | --- | --- |
| decode-std 148 B | 390 (±3.3%) | 775 (+98.7%) |
| decode-std 507 B | 1,113 (±0.9%) | 2,332 (+109.4%) |
| decode-server 148 B | 401 (±7.6%) | 385 (−4.0%) |
| decode-server 507 B | 1,422 (±1.5%) | 1,424 (+0.1%) |

The hashing cases under `NISH_SHA256=soft`, the portable SHA-256 path. `nish
soft` is given against `nish`, and `v3 soft` against `nish soft`, both from
the same run:

| case | nish soft A | v3 soft A | nish soft B | v3 soft B |
| --- | --- | --- | --- | --- |
| verify 148 B | 1,840 (+43.5%) | 1,962 (+6.7%) | 2,253 (+63.3%) | 1,941 (−13.8%) |
| verify 507 B | 6,015 (+28.9%) | 5,251 (−12.7%) | 5,857 (+59.7%) | 5,650 (−3.5%) |
| midstate 104 B | 1,010 (+138.2%) | 1,041 (+3.1%) | 1,042 (+120.5%) | 906 (−13.0%) |
| midstate 463 B | 2,911 (+296.8%) | 2,358 (−19.0%) | 2,640 (+272.7%) | 2,302 (−12.8%) |

What the numbers say:

- **`base64urlDecode` takes 39–56% less time and 52–56% fewer
  instructions**, on every run and both shapes, each far outside its band.
- **Against the server's if-chain decoder, std is faster only on the long
  token.** Every figure here sets `nish`'s std cell against `nish`'s server
  cell from the same run. At 507 B std is 14.5% (A) and 21.7% (C) under
  `decode-server`, outside both columns' bands; run B's −18.9% sits inside
  its ±22–26% bands. It counts 24% fewer instructions. At 148 B there is no
  difference: +2.9% (A), −13.6% (B) and −2.7% (C), with no sign that repeats
  outside the band, although std counts 18% fewer instructions. The likely cause is the output std allocates on each call,
  which the server's decoder does not. No column isolates that cost.
- **`verify` does not move, and should not.** `JwtVerifier` decodes with its
  own `jwtDecode`, whose instruction count is the same on both sides. `base`
  sits just outside the band on verify 507 B in run B (+2.3% against ±1.7%),
  with that same count. The band covers only byte-identical binaries, so
  this conclusion rests on the instruction count, not the timings.
- **Without SHA-NI, `verify` costs 29–63% more**, `midstate` 104 B 2.2–2.4×
  as much and `midstate` 463 B 3.7–4.0×, outside the band on both runs.
- **`--cpu x86-64-v3` takes 13–19% off the soft path outside the band on
  both runs only on `midstate` 463 B** (−19.0% A, −12.8% B). Row by row:
  - `verify` 148 B: +6.7% (A), −13.8% (B); the sign changes.
  - `verify` 507 B: −12.7% (A), −3.5% (B). Faster on both runs, but only run
    B's is outside its band (±1.7%); run A's ±17.6% covers it.
  - `midstate` 104 B: +3.1% (A), −13.0% (B); the sign changes.

  It counts 9.7% fewer instructions on `verify` and 16–17% fewer on
  `midstate`.
- Under callgrind, the soft and SHA-NI columns counted the same, so read the
  soft path's cost from the timings alone. (That was before the AVX2 body:
  valgrind reports AVX2 and BMI2 but not SHA-NI, so `--instructions` now
  counts the AVX2 body in `nish` and `v3` and in the avx2 columns.)

### The AVX2 body

Measured on an Intel Xeon @ 2.30 GHz (4 threads; avx2, bmi2, sha_ni and
avx512f all present), `--profile speed`, with the runtime that adds the AVX2
body. The CPU has SHA-NI, so the avx2 columns force the body with
`NISH_SHA256=avx2`; it was not measured on a CPU without SHA-NI. Two full
runs of 14 rounds; each cell is the median ns a token, run 1 / run 2, and
the change is against the soft column of the same build in the same run:

| case | nish (sha-ni) | nish soft | nish avx2 | avx2 vs soft | v3 avx2 vs v3 soft | band |
| --- | --- | --- | --- | --- | --- | --- |
| verify 148 B | 751 / 752 | 1,043 / 1,045 | 990 / 990 | −5.1% / −5.3% | −2.4% / −2.3% | ±0.1% / ±0.1% |
| verify 507 B | 2,142 / 2,136 | 3,163 / 3,165 | 2,987 / 2,982 | −5.6% / −5.8% | −3.7% / −3.7% | ±0.3% / ±0.1% |
| midstate 104 B | 216 / 216 | 509 / 508 | 444 / 445 | −12.6% / −12.5% | −7.9% / −8.0% | ±0.0% / ±0.1% |
| midstate 463 B | 434 / 433 | 1,455 / 1,457 | 1,236 / 1,236 | −15.1% / −15.2% | −9.4% / −9.3% | ±0.3% / ±0.2% |

Instructions a token under callgrind (`--instructions`). Valgrind has no
SHA-NI, so `nish` counts the AVX2 body, as `nish avx2` does:

| case | nish soft | nish avx2 | v3 soft | v3 avx2 |
| --- | --- | --- | --- | --- |
| verify 148 B | 22,248 | 18,423 (−17.2%) | 20,737 | 18,589 (−10.4%) |
| verify 507 B | 67,969 | 56,494 (−16.9%) | 61,923 | 55,479 (−10.4%) |
| midstate 104 B | 11,346 | 7,521 (−33.7%) | 10,143 | 7,995 (−21.2%) |
| midstate 463 B | 31,907 | 20,432 (−36.0%) | 27,118 | 20,674 (−23.8%) |

- **Every hashing case is faster on the AVX2 body**, on both runs, far
  outside the band: 5–6% on verify and 12–15% on midstate at the default
  build.
- **`midstate` gains most** because it is all compression; verify spends the
  rest in base64url, the header and payload checks and the compare.
- **At `--cpu x86-64-v3` the gain is smaller** (2–4% and 8–9%), because
  LLVM already gives the Nish body `rorx` and `andn` there.
- **The AVX2 body is not SHA-NI.** On this CPU the SHA-NI kernel verifies a
  148-byte token in 751 ns against the AVX2 body's 990.

### The AVX2 body at x86-64-v3, against main

This run is the before column for a cut to the per-verify overhead of an
HS256 verify under `NISH_SHA256=avx2` at `--cpu x86-64-v3`. It used the
columns `base v3`, `v3-copy avx2` and `base v3 avx2`, which this bench gained
for it. Setup:

- CPU: Intel(R) Xeon(R) Processor @ 2.30GHz, 4 threads; avx2, bmi2, sha_ni
  and avx512f all present.
- Builds: `--profile speed`.
- Command: `node bench/jwt-verify/run.mjs --base origin/main --rounds 11
  --only verify`. That gives 22 interleaved rounds a column: 215,200
  iterations a round at 148 B, 80,494 at 507 B.
- Every column printed its pinned checksum: `b8d427bd` at 148 B, `db5499e7`
  at 507 B.

`base` was main's std at ae8f4320. The other columns were the std of commit
94ed8b644, which carried the cut listed under "Built and dropped". That
commit was dropped and `main` cannot reach it, so its `std/crypto/hmac.ts`
change is kept here as [`hmac-scratch.patch`](hmac-scratch.patch), the diff
from ae8f4320. To rebuild the run, at a tree whose `std/crypto/hmac.ts` is
ae8f4320's:

```sh
git apply bench/jwt-verify/hmac-scratch.patch
node bench/jwt-verify/run.mjs --base <ref> --rounds 11 --only verify
git apply -R bench/jwt-verify/hmac-scratch.patch
```

Each cell is a median in ns, with the column's spread in brackets:

| case | nish | nish-copy | base | v3 avx2 | v3-copy avx2 | base v3 avx2 |
| --- | --- | --- | --- | --- | --- | --- |
| verify 148 B | 837.6 (4.3%) | 830.9 (−0.8%) | 816.8 (−2.5%) | 1,126.3 (11.2%) | 1,125.0 (−0.1%) | 1,133.6 (+0.6%, 17.8%) |
| verify 507 B | 2,475.8 (9.0%) | 2,480.6 (+0.2%) | 2,377.1 (−4.0%) | 3,255.4 (7.5%) | 3,251.0 (−0.1%) | 3,250.8 (−0.1%, 16.6%) |

The changes are recomputed from the printed medians; the bench printed
+0.7% for `base v3 avx2` at 148 B from the unrounded ones.

The bands, each copy against its own build:

| case | `nish` band | `v3 avx2` band |
| --- | --- | --- |
| verify 148 B | ±0.8% | ±0.1% |
| verify 507 B | ±0.2% | ±0.1% |

What the run shows:

- **Under avx2 at x86-64-v3, the cut does not move verify.**
  - At 507 B, `base v3 avx2` is −0.141% from `v3 avx2`, and the copy of
    the same bytes is −0.135%: the two cannot be told apart.
  - At 148 B, main is 0.6% slower. That is outside the ±0.1% band, but
    main's column spread 17.8% over its 22 rounds, against 11.2% for
    `v3 avx2`, and the result was not repeated.
- **At the default build, main was faster on both shapes, outside the band**:
  −2.5% at 148 B and −4.0% at 507 B.

### Where a verify spends its instructions

`perf` is not installed in the container this was measured in, so this is
an instruction profile, not a time profile: callgrind's self `Ir` by
function, on a `-g` build of `main.ts` (`--profile speed --cpu x86-64-v3
--allow-panics`, main's std at ae8f4320), under `NISH_SHA256=avx2`, 20,000
iterations a kernel. Valgrind runs the AVX2 body, so the hash is the one
measured above. Each cell is the share of the kernel's instructions, then
the instructions a token:

| function | verify 148 B | verify 507 B | midstate 104 B | midstate 463 B |
| --- | --- | --- | --- | --- |
| `nish_sha256_block_avx2` | 33.8% · 6,284 | 34.0% · 18,852 | 78.5% · 6,285 | 91.2% · 18,853 |
| `jwtDecode` and `JwtJson.*` | 46.7% · 8,691 | 54.7% · 30,351 | — | — |
| `sha256Absorb` | 4.0% · 749 | 1.2% · 669 | 9.3% · 749 | 3.2% · 669 |
| `Sha256.digestInto` | 1.7% · 312 | 0.5% · 285 | 3.9% · 312 | 1.4% · 285 |
| `hmacKeyedVerify` | 1.9% · 358 | 0.6% · 358 | — | — |
| `hmacKeyedTag` | 1.5% · 279 | 0.5% · 279 | — | — |
| `JwtVerifier.checkClaims` | 1.4% · 268 | 1.1% · 620 | — | — |
| `memset` (the wipes) | 1.3% · 243 | 0.4% · 243 | 1.4% · 112 | 0.5% · 112 |
| `nish_sha256_compress` | 0.5% · 90 | 0.5% · 270 | 1.1% · 90 | 1.3% · 270 |
| `Sha256.digest` | 0.3% · 60 | 0.1% · 60 | — | — |
| `nish_arena_release` | 0.2% · 38 | under 0.1% | — | — |
| `hmacCopySha256` | — | — | 1.5% · 122 | 0.6% · 122 |

A dash is a function the kernel's loop never calls: it runs once in the
program's setup or not at all, under 0.05% of the kernel's instructions
(the largest are the midstate `jwtDecode` cells, 2 and 9 instructions a
token over the 20,000). The rest is code inlined into `nish_main` (6.5% and
6.2% of verify, 3.9% and 1.5% of midstate) and functions under 0.1% each.
What it rules out:

- **`jwtDecode`** is the largest cost after the hash, 47% and 55% of a
  verify, but its base64url and JSON parsing are outside this stage.
- **The digest allocation** is `Sha256.digest`'s own 60 instructions and
  the arena release's 38: about 0.5% of a 148 B verify, under the `nish`
  band of ±0.8%.
- **The HMAC wrapper**, `hmacKeyedVerify` and `hmacKeyedTag` together, is
  637 instructions: 3.4% of a 148 B verify and 1.1% at 507 B.
- **The scratch was not a cut worth trying.** It removes only the digest
  allocation, at most the 0.5% above, and it added 7 instructions a verify
  under soft SHA-256 (below). The profile was taken after the cut was
  dropped, so it did not inform the choice.

## What is left, ranked

Ranked by what each candidate's code costs a `verify` today, in callgrind's self
`Ir`. The order is the 507 B column's; at 148 B row 4 would come second and row 2
fourth. A cut saves part of that cost, not all of it. None of these was built,
and none has a timing of its own. Each cell is the share of a `verify`'s
instructions, the bench's own loop left out, then the instructions a token:

| # | Candidate | Where the fix lives | 148 B | 507 B |
| --- | --- | --- | --- | --- |
| 1 | `jwtDecode` taking four characters to three bytes a step, with one bounds test a group, instead of a sextet at a time with a test a byte | `std/crypto/jwt.ts` | 20.1% · 3,692 | 22.9% · 12,549 |
| 2 | `JwtJson.scanString` stepping over a run of plain ASCII several bytes at a time; it tests each byte for a control byte, a quote, a backslash and UTF-8 | `std/crypto/jwt.ts` | 7.0% · 1,278 | 15.5% · 8,511 |
| 3 | `JwtJson.keyEquals` asked once a key. The header and claim readers try the names they know one after another, some of them twice, and each try whose length matches compares a byte at a time | `std/crypto/jwt.ts` | 9.0% · 1,646 | 9.9% · 5,406 |
| 4 | The rest of the JSON walk: `next`, `readValue` and `readKey` | `std/crypto/jwt.ts` | 11.3% · 2,073 | 7.1% · 3,876 |
| 5 | `sha256Absorb`, the copy into the block buffer and the loop over whole blocks | `std/crypto/sha256.ts` | 4.1% · 743 | 1.2% · 633 |

Row 1 is not the `base64urlDecodeInto` of "Not pursued": the group loop would be
`jwtDecode`'s own. The std decoder already has one, and the table under "Last
measured" is what suggests it pays: `decode-std` runs 13,595 instructions at
507 B where `decode-server`, one character at a time, runs 17,971. Those are
other programs than `jwtDecode`, so that is a hint and not an estimate.

Nothing here needs constant time: a token's text is public, and
[JWT-2](../../docs/security/crypto-jwt.md) records that it is decoded and
parsed in variable time.

The hash itself, 34.2% and 34.4% of a verify on the AVX2 body, is ranked in
[`bench/sha256-block`](../sha256-block/README.md#what-is-left-ranked).

The figures are callgrind's at d920e4c6b on an Intel Xeon @ 2.60GHz with
valgrind 3.22.0: a `-g` build of `main.ts` at `--cpu x86-64-v3`, under
`NISH_SHA256=avx2` and `NISH_SIMD=base`, a run of 5,000 iterations less one of
2,500. That leaves out signing the tokens. Five runs a shape gave the same count
to 0.1 of an instruction: 18,564.4 and 55,406.1 an iteration, of which the
bench's loop, its fold of the signature and the claims, is 226 and 637. They
split the `jwtDecode` and `JwtJson.*` row of the table above, which is from an older
tree.

## Not pursued

Ideas weighed and left unbuilt, so they carry no measurement:

| idea | why not |
| --- | --- |
| A `base64urlDecodeInto(src, off, len, out)` into a caller-owned buffer in std | Only `JwtVerifier`'s `jwtDecode` would call it: `std/base64.ts` encodes only. The rule is that both would, so it stays out. |
| Removing the `sadd.with.overflow` checks on `j` in the group loop | They are two predictable branches on a public counter a group, beside 4 vectorised sextets. The cut already halves the time. |

## Built and dropped

| idea | measured | why dropped |
| --- | --- | --- |
| `HmacKey` owns a 64-byte scratch, and a keyed tag, copy or verify finishes in it instead of allocating a digest per call (commit 94ed8b644, [`hmac-scratch.patch`](hmac-scratch.patch)) | See the table above. Under `NISH_SHA256=avx2` at x86-64-v3, it moved verify +0.14% at 507 B, inside the copy's ±0.135%, and −0.6% at 148 B, where main's column spread 17.8%. At the default build, main was 2.5% and 4.0% faster. Under callgrind with soft SHA-256 (`node bench/run.mjs --instructions`), it counted 84,212 more instructions on `crypto-jwt-verify`: +0.031%, 7 a verify. | No gain clears the band, and the instruction count rises. `hmac.ts` and `jwt.ts` stay as on main. |

The profile this was aimed at puts `nish_sha256_block_avx2` at 0.27% of the
machine and `jwtDecode` at 0.06%. The projected machine share of a cut is
share × (1 − after/before). With no change outside the band, that is 0.
