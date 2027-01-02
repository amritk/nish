# Security audit: the AEADs (ChaCha20-Poly1305 and AES-GCM)

Part of the repository security audit (#363). This record says what was
checked in `nish/crypto/chacha20poly1305` and `nish/crypto/aes`, how, what was
found, and which test now pins each property.

## Scope

| File | What |
| --- | --- |
| `std/crypto/chacha20poly1305.ts` | ChaCha20, Poly1305, the AEAD built from them and its header mask: every function in the first list item below |
| `std/crypto/aes.ts` | AES's key schedule and block, GHASH, AES-GCM and its header mask: every function in the second |
| `runtime/runtime-aes.c` | the C kernels for AES-NI with PCLMULQDQ and for the ARMv8 AES and PMULL instructions |

- `std/crypto/chacha20poly1305.ts`: `chacha20Poly1305Seal`,
  `chacha20Poly1305SealInPlace`,
  `chacha20Poly1305Open`, `chacha20`, `chacha20Block`, `chacha20QuarterRound`,
  `poly1305`, `poly1305KeyGen`, `chacha20HeaderMask`, and the private
  `chacha20State`, `chacha20Core`, `chacha20XorInto`, `chacha20CounterFits`,
  `chacha20Poly1305Setup`, `chacha20Poly1305Tag`, `chacha20Poly1305TagMatch`,
  `poly1305Clamp`, `poly1305Block`, `poly1305Absorb`, `poly1305Finish`,
  `poly1305Clamp64`, `poly1305Blocks64`, `poly1305Finish64`, `poly1305Key`,
  `poly1305Blocks`, `poly1305One` and `poly1305Tag`.
- `std/crypto/aes.ts`: `AesKey`, `aesKey`, `aesEncryptBlock`,
  `aesHeaderMask`, `aesGcmSeal`, `aesGcmSealInPlace`, `aesGcmOpen`,
  `aesGcmTagMask`,
  `ghashMultiply`, `aesBitslicedRound`, and the private key schedule, GHASH
  (`ghashUpdate`, `ghashLengths`), `aesGcmJ0`, `aesGcmCtr` and `aesGcmTag`.
- The disassembly fixtures `tests/cases/ct_asm_chacha20poly1305` and
  `tests/cases/ct_asm_aes`, and the link tests `tests/link/crypto_aes*` and
  `tests/link/crypto_chacha20poly1305*`, in both number modes.
- Since WP38 S5 (at `74c2716`): `runtime/runtime-aes.c`, the C kernels for
  AES-NI and PCLMULQDQ and for the ARMv8 AES and PMULL instructions that the
  compiler calls in place of four of `std/crypto/aes.ts`'s private
  functions, and its tests `tests/simd/aes-gcm.c` and
  `tests/ct-asm-runtime.js`. Its constant time is recorded in
  [ct-verification.md](ct-verification.md#the-runtimes-aes-kernels).
- Since the lowering (at `c29cd40`): the branch `src/codegen/emit.ts` puts in front of
  each of those four calls (`isAesSeam`, `src/features/simd/kernels.ts:89`;
  `emitKernelArm`, `src/codegen/emit.ts:2648` today), and its end-to-end test
  `tests/link/crypto_aes_agree`. On the kernel path GHASH reads H and its
  powers from `AesKey.roundKeys`, where the bitsliced path, `ghashLengths` and
  a non-12-byte IV's J0 read `AesKey.h` (`h[0]:h[1]`). `aesKey` and `aesKeyInto` write both
  from one schedule. A key edited by hand so that they disagree is outside the
  contract (AEAD-1's hand-built keys), and its output then depends on the path
  the process runs; the H = 0 guard still holds on both, because
  `ghashLengths`' last multiply by `h[0]:h[1]` = 0 makes S zero either way.
- Not here: `runtime/runtime-chacha20.c`, the AVX2 and NEON kernel the
  compiler calls in place of `chacha20XorInto` for four blocks or more (WP38
  S10), and its lowering, which
  [crypto-chacha20-hw.md](crypto-chacha20-hw.md) records. The Nish
  `chacha20XorInto` it stands in for stays this record's.

Out of scope: the constant-time helpers the modules call (`ctEq`,
`ctSelect`, `std/crypto/ct.ts`), the disassembly checker itself
(`tests/ct-asm.js`), and TLS or QUIC code built on these modules; other
stages own them.

## Threat model

A peer controls everything `Open` receives except the key: the nonce or IV
(any length), the AAD, the ciphertext and the tag, including lengths from 0 to
the largest array, a message cut short of a tag, and a tag of any value. The
peer can also choose plaintexts and AAD for `Seal` under a key it does not
know, and can time `Open`. It must not be able to learn a plaintext it did not
seal, make `Open` accept a message the key's holder did not seal, recover the
key or H, or crash the process.

The program that holds the key is trusted to pass keys it made with the
module's own constructors and never to reuse a nonce. Where the module can
cheaply refuse a misuse instead of trusting it, that is recorded as a Low
finding.

## Method

- **Read both modules against the specifications**: RFC 8439 §2.3–§2.8 for
  ChaCha20, Poly1305 and the AEAD's padding and length block; SP 800-38D §5.2.1.1
  (length limits), §6.2 (inc32), §6.4–§6.5 (GHASH and GCTR), §7.1 (J0 for a
  96-bit IV and for any other length) and §7.2 (decryption); FIPS 197 for the
  round count and key schedule. Every branch was checked for what it depends
  on, every index for what bounds it, and every counter and length for the
  width it is held in, under `--number-mode i32` and `f64`.
- **Poly1305's limb bounds**: the argument in `poly1305Block`'s comment (every
  limb below 2^26 + 2^9 on entry, products below 2^55.34, five-term sums below
  2^57.66) and `poly1305Finish`'s two carry passes and borrow-mask select were
  re-derived by hand, then exercised by Wycheproof's `EdgeCasePoly1305`,
  `EdgeCasePolyKey`, `EdgeCaseTag` and `EdgeCaseCiphertext` vectors.
- **Poly1305's 64-bit limbs** (added after this audit, WP41 S3): the argument
  in `poly1305Blocks64`'s comment (`h2` at most 4 on entry and 6 with the block
  in, `r0` and `r1` below 2^60, the three-word product's top below 2^63 and its
  fold below 2^64) and `poly1305Finish64`'s one subtraction of `p` were derived
  by hand. The same vectors exercise them on x86-64 and aarch64, where the
  module takes them, and `tests/link/crypto_chacha20poly1305` holds the two
  representations to each other, natively and in its `--profile wasi` build.
- **Open's order**: in both modules the whole tag is computed over the
  received ciphertext, compared by ORing every byte's difference into one word
  and turning it into a mask with `ctEq`, and only then is an output array
  allocated and filled. On a mismatch nothing is allocated, so no
  partially decrypted buffer exists to escape.
- **Wycheproof**: every case of `chacha20_poly1305_test.json` (325: 256 valid,
  69 invalid, including nonces of 0 to 32 bytes other than 12, every
  single-bit tag flip and the Poly1305 edge cases) now runs in
  `tests/link/crypto_chacha20poly1305` and `_f64`. `aes_gcm_test.json`'s 213
  cases with a 128- or 256-bit key already ran in `tests/link/crypto_aes`; its
  remaining 103 (the 192-bit keys, which the module does not offer) now check
  that `aesKey` refuses each key. The vectors live in
  `tests/link/crypto_wycheproof_aead/`, taken at upstream commit `3fa63dd`
  with their own copy of the licence.
- **Wycheproof, the raw counter** (added after this audit): the 14
  ChaCha20-IETF cases of `chacha20_counter_test.json` run through `chacha20` in
  the same two programs. 11 are valid, and 3 run the 32-bit counter past its
  last value and are answered `null`. The file's other 28 cases are XChaCha20,
  which `std` does not have; the suite counts them as skipped. The vectors are
  in `tests/link/crypto_wycheproof/chacha20_counter.ts`, at upstream commit
  `cb2308f`, because the file does not exist at `3fa63dd`.
- **Differential run against OpenSSL** (not committed; it needs Node's
  `crypto`): 600 random AES-GCM messages (128- and 256-bit keys; IVs of 1, 7,
  8, 12, 13, 16, 17, 31, 32, 33, 64 and 100 bytes; AAD 0–70 bytes; plaintext
  0–300 bytes) and 600 random ChaCha20-Poly1305 messages, sealed by OpenSSL
  through Node, then sealed and opened by the modules. 0 of 1,200 disagreed
  under `--number-mode i32`, and 0 of 1,200 under `f64`.
- **Constant time**: `node tests/run.js ct_asm` (the disassembly check of the
  Poly1305 clamp, block and finish, both tag compares, one AES round and one
  GHASH multiply, on x86-64 and aarch64): 107 passed, 0 failed, before and
  after this change. The added `aesKeyUsable` branches on a round count and an
  array length, neither secret; the added H check is folded into the tag mask
  with `ctEq`, never branched on by itself.

## Findings

| Id | Severity | Where (base `882857d`) | Description | Disposition |
| --- | --- | --- | --- | --- |
| AEAD-1 | Low | `std/crypto/aes.ts:84` (`AesKey`), `:876` (`aesGcmOpen`) | `AesKey`'s constructor and fields are public, since the language has no private ones. A key built by hand from real round keys (`new AesKey(k.rounds, k.roundKeys)`), or one whose `h` a program sets to zero, has H = 0. Under H = 0 GHASH is zero for every input, so the tag is E(K, J0) whatever the AAD and ciphertext, and `aesGcmOpen` accepted any ciphertext and AAD carried with one valid tag: a forgery. It needs the key holder's program to build or edit the key, which a peer cannot do, hence Low. | **Fixed.** `aesGcmOpen` folds `~ctEq(key.h[0] \| key.h[1], 0)` into the tag mask, so a key with H = 0 opens nothing (a key from `aesKey` has H = 0 with probability 2^-128). Tests: `crypto_aes` and `crypto_aes_f64`, "a hand-built AesKey with H = 0 opens no forged ciphertext", "… no forged AAD", "an AesKey whose H is set to 0 opens no forgery". |
| AEAD-2 | Low | `std/crypto/aes.ts:435` (`aesEncryptBatch`), through every entry point | An `AesKey` whose `rounds` disagrees with its `roundKeys` (built or edited by hand) made every entry point index past the round keys and panic (`index out of range: 88 >= 88` for 14 rounds over AES-128's 88 words). A crash, but not on peer input. | **Fixed.** `aesKeyUsable` (10 or 14 rounds, `(rounds + 1) * 8` words) guards `aesEncryptBlock`, `aesHeaderMask`, `aesGcmSeal` and `aesGcmOpen`, which answer `null`. Tests: "seal under an AesKey with 14 rounds and 11 round keys answers null", "open under it …", "aesEncryptBlock under it …", "aesHeaderMask under it …", "an AesKey with 12 rounds, AES-192's count, answers null". |
| AEAD-3 | Low | `std/crypto/chacha20poly1305.ts:936`, `:986` (moved by WP41 S3, #2049, and read there); `std/crypto/aes.ts:851`, `:876` | Hardening, no defect. The AEADs' counters cannot wrap only because an array length is below 2^31: ChaCha20-Poly1305 needs at most 2^25 blocks from counter 1 against 2^32 - 1, and GCM at most 2^27 blocks against SP 800-38D's 2^32 - 2. Nothing at the counter said so, so a wider array length would have silently removed the bound. | **Fixed.** Seal and Open call `chacha20CounterFits(1, len)` and `aesGcmLengthFits(length)`, which state the bound where the counter is. They cannot refuse while array lengths are `i32`, so no test can fail on base; the boundary of `chacha20CounterFits` itself is pinned by the existing "a 65th byte at counter 2^32 - 1 would wrap the counter, and answers null". |
| AEAD-4 | Low | `runtime/runtime-aes.c`: `nish_aes_schedule`, `nish_aes_block`, `nish_aes_ctr`, `nish_aes_ghash`, `nish_aes_clear`, `nish_aes_wipe16` | **What the AES kernels leave behind.** On the kernel path the round keys, H and its powers, every counter block, every keystream block and the GHASH state pass through XMM or NEON registers, and the compiler may spill any of them to the stack. At `74c2716` nothing cleared them: when a kernel returned they stayed in the registers, and in any spill slot, until later code overwrote them, where a later memory disclosure or a core dump could read them. No store written in C can name a register, which is the position ECC-2 ([crypto-ecc.md](crypto-ecc.md)) and X509-7 ([crypto-x509.md](crypto-x509.md)) record for scalars in registers; and at `--cpu x86-64-v3` `nish_aes_ghash` did spill one: its four-block loop held eight H-power operands, ran out of the sixteen YMM registers, and stored H's middle operand to `-24(%rsp)`, a slot nothing wiped. | **Fixed in part; the rest recorded.** Every kernel now leaves through `nish_aes_clear`, one out-of-line function of nothing but zeroing idioms and its `ret`, which each kernel jumps to after its own epilogue (a tail call at `-O2`); inlined into all four, the clear cost 445 bytes of `-Oz` text, out of line 177. On x86-64 it clears all sixteen XMM registers with `pxor`, or with `vzeroall` the whole of every YMM register when AVX is in the target (`--cpu x86-64-v3`). On AArch64 it clears v0 to v7 and v16 to v31 with `movi`. On both it clears every caller-saved general register (rax, rcx, rdx, rsi, rdi, r8 to r11; x0 to x17). The clear names registers by number, not by what the kernel happens to use, so a change of register allocation cannot open a gap. It is an `asm` the compiler cannot drop, and its clobber list and `memory` clobber keep every store of the kernel before it. The spill is gone: `nish_aes_ghash` packs the four middle operands two to a register, and no kernel on any of the three builds stores a vector register to the stack except into the two buffers it wipes. Those are the keystream of a partial last block in `nish_aes_ctr` and the zero-padded last block in `nish_aes_ghash`, which volatile stores (`nish_aes_wipe16`) zero before return, the mechanism of `nish:secret`'s wipe. The general-register spills that remain, all in `nish_aes_ctr` on x86-64, hold public values: the round count, the length, the block count, the counter (from the IV, which travels in the clear) and array addresses. The callee-saved registers the kernels push hold the caller's values, which the epilogue restores; AArch64's callee-saved v8 to v15 are used by no kernel, and the test refuses one that does. `rk` itself, H's powers in its tail included, is the caller's array, and is wiped when the bitsliced schedule in it would be: when TLS and QUIC wipe a key (the ends TLS-2 and QUIC-2 list), `aesKeyWipe`'s volatile store zeroes `rk`, H's powers included, and H (TLS-1 in [tls.md](tls.md), QUIC-1 and QUIC-2 in [quic.md](quic.md), #430). Measured: the clear costs nothing outside the noise: `bench/aes-gcm.mjs`, 15 rounds of 3 on a 2.1 GHz Xeon, runs the build before it between 0.4% faster and 3.5% slower than this one on every AES and ChaCha20 workload at the median, where a copy of the same binary moves up to 3.4% (an earlier run showed `aes-header-mask` 63% slower before; reruns did not reproduce it). **What is still not reached:** the `debug` profile's `-O0`, which keeps every intermediate on the stack, where only the two buffers above are wiped; a signal delivered while a kernel runs, whose frame saves the vector registers on the stack the handler runs on, where they stay; registers saved by the operating system on a context switch, which are its memory, not the process's; and the stack of the bitsliced path, which is `std/crypto/aes.ts`'s. Tests: `runtime-aes.c on ${name}: the AES kernels clear their registers at clang -O2 (…)` on x86-64, aarch64 and x86-64 at x86-64-v3, which reads every `ret` of the four kernels back through the epilogue to the zeroing run, requires it to cover every vector and caller-saved general register the kernel names, refuses a vector store to the stack outside a wiped buffer, and must refuse a twin with no `nish_aes_clear` call (on main it refuses all four kernels on each build, and `nish_aes_ghash`'s spill at x86-64-v3); `runtime-aes.c on ${name}: a twin whose clear skips the first vector register has nish_aes_block refused`; `runtime-aes.c on ${target.name}: the wipes survive clang -O2 (…)`; `link/crypto_aes_wipes` and `link/crypto_aes_wipes_f64`, which read every word of the schedule and both words of H back as zero after `aesKeyWipe`; and `crypto: the wipes survive opt -O2 (…)` (`tests/wipes/crypto.js`). |
| AEAD-5 | None (a change after this audit, recorded) | `std/crypto/aes.ts` by name: `aesEncryptBatch`, `aesLoad32`, `aesStore32`, `aesStore64`, `aesKeyInto`, `aesAddRoundKey`, `aesGcmTag`, `aesGcmSeal`, `aesGcmOpen`; `std/crypto/chacha20poly1305.ts` by name: `chacha20Word`, `poly1305Le64`, `poly1305Block`, `poly1305Absorb`, `chacha20XorInto`, `chacha20Poly1305Tag`, `chacha20Poly1305Seal`, `chacha20Poly1305Open` | **The panic sites the prover could not discharge drop from 63 to 13** (WP83 S5). At `7a8ab494d` `node tests/run.js std-panics` counted 24 sites in `aes.ts` (2 array-length, 15 index, 7 overflow) and 39 in `chacha20poly1305.ts` (4 array-length, 16 index, 19 overflow); it then counted 9 (2 array-length, 7 index) and 4 (4 array-length). The fixes, each a test or mask the range prover reads, with no `Result` and no new branch on a secret: `aesEncryptBatch` masks its round count with `& 15`, so `8 * round` is bounded; `aesAddRoundKey` masks its offset with `& 127`, which its callers' `8 * round` for a round of at most 14 leaves unchanged, so `base + 7` is bounded with no branch; `aesLoad32`, `aesStore32` and `aesStore64` test their window first (`aesStore64` walks a cursor moved under the test); `aesKeyInto` keeps the schedule's back-reference in a 64-word array indexed `(i - nk) & 63`; `aesGcmTag`, `aesGcmSeal` and `aesGcmOpen` read H and the tag words under a length test placed after the calls before them, so a tag that cannot be read matches nothing. `chacha20Word` and `poly1305Le64` answer 0 for a window outside their array, which no caller passes; `chacha20XorInto` walks three cursors (bytes done, source and destination positions), each moved under a test that bounds it, with its signature, which `src/features/simd/kernels.ts` and the runtime kernel share, unchanged; `poly1305Block`'s `at + 8`, `poly1305Absorb`'s tail start and Seal's sealed length were summed in `u32` and read back as `i32`, and `poly1305Absorb` now steps an offset by 16 below `16 * whole` with `whole` masked to 27 bits, its always-zero `at` dropped, as from `chacha20Poly1305Tag`; Seal refuses a plaintext longer than 2147483631 bytes with a decimal bound, so `len + 16` is proven; Open copies the received tag into a 16-byte array before the constant-time compare. The constant-time copies in `tests/cases/ct_asm_aes.ts` and `tests/cases/ct_asm_chacha20poly1305.ts` take the same masks and cursors, their `.ll` goldens regenerated with them. **A later change (WP80 S1) takes them from 13 to 10.** The range proofs prove a `new Array` length the prover knows to be a non-negative `i32`, which discharges `chacha20QuarterRound` (`new Array<u32>(state.length)`), `chacha20` (`new Array<u8>(len)`) and `chacha20Poly1305Seal` (`new Array<u8>(total)`), one array-length each; `node tests/run.js std-panics` then counted 9 sites in `aes.ts` (2 array-length, 7 index) and 1 in `chacha20poly1305.ts` (1 array-length, `chacha20Poly1305Open`). **A later change (#2316) takes them from 10 to 8.** The range prover reads a guard against a folded module constant as a bound, so the early return on `total < AES_GCM_TAG_SIZE` in `aesGcmOpen` and on `total < POLY1305_TAG_SIZE` in `chacha20Poly1305Open` proves `total - AES_GCM_TAG_SIZE` and `total - POLY1305_TAG_SIZE` non-negative, which discharges each one's `new Array<u8>` length; `node tests/run.js std-panics` now counts 8 sites in `aes.ts` (1 array-length, 7 index) and none in `chacha20poly1305.ts`. **The 8 sites kept, by function** (the `residual` list of `tests/std-panics.json`, each with this reason): `aesSbox`, `aesShiftRows`, `aesMixColumns` (one index each), `aesAddRoundKey` (three: `rk[base]`, `rk[base + 7]`, `q[7]`) and `ghashMultiply` (one) are a constant-time step's first reads of an array its exported caller passes in; each read proves the reads after it, and the length test that would remove it is an early return, a branch in a constant-time path. `aesGcmSeal` (one array-length) allocates `new Array(n)` with `n` from the caller's input, and the prover does not prove that length non-negative at the allocation: compiled under the default `--deny-panics`, it is refused with NL2457, "`new Array` panics on a negative length, and `…` is not proven non-negative here", naming `n` for Seal's `new Array<u8>(length + AES_GCM_TAG_SIZE)`. **A later change (examples-strict S7b) takes them from 8 to 0**, and `aes.ts` leaves the `residual` list, which is now empty. `aesSbox`, `aesShiftRows` and `aesMixColumns` return early on a state shorter than 8 words, `aesAddRoundKey` also on `base > rk.length - 8`, and `ghashMultiply` on a `y` shorter than 2 words. Each is a real early return that leaves the array as it was. No caller in the module takes one, because each passes an 8-word state, a schedule of `(rounds + 1) * 8` words and a 2-word GHASH value; the exported `aesBitslicedRound` and `ghashMultiply` take one on a shorter array, which `link/crypto_aes_short` passes. The length tests in `aesPack`, `aesUnpack` and `aesSubWord` keep their `toI32(q.length) < 8` form, the shape `ct_asm_aes`'s copies pin. Each test reads only an array's length, which is public, so the branch it adds moves on no secret. That is the reason this row gave for keeping them, now taken back: the branch is on a length, not a secret. `aesGcmSeal` names its sealed length in an `i32` local before the `new Array`, which the prover reads as proven. `node tests/run.js std-panics` now counts 0 sites in `aes.ts` and 0 in `chacha20poly1305.ts`. **Every count above is open-world:** `std-panics` built each module as its own root, where an export takes no facts from its callers. **A later change (#2529) counts them under `--link` too**, the closed-world build a linked downstream program gets: a program that imports every value the module exports and calls none of them, built with `--link`, counts 0 sites in `aes.ts` and 0 in `chacha20poly1305.ts` (neither has an entry in `closedWorld` in `tests/std-panics.json`), and leaves open no site the same program's open-world build proves. What a downstream program reports in either mode is AEAD-6. | **Recorded.** Every caller in the tree passes the arrays the module sizes, so no answer a caller sees changes: `crypto_aes`, `crypto_aes_f64`, `crypto_aes_into`, `crypto_aes_into_f64`, `crypto_aes_agree`, `crypto_aes_wipes`, `crypto_chacha20poly1305`, `crypto_chacha20poly1305_f64`, `chacha20_hw_agree` and `crypto_wycheproof_aead` pass unchanged. The early returns are reached by `link/crypto_aes_short`: `aesBitslicedRound` on a 4-word state and on an 8-word state over a 4-word key, and `ghashMultiply` on a 1-word value, each leaving its array as it was; with any of the five tests removed, the step reads past the array and the case panics. A mask or test removed puts its site back and fails "std-panics: no std/ module has more panic sites of a kind than tests/std-panics.json allows (…)"; a kept site that moves to another function, or a new one in a listed function, fails "std-panics: in every module with a residual entry, the counted sites are its entries, by function and kind", which "std-panics: the residual comparison fails on one site its entries do not list" and "std-panics: the residual comparison fails on an entry that lists one site more than the code has" hold to a fabricated extra site and a fabricated over-listed entry. The constant-time copies stay free of a secret branch, call or secret-indexed access: every `ct_asm: ct_asm_aes …` and `ct_asm: ct_asm_chacha20poly1305 …` check on x86-64, aarch64 and x86-64 at x86-64-v3, which end "no secret branch, call, secret-indexed access or secret-dependent latency" (or "no branch, call, …" for a function with no branch), and the refusals of their leaking twins. Seal's new length refusal is pinned by "crypto: chacha20Poly1305Seal answers null on a plaintext longer than 2^31 - 17 bytes (--number-mode f64)", an IR shape match on the f64 build (the compare against 2147483631 and the `null` return), not a run with a boundary input, which would need a plaintext near 2 GiB. The closed-world 0 is held by "std-panics: under --link, no std/ module gains its first panic site", which fails on any site either module gains under `--link` ("std-panics: the closed-world count fails on one fabricated extra site, on a first site in a module, and on a ceiling one higher than the code has" holds it to a fabricated first site), and the open-world-proves-more gap by "std-panics: no std/ module's --link build leaves open a site the open-world build of the same program proves (…)", which "std-panics: the closed-world comparison fails on a site open under --link that the open-world build proves" holds to a fabricated one. |
| AEAD-6 | Low (open, unreproduced) | `std/crypto/chacha20poly1305.ts` at `6d7d3bb4`: `chacha20Poly1305TagMatch`, `chacha20Poly1305Open` | **A downstream program reports five chacha20poly1305 sites this repository does not reproduce.** vector's scope-plain and scope-poly1305 tests, as reported in #2525, list `chacha20Poly1305TagMatch` index 716:27, 716:37 and 718:20 and overflow 716:44 (`at + 15`), and `chacha20Poly1305Open` call 830:22, the call that passes `at` = 0. Every build tried here counts 0 sites in the module: each module as a root, open-world and under `--link` (the two `std-panics` passes); a seal and open round trip on constant inputs, and an exported wrapper of `chacha20Poly1305Open` whose arguments come from its caller, each open-world and under `--link`, at the default profile and at `--profile wasi` (the report only: the wasm link needs a builtins library this container lacks); and `link/crypto_chacha20poly1305` under `--link`. The only chacha site any of them reports is `chacha20QuarterRound`'s array-length at 352:20 (`new Array<u32>(state.length)`), under `--number-mode f64` alone (`link/crypto_chacha20poly1305_f64`), where it is open in the open-world build too, so it is not a link gap and not one of the five. vector's own build, and the generated test sources it compiles, were not run here. | **Open.** Reproducing it needs vector's test sources or a program shaped like them; one that does goes into `tests/link` as a case and the cause to the prover (#2525's mechanism, `src/analysis/ranges.ts`). Until then nothing here tests it: `std-panics`'s closed-world pass fails on any site either module gains under `--link` ("std-panics: under --link, no std/ module gains its first panic site"), but it builds a program that imports the exports, not vector's. |
| AEAD-7 | None (a change after this audit, recorded) | `std/crypto/chacha20poly1305.ts` by name: `poly1305Clamp64`, `poly1305Blocks64`, `poly1305Finish64`, `poly1305Key`, `poly1305Blocks`, `poly1305One`, `poly1305Tag`, `poly1305Absorb`, `chacha20Poly1305Tag`, `poly1305` | **Poly1305 has a second representation** (WP41 S3, #2049). Where `mulHighIsNative()`, a build constant, the accumulator is two 64-bit words and the few bits above them, and a block takes four full products; wasm32 and Node keep the five 26-bit limbs, whose functions are unchanged. A carry is found by comparing a wrapped sum with what was added to it, as a 0 or 1 the target adds. `poly1305` and `chacha20Poly1305Tag` still wipe the arrays that hold `r` and the accumulator. The pad words are never copied to an array: the finish reads them from the one-time key, which `chacha20Poly1305Seal` and `chacha20Poly1305Open` wipe and which a caller of `poly1305` must wipe. Any word of `r`, the accumulator or the pad that these functions hold may stay in a register or be spilled to the stack by the compiler, at any profile, and is not wiped there. | **Recorded.** No store from the language reaches a register or a spill slot that the compiler chose, as for BCRYPT-7 ([crypto-bcrypt.md](crypto-bcrypt.md)) and CHACHAHW-2 ([crypto-chacha20-hw.md](crypto-chacha20-hw.md)); the 26-bit limbs have the same limit. The disassembly check reads the clamp, the block loop and the finish on x86-64, aarch64 and x86-64 at `x86-64-v3` with no secret branch and no secret-addressed load (`ct_asm_chacha20poly1305`), and the fixture's copies are held to the module's text. RFC 8439's §2.5.2, §2.8.2 and A.3 vectors run on both representations, natively and on wasm32, where the module's own limbs are the 26-bit ones (`crypto_chacha20poly1305` and its `--profile wasi` build). So do six vectors at the 64-bit words' carries ("word carries"): each but the one at 2^130 - 1 fails for a wrong carry (lost, doubled, or counted when the two words are equal) that every RFC 8439 vector lets through. 324 more messages compare the two. `crypto_chacha20poly1305` and its `--number-mode f64` twin `crypto_chacha20poly1305_f64` were also emitted with `--emit-ts` and run under Node 22.24.0 by hand, where every line matched `expected.out`; no check repeats that run. |

No Critical, High or Medium finding. AEAD-4 is fixed for what a kernel
leaves in registers and spill slots at `-O2`. What stays open is recorded in its
row: the `-O0` stack, a signal frame taken mid-kernel, and the operating
system's saved context.
AEAD-6, five panic sites a downstream program reports in
`chacha20poly1305.ts`, is open and not reproduced here.

### Why the kernel path keeps its runtime check under `--cpu`

`nish --cpu x86-64-v3` builds every unit, `runtime-aes.c` included, with
`-march=x86-64-v3`, and a program built so needs a CPU with that level. It
does not follow that the CPU has the AES instructions. No x86-64 psABI level
(v2, v3 or v4) lists AES-NI or PCLMULQDQ, so a CPU can meet x86-64-v3
without them, as can a virtual machine whose hypervisor masks the two bits
while passing AVX2 through. The level cannot stand in for the check, and `nish_aes_hw` keeps asking: CPUID leaf 1's
AES, PCLMULQDQ and SSSE3 bits on x86-64, `getauxval(AT_HWCAP)`'s AES and PMULL
bits on Linux AArch64, and `NISH_AES=soft` on either. The answer is cached
after the first call in a relaxed atomic, so the check costs a load and a
branch on a public value per kernel call. Making a level that implies AES,
such as `--cpu x86-64-v3+aes`, would be a new CLI value with its own
diagnostics and guide page, to save that one branch. It is not built.
What `--cpu` does change on this path is the encoding: at x86-64-v3 the
kernels' AES and carry-less instructions come out VEX-encoded (`vaesenc`,
`vpclmulqdq`) and the clear is `vzeroall`. Both are read by the same tests as
the baseline: `ct_asm`'s runtime check and the register-clear check above each
run at `x86-64-v3`.

## Properties verified

| Property | How it holds | Pinned by |
| --- | --- | --- |
| Open compares the full 16-byte tag in constant time before any plaintext is written, and allocates nothing on failure | Tag computed over the received ciphertext; `chacha20Poly1305TagMatch` / `aesGcmTagMask` OR every difference into one word for `ctEq`; the output array is made after the one branch | `ct_asm_chacha20poly1305`, `ct_asm_aes` (disassembly); `crypto_chacha20poly1305` "the fixture's tag compare refuses a flipped bit in each of the sixteen bytes"; every Wycheproof `ModifiedTag` case in both modules |
| The ChaCha20 rounds, the keystream XOR, Poly1305's whole-block loop, AES's bitsliced packing, block loop and SubWord branch only on public counters and index nothing by a secret (ct-asm) | Rolled loops read whole with `loops`: each label's taint is the join of every edge into it, back edge included, so nothing secret reaches a branch or an address on any pass, and a `loops` function must reach a back edge. clang unrolls AES's packing and SubWord whole, so they are read as `branches`: their one branch, the public length guard, judged by its flags, and no loop claimed. What stays review, each for a reason the model cannot read past: **Poly1305's padded tail** (it copies the partial block into a stack block at an index the model cannot place, so every slot after it reads as possibly secret); **the AES key schedule** (`aesScheduleInto`, `aesKey`, `aesKeyInto`: arena calls the model does not follow; its SubWord is read); **the CTR and GCM block loops** (`aesCtrInto`, `aesGcmCtr`, `ghashBlocksInto`, `ghashUpdate`: the same arena calls, around the batch and GHASH multiply that are read); **the seal and open drivers** of both AEADs, which allocate their scratch and output through the arena and branch on public lengths; and AEAD-4 ([ct-verification.md](ct-verification.md#loops-read-whole-wp34-ct-asm)) | `ct_asm: ct_asm_chacha20poly1305 …` and `ct_asm: ct_asm_aes …` for `ctChacha20Core`, `ctChacha20XorInto`, `ctPoly1305AbsorbWhole`, `ctPoly1305Blocks26`, `ctPoly1305Blocks64`, `aesEncryptBatch` (`loops`), and `ctPoly1305Clamp64`, `ctPoly1305Finish64`, `aesPack`, `aesUnpack` and `aesSubWord` (`branches`), on x86-64, aarch64 and x86-64 at `x86-64-v3`, beside four variants that must be refused; `ct_asm: ct_asm_chacha20poly1305's loop copies match std/crypto/chacha20poly1305.ts` and `… ct_asm_aes's loop copies match std/crypto/aes.ts` |
| Only a full 128-bit tag is accepted | Open reads the last 16 bytes as the tag; a truncated one shifts the split | "the tag cut to 12 bytes answers null" (ChaCha); "a tag cut to 96 bits answers null" (AES) |
| A message shorter than a tag, and the tag alone, are handled | `total < 16` answers `null`; 16 bytes open to an empty plaintext only if it is the tag of nothing | "a sealed message shorter than a tag answers null", "sixteen zero bytes are not the tag of nothing", "the tag alone opens to an empty plaintext" (ChaCha); "open of 15 bytes …", "the tag alone, with the ciphertext left out, answers null", "GCM test case 1 opens to nothing" (AES) |
| Every tail length is sealed and opened correctly | Absorb and XOR handle a partial last block | "seal then open gives the plaintext back for every length from 0 to 130" |
| Poly1305's limb arithmetic does not overflow and reduces fully | The bounds in the comments of `poly1305Block` and `poly1305Finish` (26-bit limbs) and of `poly1305Blocks64` and `poly1305Finish64` (64-bit limbs) | Wycheproof chacha20_poly1305: 325 of 325 in `crypto_chacha20poly1305` and `_f64`, the `EdgeCasePoly1305`, `EdgeCasePolyKey` and `EdgeCaseTag` cases among them; RFC 8439 A.3 #5–#11 and the six "word carries" vectors, each on both representations; "the 26-bit and the 64-bit limbs differ on none of 324 messages" |
| A ChaCha20 request that would wrap the 32-bit block counter is refused, not wrapped | `chacha20CounterFits`, in 64-bit arithmetic; the AEAD asks it from counter 1 | "counter 2^32 - 1 encrypts one block", "a 65th byte at counter 2^32 - 1 would wrap the counter, and answers null", and the 3 invalid cases of Wycheproof's `chacha20_counter_test.json` |
| GCTR's counter wraps as inc32 does, keeping J0's first 96 bits, and cannot reach J0's own value | `aesGcmCtr` adds in `u32`; `aesGcmLengthFits` states SP 800-38D's 2^32 - 2 block cap | "Wycheproof: 24 of 24 cases built for a chosen J0, the 32-bit counter wrapping in several, hold" |
| A non-96-bit IV goes through GHASH (§7.1), and a 16-byte IV is not mistaken for J0 | `aesGcmJ0` hashes every length but 12, with the length block `0^64 ‖ [len(IV)]64` | GCM test cases 5, 6, 17, 18; Wycheproof's IVs of 8 to 2056 bits; "a 16-byte IV spelling J0 = IV ‖ 1 is hashed (SP 800-38D §7.1), not used as J0" |
| An empty IV and a nonce of the wrong length are refused | Length checks before any work | "seal/open with an empty IV answers null"; Wycheproof `InvalidNonceSize` (ChaCha, nonces of 0–32 bytes) and "0 size IV is not valid" (AES) |
| AES-192 keys are refused, not misused | `aesKey` accepts 16 or 32 bytes only | "aesKey refuses the key of all 103 of 103 cases with a 192-bit key" |
| A hand-built or edited `AesKey` cannot forge or crash | AEAD-1, AEAD-2 | the tests named in the findings |
| The same answers in both number modes | Every width is spelled in both modules | Each check above runs in `crypto_aes_f64` and `crypto_chacha20poly1305_f64` with identical expected output |
| Lengths cannot overflow `i32` | Seal refuses a plaintext over 2^31 - 17 bytes; Open's `total - 16` and `length + 8` stay below 2^31; GHASH and GCTR count in blocks, never forming an offset past the length | By reading; a 2 GiB input is too large for the suite |
| The AES kernels answer what FIPS 197 and SP 800-38D say, on every path a machine has, for AES-128 and AES-256 (WP38 S5) | `tests/simd/aes-gcm.c`: a table AES and a bit-at-a-time GHASH, held first to FIPS 197 C.1 and C.3, the GCM test cases 1–4 and 13–16 and RFC 9001 A.2's and A.3's header masks, then the kernels to them on every length 0 to 4,096 under both key sizes, 2,000 random lengths and keys, and 500 whole seals | `simd: ${label}: ${said.replace(/^(index-of-any\|aes-gcm): /, "") \|\| "the agreement driver"}` with the label `aes-gcm native ${process.arch}`; on AArch64 the same line (CI's `simd-arm64` job requires `armv8-aes-pmull`) |
| GCTR's counter wraps modulo 2^32 on the kernel path too, and `dst` may be `src` | J0 counters pinned at 2^32 - 1, - 2, - 3, - 4, - 5 and - 7, so the wrap falls on a four-block batch's first block, inside one, on its last and inside the second, over lengths of one block to 1,000 bytes and both key sizes; besides, J0s within 300 of 2^32 in a third of the exhaustive lengths and half the random ones; every GCTR run again in place | the same |
| A CPU with the instructions runs them | The agreement line must name the path wherever `/proc/cpuinfo` lists `aes` and `pclmulqdq` (or `pmull`) | `simd: aes-gcm ran the ${wantPath} path, which /proc/cpuinfo says this CPU has` |
| `NISH_AES=soft` pins the bitsliced path, and the answer is fixed once given | The driver resets the stored answer and asks under `soft`, unset, `hw` and an unknown value, then changes the environment and asks again | the same agreement line ("the resolver picks every pin") |
| The lowered branch gives the kernel's bytes and the walker's alike, end to end: the GCM specification's cases 1–6 and 13–18 (5, 6, 17 and 18 with 8- and 60-byte IVs, whose J0 the GHASH kernel starts and `ghashLengths`' bitsliced multiply finishes), RFC 9001 A.2's and A.3's masks, every Wycheproof case kept, and a seeded corpus of both key sizes, IVs of 1 to 64 bytes and plaintexts of 0 to 4,096 bytes; the kernels run where the CPU has them, and none under `NISH_AES=soft` (at `c29cd40`) | `tests/link/crypto_aes` and `tests/link/crypto_aes_agree`, linked with every kernel counted and run with `NISH_AES` unset and `soft` | `aes kernel: ${program} prints the same bytes with NISH_AES unset and with NISH_AES=soft, and they are its expected.out`; `aes kernel: ${program} under NISH_AES=soft calls no kernel`; `aes kernel: ${program} with NISH_AES unset calls all four kernels, which /proc/cpuinfo says this CPU runs` |
| A wasm32 build never reaches the kernels' trap stubs | The lowering is skipped for wasm32, so its IR and its link name no `nish_aes_` symbol; the native IR linked for wasm32 is the control that does. IR compiled for the host and linked freestanding with `--profile wasm` (the README's route) does call `nish_aes_hw`: `scripts/build.sh` adds `runtime-aes.c` for it, whose wasm32 build answers 0, so the walker runs and the stubs are never reached (at `5ee57f3`) | `aes kernel: --profile wasi compiles crypto_aes_agree to IR and a .wasm that reference no nish_aes_ symbol, and it prints its expected.out`; `aes kernel: the freestanding --profile wasm link of an AES module compiled for the host links, and encrypts as Node's AES-128 does`; `aes kernel: the freestanding --profile wasm link adds runtime-aes.c to no module that calls no AES, and not again when the inputs name it` |
| A program that calls no AES pays nothing for the unit; wasm32 links it and answers 0 | Section GC; the wasm32 build defines only stubs | `simd: --profile ${profile} links hello with runtime-aes.c to the same bytes as without it, and a program that calls the kernels runs them`; `simd: --profile wasi links runtime-aes.c, and nish_aes_hw answers 0 there` |
| An x86-64 or AArch64 toolchain without the intrinsic headers builds the stubs, not a compile error (#1087) | The kernel is selected only where `__has_include` finds `<cpuid.h>`, `<tmmintrin.h>` and `<wmmintrin.h>`, or `<arm_neon.h>`, as in `runtime-checksum.c` | `runtime-aes.c for ${triple} with the intrinsic headers hidden is the stub, nish_aes_block, nish_aes_ctr, nish_aes_ghash, nish_aes_hw, nish_aes_schedule and nothing it asks for, where the same build with them selects the kernel`, for `x86_64-linux-gnu` and `aarch64-linux-gnu` |

## Doc corrections for the security-policy stage

- `std/README.md`, the `crypto/aes.ts` row: "a wrong length answers `null`"
  could add "and so does an `AesKey` not made by `aesKey`", which the module's
  header now says.
- `std/README.md`, the `crypto/chacha20poly1305.ts` and `crypto/aes.ts` rows:
  both could name the Wycheproof files they now run in full
  (`chacha20_poly1305` all 325 cases; `aes_gcm` all 316, of which the 103
  AES-192 cases check that the key is refused).
