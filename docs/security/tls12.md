# Security record: the TLS 1.2 client

The record of `nish/net/tls/client12`, the handshake of the opt-in TLS 1.2
client profile, and of its two primitives, `nish/net/tls/prf12` and
`nish/net/tls/record12`. It also covers what `nish/net/tls/client` and
`nish/net/tls/record-client` do only for TLS 1.2: the choice of the version, the
ChangeCipherSpec and the HelloRequests. The profile is the one that
[`wp75-tls-client-reach.md`](https://github.com/amritk/nish/blob/main/docs/wp75-tls-client-reach.md) fixes: the handshake of
RFC 5246 §7 with the exchanges of RFC 8422, the PRF of RFC 5246 §5 with the extended master secret of RFC 7627, and the AEAD record
protection of RFC 5288 and RFC 7905. It says what they refuse, what they hold
in memory, and the check that pins each property. Written with the code, from
those RFCs; functions are cited by name.

**Result.** No Critical, High or Medium finding, and none open. TLS12-1 (Low),
that no check read the optimised code for these modules' wipes, and TLS12-2
(Low), that a server could keep a handshake open with HelloRequests, are fixed.
A program reaches
the handshake only by setting `TlsClientConfig.allowTls12`, which is false by
default. `nish/net/fetch` sets it when `HttpOptions.minTlsVersion` is
`TLS_VERSION_1_2`, also not the default ([`fetch.md`](fetch.md)), and
`TlsTcpClient` takes it in the configuration it is given.

## Scope

| File | Functions |
| --- | --- |
| `std/net/tls/client12.ts` | `tls12OfferedSuites`, `Tls12ClientHandshake`: every method, and what they call in the file |
| `std/net/tls/prf12.ts` | `tls12SuiteHashLength`, `tls12SuiteKeyLength`, `tls12SuiteIvLength`, `tls12Prf`, `tls12ExtendedMasterSecret`, `tls12KeysInto`, `tls12VerifyData` and what they call in the file |
| `std/net/tls/record12.ts` | `Tls12RecordProtection`: the constructor, `isProtected`, `clear`, `install`, `seal`, `open` and what they call in the file |
| `std/net/tls/client.ts` | `TlsClient`'s TLS 1.2 half: `picksTls12`, `startTls12`, `handleTls12`, `answerTls12`, `expectedLevel12` |
| `std/net/tls/record-client.ts` | `TlsRecordClient`'s TLS 1.2 half: `openRecord`, `sealWith12`, `sealChangeCipherSpec`, `handleHelloRequests`, and the TLS 1.2 branch of `handleChangeCipherSpec` |

Out of scope: HMAC and SHA-2; AES-GCM and ChaCha20-Poly1305
([crypto-aead.md](crypto-aead.md)); the record framing and `TlsRecordReader`
([tls.md](tls.md)), which both versions share; and the rest of
`nish/net/tls/client` and `nish/net/tls/record-client`, their alerts included
(also [tls.md](tls.md)). The server's
certificate chain and name are the caller's to check; the signature over its
key exchange is checked here.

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
| TLS12-1 | Low | `std/net/tls/client12.ts`, `std/net/tls/prf12.ts`, `std/net/tls/record12.ts` | The pre-master and master secrets and the traffic keys of the handshake, the chain, blocks and key block of the PRF, and the nonce, IV and keys of a direction, are wiped with `wipe`, `secureZero` and `aesKeyWipe`, which are volatile stores. No check counted them in these modules' optimised code, as `tests/wipes/tls.js` does for the TLS 1.3 connection, so a wipe removed from the source would not have turned a test red. | **Fixed.** `tls: the TLS 1.2 client's wipes survive opt -O2 (the ECDHE and master secrets, the verify data, the PRF's chain and blocks, the key block, each direction's key, IV, AES schedules and nonces)` counts the wipes `opt -O2` keeps in, and under, every function of the three modules that makes one. A wipe deleted from the source lowers a count; `secondFlight`'s three and `Tls12ClientHandshake.wipe`'s one are `Secret`s, which the compiler also refuses to leave unwiped. |
| TLS12-2 | Low | `std/net/tls/client12.ts` | A HelloRequest during the handshake is ignored (RFC 5246 §7.4.1.1). Each one was a handshake message, so it reset the record layer's count of records that carry nothing, and no other count held it. A server that sent them without end in its flight kept the handshake open for as long as it liked, and a caller with no deadline of its own with it. | **Fixed.** `helloRequest` takes 16 over the whole handshake and refuses the next with `unexpected_message`. `link/net_tls12_client: exits with 0 and stdout matches expected.out` ("a flood in the server's flight, one a record", "each over two records", "a hundred in one record"): before, each was answered with no alert. |

## Properties verified

Each row is pinned by a check that fails if the property stops holding. The
`net_tls12_*` link programs also run as `link/net_tls12_prf_f64`,
`link/net_tls12_record_f64` and `link/net_tls12_client_f64`, under `--number-mode f64`. The checks of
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
| The handshake completes, both ways, for the six suites over x25519 and secp256r1 | `Tls12ClientHandshake` | `link/net_tls12_client: exits with 0 and stdout matches expected.out` ("suite 49195, x25519: …" to "suite 52393, secp256r1: …") |
| A server without `extended_master_secret` or an empty `renegotiation_info` is refused with `handshake_failure` | `serverHello` | `link/net_tls_client_refusals: exits with 0 and stdout matches expected.out` ("no extended_master_secret", "no renegotiation_info", "a renegotiated_connection that is not empty") |
| A suite, group, signature scheme or compression outside the profile, an extension not offered and an echoed session id are refused | `serverHello`, `receive` | `link/net_tls_client_refusals: exits with 0 and stdout matches expected.out` ("the suite c023", "secp384r1", "X25519MLKEM768", "the signature scheme 0201", "DEFLATE", "encrypt_then_mac", "a ServerHello that echoes it") |
| A key share that gives zero, or is not a point of P-256, is refused | `secondFlight` | `link/net_tls_client_refusals: exits with 0 and stdout matches expected.out` ("an x25519 share that gives zero", "a P-256 share that is on no curve") |
| The certificate's key is of the suite's kind, and signed this exchange, before any key exchange is sent | `checkSignature` | `link/net_tls_client_refusals: exits with 0 and stdout matches expected.out` ("an RSA certificate under an ECDSA suite", "a signature that does not verify") |
| A message out of its place is refused | `receive` | `link/net_tls_client_refusals: exits with 0 and stdout matches expected.out` ("no Certificate", "no ServerKeyExchange", "a second CertificateRequest", "a second ServerHello", "a Finished in the clear") |
| TLS 1.2 is offered and taken only by a client that allows it | `TlsClientConfig.allowTls12`, `picksTls12` | `link/net_tls_client_refusals: exits with 0 and stdout matches expected.out` ("by default the hello offers TLS 1.3 alone", "allowed, it offers TLS 1.3 and then TLS 1.2", "a TLS 1.2 ServerHello: by default") |
| A server that says it knows TLS 1.3, by the sentinel or by a HelloRetryRequest, cannot then pick TLS 1.2 | `picksTls12`, `checkHello`, `startTls12` | `link/net_tls_client_refusals: exits with 0 and stdout matches expected.out` ("the TLS 1.2 sentinel: with TLS 1.2 allowed", "the TLS 1.1 sentinel: with TLS 1.2 allowed", "then a TLS 1.2 ServerHello: with TLS 1.2 allowed") |
| The server's keys come into use at one ChangeCipherSpec, of one byte of 1, in the clear, after the client's Finished and with no part of a message held; its Finished is read only under them | `handleChangeCipherSpec`, `openRecord` | `link/net_tls12_client: exits with 0 and stdout matches expected.out` ("a ChangeCipherSpec before a TLS 1.2 ServerHello", "a ChangeCipherSpec inside the server's flight", "a second one", "an empty ChangeCipherSpec", "a ChangeCipherSpec of 2", "a ChangeCipherSpec of two bytes", "a Finished in the clear, with no ChangeCipherSpec", "a Finished in the clear after it", "part of a message before the ChangeCipherSpec", "a ChangeCipherSpec in the clear") |
| A HelloRequest is ignored, never hashed, and cannot hold a connection: 16 over the handshake, then 16 in a row that nothing else comes between | `helloRequest`, `handleHelloRequests` | `link/net_tls12_client: exits with 0 and stdout matches expected.out` ("and is in no transcript", "one after the handshake is ignored", "a flood of them ends the connection", "a flood in the server's flight, one a record", "each over two records", "a hundred in one record") |
| A ServerHello, Certificate or ServerKeyExchange a byte longer or shorter than what it holds is `decode_error`, and a message cut across records is read whole | `serverHello`, `receive` | `link/net_tls_client_refusals: exits with 0 and stdout matches expected.out` ("a ServerHello with a byte more", "a Certificate with a byte less", "a ServerKeyExchange with a byte more", "a flight whose every message is cut across records") |
| The server's Finished is compared in full, in constant time | `receive` | `link/net_tls_client_refusals: exits with 0 and stdout matches expected.out` ("a Finished of 11 bytes", "a Finished of other bytes", "the client's own Finished sent back") |
| The master secret does not outlive the server's Finished, or a wipe | `receive`, `wipe` | `link/net_tls12_client: exits with 0 and stdout matches expected.out` ("and is gone once it verified", "leaves no master secret") |
| Each suite works against OpenSSL, over x25519 and P-256, and with an RSA key that signs PKCS#1 v1.5; what OpenSSL can be told to do outside the profile is refused | `Tls12ClientHandshake`, reached through `nish/net/fetch` | `fetch-tls12: … from openssl s_server -tls1_2 answers fetchSync's client and fetch`, one for each suite; `fetch-tls12: openssl s_server -tls1_2 with … is refused` (CBC, RSA key exchange, P-384, no extended master secret) |
| A configured client certificate is not sent: the answer to a CertificateRequest is an empty Certificate | `secondFlight` | `fetch-tls12:` checks against `openssl s_server -verify` and `-Verify` (`tests/suite/net.js`) |
| Every wipe of a secret, a key, an IV, verify data, a PRF block or a nonce is in the optimised code, the wipe of `TlsClient`'s key pairs after a TLS 1.2 exchange included | `wipe`, `secureZero` and `aesKeyWipe` are volatile stores | `tls: the TLS 1.2 client's wipes survive opt -O2 (the ECDHE and master secrets, the verify data, the PRF's chain and blocks, the key block, each direction's key, IV, AES schedules and nonces)` |
| No module adds a panic site a peer could reach | every index and sum is proven | `std-panics: no std/ module has more panic sites of a kind than tests/std-panics.json allows (…)`: the file has no row for `client12`, `prf12` or `record12`, so each may have none |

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
  `tls12KeysInto` cannot tell it from the extended one. `client12` refuses a
  server without `extended_master_secret`; another caller must too.
- **An all-zero x25519 result.** `tls12ExtendedMasterSecret` refuses only an
  empty pre-master secret. `client12` refuses the all-zero one (RFC 7748
  §6.1); another caller must too.
- **Plaintext and derived bytes in memory.** `seal` encrypts the copy of
  the content it makes where it lies and wipes it on a refusal; `open` wipes
  its copy on every way out (TLS-11 in [tls.md](tls.md)). The
  caller's own buffers, and the copies a request or an answer made above the
  record layer, are not wiped here. The arrays `tls12KeysInto` fills are the
  caller's to wipe.
