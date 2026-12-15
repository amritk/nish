# The kem family

ML-KEM-768 (FIPS 203): key generation, encapsulation and decapsulation. The
harness in [`../README.md`](../README.md) gives the program contract, the input
stream and the `family.json` schema.

## Kernels and their inputs

| Kernel | Key | Message | Before the clock | One iteration | Output folded |
| --- | --- | --- | --- | --- | --- |
| `mlkem768-keygen` | — | 64 bytes, the seed `d ‖ z` | — | the key pair of the tweaked seed | the 1184-byte encapsulation key |
| `mlkem768-encaps` | 64 bytes, the seed | 32 bytes, `m` | the key pair | the encapsulation of the tweaked `m` | the encapsulation key first; then, after the clock stops, one byte per ciphertext: 1 when it decapsulates to its shared secret, 0 when not |
| `mlkem768-decaps` | 64 bytes, the seed | 1088 bytes, the ciphertext | the decapsulation key | the decapsulation of the tweaked ciphertext | each 32-byte shared secret |

The unit is op/s everywhere. Each kernel's size is the length of its message:
the seed, `m`, or the ciphertext.

**Why `mlkem768-encaps` folds a check.** Go's `Encapsulate` draws its own `m`,
so no two twins' ciphertexts agree. What every twin agrees on is that each
ciphertext decapsulates to the shared secret it was sent with, so that is the
fold. The check runs after the clock stops, and the time it takes is added back
to the start, so the reported time is the encapsulation loop's alone.

**Why `mlkem768-decaps` is the rejection path.** The ciphertext is stream bytes,
not an encapsulation, so each decapsulation answers the implicit-rejection
secret `J(z ‖ c)`. That is the same work as an accepted ciphertext: both
decrypt, re-encrypt and compare the whole ciphertext, and the choice between
the two secrets is a constant-time select. A twin whose rejection path differs
from FIPS 203 prints another checksum.

## The programs

| File | Twin | Calls |
| --- | --- | --- |
| `main.ts` | Nish | `mlkem768EncapsulationKey` (the keygen row) and `mlkem768DecapsulationKey`, `mlkem768EncapsCiphertext` (the encaps row; `mlkem768EncapsSharedSecret` and `mlkem768Decaps` check it after the clock stops), and `mlkem768Decaps`, from `nish/crypto/mlkem`. Each seed, `m` and shared secret is a `Secret<u8[]>` and is wiped. The encaps row times `mlkem768EncapsCiphertext` alone, which runs the whole encapsulation and drops the secret; a caller that wants both calls the two functions, which is two encapsulations. |
| `go/` | Go's standard library | `crypto/mlkem`: `NewDecapsulationKey768` from the seed, `EncapsulationKey().Bytes()`, `Encapsulate` and `Decapsulate`. The keygen row builds the decapsulation key and reads the encapsulation key's bytes. No dependencies. |

The rows are not the same kernel on both sides. Go's key objects keep the
parsed vector t, H(ek) and the expanded matrix A from when they were built,
so its `Encapsulate` and `Decapsulate` skip that work. Nish's API takes the
key as bytes on every call: each `mlkem768EncapsCiphertext` decodes ek, runs
the modulus check, hashes H(ek) and expands A, and each `mlkem768Decaps`
expands A again. Go's `Encapsulate` also draws `m` from `crypto/rand` inside
the timed loop, where Nish takes `m` from the caller. Read the encaps and
decaps ratios as per-call costs of the two APIs, not of one kernel.

## The portable columns

| Column | How | What it removes |
| --- | --- | --- |
| Go purego | `-tags purego` | The amd64 assembly of `crypto/internal/fips140/sha3`'s Keccak-f[1600], which ML-KEM's hashes and samplers run. The lattice arithmetic is generic Go either way. |
| Node, OpenSSL, Rust | — | No twin (the footnotes say why). |

The family has no `portableProof`: Go is its only twin with a portable column,
and no case was timed to prove purego is measurably slower.
