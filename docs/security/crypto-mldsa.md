# Security record: ML-DSA-65 verification

The record of `nish/crypto/mldsa` (#3897, stage M1 of #3910): verification of
pure ML-DSA-65 signatures, as FIPS 204 defines them. It sets down what the
module refuses and why, what it does not claim, and the test that pins each
property. It is written with the code rather than after an audit, so that the
audit starts from evidence.

Anchors are function names in `std/crypto/mldsa.ts` as the stage lands it, on
a branch from `dacb16ff`.

**Result.** The 15 ML-DSA-65 cases with an external interface and a pure
message in NIST's ACVP `ML-DSA-sigVer-FIPS204` file, and all 210 cases of
Wycheproof's `mldsa_65_verify_test.json`, answer their files' values. An input
that is not a valid signature answers `false`, never a panic (MLDSA-1). Each
refusal has a test that fails when that refusal alone is removed (see
[Refusals](#refusals)). Every panic site the prover counts in the file is
proven. One finding is open, and it is Low:

- a caller cannot free the memory a call allocates, about 8 KB (MLDSA-5).

## Scope

| File | Functions |
| --- | --- |
| `std/crypto/mldsa.ts` | `mldsa65Verify`, `MLDSA65_PUBLIC_KEY_SIZE`, `MLDSA65_SIGNATURE_SIZE`, and everything they reach: `zetaTable`, `csub`, `reduce`, `mul`, `ntt`, `invNtt`, `expandA`, `sampleInBall`, `readHints`, `readZ`, `zTooLarge`, `readT1`, `useHint` |

Out of scope:

- Key generation and signing, which the module does not define.
- ML-DSA-44 and ML-DSA-87, HashML-DSA (the pre-hash form), and the interfaces
  that take the 64-byte message representative or skip the context.
- SHAKE128 and SHAKE256, which have their own record,
  [crypto-sha3.md](crypto-sha3.md).
- Where the public key comes from. The module says that a signature is valid
  under a key, not whose key it is.
- X.509 and JWT, whose use of this module brings its own review.

**API shape.** `mldsa65Verify(pub, msg, ctx, sig)` takes four byte arrays and
answers one boolean. The context is an argument and not a default, so a caller
that has none writes `[]`. A `false` does not say which check refused.

## Threat model

The attacker controls the signature, the message and the context, of any
length and content, and may control the public key. A win is any of these:

- `true` for a signature that FIPS 204 Algorithm 3 refuses, a second encoding
  of a valid signature included;
- `false` for one it accepts;
- a panic, or a read or write outside an array;
- work out of proportion to the length of the input.

**Secrets.** There are none. The key, the message, the context and the
signature are public, and everything computed from them is too. The module
therefore holds no `Secret`, wipes nothing, and claims no constant time: it
returns at the first check that fails, and the compare of the commitment hash
stops at the first byte that differs (MLDSA-3).

## Method

**Specification.** FIPS 204:

- §5.3, Algorithm 3: the context and the message representative;
- §6.3, Algorithm 8: verification;
- §7.1 and §7.2, Algorithms 18, 19, 21 and 28: the encodings;
- §7.3, Algorithms 29, 30 and 32: sampling;
- §7.4, Algorithms 36, 37 and 40: high bits and hints;
- §7.5 and Appendix B, Algorithms 41 and 42: the NTT and its factors.

The module was written from the specification, not ported. Its vector spec is
`specs/fips204-mldsa.md` (contract `contracts/fips204-mldsa.json`, pinned by
`test/spec/fips204-mldsa.ts`), whose expected values come from a separate
Python implementation, `specs/fips204-mldsa.kat.py`.

**Agreement.** In `tests/link/crypto_mldsa/`:

| Source | Cases | What they hold |
| --- | --- | --- |
| ACVP `ML-DSA-sigVer-FIPS204`, group 3 | 15 | 3 valid; the rest with a modified message, commitment, z or hint |
| Wycheproof `mldsa_65_verify_test.json` | 210 | every case of the file, its wrong-size inputs included |
| `checks.ts` | 22 | one valid signature altered in places the files leave out, and crafted edges |

The crafted edges use a key whose t1 is zero. c times t1 is then zero, so any z
verifies with the commitment hash that A z gives. That reaches a coefficient
of z at exactly gamma1 - beta, non-zero padding after no hints, and hints out
of order in the last row alone. No published case holds any of them. The suite
prints "mldsa: 247 passed, 0 failed, 0 skipped".

**Panic sites.** `link/crypto_mldsa_proven` builds a program that reaches the
export under the default rule (no `--allow-panics`) and pins its
`--emit-panics` report. In `std/crypto/mldsa.ts` there are 62 index,
56 overflow and 1 divide site, all proven, and 3 allocation sites, which are
allowed. None is unproven.

Some of the length tests that the prover needs always pass: they test the
length of an array the module allocated, or one that `mldsa65Verify` has
checked. No input reaches their other side, so no test can.

**Mutation.** `vector spec mutate` made all 1,118 mutants of
`std/crypto/mldsa.ts` that the contract reaches and ran the contract's 29 rows
against each. 997 were killed, 31 did not compile, 9 ran past their time
(loops that no longer end), and 81 survived. Each survivor was read and found
equivalent. They sit on 36 lines, and
`contracts/fips204-mldsa.survivors.json` gives the reason for each line. They
are of four kinds:

| Kind | Example | Why no answer changes |
| --- | --- | --- |
| a length test that always passes | `i < toI32(cTilde.length)` made `<=` | another test in the same condition stops the loop first |
| an edge between two reachable values | `p < toI32(block.length) - 2` made `<=` | `p` moves in steps of 3 and is never 166 |
| an array one entry longer | the 256 sums made 257 | the extra entry is never read |
| a pass that does nothing | the NTT's `layer < 8` made `layer <= 8` | the twiddle factors have run out |

**Cost.** One verification of a 64-byte message is about 2.1 million
instructions (Valgrind's count, the `crypto-mldsa65-verify` row of
`bench/instructions.json`). A longer message adds one SHAKE256 pass over it. A
wrong length, a malformed hint or a z out of range is refused before any
hashing.

## Refusals

Each check was removed or moved by one in turn by
`tests/link/crypto_mldsa/mutate.py`, a mutation run kept beside the test. For
each one it rebuilt and ran `link/crypto_mldsa` and `link/crypto_mldsa_f64`,
then restored the file. "Caught by" names a check that failed.

| Check | Where | Caught by |
| --- | --- | --- |
| key not 1952 bytes | `mldsa65Verify` | "Wycheproof tcId 158 (invalid: public key with one trailing zero byte, signature computed over H(long_pk))" |
| signature not 3309 bytes | `mldsa65Verify` | "Wycheproof tcId 7 (long signature)" |
| context over 255 bytes | `mldsa65Verify` | "Wycheproof tcId 5 (context too long)"; one of exactly 255 is accepted by "Wycheproof tcId 4 (longest context)" |
| a hint limit below the one before | `readHints` | "Wycheproof tcId 150 (invalid: hint limit goes backwards (limit < idx))" |
| a hint limit over omega, 55 | `readHints` | "Wycheproof tcId 160 (invalid: signature with ω+1 hints, encoded so the extra hint overlaps with limits[0])"; exactly 55 is accepted by "Wycheproof tcId 148 (valid signature with maximum (ω) hints)" |
| hint positions out of order | `readHints` | "Wycheproof tcId 16 (signature with hints in reverse order)"; in the last row alone, "the same two hints out of order are refused", with the ordered pair accepted by "two hints in order in the last row are accepted" |
| a hint position repeated | `readHints` | "Wycheproof tcId 19 (signature with a repeated hint)" |
| non-zero hint padding | `readHints` | "Wycheproof tcId 18 (signature with non-zero padding in hints)" and, with no hints at all, "a non-zero first padding byte with no hints is refused"; in the last padding byte alone, "a non-zero last padding byte with no hints is refused" |
| z at gamma1 - beta or more | `readZ`, `zTooLarge` | "Wycheproof tcId 86 (violate index 225 in the positive direction)"; at exactly the bound, "a z coefficient of 524092 is refused"; in the last coefficient alone, "a last z coefficient of 524092 is refused" |
| z at -(gamma1 - beta) or less | `readZ`, `zTooLarge` | "Wycheproof tcId 84 (violate index 73 in the negative direction)"; at exactly the bound, "Wycheproof tcId 139 (index 255 is exactly -(gamma1 - tau*eta))" |
| the commitment hash differs | `mldsa65Verify` | "ACVP tcId 33 (modified message)"; in its first byte alone, "Wycheproof tcId 163 (signature where the 0-th byte of c_tilde is invalid)"; in its last alone, "Wycheproof tcId 210 (signature where the 47-th byte of c_tilde is invalid)" |

The same run breaks the arithmetic that only a rare input reaches, such as a
candidate for A equal to q ("Wycheproof tcId 137 (sampleNTT encounters the
value q (rejected) during matrix A expansion)") and the direction a hint moves
in ("Wycheproof tcId 161 (signature that calls use_hint(1, 0))"), and drops
each part of what is signed: the domain byte, the context's length, the
context, the message and the key's hash. All 37 mutations were caught, in both
programs. The script runs the unbroken module first and stops if it fails.

## Findings and properties

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| MLDSA-1 | None (a property, recorded) | `mldsa65Verify` | **A malformed input answers `false`, never a panic.** Any length and content of the four arrays gives an answer. | **Decided.** The panic report has no unproven site, and the spec's `P-TOTAL` and `P-TOTAL-SIZED` properties run drawn inputs of any size and of the right sizes. |
| MLDSA-2 | None (a property, recorded) | `readHints` | **A hint has one accepted encoding.** Positions that do not strictly increase, a limit that goes backwards or passes omega, and non-zero padding are refused, as FIPS 204 Algorithm 21 requires. Without those refusals, a third party could turn one valid signature into another, or a limit could index past the hint section. | **Decided.** Pinned by the checks in [Refusals](#refusals). |
| MLDSA-3 | None (a property, recorded) | the whole module | **Verification is not constant time.** Its time tells which check refused, and how many bytes of the commitment hash matched. Both follow from public input, and anyone can compute them. | **Decided.** The module must not be given a secret message whose content the timing would matter for: SHAKE256 absorbs it, and the time depends on its length. |
| MLDSA-4 | None (a property, recorded) | `expandA`, `sampleInBall` | **The two rejection loops have no fixed bound.** Each reads its SHAKE stream until it has enough candidates. A candidate for A is refused with probability about 1/1024, and one for the challenge with at most 48/256. An attacker who picks the key or the signature can search for a stream that takes one more block, but each further block costs exponentially more searching. FIPS 204 Appendix C allows a limit and does not require one. | **Decided.** |
| MLDSA-5 | Low | `mldsa65Verify` | **A caller cannot free the memory a call allocates.** NL2424 refuses `using a = arena()` around a call to `mldsa65Verify`, because the call stores an allocation into memory. Measured on x86-64 Linux, 16,000 verifications that reach the last check left the process at 129 MB and 4,000 at 33 MB: about 8 KB each, kept until the process ends. A long-running server that verifies signatures from the network grows by that much a request. | **Open.** An API that takes the caller's scratch, as ECC-2 in [crypto-ecc.md](crypto-ecc.md) describes, would close it. MLKEM-5 in [crypto-mlkem.md](crypto-mlkem.md) is the same finding there. |

## Tests

- "link/crypto_mldsa: exits with 0 and stdout matches expected.out", which runs
  `tests/link/crypto_mldsa/main.ts`: the ACVP and Wycheproof cases, and every
  refusal above.
- "link/crypto_mldsa_f64: exits with 0 and stdout matches expected.out", the
  same checks under `--number-mode f64`.
- "link/crypto_mldsa_proven: --emit-panics matches expected.panics" and
  "link/crypto_mldsa_proven: exits with 0 and stdout matches expected.out".
- "spec: test/spec/fips204-mldsa.ts was emitted from contracts/fips204-mldsa.json as it is now".
