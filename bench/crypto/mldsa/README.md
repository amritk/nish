# The mldsa family

ML-DSA-65 (FIPS 204): signature verification. The harness in
[`../README.md`](../README.md) gives the program contract, the input stream and
the `family.json` schema.

## Kernels and their inputs

| Kernel | Key | Message | Before the clock | One iteration | Output folded |
| --- | --- | --- | --- | --- | --- |
| `mldsa65-verify` | 32 bytes, the key-generation seed ξ | 64 bytes | the key pair, and the deterministic signature of the untweaked message under an empty context | the verification of that signature against the tweaked message | the 1,952-byte public key and the 3,309-byte signature first; then one byte per verification, 1 when it is accepted and 0 when not |

The unit is op/s, and the size is the length of the message.

**Why only iteration 0 is accepted.** The tweak leaves the message as drawn at
iteration 0 and changes it at every later one, so the signature is valid once
and refused after that. The refusal comes from the last step, the comparison of
the recomputed commitment hash, so a refused iteration does all the work of an
accepted one. A program that answers without checking prints another checksum
either way.

**Why the key and signature are folded.** `std/crypto/mldsa` verifies and does
not sign, so the Nish program cannot make its own signature: `sample.ts` holds
the key and signature as literals. The twins make both from the seed. Folding
them first means that a literal that differs from what the seed gives prints
another checksum.

To make `sample.ts` again, print `sk.PublicKey().Bytes()` and `sig` from
`go/main.go` in unpadded base64url, before its loop starts.

## The programs

| File | Twin | Calls |
| --- | --- | --- |
| `main.ts`, `sample.ts` | Nish | `mldsa65Verify` from `nish/crypto/mldsa`. |
| `go/` | [`filippo.io/mldsa`](https://pkg.go.dev/filippo.io/mldsa) 1.0.0 | `NewPublicKey` and `Verify`. The module is `crypto/mldsa` from Go 1.27 under another name, and the same code extracted for earlier releases, which CI's Go 1.26 needs. |
| `rust/` | RustCrypto's `ml-dsa` 0.1.3 | `VerifyingKey::decode`, `Signature::decode` and `verify_with_context`. |

Nish's API takes the key as bytes on every call, and every call expands the
matrix A from it. Go's and Rust's key objects keep the expanded
matrix, so both twins decode the key inside the loop: the three programs then
do the same work. A caller that verifies many signatures under one key pays
that cost once in Go and Rust, and every time in Nish.

## The portable columns

| Column | How | What it removes |
| --- | --- | --- |
| Go purego | `-tags purego` | The amd64 assembly of the standard library's Keccak-f[1600]. The lattice arithmetic is generic Go either way. |
| Rust soft | `--cfg keccak_backend="soft"` | The `keccak` crate's AVX2, AVX-512 and Armv8 backends. The lattice arithmetic is plain Rust either way. |
| Node, OpenSSL | — | No twin (the footnotes say why). |

The family has no `portableProof`: no case was timed to prove that either
portable column is measurably slower.
