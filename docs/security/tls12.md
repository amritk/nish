# Security record: TLS 1.2 client key schedule and record protection

The record of `nish/net/tls/prf12` and `nish/net/tls/record12`, the two
primitives of the opt-in TLS 1.2 client profile that
[`wp75-tls-client-reach.md`](https://github.com/amritk/nish/blob/main/docs/wp75-tls-client-reach.md) fixes: the PRF of
RFC 5246 §5 with the extended master secret of RFC 7627, and the AEAD record
protection of RFC 5288 and RFC 7905. It says what they refuse, what they hold
in memory, and the check that pins each property. Written with the code, from
those RFCs; functions are cited by name.

**Result.** No Critical, High or Medium finding. One is open, TLS12-1 (Low):
no check reads the optimised code for these modules' wipes. No program can
reach a TLS 1.2 handshake through them yet, because `nish/net/tls/client`
does not import either module: the handshake lands in a later change, with its
own additions to this record.

## Scope

| File | Functions |
| --- | --- |
| `std/net/tls/prf12.ts` | `tls12SuiteHashLength`, `tls12SuiteKeyLength`, `tls12SuiteIvLength`, `tls12Prf`, `tls12ExtendedMasterSecret`, `tls12KeysInto`, `tls12VerifyData` and what they call in the file |
| `std/net/tls/record12.ts` | `Tls12RecordProtection`: the constructor, `isProtected`, `clear`, `install`, `seal`, `open` and what they call in the file |

Out of scope: HMAC and SHA-2; AES-GCM and ChaCha20-Poly1305
([crypto-aead.md](crypto-aead.md)); the record framing and `TlsRecordReader`
([tls.md](tls.md)), which both versions share; and the handshake that decides
which bytes are the pre-master secret, the randoms and the transcript.

## Threat model

The attacker is on the path. They choose every byte `open` reads, header and
length included, and may drop, repeat, reorder or relabel records. They choose
the server's random and, as a server, its key share. They do not hold the
traffic keys.

A win is a record that opens though the peer did not seal it for that place in
the stream, a nonce used twice under one key, a panic, a write outside the
caller's window, or content sent in the clear because keys were missing. The
program that calls the modules is trusted, but its mistakes (an array of
another length, a suite outside the profile) are refused, not turned into a
key.

## Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| TLS12-1 | Low | `std/net/tls/prf12.ts`, `std/net/tls/record12.ts` | The chain, blocks and key block of the PRF, and the nonce, IV and keys of a direction, are wiped with `wipe`, `secureZero` and `aesKeyWipe`, which are volatile stores. No check counts them in these modules' optimised code, as `tests/wipes/tls.js` does for the TLS 1.3 connection, so a wipe removed from the source would not turn a test red. | **Open.** The count belongs on the program that first uses the modules, the TLS 1.2 client connection. |

## Properties verified

Each row is pinned by a check that fails if the property stops holding. The
two link programs also run as `link/net_tls12_prf_f64` and
`link/net_tls12_record_f64`, under `--number-mode f64`. The checks of
`net_tls12_record` run once for each of AES-128-GCM, AES-256-GCM and
ChaCha20-Poly1305, except those of `install`, `clear` and a direction without
keys, and "an explicit nonce that is not the sequence number", which runs under
AES-128-GCM only.

| Property | How | Test |
| --- | --- | --- |
| The PRF is RFC 5246 §5's under both hashes | `prfPlain` | `link/net_tls12_prf: exits with 0 and stdout matches expected.out` ("the published SHA-256 PRF vector", "the published SHA-384 PRF vector"); `test/spec/rfc5246-tls12-prf.ts` (`P-PRF-256`, `P-PRF-384`, `P-PREFIX`) |
| The master secret `tls12ExtendedMasterSecret` derives is bound to the handshake (RFC 7627) | `tls12ExtendedMasterSecret` takes a session hash of exactly the suite's length | `link/net_tls12_prf: exits with 0 and stdout matches expected.out` ("the extended master secret, SHA-256", "the extended master secret, SHA-384", "a session hash one byte short", "a session hash of the other hash", "an empty pre-master secret"); `test/spec/rfc5246-tls12-prf.ts` (`P-EMS-256`, `P-EMS-384`, `P-EMS-HASH`) |
| Each direction gets its own key and IV, in the order OpenSSL derives them | `tls12KeysInto` | `link/net_tls12_prf: exits with 0 and stdout matches expected.out` ("the AES-128-GCM key block", "the AES-256-GCM key block, under SHA-384", "the ChaCha20-Poly1305 key block") |
| A suite outside the profile, or a master secret of another length, gives no keys | the test at the top of `tls12KeysInto`; for the suite, also the PRF's refusal of a hash length of 0 | `link/net_tls12_prf: exits with 0 and stdout matches expected.out` ("keys for a suite outside the profile", "keys from a master secret of 47 bytes") |
| A label that is not ASCII, which no peer uses, derives nothing | `labelAscii` | `link/net_tls12_prf: exits with 0 and stdout matches expected.out` ("a label that is not ASCII"); `test/spec/rfc5246-tls12-prf.ts` (`PRF-NONASCII-FIRST`, `PRF-NONASCII-LAST`) |
| Nothing is sealed or opened without keys: there is no cleartext mode to fall back to | the `suite` test in `seal` and `open`; `install` clears before it checks, so a refused one leaves no earlier keys | `link/net_tls12_record: exits with 0 and stdout matches expected.out` ("and seals nothing", "and opens nothing", "leaves no earlier keys either", "a cleared direction has no keys") |
| Records interoperate with OpenSSL's AEADs under the nonce and additional data of the RFCs | `nonce`, `additionalData` | `link/net_tls12_record: exits with 0 and stdout matches expected.out` ("sealed handshake", "sealed data", "sealed empty data", "sealed alert, past 32 bits") |
| A nonce does not repeat after one `install`, while the caller leaves `sequence` alone | `seal` takes it from the sequence number, which only moves on, and stops at `recordLimit` (2^24) and at the last sequence number | `link/net_tls12_record: exits with 0 and stdout matches expected.out` ("nothing is sealed at the limit", "a direction seals 2^24 records", "and there is no next", "the last sequence number") |
| A record altered in any bit, repeated, or given another content type does not open | the AEAD, with the direction's own count, the type and the length as additional data; the count is used even where the peer's explicit nonce differs from it | `link/net_tls12_record: exits with 0 and stdout matches expected.out` ("records opened with one bit flipped", "and none wrote a byte", "a replayed record", "a handshake record relabelled as data", "an explicit nonce that is not the sequence number") |
| A forged record does not move the count, so the peer's next record still opens | `open` stores the next number only after authentication | `link/net_tls12_record: exits with 0 and stdout matches expected.out` ("refused records that spent a number") |
| A record's length cannot make `open` read or write outside its windows | the length tests before the first index, and the window test on the opened content | `link/net_tls12_record: exits with 0 and stdout matches expected.out` ("a record too short for its tag", "a record of 2^14 + 1 bytes", "content that does not fit its array", "no refusal wrote a byte") |
| A direction installs no keys for a suite outside the profile, or for a key or IV of another length | the test in `install`; empty arrays match the lengths of 0 an unknown suite has, so the suite is tested too | `link/net_tls12_record: exits with 0 and stdout matches expected.out` ("a suite outside the profile", "a suite outside the profile, with no key and no IV", "an AES-128 key of 32 bytes", "an AES-GCM IV of 12 bytes", "a ChaCha20 key of 16 bytes", "a ChaCha20 IV of 4 bytes", "none of which left keys") |
| Deriving the master secret leaves the pre-master secret as the caller gave it | `tls12ExtendedMasterSecret` only reads it | `link/net_tls12_prf: exits with 0 and stdout matches expected.out` ("the pre-master secret is still the caller's") |
| ChangeCipherSpec under keys, an empty handshake record and an empty alert are refused | `typeAllowed`; the empty-content test in `open` | `link/net_tls12_record: exits with 0 and stdout matches expected.out` ("a ChangeCipherSpec", "an empty handshake record", "an empty alert record") |
| Neither module adds a panic site a peer could reach | every index and sum is proven | `std-panics: no std/ module has more panic sites of a kind than tests/std-panics.json allows (…)`: the file has no row for either module, so each may have none |

## What it does not bound

- **Failed records.** `open` answers `bad_record_mac` as often as it is asked.
  The caller must end the connection on the first, as RFC 5246 §7.2.2 has it;
  one that goes on gives an attacker unlimited guesses at a tag.
- **A caller that rewinds.** `sequence` and `recordLimit` are public fields, so
  that a test can reach the last records, and `install` takes a key it was given
  before. A caller that moves `sequence` back, or installs one key twice, seals
  two records under one nonce.
- **The peer's explicit nonce.** `open` accepts any 8 bytes. A peer that
  repeats one under its own key breaks its own confidentiality, and this side
  does not detect it.
- **The older master secret.** No function is for RFC 5246 §8.1's, but
  `tls12Prf` takes any label and seed, so a caller can compute it, and
  `tls12KeysInto` cannot tell it from the extended one. The handshake must
  refuse a server without `extended_master_secret`.
- **An all-zero x25519 result.** `tls12ExtendedMasterSecret` refuses only an
  empty pre-master secret. The handshake must refuse the all-zero one (RFC 7748
  §6.1).
- **Plaintext and derived bytes in memory.** The copies of content that `seal`
  and `open` make are in an arena and are not wiped. The arrays
  `tls12KeysInto` fills are the caller's to wipe.
