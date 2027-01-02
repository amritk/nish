# Crypto K1: SHA-2, HMAC, HKDF, constant-time compare and base64url

The security audit's record for the first crypto stage (issue #363). It says
what was checked, how, what was found, and which test pins each answer. Base
is `main` at `882857d`.

## Scope

| File | Functions |
| --- | --- |
| `std/crypto/sha256.ts` | `Sha256` (`update`, `copy`, `digest`, `digestInto`), `sha256`, and the private `sha256Compress` and its helpers (`sha256Rotr`, `sha256BigSigma0`, `sha256BigSigma1`, `sha256SmallSigma0`, `sha256SmallSigma1`, `sha256Choose`, `sha256Majority`, `sha256LoadWord`, `sha256CopyBytes`) |
| `std/crypto/sha512.ts` | `Sha512Engine` (`compress`, `absorb`, `copyInto`, `finish`), `Sha512`, `Sha384`, `sha512`, `sha384` |
| `std/crypto/hmac.ts` | `HmacSha256` (`digest`, `digestInto`), `HmacSha384`, `hmacSha256`, `hmacSha384`, `hmacSha256Verify`, `hmacSha384Verify`, `hmacPadBlock`; added since (#868): `pbkdf2HmacSha256` and the private `pbkdf2HmacSha256Exposed` and `pbkdf2Finish`, see "Addendum: PBKDF2-HMAC-SHA256 (#868)" |
| `std/crypto/hkdf.ts` | `hkdfExtractSha256/384`, `hkdfExpandSha256/384`, `hkdfSalt`, `hkdfAppend`; added since (#668): `hkdfExpandLabelSha256Held/384Held` and `hkdfExpandLabelHeldInto`, which read a held PRK only inside `exposeWith`, derive into a fresh plain buffer, copy it into the held `dst` (or the caller's plain window) and `wipe` it, counted after `opt -O2` by `tests/wipes/crypto.js` ("crypto: the wipes survive opt -O2 (the plain output of each derivation into a held Secret in HKDF, the TLS schedule and record layer, and QUIC)"); test `crypto_held_derive`; changed since (KDF S2, #2517): the windowed forms take the `HkdfHash` enum where they took an `i32` hash length, and every form answers `null` (the one-shot and `Secret` Expand-Label forms) or `false` (the `*Into` and `*Held` forms) where it panicked, with the `try` names kept as aliases, see "Addendum: HKDF takes an enum hash and answers its refusals (KDF S2, #2517)" |
| `std/crypto/ct.ts` | `timingSafeEqual`, `timingSafeEqualAt` |
| `std/crypto/base64url.ts` | `base64urlEncode`, `base64urlDecode`, and the maps `base64urlRangeMask`, `base64urlCharOf`, `base64urlSextetOf`; the padded standard alphabet that PEM and SCRAM use, `base64StdPadEncode` and `base64StdPadDecode`, the buffer forms `base64StdPadEncodeInto`, `base64StdPadDecodedLength`, `base64StdPadEncodeRange` and `base64StdPadDecodeRange`, and its maps `base64StdPadCharOf`, `base64StdPadSextetOf` (moved here from `std/crypto/x509.ts`) |

Callers outside this stage (`std/crypto/p256.ts`, `std/crypto/x509.ts`) were
read only to see which entry points they reach. They use `sha256()`,
`hmacSha256()`, `HmacSha256` and `timingSafeEqual`, so they get the fixes
below without an edit.

## Threat model

The attacker controls every byte and every length that reaches these
functions from outside the program: the message being hashed or MACed, a
received tag, a base64url text, an HKDF `info` or length taken from a protocol
field, and the offsets and lengths of a window when a parser computes them
from input. The attacker does not control the key, the PRK or the program's
own choice of number mode. They can measure time, but only from outside the
process. The goals considered are:

- a forgery or collision: two inputs one hash, MAC or key answers for;
- a verifier (a tag compare, the strict decoder) that accepts what it should
  refuse;
- a branch or a load address that depends on a secret;
- a panic, an unbounded loop or an unbounded allocation driven by input.

## Method

- **Read against the specifications.** FIPS 180-4 §5.1.1, §5.1.2, §5.3,
  §6.2 and §6.4 for the padding, the length field, the initial values and the
  compression functions. RFC 2104 §2 and RFC 4231 for HMAC's key handling and
  pad bytes. RFC 5869 §2.2 and §2.3 for HKDF's salt default, PRK length and
  L bound. RFC 4648 §3.5 and §5 for base64url's alphabet and canonical final
  bits. Every function in the scope was read line by line. For each length
  and offset, the question was what happens at 0, at the largest `i32`, and
  past it, in both number modes.
- **Length counters.** A reference SHA-256/384/512 was written in JavaScript
  with BigInt, with an injectable byte counter: the prefix is counted in the
  length field but never compressed. It takes its round constants and initial
  values from the std sources. It agreed with `node:crypto` on every message of
  0 to 299 bytes for all three hashes. It then produced the expected digests
  for counters just below 2^29, 2^31, 2^32, 2^61 and 2^64 bytes, with tails
  that cross each boundary inside `update`, and tails long enough to push the
  length field into a second block. Separately, a real 2^29-byte message (512 ×
  1 MiB windows) was hashed natively with `Sha256` and `Sha512` and matched
  `node:crypto` byte for byte.
- **Oversized inputs.** Each whole-buffer entry point was run natively on
  arrays and strings of 2^31 bytes and more, in both number modes. This is
  where every finding below came from.
- **Machine code.** `std/crypto/ct.ts` and `std/crypto/base64url.ts` were
  compiled with `clang -O2` for x86-64 and aarch64, and the assembly of
  `timingSafeEqual`, `timingSafeEqualAt` and `base64urlDecode` was read by
  hand: every conditional branch is on a length, a loop counter, a window
  bound, a bit position or the one final verdict. None is on a compared or
  decoded byte, and none exits the compare loop early. aarch64's `tbl` in
  the vectorised compare is a register shuffle with constant indices, not a
  load.

  Then two fixtures were added to the assembly check, which refuses
  every conditional branch, every call and every secret-addressed load
  (`tests/cases/ct_asm_k1_ct`, `tests/cases/ct_asm_k1_base64url`, below). Each
  has a link program that holds its copies to the module. Mutating one
  constant in a copied map failed two of that program's three checks, so a
  copy that drifts is caught.
- **Vectors.** The existing suites (`tests/link/crypto_sha256`,
  `crypto_sha512`, `crypto_hmac`, `crypto_hkdf`, `crypto_ct`,
  `crypto_base64url`, their `_f64` twins and the refusal programs) were run
  and read for what they already pin, so that the tests added here cover the
  gaps rather than repeat them.

## Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| K1-1 | High | `std/crypto/sha256.ts:807`, `std/crypto/sha512.ts:747`, `:760`, `std/crypto/hmac.ts:600`, `:616`, lines read at WP83 S7 (#2781) | Under `--number-mode f64` an array's length is exact, but `toI32` of it saturates at 2^31 − 1. The one-shot `sha256`, `sha512`, `sha384`, `hmacSha256` and `hmacSha384` handed `toI32(data.length)` to `update`, so an array longer than 2^31 − 1 bytes was hashed as its first 2^31 − 1 bytes. Every message sharing that prefix got one digest: a collision, and for the MAC a forgery, since `hmacSha256Verify` accepts the prefix's tag for the whole message. `p256VerifySha256`, `x509CertificateHash` and HMAC's long-key path reach the same code. Measured on base: `sha256` of 2^31 zero bytes equals `sha256` of 2^31 − 1 of them. | Fixed: each one-shot compares `data.length` as the `number` it is, before any `toI32`, and panics past 2^31 − 1. *Superseded by the [WP83 S1 addendum](#addendum-panic-sites-wp83-s1-2147): the one-shots now hash such an array whole and no longer panic.* Tests: `crypto_sha256_long_f64`, `crypto_sha512_long_f64`, `crypto_sha384_long_f64`, `crypto_hmac_sha256_long_f64`, `crypto_hmac_sha384_long_f64` |
| K1-2 | High | `std/crypto/ct.ts:33` | `timingSafeEqual` compared `toI32(a.length)` with `toI32(b.length)`. Under `--number-mode f64` both saturate, so a 2^31-byte array and a (2^31 − 1)-byte one "had one length". Only the first 2^31 − 1 bytes were read, and the answer was `true`. Two 2^31-byte arrays differing in their last byte also compared equal. Measured on base, both cases. | Fixed: the lengths are compared as `number`s, and an array longer than 2^31 − 1 bytes answers `false`, since no `i32` index reaches its end. Test: `crypto_ct_long_f64` |
| K1-3 | Low | `std/crypto/base64url.ts:169` (`base64urlDecode`'s length guard), `:126` (`base64urlEncode`'s), lines read at `7a8ab494d` | Under `--number-mode f64` `base64urlDecode` of a text longer than 2^31 − 1 bytes decoded its first 2^31 − 1 characters and, when they were valid, answered their bytes. That is a second spelling of those bytes, which the strict decoder exists to refuse. `base64urlEncode` of a longer array would stop at the same prefix. On base it cannot finish on an ordinary machine: under an 8 GB limit it ends with `nish: out of memory` (exit 1) long before answering. | Fixed: decode answers `null` and encode panics past 2^31 − 1. Tests: `crypto_base64url_long_f64` (fails on base) and `crypto_base64url_encode_long_f64`. The encode test pins the refusal: on base its stdout and exit code happen to match, because the out-of-memory panic also exits 1. |
| K1-4 | Low | `std/crypto/hkdf.ts:74`, `:108` | `hkdfExpandSha256/384` MACed `toI32(info.length)` bytes of `info`. Under `--number-mode f64` two `info`s longer than 2^31 − 1 bytes that shared their first 2^31 − 1 derived one key. | Fixed: such an `info` answers `null`, like an out-of-range L. Test: `crypto_hkdf_long_f64` |
| K1-5 | Low | `std/crypto/hkdf.ts:74`, `:108` | RFC 5869 §2.3 asks for a PRK of at least HashLen bytes. `hkdfExpand*` accepted any length, an empty PRK included, which keys HMAC with nothing a caller had to know. Misuse resistance rather than a break: every caller in the tree passes an `hkdfExtract*` result. | Fixed: a PRK shorter than 32 (SHA-256) or 48 (SHA-384) bytes answers `null`. Test: `crypto_hkdf_k1_bounds` (and `_f64`) |
| K1-6 | High | `src/codegen/arrays.ts:1098` (`emitArrayLength`, through `emitNumberFromI64`); `runtime/runtime.c:1164` (`nish_array_grow`) | Under `--number-mode i32`, `a.length` is the array's `i64` length truncated to `i32`. Nothing stops an array from growing past 2^31 − 1 elements (`push` doubles the capacity without a bound). A `u8[]` of 2^32 + 5 bytes therefore has `length` 5 everywhere in the program, and every std function sees a 5-byte array. Measured on base and on this branch: `sha256` of 2^32 + 5 bytes equals `sha256` of its first 5, `hmacSha256Verify` accepts the 5-byte message's tag for the 4 GiB message, and `timingSafeEqual` of it against a 5-byte array answers `true`. std cannot see the true length in this mode, so nothing inside this stage's files can fix it. | **Fixed**, by the stages after this one. As this stage left it: needs `src/codegen/arrays.ts` (the codegen stage) or `runtime/runtime.c` (the runtime stage). A fix is to refuse (panic) growth or allocation past 2^31 − 1 elements under `--number-mode i32`, or to make `.length` panic rather than truncate. Once that lands, the K1-1/K1-2 guards cover i32 mode as well. *Since fixed: the codegen stage bounded `push` and `new Array` at 2^31 − 1 elements ([codegen.md](codegen.md), K1-6 and CG-1), and the runtime stage closed the file reads, concatenation and `nish_alloc_array` ([runtime.md](runtime.md), RT-1, RT-2, RT-7). The one source left, a string `join` builds (`src/codegen/arrays.ts`), was closed with CG-3 by [#427](https://github.com/amritk/nish/pull/427) and is counted under it ([codegen.md](codegen.md))* |
| K1-7 | Low | `std/crypto/hmac.ts` (`HmacSha256`, `HmacSha384`), `std/crypto/hkdf.ts` (`hkdfExpandSha256/384`) | Key material outlived the call. HMAC left both key blocks (`K XOR ipad`, `K XOR opad`), the hash of a key longer than a block and the hasher that made it, the inner digest, and both keyed hashers' chaining value, block and schedule in arena memory; a keyed midstate forges tags as well as the key does. `expand` left every T(i), including the bytes of the last one past L. A later memory disclosure could read them. Found while closing #476; nothing in this stage's original reading covered memory left behind. | **Fixed** (#476). Each is zeroed with `wipe`, a volatile `llvm.memset`, before the function returns: the key block, now one buffer rewritten between ipad and opad, once both hashers have absorbed it, the hashed key and its hasher once the key block is made, the inner digest once fed to the outer hash, both hashers when `digest` answers (`HmacSha256` keeps its inner digest in a 32-byte `innerDigest` field the constructor allocates, 32 bytes more per keyed instance, so `digest` allocates only the tag and `digestInto(out, at)` nothing, and wipes that field as soon as `outer` has absorbed it), and each T(i) as soon as the next replaces it and the last one at the end. `HmacSha256Scratch` and `HmacSha384Scratch` zero their hashers with `wipe` too, where ordinary stores stood, and wipe them before every `begin` starts them again, since starting one again copies only the live part of a fresh hasher and left the last message's, or a long key's, block and schedule behind. Callers holding a key as a `Secret<u8[]>` have `hmacSha256Secret`/`384`/`512`, `hkdfExtractSha256Secret`/`384`, `hkdfExpandSha256Secret`/`384` and `hkdfSha256Secret`/`384`, which read it only inside `exposeWith` and hand the PRK and the output back as `Secret`s; `hkdfSha256Secret` wipes the PRK between its two steps. Tests: `crypto_hmac` and `_f64` read both hashers back as zeros after each `digest`, and both hashers and `innerDigest` after `digestInto` ("and leaves HmacSha256's inner-digest buffer zeroed"), and a scratch's inner block as zeros after `begin` with a long key; `tests/wipes/crypto.js` ("crypto_hmac crypto_hkdf: the wipes survive -O2") counts, after `opt -O2`, the volatile wipes reached along every call site from each HMAC constructor and `digest`, `HmacSha256.digestInto`, `hkdfExpandSha256/384`, `hkdfSha256/384Secret`, the scratch HMACs' `begin`, `finishInto` and `wipe`, `HkdfScratch.wipe`, and `hkdfExtractInto`, `hkdfExpandInto` and `hkdfExpandLabelInto`. Every wipe in both modules is reached from one of them, and the counts are exact, so deleting any one wipe, or making it an ordinary store, fails it. One wipe of each kind was deleted to show it. **Not reached**, and recorded rather than claimed: the caller's own key array on the plain entry points; an `HmacSha*` keyed and dropped without a `digest`; the PRK and output the plain `hkdfExtract*`, `hkdfExpand*` and `hkdfExpandLabel*` answer, which are the caller's (#430's secret-boundary stage moved `std/net/tls/schedule.ts`'s one-shot derivations onto `hkdfExpandLabelSha256Secret`/`384`, with `tlsExtract` calling the plain `hmacSha256`/`384` inside `exposeWith` and only `tlsFinishedVerifyData` calling `hmacSha256Secret`/`384`, TLS-1, and `std/net/quic-packet.ts`'s `quicKeys`, `quicKeysUpdate` and `quicKeyUpdateSecret` onto `hkdfExpandLabelSha256Secret`/`384`, QUIC-1; the TLS and QUIC connections' own `*Into` scratch paths, which wipe in place, and `quicInitialSecrets`, whose secrets are public, still hand plain arrays to their caller); and the compression functions' working variables, which live in registers or spill slots no store in the language can name. |
| K1-8 | Low | `docs/security/ct-verification.md` ("Functions still held by discipline only"); `std/crypto/hmac.ts:1200`–`:1317`, lines read at WP83 S7 (#2781) | That list says it names every secret-handling function no constant-time fixture reads, but its `hmac.ts` entry left out PBKDF2 (`pbkdf2HmacSha256`, `pbkdf2HmacSha256Exposed`, `pbkdf2Finish`), the key and pad helpers PBKDF2 reaches, the `*Secret` and SHA-512 forms, and the scratch classes. Reading the code finds no password-dependent branch, index or latency; the gap is that the list claimed more than it held. Found by the PBKDF2 audit (#871). | Fixed: the list names them. They stay held by review: a loop is a branch to the assembly check, so a fixture could only read copies of PBKDF2's XOR step and a SHA-256 round, which pins the copies and not `hmac.ts` |
| K1-9 | Low | PBKDF2 addendum | The addendum anchored to `66dc885`, a commit not in `main`'s history (the code came in at `8be6b8b`, #871); two of its lines were off by three (`:784`, `:791` for `:787`, `:794`); and it said the `std/net/postgres` client would cap the iteration count, a module that does not exist. Nothing calls `pbkdf2HmacSha256` at `804120e`, so the cap is a promise no code keeps. Found by the PBKDF2 audit (#871). | Fixed: anchors at `8be6b8b`, the lines corrected, and the cap stated as the first caller's obligation, pinned by that caller's record |
| K1-10 | Low | `std/crypto/hkdf.ts:444` (`hkdfLabelOrNull`), `:830` (`hkdfLabelInto`), lines read with the fix | HKDF-Expand-Label wrote the label one UTF-16 code unit at a time through `toU8`, which keeps the low byte. A code unit above 0xFF lost its high byte, so `"\u0161"` and `"a"` built one `HkdfLabel` and derived one key with no error, a silent key collision between two distinct labels; 0x80 to 0xFF were written as Latin-1 bytes, not the UTF-8 a caller passing a JS string would expect; and the 249 bound counted code units where RFC 8446 §7.1 counts bytes. Misuse rather than a break, K1-4 and K1-5's class: every caller in `std/net/tls` and `std/net/quic*` passes an ASCII literal, so no peer reaches it; a user program passing a non-ASCII label does. Measured on base: `"\u0161"` derives the 16 bytes `"a"` does. Found by #2520. | Fixed: every Expand-Label form (the one-shot, `Secret`, `Held`, `HeldInto` and `Into` forms and their `try` aliases) refuses a label holding a code unit above 0x7F, answering `null` or `false` and writing nothing: it refuses before deriving (`hkdfLabelAscii`, `std/crypto/hkdf.ts:427`, called by `hkdfLabelOrNull` at `:451` and `hkdfExpandLabelInto` at `:908`). An accepted label holds only code units at or below 0x7F. Tests, each failing with the check removed: `crypto_hkdf_expand_label_ascii` (U+0161, U+0080 and a U+0161 after ASCII refused, U+007F derives), `crypto_hkdf_expand_label_secret_ascii`, `crypto_hkdf_held_ascii` (`dst` and `out` untouched), `crypto_hkdf_scratch_label_ascii` (`out` untouched) |
| K1-11 | Low | `std/crypto/hkdf.ts` (`hkdfExtractInto`, `hkdfExpandWindow`) | Under `--number-mode f64` a salt or PRK longer than 2^31 − 1 bytes is keyed as its first 2^31 − 1 bytes: K1-4's truncation, on the key side. | Open, untested: no `tests/link` case provokes it. Described under [WP83 S1's addendum](#addendum-panic-sites-wp83-s1-2147). |
| K1-12 | Low | `std/crypto/hmac.ts` (`hmacWipeSha256`) | A `digest` of a wiped `Sha256` answers 32 bytes of zero state where it used to panic. They are not a MAC of anything and hold no key material. | Open: described under [WP83 S1's addendum](#addendum-panic-sites-wp83-s1-2147). |
| K1-13 | None (a change after this audit, recorded) | `std/crypto/base64url.ts` by name: `base64urlRangeMask` | **The range mask goes through `ctSelect`**, because a mask the optimizer can see through may become a branch on the character (CT-25 in [ct-verification.md](ct-verification.md)). The cost is in [ct-verification.md](ct-verification.md#what-the-masks-cost): about 17% more instructions to encode 83 bytes, and none to decode them. | **Recorded.** "ct_asm: ct_asm_k1_base64url on … keeps its promises when a profile weights every choice, each way", which fails on x86-64 and x86-64-v3 without the change, as do `scripts/secret-masks.mjs` and the check that the fixture's mask is the module's. |

No finding was made in the length counters, the padding, HMAC's key handling,
the digest-ends-computation rule, the window checks, HKDF's L bound, or the
constant-time shape of the compare and the maps. The properties below are what
was verified instead, each with the test that now pins it.

## Properties verified

| Property | How it holds | Pinned by |
| --- | --- | --- |
| SHA-256's bit length is right past 2^29, 2^31, 2^32 and up to 2^61 − 1 bytes, in both number modes | `total` is an `i64` and the length is `toU64(total) << 3`, so no counter is `number`-typed | `tests/link/crypto_sha2_lengths`, `crypto_sha2_lengths_f64` (6 SHA-256 cases, two with the length in a second block) |
| SHA-512 and SHA-384's 128-bit length is right past 2^29, 2^32, 2^61 and at 2^64 − 1 bytes, in both modes | `count` is a `u64`, and the length is `count >> 61` then `count << 3` | the same two programs (6 cases each) |
| Padding at the block boundaries (55/56/63/64/65 bytes; 111/112/127/128/129) | §5.1.1 / §5.1.2 | existing `crypto_sha256`, `crypto_sha512` and their `_f64` twins |
| A window with a negative offset or length, or one past the end, is refused before anything is hashed, and so is one whose `off + len` would wrap an `i32`: `Sha256.update`, `updateAll` and `HmacSha256.update` answer `false` and absorb nothing, the SHA-512 engine's `update`, `HmacSha384.update` and `HmacSha512.update` answer `false` and absorb nothing (SHA-512/384 and HMAC S1, #2517; it was a panic before), and the `tryUpdate` twins (examples-strict S7b) answer `false` and absorb nothing | `len > size - off` (`Sha256`) and `off > size - len` (`Sha512Engine`), with both operands non-negative first, cannot overflow | builds by default: `crypto_sha256_update_proven`, `crypto_sha512_update_proven`; `false`, exit 0: `crypto_sha512_window`, `crypto_hmac_sha384_window`, `crypto_sha512_window_wrap`, `crypto_hmac_sha512_refusals`, `crypto_sha256_window`, `crypto_sha256_window_wrap`, `crypto_hmac_sha256_window`, `crypto_sha256_window_try`, `_window_wrap_try`, `crypto_sha512_window_try`, `_window_wrap_try`, `crypto_hmac_sha256_window_try`, `crypto_hmac_sha384_window_try` |
| A digest ends a hasher's input: a later `update` or `updateAll` answers `false` for `Sha256` and for SHA-512 and SHA-384 (since #2517; it panicked with "sha512: update after digest" before), and its `tryUpdate` twin answers `false` and absorbs nothing. A second `digest` of a `Sha256`, `Sha512` or `Sha384` answers the same digest, so a copy of a finished hasher is finished with the same state (WP83 S1 for SHA-256; SHA-512 and SHA-384 since examples-strict S7b, where it was a panic). An HMAC-SHA-256's second `digest` answers an empty array and its second `digestInto` answers `false` and writes nothing, read from its outer hasher's refused `update`; under SHA-384 and SHA-512 it answers the same way since #2517, where it stopped in that `update`'s panic | `finished` is checked first in `update`, `updateAll`, `tryUpdate` and the SHA-512 engine, and `HmacSha256`'s tag writes nothing unless its outer `update` answered `true`; `Sha256.digestInto` and the SHA-512 engine pad only while `finished` is false, then write the stored state | `false` or an empty tag, exit 0: `crypto_sha512_spent`, `crypto_sha512_absorb_all_spent`, `crypto_hmac_sha384_digest_twice`, `crypto_hmac_sha384_update_after_digest`, `crypto_hmac_sha512_digest_twice`, `crypto_hmac_sha512_refusals`, `crypto_sha256_update_after_digest`, `_update_after_digest_into`, `crypto_hmac_sha256_digest_twice`, `_digest_into_twice`, `_update_after_digest`, `_update_after_digest_into`, `crypto_sha256_update_after_digest_try`, `_update_after_digest_into_try`, `crypto_sha512_spent_try`, `crypto_hmac_sha256_update_after_digest_try`, `_update_after_digest_into_try`, `crypto_hmac_sha384_update_after_digest_try`; same digest, exit 0: `crypto_sha256_digest_twice`, `_digest_into_after_digest`, `_copy_after_digest`, `crypto_sha512_digest_twice` |
| HMAC hashes a key longer than the block, and only then: 64/65 bytes for SHA-256, 128/129 for SHA-384 | `toI32(key.length) > SHA256_BLOCK` / `> SHA512_BLOCK` | existing `crypto_hmac` (RFC 4231 cases 6 and 7, and the block-boundary keys checked against Python) |
| The verifiers refuse every wrong tag: truncated, one byte longer with the right prefix, empty, one byte, the other hash's tag, and each of the 256 (SHA-256) and 384 (SHA-384) single-bit flips | `timingSafeEqual` compares lengths first and every byte after | existing `crypto_hmac`; new `crypto_hmac_k1_verify`, `crypto_hmac_k1_verify_f64` |
| HKDF-Expand refuses L < 0, L > 255 × HashLen, and the `i32` extremes; L = 0 is empty | the bound is a comparison, not a sum | existing `crypto_hkdf`; new `crypto_hkdf_k1_bounds` and `_f64` |
| `timingSafeEqualAt`'s window test cannot wrap, and stays sound on an array longer than 2^31 − 1 bytes, where its length saturates | every window it accepts ends at or below 2^31 − 1, which is inside the array | existing `crypto_ct`; new `crypto_ct_long_f64` (a window ending at 2^31 − 1) |
| The compare loops keep no branch, no call and no secret-addressed load after `clang -O2`, on x86-64 and aarch64 | an `i32` OR-accumulator, read once as `diff === 0` | `tests/cases/ct_asm_k1_ct` (`timingSafeEqual32`, `timingSafeEqual48`, `timingSafeEqualAt16`), held to the module by `tests/link/crypto_ct_k1_copies` |
| base64url's character maps keep no branch and no table load, and neither does one group of the encoder or the decoder | range masks and an arithmetic shift, no table | `tests/cases/ct_asm_k1_base64url` (`base64urlCharOf`, `base64urlSextetOf` verbatim; `base64urlEncodeGroup`, and `base64urlDecodeGroup`, the decoder's four-sextet, 24-bit-word loop body as it ships), held to the module on every sextet, every byte and 4,000 generated groups by `tests/link/crypto_base64url_k1_copies` |

What the fixtures do not reach, and so remains discipline, verified only by
the reading above:

- the length tests and the length-driven loops of both compare functions,
  since a trip count is a branch;
- the decoder's store guard, a test on `j` and the length (its position test
  is gone; see the addendum on the group-of-four loop);
- the decoder's short final group, the loop body's word built from two or
  three sextets, chosen by the length;
- the encoder's `String.fromCharCode` and `push`, which copy a secret byte
  into a fresh string and so are a call. The byte is stored, never used as an
  address.

SHA-2 and HKDF have no fixture. The compression functions were read, and they
branch only on loop counters and lengths. The round constant is a `switch`
indexed by the round number.

## Doc corrections for the security-policy stage

`std/README.md` is not this stage's to edit. These corrections are for the
stage that is:

- The module table's rows for `crypto/sha256.ts`, `crypto/sha512.ts` and
  `crypto/hmac.ts` should say that the one-shot functions panic on an array
  longer than 2^31 − 1 bytes.
- The `crypto/hkdf.ts` row: `hkdfExpand*` also answer `null` for an `info`
  longer than 2^31 − 1 bytes and for a PRK shorter than HashLen.
- The `crypto/ct.ts` row: an array longer than 2^31 − 1 bytes answers `false`.
- The `crypto/base64url.ts` row: `base64urlDecode` answers `null` for a text
  longer than 2^31 − 1 bytes, and `base64urlEncode` panics on such an array.
- "Constant time by construction", first bullet: `crypto/ct.ts` and
  `crypto/base64url.ts` are no longer outside every fixture.
  `tests/cases/ct_asm_k1_ct` holds `timingSafeEqual`'s loop at 32 and 48 bytes
  and `timingSafeEqualAt`'s at a 16-byte window.
  `tests/cases/ct_asm_k1_base64url` holds the two character maps verbatim, and
  one encode group and one decode group. The length-driven loops, the
  decoder's store guard and the encoder's string building remain discipline.
- The `crypto/hmac.ts` and `crypto/hkdf.ts` rows, after #476: HMAC runs
  over SHA-512 too (`HmacSha512`, `hmacSha512`, `hmacSha512Verify`); both
  modules wipe the key blocks, hashers, inner digest and T(i) they make
  (K1-7); and each has `Secret`-keyed entry points (`hmacSha256Secret` and
  its twins, `hkdfSha256Secret`, `hkdfExtractSha256Secret`,
  `hkdfExpandSha256Secret` and their SHA-384 twins).
- Worth a sentence near the top: until K1-6 is fixed, a program built under
  `--number-mode i32` must not hand these functions an array of 2^31 bytes or
  more. `length` wraps there, and nothing in std can tell. *Since K1-6 is
  fixed (#427 closed its last source, `join`), `std/README.md` says instead
  that nothing passes 2^31 − 1.*

## Addendum: HKDF-Expand-Label

Added after this audit, for WP34's TLS 1.3 and QUIC stages (#395), and not
covered by the reading above: `hkdfExpandLabelSha256/384` and the private
`hkdfLabel` in `std/crypto/hkdf.ts`. They build RFC 8446
§7.1's `HkdfLabel` and hand it to `hkdfExpandSha256/384` as `info`, so every
property above that holds for `expand` holds for them.

Their arguments sit outside this record's threat model: a label is a literal,
a length a key or hash size, a context a transcript hash, and the secret one
the key schedule derived. So an argument out of range is a bug in the caller,
and it panics rather than answering `null` as `expand` does for a length taken
from a protocol field. *Superseded by the [KDF S2 addendum](#addendum-hkdf-takes-an-enum-hash-and-answers-its-refusals-kdf-s2-2517): every
refusal in the table below now answers `null` (`hkdfExpandLabelSha256`/`384`
and their `Secret` forms) or `false` (the `*Into` and `*Held` forms), and
none panics; the same programs pin the answer.* Each refusal has a program
that reaches it:

| Refused | Why | Pinned by |
| --- | --- | --- |
| a length above 255, or below 0 | no TLS 1.3 or QUIC output is longer than 48 bytes; `HkdfLabel.length` is unsigned | `tests/link/crypto_hkdf_expand_label_long_length`, `_negative_length` |
| a label longer than 249 bytes, or empty | `"tls13 " + label` must fit `opaque label<7..255>`; past 249 its length byte would wrap, and the bytes would no longer be one well-formed `HkdfLabel` | `_long_label`, `_empty_label` |
| a context longer than 255 bytes | `opaque context<0..255>`, the same wrap | `_long_context`, and `_long_context_f64`, where the length is compared as an `f64` |
| a label holding a character above U+007F | the label is written one byte per UTF-16 code unit, so a wider one lost its high byte and two labels derived one key (K1-10) | `_ascii`, `crypto_hkdf_expand_label_secret_ascii`, `crypto_hkdf_held_ascii`, `crypto_hkdf_scratch_label_ascii` |
| a secret shorter than HashLen | K1-5 above: `expand` answers `null` for it, which the label functions turned into a panic (now `null`, KDF S2) | `_short_secret`, `_short_secret_sha384` |

The answers are pinned against every HKDF-Expand-Label step RFC 8448 §3
prints and all of RFC 9001 A.1, in both number modes
(`tests/link/crypto_hkdf_expand_label`, `_f64`); the SHA-384 vectors and the
largest accepted label, context and length were checked against OpenSSL's
TLS13-KDF. The secrets they derive are plain arrays, the caller's to wipe:
every T(i) and HMAC state on the way is wiped now (K1-7), and HKDF has `Secret`
entry points, and so does HKDF-Expand-Label: `hkdfExpandLabelSha256Secret` and
`hkdfExpandLabelSha384Secret` answer a `Secret`, which TLS's and QUIC's one-shot
derivations call since #430's secret-boundary stage (TLS-1, QUIC-1). The plain
`hkdfExpandLabelSha256`/`384` still answer plain arrays, the caller's to wipe.

## Addendum: Wycheproof and wiped state (#476)

Added after this audit: `HmacSha512`, `hmacSha512` and `hmacSha512Verify`, the
`Secret` entry points of K1-7, and Project Wycheproof's vectors for HMAC and
HKDF, carried the way K2, K3 and K5 carry theirs
(`tests/link/crypto_wycheproof/hmac.ts`, `hkdf.ts`, upstream commit `3fa63dd`).

| Suite | Cases | Run by |
| --- | --- | --- |
| HMAC-SHA-256, -384, -512 | 174 each: 66 valid, 108 with a modified tag; keys the hash's length, half of it and 65 bytes (past SHA-256's block, so hashed first there), tags full and truncated to half | `tests/link/crypto_hmac_wycheproof`, `_f64` |
| HKDF-SHA-256 | 86: 83 valid, among them 23 with an empty salt, salts up to 80 bytes (past the block, so hashed first) and the largest output, 255 × 32 bytes; 3 asking one byte more | `tests/link/crypto_hkdf_wycheproof`, `_f64` |
| HKDF-SHA-384 | 83: 80 valid, among them 22 with an empty salt and the largest output, 255 × 48 bytes; 3 asking one byte more | the same |

Every case agrees in both number modes, by every entry point it has: an HMAC
tag computed by the one-shot function, by the streaming class and under a
`Secret` key is one tag, whose leading bytes a valid case matches and a
modified one does not, and a full-length tag goes through the verifier too. An
HKDF output derived by `extract` and `expand`, by the `*Into` functions over an
`HkdfScratch`, and by `hkdfSha256Secret`/`384` is the file's, and the oversized
lengths are refused by all three.

HMAC-SHA-512 is pinned besides against RFC 4231's seven cases and the 128- and
129-byte keys either side of its block (`crypto_hmac`). With the constructors
now hashing a long key in a hasher of their own, a key longer than 2^31 − 1
bytes is refused by HMAC rather than by `sha256`, so K1-1's reasoning for the
key holds where it is checked: `crypto_hmac_sha256_long_key_f64` pins the
refusal, and `crypto_hmac_sha512_digest_twice` that a wiped, finished
`HmacSha512` still refuses a second `digest`.

## Addendum: PBKDF2-HMAC-SHA256 (#868)

Added after this audit, for the SCRAM-SHA-256 client of #868, and not covered
by the reading above: `pbkdf2HmacSha256` in `std/crypto/hmac.ts`, RFC 8018
§5.2's PBKDF2 with HMAC-SHA-256 as its PRF. Anchors were at `8be6b8b` (#871),
unchanged at `804120e`; the lines below are re-read at WP83 S7 (#2781), where
the code is the same and sits further down the file.

| What | Where | Pinned by |
| --- | --- | --- |
| The password goes in and the key comes out as a `Secret<u8[]>`; the password is read only inside `exposeWith` | `std/crypto/hmac.ts:1305`, `:1312` | `std_pbkdf2`, `std_pbkdf2_f64` |
| Bad input answers `null` and never panics: fewer than 1 iteration, a `dkLen` below 1, a password or salt longer than 2^31 − 1 bytes, compared as a `number` before any `toI32` (K1-1's reasoning) | `std/crypto/hmac.ts:1218`, `:1221` | `std_pbkdf2` ("0 iterations answers null", "-1 iterations answers null", "dkLen=0 answers null", "dkLen=-1 answers null") |
| The answer: RFC 7914 §11's two PBKDF2-HMAC-SHA256 vectors (c = 1 and c = 80000, dkLen 64), a 20-byte prefix, a 100-byte password past the block at c = 2 and dkLen 33 (a partial second block), an empty salt, and dkLen 100 at c = 2 (four blocks, a partial fourth), the last three checked against Python's `hashlib.pbkdf2_hmac` and the four-block key also against OpenSSL; and all 60 cases of Wycheproof's `pbkdf2_hmacsha256_test.json` at `3fa63dd`, every one valid (`tests/link/crypto_wycheproof/pbkdf2.ts`) | `std/crypto/hmac.ts:1236`–`:1269` | `std_pbkdf2`, `std_pbkdf2_f64` |
| Every U_j, every T_i, the inner digest and tag of each HMAC, the working hasher and both keyed hashers are wiped before the key is answered | `std/crypto/hmac.ts:1204`, `:1209`, `:1270`–`:1274` | `tests/wipes/crypto.js` ("crypto_pbkdf2: the wipes survive opt -O2 (PBKDF2's U_j, T_i, digests and keyed hashers)", run by `runWipeChecks` in `tests/run.js`, not among the "nish:secret: …" checks): exact counts from `pbkdf2Finish` (2) and `pbkdf2HmacSha256` (21), so deleting any one wipe, or making it an ordinary store, fails it; `wipe(t)` made `t.fill(0)` was tried and fails it with 20 of 21 |
| No branch, index or variable-latency operation depends on the password's bytes: branches and loop counts read only lengths, the iteration count and dkLen. Held by review, like the rest of `hmac.ts` and `sha256.ts`: no constant-time fixture reads these functions ([ct-verification.md](ct-verification.md#functions-still-held-by-discipline-only), K1-8) | `std/crypto/hmac.ts:1200`–`:1317` | review only |
| The digests of each HMAC die with the call that made them, so the arena does not grow with the count | `std/crypto/hmac.ts:1200` | `std_pbkdf2` ("c=1000 keeps no more arena than c=1") |

dkLen is an `i32`, so it never reaches RFC 8018's (2^32 − 1) × hLen bound and
the block index never passes 2^26; the bound is checked by the type, not at
run time. The time taken depends on the iteration count, dkLen and whether the
password is longer than a block, which RFC 8018 and SCRAM treat as public, and
on none of the password's bytes.

The time is linear in the iteration count, and nothing in `pbkdf2HmacSha256`
bounds it: 2^31 − 1 rounds is about 2^32 compressions with no abort. A caller
that takes the count from an untrusted peer must cap it first; SCRAM's `i=`
comes from the server. No caller exists at `804120e`: the first one (the SCRAM
client of #868) caps the count before the call, and its own record pins the cap
(K1-9). A null answer is the `Secret` forms' contract (HKDF's, K1-7): a
`Result` cannot hold a `Secret`.

**Not reached**, and recorded rather than claimed: the caller's password array,
which is theirs to `wipe` as the `Secret` it is; the derived key once
answered, the same; the salt, which is public; and the compression functions'
working variables, which live in registers or spill slots no store in the
language can name (K1-7).

The closest upstream is Go's `golang.org/x/crypto/pbkdf2` (BSD-3-Clause),
which keys the PRF once and runs the same XOR loop. This code is written from
RFC 8018 and copies none of it; the shared structure is the RFC's.

## Addendum: base64url decode by groups of four (#1185)

`base64urlDecode` no longer runs a bit accumulator a character at a time. It
reads four characters per step, ORs their sextets into one 24-bit word and
stores its three bytes. A short final group of two or three characters is
decoded once after the loop. The old loop's `bits >= 8` position test is gone
with the accumulator. The measurements are in `bench/jwt-verify/README.md`.

Scope: `std/crypto/base64url.ts`, `base64urlDecode` only. The character maps
are unchanged, and so is the encoder.

The decoder still answers the same thing for every text:

- `null` for a length of 1 mod 4 (tested first: the length is public);
- `null` for any character outside the alphabet, since its sextet's sign bit,
  `>> 31`, is ORed into `bad`;
- `null` for stray bits under the last byte: 16 bits of a two-character
  group's word, 8 of a three-character one's.

`bad` is still read once, after the whole text.

The -O2 IR of the linked function, read by hand, has these conditional
branches and no others:

- the length tests;
- the loop counter `k + 3 < n`;
- the store guard on `j` and its overflow checks;
- the tail's `tail === 3` and its `charCodeAt` bounds checks;
- the final `bad !== 0`.

Every one depends on the length and none on a character. The four sextets of
a group are computed as one `<4 x i32>` vector of range masks, with no table
load.

Tests: `tests/link/crypto_base64url_groups` checks text lengths 0 to 15, i.e.
every length mod 4 at each group count. For each length it runs:

- a round trip against the encoder;
- each of 16 characters outside the alphabet at every position;
- the text one character short;
- each unused low bit of the final character set;
- the decoded size checked exactly.

Dropping `s3` from the group's verdict fails 2,016 of its checks, and
narrowing the two-character tail's stray-bit mask fails 128 of them.
`crypto_base64url` and `crypto_base64url_k1_copies` pass unchanged.

`ct_asm_k1_base64url`'s `base64urlDecodeGroup` is now the module's loop body
verbatim (four sextets, `word = s0 << 18 | s1 << 12 | s2 << 6 | s3`, three
stores), so the assembly check reads the code that ships, and
`crypto_base64url_k1_copies` holds it to the module on 4,000 generated
groups. The short final group is not in the fixture; it is listed above with
what the fixtures do not reach.

## Addendum: the panics `examples/http-get-json.ts` reached (examples-strict S7b)

A TLS fetch reached every panic the hashes, HMACs and HKDF stated as their
API. The stated forms keep their contract for every other caller, and each
gained a twin that answers instead, which the TLS path calls and handles:

- `Sha256`, `Sha512` and `Sha384` gained `tryUpdate` and `tryUpdateAll`, and
  the HMACs `tryUpdate`: each answers `false`, absorbing nothing, for a window
  outside `data` or after the digest, where `update` panics as before. The
  `_try` programs (`crypto_sha*_window_try`, `_window_wrap_try`,
  `_update_after_digest*_try`, `crypto_sha512_spent_try`,
  `crypto_hmac_sha*_window_try`) print the `false` and exit 0; their
  counterparts without `_try` still exit 1 on the panic. A second SHA-512 or
  SHA-384 `digest` answers the first (`crypto_sha512_digest_twice`).
  Superseded for `Sha256` and `HmacSha256` by the [S5 addendum](#addendum-hmac-sha-256-answers-its-refusals-s5-2471): their `update` answers
  `false` too, and `crypto_sha256_window`, `_window_wrap`,
  `_update_after_digest*`, `crypto_hmac_sha256_window` and
  `crypto_hmac_sha256_update_after_digest*` exit 0. `update` panicked for
  `Sha512`, `Sha384`, `HmacSha384` and `HmacSha512` until #2517, where it
  answers `false` too.
- `HmacSha256Scratch` and `HmacSha384Scratch` gained `tryBegin`, `tryUpdate`
  and `tryFinishInto`, which answer `false` for a window outside its array;
  `tryFinishInto` writes no tag until a `begin` has succeeded
  (`crypto_hmac_scratch_key_window_try`, `_sha384_key_window_try`,
  `_tag_window_try`, `_sha384_tag_window_try`). `begin`, `update` and
  `finishInto` panicked as before (the same names without `_try`); since
  #2517 they answer `false` too (`crypto_hmac_scratch_sha384_update_refusals`).
- `hkdfExpandLabelInto` and the held forms answer `false` or `null` where
  `hkdfExpandLabelSha256` panics: a length, label or context outside the
  refusal table above, a secret shorter than HashLen, a bad hash length or an
  output window outside its array (`crypto_hkdf_scratch_label_*`,
  `crypto_hkdf_held_into_*`, `crypto_hkdf_held_label`). The plain
  `hkdfExpandLabelSha256` and `hkdfExpandLabelSha384` keep their panics,
  which the table's tests pin. Superseded by the [KDF S2 addendum](#addendum-hkdf-takes-an-enum-hash-and-answers-its-refusals-kdf-s2-2517): the
  plain forms answer `null` there too, and the stated forms answer as their
  `try` twins do.
- An HMAC's second digest still panics in its outer hasher's `update`, as on
  `main`: it is a call-order mistake of the caller, not of the input, and the
  TLS path takes each tag once. Superseded for `HmacSha256` by the [S5 addendum](#addendum-hmac-sha-256-answers-its-refusals-s5-2471): a
  second `digest` answers an empty array and a second `digestInto` answers
  `false`. `HmacSha384` and `HmacSha512` panicked there until #2517, and
  now answer the same way.

The TLS schedule, which calls the held forms, turns a `false` into the
internal-error alert; `docs/security/tls.md` records that arm as untested.
`tests/wipes/crypto.js` pins the twins' wipe counts beside the stated
forms': `tryHkdfExpandLabelSha256Held` and `tryHkdfExpandLabelSha384Held` 16,
because `opt` folds each root's constant hash length and keeps only that
hash's Expand, while `hkdfExpandLabelSha256Held` and `hkdfExpandLabelSha384Held`
keep their 31. Every Expand still wipes what it did, and a deleted wipe still
fails its count: the comment above that list gives each root's count.
Superseded by the [KDF S2 addendum](#addendum-hkdf-takes-an-enum-hash-and-answers-its-refusals-kdf-s2-2517): each `try` name is now a
one-line alias of its stated form, so each pair runs one body and reaches
the same wipes. The crypto section's run at that stage's head counts, after
`opt -O2`, `hkdfExpandLabelSha256Held` and `hkdfExpandLabelSha384Held` 16
(one hash's Expand and the plain buffer, as their twins had), and
`hkdfExpandLabelInto` 74, as `tryHkdfExpandLabelInto`.

## Addendum: panic sites (WP83 S1, #2147)

WP83 S1 cleared `sha1.ts`, `sha256.ts`, `sha512.ts`, `hmac.ts`, `hkdf.ts`,
`ct.ts`, `base64url.ts` and `scram.ts` of the panic sites `--emit-panics`
reports. It used no `nish:unsafe` and no guard that makes up a value: an
index the prover could not discharge became a loop whose condition bounds it,
a failure a caller can hit became a `boolean` or `null`, and the panics the
API states (a window outside its array, `update` after `digest`, a label or
length outside HKDF-Expand-Label's bounds) stay. `tests/std-panics.json` holds
the counts. Superseded for `Sha256` and `HmacSha256` by the [S5 addendum](#addendum-hmac-sha-256-answers-its-refusals-s5-2471), where a bad
`update` window, `update` after `digest` and a bad `HmacSha256.digestInto`
window answer instead; the stated panics stay for SHA-384, SHA-512, their
HMACs, the scratch classes and HKDF. Superseded by the [KDF S1 addendum](#addendum-sha-512384-and-hmac-answer-their-refusals-kdf-s1-2517): SHA-384,
SHA-512, their HMACs and the HMAC scratch classes answer too, and only HKDF
keeps its stated panics.

Two findings change:

- **K1-1, now hashed whole.** The one-shot `sha1`, `sha256`, `sha512`,
  `sha384`, `hmacSha256`, `hmacSha384` and `hmacSha512`, and HMAC's long-key
  path, no longer panic on an array longer than 2^31 − 1 bytes. They hash it
  whole through `Sha256.updateAll` and `Sha512Engine.absorbAll`, which walk
  an array that long with `for...of`, a byte at a time. No
  prefix is ever hashed as the whole, so the collision K1-1 found stays
  closed. Tests: `crypto_sha256_long_f64`, `crypto_sha512_long_f64`,
  `crypto_sha384_long_f64`, `crypto_hmac_sha256_long_f64`,
  `crypto_hmac_sha256_long_key_f64` and `crypto_hmac_sha384_long_f64` now
  print the digest of the whole message, of 2^31 bytes or one more, checked
  against Python's `hashlib` and `hmac`, and exit 0. Before, they exited 1 on
  the panic.
- **K1-4, the extract side.** `hkdfExtractInto` MACs the whole IKM through
  the same calls. Before, it panicked past 2^31 − 1 bytes. Test:
  `crypto_hkdf_scratch_long_f64` prints the PRK of a 2^31-byte IKM (checked
  against Python). The expand of a 2^31-byte `info` still answers `false`, as
  K1-4 fixed it.

`Sha256.digestInto` answers `false` for a window outside `out` instead of
panicking. It writes nothing and leaves the hasher as it was. A second
`digest` answers the same digest, and a `copy` of a finished hasher is
finished too. `update` after `digest` still panics. Tests: the
`crypto_sha256_digest_into_*` programs and `crypto_sha256_copy_after_digest`.
Superseded by the [S5 addendum](#addendum-hmac-sha-256-answers-its-refusals-s5-2471): `update` after `digest` answers `false` and absorbs
nothing (`crypto_sha256_update_after_digest`, exit 0). `Sha512` and `Sha384`
still panic there. Superseded by the [KDF S1 addendum](#addendum-sha-512384-and-hmac-answer-their-refusals-kdf-s1-2517): they answer `false` there too
(`crypto_sha512_spent`, exit 0).

Kept, because the prover cannot bound an array length wider than 16 bits
without a change to `src/`: the dk array in `pbkdf2HmacSha256Exposed`
(`std/crypto/hmac.ts:898`). Its length is a `u32` computed from an `i32`, so
it cannot be negative or past 2^31 − 1 elements. The site is the
allocation's own length check.
Proven since (re-read at WP83 S7, #2781): the length is now the `i32`
`length`, refused below 1 at `std/crypto/hmac.ts:1221` before the allocation at
`:1231`, which the prover bounds, so `--emit-panics` lists the site as proven.
`tests/std-panics.json` counts no `std/crypto/hmac.ts` site, and
`node tests/run.js std-panics` fails ("no std/ module gains its first panic
site") if one comes back.

Proven since (examples-strict S8): the output arrays of `base64urlDecode`
and `base64StdPadDecode`. Each is sized as a sum of two non-negative `i32`
locals, the bytes of the whole quads and of the last partial one, which the
prover bounds, so neither allocation is a panic site. `tests/std-panics.json`
counts `std/crypto/base64url.ts` at no `array-length` site (2 before), and
`node tests/run.js std-panics` fails if one comes back. The decoders' answers
are unchanged: `test/spec/rfc4648-base64.ts` passes as before.

Unchanged: every wipe (`tests/wipes/crypto.js` counts pass as before) and
the constant-time property. `timingSafeEqual`, `timingSafeEqualAt` and
`base64urlDecode` gained index guards on public positions and lengths only,
and `ct_asm_k1_ct` and `ct_asm_k1_base64url` hold their loop bodies as
before. `crypto_ct_k1_copies` and `crypto_base64url_k1_copies` pass.

Open, recorded and not fixed by this stage:

- **K1-11 (Low, open): HKDF's salt and PRK lengths saturate under `--number-mode f64`.**
  `hkdfExtractInto` begins its MAC with `toI32(salt.length)`, and the expand
  side with `toI32(prk.length)` (`std/crypto/hkdf.ts`, in `hkdfExtractInto`
  and `hkdfExpandWindow`, under `hkdfExpandInto`). A salt or PRK longer than 2^31 − 1 bytes is keyed
  as its first 2^31 − 1 bytes: K1-4's truncation shape, on the key side. It
  predates this stage. Untested: no `tests/link` case provokes it.
- **K1-12 (Low, open): a wiped `Sha256` answers a zero digest.** `hmacWipeSha256` zeroes a
  hasher's state and marks it finished, and a `digest` of it now answers 32
  bytes of that zero state where it used to panic. `HmacSha256` reaches it
  only on a second digest, which answers an empty tag since the
  [S5 addendum](#addendum-hmac-sha-256-answers-its-refusals-s5-2471);
  a caller that reads the public `inner` or `outer` field after a digest gets
  the zero bytes. They are not a MAC of anything and hold no key material.

`std/README.md` and `std/crypto/ed25519.ts` are not this stage's to edit.
Their lines that say `sha1`, `sha256`, `sha512`, `sha384` or the one-shot HMACs
panic on an array longer than 2^31 − 1 bytes (and `ed25519.ts`'s "as in
`sha512`") are now stale. Those functions hash such an array whole.

## Addendum: HMAC-SHA-256 answers its refusals (S5, #2471)

`Sha256.update` and `updateAll` answer `false` for a refused window, where
they panicked, so `HmacSha256`, whose inner and outer hashers are `Sha256`s,
answers too. Each row is one behaviour, before and after, and the
`tests/link` case that fails when its guard is removed. SHA-384 and SHA-512
HMACs are unchanged and still panic (`crypto_hmac_sha384_window`,
`crypto_hmac_sha384_digest_twice`, `crypto_hmac_sha512_digest_twice`), and
their `tests/std-panics.json` and `bench/instructions.json` rows are as
before. Superseded by the [KDF S1 addendum](#addendum-sha-512384-and-hmac-answer-their-refusals-kdf-s1-2517): those HMACs answer their refusals, and
the three programs exit 0.

| Behaviour | Before | After | Check |
| --- | --- | --- | --- |
| `HmacSha256.update` over a window outside its array | panicked in the inner `Sha256.update` | answers `false` and absorbs nothing; the tag that follows is the empty message's | `crypto_hmac_sha256_window` prints `false` and that the tag is the empty message's; with the window check removed it authenticates the bytes that are there |
| A second `HmacSha256.digest` | panicked in the outer `Sha256.update` | answers an empty array, which a constant-time compare against the first 32-byte tag reads as not equal | `crypto_hmac_sha256_digest_twice` prints `second tag: 0 bytes` (32 with the outer `update`'s answer unread) and `second matches first: false` |
| A second `HmacSha256.digestInto` | panicked in the outer `Sha256.update` | answers `false` and writes nothing to `out` | `crypto_hmac_sha256_digest_into_twice` prints `second digestInto: false` and `out unchanged: true` |
| `HmacSha256.digestInto` with a tag window outside `out` (`at` below 0, past the end, or `out` shorter than 32 bytes) | panicked ("HmacSha256: the tag window is outside its array") | answers `false`, writes nothing and leaves the computation as it was | `crypto_hmac_sha256_digest_into_negative`, `_past_end` and `_short` print `digestInto: false`, `out untouched: true`, then a whole-window `digestInto` that matches a fresh MAC; with the window check removed `digestInto` answers `true` for the bad window and the whole-window call that follows answers `false` |

The standard library's own callers of an HMAC-SHA-256 or `Sha256` `update`
either check its answer or pass a window fixed by the array they made:

- **Checked, failing closed.** `quicConnResetTokenInto`
  (`std/net/quic.ts`) answers `false` and writes no token, and the
  listener's `statelessReset` then sends nothing (`net_quic_reset_token_window`
  prints `false` and no byte written). The listener's `tokenMac`
  (`std/net/quic-listener.ts`) answers `false` and writes no tag: a token is
  then refused and a Retry is not sent. Untested: its windows are a header
  the parser read inside the datagram and the listener's own `lengths` and
  `reply` buffers, so no datagram reaches the `false`. `TlsTranscript.update`
  (`std/net/tls/schedule.ts`) marks the transcript refused, and the server's
  `handleFinished` (`std/net/tls.ts`) answers `TLS_ALERT_INTERNAL_ERROR`
  rather than connect on a hash that covers less than the handshake
  (`net_tls_transcript_refused` prints the mark set by a bad window, kept
  across `restartWithMessageHash` and `tryRestartWithMessageHash` for a
  HelloRetryRequest, and cleared by `reset`; the alert itself is untested, since every server
  transcript window is a message the server parsed or wrote whole).
  `tlsFinishedVerifyDataInto` answers `false` for a refused transcript-hash
  window, the server marks its transcript refused on it, and
  `tlsBinderVerify` reads it as an unverified binder. Untested: its three
  callers pass `hashes` or `binderHash`, 48-byte arrays at offset 0, and a
  hash length of 32 or 48.
- **Fixed windows**, which the array the caller made keeps in range:
  `quicConnResetTokenInto`'s two other callers in `std/net/quic.ts`
  (`localScid` and `cidScratch`, each made once as
  `new Array<u8>(QUIC_CONN_CID_LENGTH)` and read with that length), the
  QUIC listener's `this.block` window (`QUIC_LISTENER_BLOCK` bytes),
  `TlsTranscript.restartWithMessageHash` (a 4-byte header and a
  `hashLength` hash it made), and the HMAC, HKDF, RSA-sign and SCRAM sites
  that feed a key block, a pad or a digest of their own fixed size.

## Addendum: SHA-512/384 and HMAC answer their refusals (KDF S1, #2517)

`Sha512` and `Sha384` answer `false` where they panicked: `update`,
`tryAbsorbAll` and `absorbAll` over a window outside its array, and
`update` after `digest`. They absorb nothing on a refusal, so `HmacSha384`
and `HmacSha512`, whose inner and outer hashers are those, answer too, and
so do the HMAC scratch classes' `begin`, `update` and `finishInto`. A second
`digest` of an HMAC gives an empty tag. HKDF keeps its stated panics, which
the next stage of #2517 takes (superseded by the [KDF S2 addendum](#addendum-hkdf-takes-an-enum-hash-and-answers-its-refusals-kdf-s2-2517)). Each row names the `tests/link` case
(exit 0) that pins it.

| Behaviour | Before | After | Check |
| --- | --- | --- | --- |
| `Sha512.update` over a window outside its array | panicked | answers `false` and absorbs nothing | `crypto_sha512_window`, `crypto_sha512_window_wrap` |
| `Sha384.update` after `digest` | panicked | answers `false`; the digest is unchanged | `crypto_sha512_spent` |
| `Sha512Engine.absorbAll` and `tryAbsorbAll` after `digest` | panicked | answer `false` and absorb nothing | `crypto_sha512_absorb_all_spent` |
| `HmacSha384.update` over a bad window | panicked in the inner hasher | answers `false`; the tag is the bytes absorbed before it | `crypto_hmac_sha384_window` |
| `HmacSha384.update` after `digest` | panicked | answers `false` | `crypto_hmac_sha384_update_after_digest` |
| A second `HmacSha384` or `HmacSha512` `digest` | panicked | an empty tag | `crypto_hmac_sha384_digest_twice`, `crypto_hmac_sha512_digest_twice` |
| `HmacSha512.update` over a bad window, and after `digest` | panicked | answers `false` | `crypto_hmac_sha512_refusals` |
| The SHA-384 HMAC scratch class's `update` over a bad window, and after `finishInto` | panicked | answers `false` | `crypto_hmac_scratch_sha384_update_refusals` |
| The HMAC scratch classes' key and tag windows | panicked | answer `false` | the `crypto_hmac_scratch_*_window` programs |

`crypto_sha512_update_proven` builds those calls under the default rule, with
no flag, and its `expected.panics` pins `std/crypto/sha512.ts` with no site
the report counts. `crypto_sha512_tls_refusals` still builds with
`--allow-panics`, for `HkdfScratch`, which stays with HKDF. Superseded by the
[KDF S2 addendum](#addendum-hkdf-takes-an-enum-hash-and-answers-its-refusals-kdf-s2-2517): it builds with no flag.

## Addendum: HKDF takes an enum hash and answers its refusals (KDF S2, #2517)

`std/crypto/hkdf.ts` names its hash with the `HkdfHash` enum (`Sha256`,
`Sha384`) where it took an `i32` hash length, so a length that names no hash
no longer compiles, and `hkdfHashLength` gives the enum's length. Every
remaining panic of the module is now an answer (#2493): the one-shot
HKDF-Expand-Label forms and the `Secret` forms answer `null`, and the
`*Into` and `*Held` forms answer `false` (the internal `hkdfHeldDerive` they
share answers `null`). The `try` twins stay, as aliases of the stated forms.
Each refusal of a length, label, context, key or window is decided before
anything is derived, so it leaves no secret intermediate behind. The one arm
that refuses after deriving, an HMAC step refused inside `hkdfExpandWindow`,
which no argument in range reaches, zeroes the output it wrote and wipes the
scratch (`hkdfWipe`) before it answers `false`. `tests/wipes/crypto.js`
counts each root's wipes on the paths that derive; its pins moved with this
stage, measured at its head: `hkdfExpandLabelInto` 61 to 74, the refused
step's `hkdfWipe` (13) now reached where its expand panicked;
`hkdfExpandLabelSha256Held` and `hkdfExpandLabelSha384Held` 31 to 16, because
the panicking `hkdfHeld` and `tryHkdfHeld` became one function whose constant
`HkdfHash` `opt` folds, so a fixed-hash root no longer reaches the second
hash's Expand; `quicKeyUpdateSecretHeldInto` 62 to 32, one such arm per width;
and `quicKeysHeldInto` 93 to 96, `quicKeysWipe`'s 3 on the new refused arm.
Each `try` alias pins the count of its stated form.
The TLS schedule, the record layer and QUIC's packet keys pass each answer on
(`docs/security/tls.md`, `docs/security/quic.md`). Each row names the case
that pins it; every `tests/link` case exits 0 unless it is a refusal.

| Behaviour | Before | After | Check |
| --- | --- | --- | --- |
| An `i32` hash where HKDF takes its hash | panicked on any length but 32 or 48 | does not compile: "expected HkdfHash, got i32" | `tests/cases/reject_hkdf_hash_i32`, `crypto_hkdf_scratch_hash`, `crypto_hkdf_held_into_hash`, `crypto_hkdf_held_into_hash_try` |
| `hkdfExpandLabelSha256` and `hkdfExpandLabelSha384` with an empty or 250-byte label, a 256-byte context, or a length outside 0 to 255 | panicked | answer `null` | `crypto_hkdf_expand_label_empty_label`, `_long_label`, `_long_context`, `_long_context_f64`, `_long_length`, `_negative_length` |
| The same with a PRK shorter than HashLen | panicked | answer `null` | `crypto_hkdf_expand_label_short_secret`, `_short_secret_sha384` |
| `hkdfExpandLabelSha256Secret` and `hkdfExpandLabelSha384Secret` with a secret shorter than HashLen | panicked | answer `null` | `crypto_hkdf_expand_label_secret_short`, `_secret_short_sha384` |
| `hkdfExpandLabelInto` with a bad label, context, length or secret | panicked | answers `false` | `crypto_hkdf_scratch_label_label`, `_label_context`, `_label_length`, `_label_secret` |
| `hkdfExtractInto` into a window outside its array | panicked | answers `false`, `out` untouched | `crypto_hmac_scratch_tag_window` and `crypto_hmac_scratch_sha384_tag_window`, which fail without `finishInto`'s `hmacWindowFits` (`std/crypto/hmac.ts`), the check that refuses this window once `hkdfExtractInto`'s own pre-check is gone. That pre-check is defence in depth with no test of its own: `crypto_hkdf_scratch_output` prints the refusal, and still passes with it removed |
| `hkdfExpandInto` into a window outside its array | panicked | answers `false` and writes nothing | `crypto_hkdf_scratch` ("a window past the output's end is refused", "so is one at a negative offset", "and neither wrote a byte") |
| `hkdfExpandLabelSha256Held` into a 256-byte destination, a length past 255 | panicked | answers `false` | `crypto_hkdf_held_label` |
| `hkdfExpandLabelHeldInto` into a window outside its array | panicked | answers `false` | `crypto_hkdf_held_into_output` |

The `_try` twins of those cases pin the aliases with no flag, as
`crypto_sha512_tls_refusals` now does for `HkdfScratch`.
`tests/link/crypto_hkdf_sha256_default/expected.panics` pins the module with
no site the downstream report counts, and `tests/downstream-report/known.json`
holds no #2493 entry for it.

## Addendum: `Sha256.absorbWindow` removed (WP83 S7, #2781)

`HmacSha256.tagInto` absorbed its inner digest into the outer hasher through
`Sha256.absorbWindow(data, off, len)`, which absorbed nothing and answered
nothing when the window fell outside `data`: a bad window would have given a
wrong tag with no refusal. Its one caller passed the whole 32-byte digest, so
no tag was ever wrong, but nothing kept the next caller in range.

`tagInto` now calls `absorbWhole(this.innerDigest)`, whose window is the whole
buffer and so cannot fall outside it, and `absorbWindow`, with no other
caller, is gone from `std/crypto/sha256.ts`. `Sha512.absorbWindow`
(`std/crypto/sha512.ts`) is a different method, not changed here.

| What | Before | After | Pinned by |
| --- | --- | --- | --- |
| HMAC-SHA-256's tag | RFC 4231's vectors | the same bytes | `test/spec/rfc4231-hmac-sha2.ts` (vector `check` on `contracts/rfc4231-hmac-sha2.json`, exit 0), `tests/link/crypto_hkdf_sha256_default` |
| Instructions | crypto-sha256 124,050,829, crypto-hmac-sha256 278,352,227, crypto-hkdf-sha256 273,949,794, crypto-tls13 75,645,015 | the same counts | `node tests/run.js instructions` against `bench/instructions.json` |
| Panic sites | none counted in `sha256.ts` or `hmac.ts` | none counted | `tests/link/crypto_sha256_update_proven/expected.panics`, `tests/link/crypto_hkdf_sha256_default/expected.panics` |

## Addendum: base64 over ranges of byte arrays (WP77 S2, #2083)

`base64StdPadEncodeRange` and `base64StdPadDecodeRange` (`std/crypto/base64url.ts`)
encode and decode a range of one byte array into another, for a caller that
keeps a secret out of every string. They answer -1 for a range outside its
array, for output that does not fit and, from the decoder, for text that is not
canonical. They reach no panic site.
`base64StdPadEncodeInto` now encodes through the first, and panics as before.

They map characters through `base64StdPadCharOf` and `base64StdPadSextetOf`,
judge the text once after its last character, and branch on lengths, offsets
and the `=`s at the end of the text, which the length of the bytes gives away. No
machine-code fixture reads their loops, as none reads `base64StdPadEncode`'s:
`tests/cases/ct_asm_k1_base64url` reads the unpadded alphabet's maps and groups.

| What | Pinned by |
| --- | --- |
| Round trips, canonical text only, and -1 for every bad range | `test/spec/rfc4648-base64.ts` (the properties `P-STD-ENCODE-RANGE`, `P-STD-DECODE-RANGE`, `P-STD-RANGE-FIT`, `P-STD-RANGE-NEGATIVE`, `P-STD-RANGE-NEAR` and `P-STD-RANGE-EMPTY`), `tests/link/crypto_base64url_range` |
| An array longer than 2^31 - 1 bytes is refused | `tests/link/crypto_base64url_range_long_f64` |
| No panic site | `tests/link/crypto_base64url_range` compiles without `--allow-panics` (its `strict` marker) |
