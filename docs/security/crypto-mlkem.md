# Security record: ML-KEM-768

The record of `nish/crypto/mlkem` (#2711, PQ S3 of #2831): ML-KEM-768 key
generation, encapsulation and decapsulation with implicit rejection, as
FIPS 203 defines them. It sets down what the module refuses and why, what it
does not claim, and the test that pins each property. It is written with the
code rather than after an audit, so that the audit starts from evidence.

Anchors are function names in `std/crypto/mlkem.ts` as PQ S3 lands it, on a
branch from `bf14f16a`.

**Result.** Every ML-KEM-768 case in NIST's ACVP `ML-KEM-keyGen-FIPS203` and
`ML-KEM-encapDecap-FIPS203` files (80 cases: 25 key generations, 25
encapsulations, 10 decapsulations, 10 encapsulation-key checks and 10
decapsulation-key checks) answers its file's value. The accumulated vector
over 10,000 keys that Go's `crypto/mlkem` and C2SP's CCTV publish also
answers. An input of the wrong size, an encapsulation key with a coefficient
of q or more (§7.2), and a decapsulation key whose stored H(ek) is wrong (§7.3)
each answer `null`, never a panic (MLKEM-1). Every one of those checks has a
test that fails when that check alone is removed (see [Refusals](#refusals)).
Decapsulation picks K' or the rejection key without a branch on the compare,
and a `ct_asm` fixture checks that on three targets (MLKEM-2). The seed, the
decapsulation key and the shared secret are `Secret`s. Every secret
intermediate is wiped with volatile stores that `opt -O2` keeps (MLKEM-3).
Every panic site the prover counts in the file is proven. Two findings are
open, both Low:

- the polynomial arithmetic is still held to constant time by reading only
  (MLKEM-4);
- a caller cannot free the memory a call allocates (MLKEM-5).

## Scope

| File | Functions |
| --- | --- |
| `std/crypto/mlkem.ts` | `mlkem768EncapsulationKey`, `mlkem768DecapsulationKey`, `mlkem768EncapsCiphertext`, `mlkem768EncapsSharedSecret`, `mlkem768Decaps`, the five size constants, and everything they reach: the class `MlkemTables`, `mlkemCsub`, `mlkemReduce`, `mlkemMul`, `mlkemAdd`, `mlkemSub`, `mlkemNtt`, `mlkemInvNtt`, `mlkemMulAcc`, `mlkemSampleNtt`, `mlkemCbd`, `mlkemCompress`, `mlkemDecompress`, `mlkemEncode`, `mlkemDecode`, `mlkemCopy`, `mlkemEncrypt`, `mlkemDecrypt`, `mlkemKeyGen`, `mlkemEncapsulationKeyExposed`, `mlkemEncaps`, `mlkemEncapsCiphertextExposed`, `mlkemEncapsSharedSecretExposed`, `mlkemSelectKey`, `mlkemDecapsExposed` |

Out of scope:

- ML-KEM-512 and ML-KEM-1024, which the module does not define.
- The randomness a caller draws its seed and m from. The module takes both
  as arguments: these are FIPS 203's `_internal` functions.
- SHA3-256, SHA3-512, SHAKE128 and SHAKE256, which have their own record,
  [crypto-sha3.md](crypto-sha3.md).
- TLS's hybrid key exchange, which will use this module and will bring its
  own record.

## Threat model

The attacker controls the encapsulation key passed to Encaps and the
ciphertext passed to Decaps, of any length and any content. They also see
every encapsulation key and ciphertext. A win is any of these:

- an answer that differs from FIPS 203's;
- a panic;
- a shared secret that depends on which branch decapsulation took, or a
  timing difference that tells a valid ciphertext from a modified one;
- a secret left in memory the module allocated after the call returns.

**Secrets.** The 64-byte seed (d || z), the decapsulation key, the message m
and the shared secret are `Secret<u8[]>` (`nish:secret`). Each export takes
and gives them as `Secret`s and computes inside `expose` or `exposeWith`.
The module wipes, with `wipe`'s volatile stores, every array it allocates that
holds a secret:

- s and e, the CBD noise, and its hash input and output (`mlkemCbd`,
  `mlkemKeyGen`);
- r, y, e1, e2, u and v (`mlkemEncrypt`);
- s, w and u (`mlkemDecrypt`);
- G's input and output, (K, r) and (K', r');
- J's input z || c, K-bar and the re-encryption.

SHA-3's sponge is wiped by `nish/crypto/sha3` (SHA3-3). What a wipe cannot
reach is out of the module's hands:

- the caller's seed, m and ciphertext arrays, and the copies `expose` makes;
- registers and stack spills;
- a buffer an array outgrew, if one did: every array here is allocated at
  its final size.

## Method

**Specification.** FIPS 203:

- §4.1 and §4.2: the hashes, sampling, the NTT and the encodings;
- §5: K-PKE, Algorithms 13 to 15;
- §6: Algorithms 16 to 18;
- §7.2 and §7.3: the input checks;
- §3.3: destroying intermediate values.

The module was written from the specification, not ported. Its vector spec
is `specs/fips203-mlkem.md` (contract `contracts/fips203-mlkem.json`, pinned
by `test/spec/fips203-mlkem.ts`).

**Agreement.** Every ML-KEM-768 case in the `internalProjection` files of
NIST's ACVP server, `ML-KEM-keyGen-FIPS203` and `ML-KEM-encapDecap-FIPS203`,
in `tests/link/crypto_mlkem/acvp.ts`:

| Group | Cases | Checks |
| --- | --- | --- |
| keyGen | 25 | ek and dk |
| encapsulation | 25 | c, K, and Decaps(dk, c) is K |
| decapsulation | 10 | 5 valid, 5 with a modified ciphertext |
| encapsulationKeyCheck | 10 | Encaps answers or refuses |
| decapsulationKeyCheck | 10 | Decaps answers or refuses |

Two more checks:

- "the accumulated vector over 10,000 keys (Go crypto/mlkem, C2SP CCTV)"
  runs 10,000 key generations, encapsulations and decapsulations, seeded from
  a SHAKE128 stream, and compares the SHAKE128 of every output with the
  published digest.
- "Decaps of Encaps' ciphertext is Encaps' shared secret".

The suite prints "mlkem: 185 passed, 0 failed, 0 skipped".

**Constant time.** The spec's #R-CT requires that decapsulation compare every
byte and choose K' or K-bar without a branch, and leaves the proof to this
record. `mlkemSelectKey` ORs every byte difference into one `u32`, turns it
into a mask with `ctEq`, and picks each output byte with `ctSelect`.

`tests/cases/ct_asm_mlkem.ts` holds copies of the functions a secret reaches
with no loop over a polynomial, and checks each on x86-64, aarch64 and
x86-64-v3, 33 checks in all:

- `mlkemCsub`, `mlkemReduce`, `mlkemMul`, `mlkemAdd`, `mlkemSub`,
  `mlkemCompress` and `mlkemDecompress` pass with "no branch, call,
  secret-indexed access or secret-dependent latency".
- `mlkemEncode`, `mlkemDecode` and `mlkemSelectKey` pass with "loops on public
  bounds only; no secret branch, call, secret-indexed access or
  secret-dependent latency".
- The seeded `mlkemSelectKeyBranching`, which returns early on the first
  differing byte, is "refused for a conditional branch".
- "ct_asm: ct_asm_mlkem's copies match std/crypto/mlkem.ts" fails when a copy
  and the module part.

`tests/cases/ct_asm_mlkem_sha3.ts` does the same for SHA-3's permutation and
absorb step (SHA3-2).

The rest was read, not machine-checked (MLKEM-4). `mlkemNtt`, `mlkemInvNtt`
and `mlkemMulAcc` index by loop counters and the zeta tables by position.
`mlkemCbd` counts bits with shifts and masks. `mlkemEncrypt`,
`mlkemDecrypt` and `mlkemKeyGen` loop over fixed counts. Two parts do branch
and index on their input, but only on public data:

- `mlkemSampleNtt` keeps a candidate only when it is below q. It reads only
  rho, which is public.
- The §7.2 and §7.3 checks branch on the encapsulation key and on H(ek), the
  public parts of the input (MLKEM-6).

**Wipes under `-O2`.** "crypto_mlkem: every wipe survives opt -O2 (a volatile
memset per wiped array in mlkemCbd, mlkemEncrypt, mlkemKeyGen, mlkemEncaps,
Decaps and the Exposed helpers)" compiles `tests/link/crypto_mlkem/main.ts`
and runs `opt -O2` on the module. It then counts the volatile memsets in each
function:

| Function | Volatile memsets |
| --- | --- |
| `mlkemCbd` | 2 |
| `mlkemEncrypt` | 6 |
| `mlkemKeyGen` | 6 |
| `mlkemEncapsulationKeyExposed` | 1 |
| `mlkemEncaps` | 2 |
| `mlkemEncapsCiphertextExposed` | 1 |
| `mlkemDecapsExposed` and `mlkemDecrypt`, counted together because `opt` inlines the second into the first | 8 |

With K-bar's wipe in `mlkemDecapsExposed` made a plain `fill(0)`, the check
failed ("7 volatile memsets, want 8").

**Panic sites.** `link/crypto_mlkem_proven` builds a program that reaches every
export under the default rule (no `--allow-panics`) and pins its
`--emit-panics` report. In `std/crypto/mlkem.ts` there are 68 index, 97
overflow and 1 array-length site, all proven, and 13 allocation sites, which
are allowed. None is unproven.

**Mutation.** `vector spec mutate` sampled 60 of the contract's 1611 mutants
of `std/crypto/mlkem.ts`. 47 were killed, 6 did not compile, and 7 survived.
Each survivor was read and found equivalent:

| Function | Mutant | Why no answer changes |
| --- | --- | --- |
| `mlkemCsub` | the mask's shift `>> 31` made `>> 30` | the mask is then `0xFFFFFFFD`, and bit 1 of 3329 is 0 |
| `mlkemNtt` | `layer < 7` made `layer <= 7` | the inner `i < zetas.length` guard stops the eighth layer |
| `mlkemDecode` | the out-of-range `return` removed | every caller passes an in-range offset |
| `mlkemEncrypt` | the scratch polynomial made 257 long | the extra element is never read |
| `mlkemDecrypt` | `i < 3` made `i <= 3` | the fourth decode is out of range, and `mlkemDecode`'s guard writes nothing |
| `mlkemKeyGen` | sigma made 33 long | `mlkemCbd` copies only 32 bytes of it |
| `mlkemDecapsExposed` | the H(ek) loop's `i < 32` made `i <= 32` | its `i < h.length` guard stops it |

A survivor of an earlier sample, `mlkemSampleNtt`'s `n < 256` made `n < 255`,
was run again by hand. ACVP keyGen tcId 26 and others killed it.

## Refusals

Each check was removed in turn by `tests/link/crypto_mlkem/mutate.py`, a
one-off mutation run kept beside the test. For each one it rebuilt and ran
`link/crypto_mlkem` and `link/crypto_mlkem_f64`, then restored the file. All
seven were caught, in both. "Caught by" names the checks that failed.

| Check | Where | Caught by |
| --- | --- | --- |
| seed not 64 bytes | `mlkemKeyGen` | "a 63-byte seed has no ek", "a 65-byte seed has no dk" |
| ek not 1184 bytes | `mlkemEncaps` | "a 1183-byte ek has no ciphertext", "a 1185-byte ek has no shared secret" |
| m not 32 bytes | `mlkemEncaps` | "a 31-byte m has no ciphertext", "a 33-byte m has no shared secret" |
| a coefficient of q or more (§7.2) | `mlkemEncaps` | "ACVP encapsulationKeyCheck tcId 136 (noisy linear system values too large): c", "...: K" |
| dk not 2400 bytes | `mlkemDecapsExposed` | "a 2399-byte dk is refused", "a 2401-byte dk is refused" |
| ciphertext not 1088 bytes | `mlkemDecapsExposed` | "a 1087-byte ciphertext is refused", "a 1089-byte ciphertext is refused" |
| stored H(ek) wrong (§7.3) | `mlkemDecapsExposed` | "ACVP decapsulationKeyCheck tcId 126 (modified h)", "ACVP decapsulationKeyCheck tcId 128 (modified h)" |

Implicit rejection was mutated by hand: `mlkemSelectKey`'s mask made
`ctEq(acc, acc)`, so that it always picks K'. These checks failed:

- "ACVP decapsulation tcId 87 (modified ciphertext)", and tcId 90, 91, 93
  and 95;
- "the accumulated vector over 10,000 keys (Go crypto/mlkem, C2SP CCTV)".

## Findings and properties

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| MLKEM-1 | None (a property, recorded) | `mlkemKeyGen`, `mlkemEncaps`, `mlkemDecapsExposed` | **A bad input answers `null`, never a panic.** A seed, ek, m, dk or ciphertext of the wrong size, an ek with a coefficient of q or more, and a dk whose stored H(ek) is not its ek's hash each give `null` from every export that takes it. FIPS 203 §7.2 and §7.3 require the refusals; answering `null`, so that no input can stop the process, is the module's choice. | **Decided.** Pinned by the checks in [Refusals](#refusals). |
| MLKEM-2 | None (a property, recorded) | `mlkemSelectKey` | **Implicit rejection does not branch on the compare.** A modified ciphertext gives J(z ‖ c), and the choice between K' and K-bar is a mask, not a branch. | **Decided.** The ACVP modified-ciphertext cases fail when the mask always picks K'. The `ct_asm` checks of `mlkemSelectKey` pass on three targets, and the seeded branching copy is refused. |
| MLKEM-3 | None (a property, recorded) | the exports; the functions listed under [Threat model](#threat-model) | **Secrets are `Secret`s and are wiped.** The seed, dk and shared secret cross the API only as `Secret<u8[]>`, and every secret intermediate is wiped with a volatile memset before its function returns. | **Decided.** "crypto_mlkem: every wipe survives opt -O2 (...)" fails when a wipe is made a plain `fill(0)` (see [Method](#method)). The `Secret` types are the compiler's: the module does not compile if a secret leaves `expose` unwrapped. |
| MLKEM-4 | Low | `mlkemNtt`, `mlkemInvNtt`, `mlkemMulAcc`, `mlkemCbd`, and the loops of `mlkemEncrypt`, `mlkemDecrypt` and `mlkemKeyGen` | **The polynomial arithmetic is constant time by reading only.** `ct_asm` checks the arithmetic on one coefficient, the encodings and the key choice. It does not check the loops over whole polynomials, because they call those functions and the check refuses a call. | **Open.** Read in [Method](#method). Inlining copies of them into a fixture would close it. |
| MLKEM-5 | Low | `MlkemTables`, `mlkemEncaps`, `mlkemDecapsExposed`, `mlkemKeyGen` | **A caller cannot free the memory a call allocates.** Each call builds its zeta tables, its scratch polynomials and SHAKE128 streams. A caller cannot wrap the call in `using arena()`, because NL2424 refuses an arena around calls that store an allocation into memory. So every call's allocations stay until the process ends. The secret ones are wiped first. No test measures the growth. | **Open, untested.** An API that takes the caller's scratch, as ECC-2 in [crypto-ecc.md](crypto-ecc.md) describes, would close it. |
| MLKEM-6 | None (a property, recorded) | `mlkemEncaps`, `mlkemDecapsExposed` | **The §7.2 and §7.3 checks branch, on public data only.** Encaps returns at the first coefficient of q or more in ek. Decaps returns `null` when H(ek) differs from the hash stored in dk. Both read only the encapsulation key and its hash, which are public. The hash check ORs every byte before its one branch. | **Decided.** Read, not machine-checked. The refusals themselves are pinned in [Refusals](#refusals). |

## Tests

- "link/crypto_mlkem: exits with 0 and stdout matches expected.out", which runs
  `tests/link/crypto_mlkem/main.ts`: the ACVP cases, the accumulated vector, the
  round trip and every refusal above.
- "link/crypto_mlkem_f64: exits with 0 and stdout matches expected.out", the
  same checks under `--number-mode f64`.
- "link/crypto_mlkem_proven: --emit-panics matches expected.panics" and
  "link/crypto_mlkem_proven: exits with 0 and stdout matches expected.out".
- "spec: test/spec/fips203-mlkem.ts was emitted from contracts/fips203-mlkem.json as it is now".
- "crypto_mlkem: every wipe survives opt -O2 (a volatile memset per wiped array in mlkemCbd, mlkemEncrypt, mlkemKeyGen, mlkemEncaps, Decaps and the Exposed helpers)".
- The `ct_asm` checks of `tests/cases/ct_asm_mlkem.ts` and "ct_asm: ct_asm_mlkem's copies match std/crypto/mlkem.ts".
- "nish:secret: every std/ caller of secret(v) compiles (6 modules)", which compiles `std/crypto/mlkem.ts` alone.
