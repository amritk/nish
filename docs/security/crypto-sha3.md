# Security record: SHA-3 and SHAKE

The record of `nish/crypto/sha3` (#2710, PQ S2 of #2831): SHA3-256, SHA3-512,
SHAKE128 and SHAKE256 as FIPS 202 defines them, one-shot and, for the two
extendable-output functions, as streams. It sets down what the module refuses
and why, what it does not claim, and the test that pins each property. It is
written with the code rather than after an audit, so that the audit starts
from evidence.

Anchors are function names in `std/crypto/sha3.ts` as #2834 lands it, on a
branch from `fe206b58`.

**Result.** Every NIST CAVP row the suite carries (18 rows from the SHA3-256,
SHA3-512, SHAKE128 and SHAKE256 files, on each side of each rate boundary,
and the first three SHA3-256 Monte checkpoints) answers its file's value, and
eight outputs computed with Python's `hashlib`, two longer than a rate and
six at a byte either side of a rate, answer its value. A squeeze window outside
the caller's array and an `absorb` after squeezing has begun each answer
`false` and change nothing, never a panic (SHA3-1). Every check but one has a
test that fails when that check alone is removed; the one is backed by
another (see [Refusals](#refusals)). Every panic site the prover counts in
the file is proven. Four findings are open, all Low: nothing wipes the
sponge, so no secret may be passed to these functions yet (SHA3-3, a gate on
the callers); a one-shot allocates the length its caller asks for
(SHA3-6); and two paths no test reaches (SHA3-4, SHA3-5).

## Scope

| File | Functions |
| --- | --- |
| `std/crypto/sha3.ts` | `sha3_256`, `sha3_512`, `shake128`, `shake256`, the classes `Shake128` and `Shake256` (`absorb`, `squeezeInto`, `reset`), and everything they reach: `sha3RoundConstant`, `sha3Permute`, `sha3XorBlock`, the class `Sha3Sponge`, `sha3Absorb`, `sha3AbsorbWhole`, `sha3Extract`, `sha3Finish`, `sha3Squeeze`, `sha3Clear`, `sha3OneShot` |

Out of scope: SHA3-224, SHA3-384 and the cSHAKE, KMAC and TupleHash family
of SP 800-185, which the module does not define; the callers ML-KEM and
ML-DSA will add, which bring their own records.

## Threat model

The attacker controls every byte of every argument: the message, a stream's
parts and how it splits them, the output length, and each `squeezeInto`
window's array, start and length, of any value, negative included. A win is a
digest or stream that differs from FIPS 202's, a panic, an unbounded loop or
allocation, a write outside the caller's window, or a stream that changes
after a call that answered `false`.

**Secrets passing through.** A hash holds no key of its own, so nothing here
is a `Secret` (`nish:secret`). Its callers will pass secrets through it:
ML-KEM hashes its seed and the shared secret with SHA3 and SHAKE. The module
does not wipe what they leave in memory, so until it does no caller may pass
it a secret: SHA3-3.

## Method

**Specification.** FIPS 202 §3.1–3.3 (the state, the step mappings and the
round constants), §4 (the sponge), §5.1 (`pad10*1`), §6.1 and §6.2 (the four
functions and their domain bits), and Appendix B.1 (the bit and byte
orders). The module was written from the specification, not ported, and its
vector spec is `specs/fips202-sha3.md` (contract
`contracts/fips202-sha3.json`).

**Agreement.** Rows from NIST's CAVP SHA-3 and SHAKE response files, chosen
on each side of each rate boundary rather than run whole: SHA3-256 ShortMsg
Len 0, 8, 16, 1080 and 1088 and LongMsg Len 2184 and 3280; SHA3-512 ShortMsg
Len 0, 8, 568 and 576 and LongMsg Len 1160; SHA3-256 Monte checkpoints 0 to
2; SHAKE128 VariableOut COUNT 0 and 1116 and ShortMsg Len 0; SHAKE256
VariableOut COUNT 0 and 1240 and ShortMsg Len 0. Two outputs longer than one
rate, SHAKE128 of 500 bytes and SHAKE256 of 300 bytes of `a3` × 200, and six
messages of `a3` at a byte either side of a rate (32 bytes of SHAKE128 of 167
and 168 bytes, of SHAKE256 of 135 and 136 bytes, SHA3-256 of 137 bytes and
SHA3-512 of 73 bytes) were checked against Python's `hashlib`. The streaming checks compare a squeeze in
pieces, and an absorb in parts, with the one-shot answer.

**Constant time, by reading.** The vector spec's §6 states that nothing
branches or indexes on message bytes, and leaves it to this record. The code
was read for it. `sha3Permute` indexes the lanes by loop counters and fixed
offsets, and the round constants by the round number; `sha3XorBlock`,
`sha3Extract`, `sha3Absorb`, `sha3AbsorbWhole`, `sha3Finish` and
`sha3Squeeze` index `block`, `lanes` and the caller's arrays by positions
derived from the lengths, the rate and `fill`, and branch only on those.
No branch or index reads a message byte, a lane or an output byte. The
reading is SHA3-2; no `ct_asm` fixture checks it.

**Panic sites.** `link/crypto_sha3_proven` builds a program that reaches every
export under the default rule (no `--allow-panics`) and pins its
`--emit-panics` report: in `std/crypto/sha3.ts`, 83 index, 39 overflow and 1
array-length site, all proven, and 6 allocation sites, allowed; none
unproven.

## Refusals

Each check was removed in turn (a one-off mutation run on the change's own
head, not in the repository; the three `length > size - at` and `squeezing`
rows were run again after review round 1 added checks), `tests/link/crypto_sha3` rebuilt and run, and
the file restored. "Caught by" names the checks that failed.

| Check | Where | Caught by |
| --- | --- | --- |
| `at < 0` | `sha3Squeeze` | "squeezeInto with a negative start answers false" |
| `length < 0` | `sha3Squeeze` | "squeezeInto with a negative length answers false" |
| `length > size - at` | `sha3Squeeze` | "squeezeInto running past the end answers false", "a refused squeezeInto writes nothing", "absorb after refused squeezeIntos answers true", "refused squeezeIntos before the first squeeze left the stream absorbing", "squeezeInto mid-stream running past the end answers false", "a refusal mid-stream did not advance the stream", "the refused calls did not advance the stream", "a refused absorb left the stream alone", "Shake256 squeezeInto running past the end answers false", "Shake256 of nothing squeezes the empty message's output", "Shake256's refusals neither absorbed nor advanced the stream" |
| `squeezing` | `Shake128.absorb` | "absorb after a squeeze answers false", "a refused absorb left the stream alone", "absorb after a squeeze of no bytes answers false", "a squeeze of no bytes padded the message as it was" |
| `squeezing` | `Shake256.absorb` | "Shake256 absorb after a squeeze answers false", "Shake256's refusals neither absorbed nor advanced the stream" |
| `length < 0` | `sha3OneShot` | "shake128 with a negative length gives no bytes": the program panics with "array length out of range" before it reaches "shake256 with a negative length gives no bytes" |
| the lanes zeroed | `sha3Clear` | "reset starts a new message", "Shake256 reset starts a new message" |
| `squeezing = false` | `sha3Clear` | "absorb after reset answers true", "reset starts a new message", "Shake256 reset starts a new message" |

One check is backed by another, so removing it alone changes no answer:

- **`at > size`** in `sha3Squeeze`. For `length >= 0`, which the check before
  it has established, `at > size` implies `length > size - at`, which refuses
  the same window. It is kept so that `size - at` is read only when `at` is
  in range.

`sha3Clear`'s zeroing of `block` changes no answer either, because
`sha3Finish` rewrites every byte from `fill` to the rate before the block is
read. It is a wipe, not a check, and is SHA3-5.

## Findings and properties

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| SHA3-1 | None (a property, recorded) | `sha3Squeeze`, `Shake128.absorb`, `Shake256.absorb`, `sha3OneShot` | **A bad request answers, never panics.** A `squeezeInto` window outside `out` answers `false`, writes nothing and leaves the stream where it was; an `absorb` after squeezing has begun answers `false` and absorbs nothing; a negative one-shot length gives `[]`. FIPS 202 defines no such inputs, so this is the module's choice, made so that no caller input can stop the process. | **Decided.** Pinned by the checks in [Refusals](#refusals). |
| SHA3-2 | None (a property, recorded) | the whole file | **Constant time is read, not checked.** No branch or index depends on a message byte or the state, by the reading in [Method](#method). Nothing machine-checks it: no `ct_asm` fixture reads this module, and a later compiler could in principle introduce a branch. | **Recorded.** A fixture is due when a secret first flows through the module (ML-KEM). |
| SHA3-3 | Low | `sha3OneShot`, `sha3Clear`; the `Shake128` and `Shake256` classes | **The sponge is not wiped, so no secret may pass through it yet.** The one-shots leave their `Sha3Sponge`'s lanes and block, which hold the message's last block and the state after it, for the allocator to reuse; a stream keeps its state until `reset`. `reset` runs `sha3Clear`, whose stores are plain ones, not the volatile wipe of `nish:secret` that `tests/run.js` pins under `-O2` ("nish:secret: the wipe survives opt -O2 (a volatile zero for each of the 8 bytes nothing reads again), where the twin's fill(0) is deleted"), and that check shows `opt -O2` deleting a plain `fill(0)` nothing reads again, so an optimiser may drop them: it clears the state, it does not securely wipe it. | **Open, a gate.** No caller may pass a secret (ML-KEM's seed, a shared secret) to any function here until a `Secret`-taking form or a volatile wipe ships. That fix is PQ S3's, whose stage owns `std/crypto/sha3.ts`. |
| SHA3-4 | Low | `sha3AbsorbWhole` | **The path for an array over 2^31 − 1 bytes is untested.** Under `--number-mode f64` such an array is walked with a `number` offset so it is absorbed whole rather than as a prefix. No test builds one; `link/crypto_sha3_f64` runs the suite under f64 with arrays below that size. | **Open, untested.** |
| SHA3-5 | Low | `sha3Clear` | **The block wipe in `reset` is untested.** Removing it changes no output (see [Refusals](#refusals)), so no check can see it. | **Open, untested.** |
| SHA3-6 | Low | `sha3OneShot` (`shake128`, `shake256`) | **The output's size is the caller's.** `shake128` and `shake256` allocate `new Array<u8>(length)` for any `length` up to 2^31 − 1, and squeeze that many bytes, so a length an attacker chooses is an allocation of up to 2 GiB and a permutation per rate's worth of it. FIPS 202 sets no bound on an XOF's output and the module sets none. The `link/crypto_sha3_proven` report counts the site as an allowed allocation. | **Open.** A caller that takes the length from input bounds it; ML-KEM and ML-DSA ask for fixed lengths. No test asks for a large length. |

## Tests

- "link/crypto_sha3: exits with 0 and stdout matches expected.out", which runs
  `tests/link/crypto_sha3/main.ts`: the CAVP rows, the `hashlib` outputs, the
  streaming agreement and every refusal above.
- "link/crypto_sha3_f64: exits with 0 and stdout matches expected.out", the
  same checks under `--number-mode f64`.
- "link/crypto_sha3_proven: --emit-panics matches expected.panics" and
  "link/crypto_sha3_proven: exits with 0 and stdout matches expected.out".
- "spec: test/spec/fips202-sha3.ts was emitted from contracts/fips202-sha3.json as it is now".
