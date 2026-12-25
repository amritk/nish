# Security audit: std/crypto under Valgrind memcheck

[ct-verification.md](ct-verification.md) covers the checks that read the machine
code of fixtures copied from `std/crypto`. This record covers the check that runs
the shipped functions themselves: every secret is marked undefined, and Valgrind
memcheck reports each conditional jump and each address that depends on one.

## Scope

- `tests/ct-memcheck.js`: the harness, and `DECLASSIFIED`, the branches of
  `std/crypto` that may read a secret-derived bit.
- `tests/ct-memcheck/main.ts`: the marked program.
- `tests/ct-memcheck/hook.c`: the client requests that mark, count and open.
- The `ct_memcheck` section of `tests/run.js`, and the step of `ci.yml`'s
  `simd-arm64` job that runs it on aarch64.

Not in scope: an instruction whose time varies with its operands, which memcheck
does not report, and any function or path the program does not run.

## Threat model

The attacker is the one [ct-verification.md](ct-verification.md#threat-model)
names: they choose public inputs, time a secret-handling function, and want the
secret. The adversary of this stage is a pass nobody earned: a mark that never
reached the code, a declassification that hides a leak, or a check that skips.

## Method

The program is compiled by the compiler under test with `-g`, linked by
`clang -O2 -g` with the shipped `runtime/*.c`, and run under
`valgrind --error-exitcode=9`, once with the kernels the CPU offers and once with
`NISH_AES`, `NISH_CHACHA20` and `NISH_SHA256` set to `soft`.

| operation | marked undefined | opened or counted afterwards |
| --- | --- | --- |
| `x25519Base`, `x25519` | the private key | the public key is opened; the shared secret stays undefined |
| `p256PublicKey`, `p256Ecdh` | both private keys | the public key is opened; the shared secret stays undefined |
| `p256Sign`, `p256SignSha256Into` | the private key, and through it the RFC 6979 nonce and its safegcd inverse | the signature is opened |
| `aesGcmSeal`, `aesGcmOpen` (128 and 256), `aesHeaderMask` | the key, the nonce, the plaintext | the ciphertext and tag are opened; the opened plaintext and the mask stay undefined |
| `chacha20Poly1305Seal`, `chacha20Poly1305Open`, `chacha20HeaderMask` | the key, the nonce, the plaintext | as for AES-GCM |

**Declassified branches.** `std/crypto` takes some branches on a verdict its
caller is told anyway. `DECLASSIFIED` has 11 rows, each a function, a source line
and its reason. Those lines compile to 15 branches: 13 are opened, and the other
two (`written` and `ok`) read nothing secret and are left alone.

| function | branches opened | why the bit is public |
| --- | ---: | --- |
| `p256PublicKeyExposed`, `p256EcdhExposed`, `p256SignExposed`, `p256SignSha256Into` | 1 each | whether the private key is a valid scalar: an invalid one answers `null` or `false` |
| `p256EcdhExposed` | 1 | whether the shared point is the point at infinity: it answers `null` |
| `p256SignScalar`, `p256SignSha256Into` | 1 each | that a candidate nonce was thrown away; the one that signs is drawn after it |
| `p256SignScalar`, `p256SignSha256Into` | 2 each | whether `r` or `s` is zero, and the returned signature holds both |
| `aesGcmOpen`, `chacha20Poly1305Open` | 1 each | the result of the masked tag compare, which the caller is told |

The harness makes the bit public in the compiled IR, just before the branch that
reads it. The shipped source has no hook, and there is no suppression file.

## Findings

None. No report on x86-64, with either set of kernels. CT-21, the id kept for this
stage, is unused. The aarch64 result is the `simd-arm64` job's; the step fails on
any report.

## Properties

Check names are the ones `node tests/run.js ct_memcheck` prints, less the
architecture and the kernel choice.

| property | check | shown to fail by |
| --- | --- | --- |
| no jump and no address in what the program runs reads a secret, but for the opened branches | `std/crypto on <arch> branches on no secret and indexes with none` | closing any one of the 13 opened branches |
| a leaky branch and a leaky index are reported, in the function that has them | `the known branch leak in naiveEqual is reported`, `the known address leak in indexedLookup is reported` | passing either function an unmarked buffer |
| each marked buffer was marked | `every secret on <arch> reached its output and its declassified branch` | removing any one of the nine marks on a key, nonce or plaintext |
| each opened branch read a secret bit, so no row is unneeded | the same check | opening either of the two branches left alone |
| the software run used no CPU kernel | the same check | dropping any one of the three variables |
| a row names one function, one line and its number of branches | `a row whose function, line or branch count is wrong is refused (3 rows)` | the check itself passes three wrong rows |
| the check does not skip on Linux in CI | `CI has the tools the check runs on` | `GITHUB_ACTIONS=true` with a `valgrind` that does not run, or with no `valgrind/memcheck.h` for `clang` to include; without the variable the section skips |

## Open and untested

- **The nonce's retry.** Both signers draw again when a candidate nonce is out of
  range, or when `r` or `s` is zero. The first has a chance of about 2^-32 and the
  second is far rarer. The keys and messages are fixed, and no run here takes
  either path.
- **The rejecting paths.** Every private key the program uses is in range, and no
  shared point is the point at infinity. The code after those verdicts is not run.
- **Other modules.** RSA, Ed25519, ML-KEM, SHA-3, HMAC and HKDF are not marked or
  called directly. HMAC-SHA-256 runs only as part of the RFC 6979 nonce.
- **One input each.** Every operation runs on one length and one key, so a branch
  only another length reaches is not seen.
- **Another build's machine code.** The marked program is linked at `-O2`, without
  LTO. `scripts/build.sh` uses `-O3` with LTO for its speed profile and `-Oz` with
  LTO for its size profile, and either can compile the same source to a branch
  this run does not have. [ct-verification.md](ct-verification.md) reads `-O2`
  code too, so no check covers `std/crypto` as those profiles build it.
- **What the kernels were.** The x86-64 run that had the CPU's kernels printed
  `aes=1 chacha20=1 sha256=1` on an Intel Xeon at 2.10 GHz under Valgrind 3.22.0.
  On x86-64 no check requires that line, so a runner without those instructions
  tests the software kernels twice. The aarch64 step requires it.
