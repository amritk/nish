---
title: "nish/net/tls/schedule — TLS 1.3 key schedule"
abbrev: nish/net/tls/schedule
docname: draft-rfc8448-tls-schedule-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-30
author:
  - name: Nish Authors
    org: nish
normative:
  RFC5869:
  RFC8446:
  RFC8448:
--- abstract

Status: proposed. Module: std/net/tls/schedule.ts (nish/net/tls/schedule). The
key schedule of TLS 1.3: the secrets, traffic keys, IVs, Finished values and
PSK binder key of RFC 8446 Section 7.1, held to the handshake traces RFC 8448
prints in Sections 3 and 4.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

RFC 8448 Section 3 prints every secret of a 1-RTT handshake under
TLS\_AES\_128\_GCM\_SHA256, and Section 4 those of a handshake resumed from its
ticket. The rows below are those values. RFC 8448 has no SHA-384 trace, so the
rows for SHA-384 take their answers from a reference, as do the arguments at
each limit and past it.

# Interface

~~~ ts-interface
// module: nish/net/tls/schedule
export const tlsSuiteHashLength = (suite: i32): i32
export const tlsSuiteKeyLength = (suite: i32): i32
export const tlsExpandLabel = (hashLength: i32, prk: Secret<u8[]>, label: string, context: u8[], length: i32): Secret<u8[]> | null
export const tlsExtract = (hashLength: i32, salt: Secret<u8[]>, ikm: Secret<u8[]>): Secret<u8[]>
export const tlsEmptyHash = (hashLength: i32): u8[]
export const tlsDeriveSecret = (hashLength: i32, prk: Secret<u8[]>, label: string, transcriptHash: u8[]): Secret<u8[]> | null
export const tlsEarlySecret = (hashLength: i32): Secret<u8[]>
export const tlsPskEarlySecret = (hashLength: i32, psk: Secret<u8[]>): Secret<u8[]>
export const tlsBinderKey = (hashLength: i32, earlySecret: Secret<u8[]>): Secret<u8[]> | null
export const tlsHandshakeSalt = (hashLength: i32, earlySecret: Secret<u8[]>): Secret<u8[]> | null
export const tlsResumptionPsk = (hashLength: i32, resumptionMasterSecret: Secret<u8[]>, ticketNonce: u8[]): Secret<u8[]> | null
export const tlsHandshakeSecret = (hashLength: i32, earlySecret: Secret<u8[]>, ecdhe: Secret<u8[]>): Secret<u8[]> | null
export const tlsMasterSecret = (hashLength: i32, handshakeSecret: Secret<u8[]>): Secret<u8[]> | null
export const tlsFinishedVerifyData = (hashLength: i32, baseKey: Secret<u8[]>, transcriptHash: u8[]): u8[] | null
export const tlsTrafficKey = (suite: i32, trafficSecret: Secret<u8[]>): Secret<u8[]> | null
export const tlsTrafficIv = (suite: i32, trafficSecret: Secret<u8[]>): Secret<u8[]> | null
~~~

hashLength is Hash.length of the cipher suite's hash: 32 for SHA-256, 48 for
SHA-384. No row gives another. transcriptHash is a Transcript-Hash the caller
has computed; the functions do not check that its length is Hash.length.
suite is a cipher suite as the number its two bytes make: 0x1301 for
TLS\_AES\_128\_GCM\_SHA256, 0x1302 for TLS\_AES\_256\_GCM\_SHA384 and 0x1303 for
TLS\_CHACHA20\_POLY1305\_SHA256, which a row writes in decimal as 4865, 4866 and
4867. A Secret's rows compare the bytes it holds.

# Hash and Cipher Suites

> The Hash function used by Transcript-Hash and HKDF is the cipher suite hash algorithm.
> {{Section 7.1 of RFC8446}}
{: #R-HASH gi="blockquote"}

> A symmetric cipher suite defines the pair of the AEAD algorithm and hash algorithm to be used with HKDF.
> {{Section B.4 of RFC8446}}
{: #R-SUITE gi="blockquote"}

> This value is computed by hashing the concatenation of each included handshake message, including the handshake message header carrying the handshake message type and length fields, but not including record layer headers.
> {{Section 4.4.1 of RFC8446}}
{: #R-TRANSCRIPT gi="blockquote"}

# HKDF

> PRK = HMAC-Hash(salt, IKM)
> {{Section 2.2 of RFC5869}}
{: #R-EXTRACT gi="blockquote"}

> HKDF-Expand-Label(Secret, Label, Context, Length) = HKDF-Expand(Secret, HkdfLabel, Length)
> {{Section 7.1 of RFC8446}}
{: #R-LABEL gi="blockquote"}

> struct { uint16 length = Length; opaque label<7..255> = "tls13 " + Label; opaque context<0..255> = Context; } HkdfLabel;
> {{Section 7.1 of RFC8446}}
{: #R-LABEL-INFO gi="blockquote"}

> The labels specified in this document are all ASCII strings and do not include a trailing NUL byte.
> {{Section 7.1 of RFC8446}}
{: #R-ASCII gi="blockquote"}

> Derive-Secret(Secret, Label, Messages) = HKDF-Expand-Label(Secret, Label, Transcript-Hash(Messages), Hash.length)
> {{Section 7.1 of RFC8446}}
{: #R-DERIVE gi="blockquote"}

# Secrets

> Note that this does not mean skipping rounds, so if PSK is not in use, Early Secret will still be HKDF-Extract(0, 0).
> {{Section 7.1 of RFC8446}}
{: #R-EARLY gi="blockquote"}

> "0" indicates a string of Hash.length bytes set to zero.
> {{Section 7.1 of RFC8446}}
{: #R-ZEROS gi="blockquote"}

> PSK -> HKDF-Extract = Early Secret
> {{Section 7.1 of RFC8446}}
{: #R-PSK gi="blockquote"}

> Derive-Secret(., "derived", "")
> {{Section 7.1 of RFC8446}}
{: #R-DERIVED gi="blockquote"}

> (EC)DHE -> HKDF-Extract = Handshake Secret
> {{Section 7.1 of RFC8446}}
{: #R-HANDSHAKE gi="blockquote"}

> 0 -> HKDF-Extract = Master Secret
> {{Section 7.1 of RFC8446}}
{: #R-MASTER gi="blockquote"}

# Resumption

> HKDF-Expand-Label(resumption_master_secret, "resumption", ticket_nonce, Hash.length)
> {{Section 4.6.1 of RFC8446}}
{: #R-RESUME gi="blockquote"}

> opaque ticket_nonce<0..255>;
> {{Section 4.6.1 of RFC8446}}
{: #R-NONCE gi="blockquote"}

> For the computation of the binder_key, the label is "ext binder" for external PSKs (those provisioned outside of TLS) and "res binder" for resumption PSKs (those provisioned as the resumption master secret of a previous handshake).
> {{Section 7.1 of RFC8446}}
{: #R-RES-BINDER gi="blockquote"}

> Derive-Secret(., "ext binder" \| "res binder", "")
> {{Section 7.1 of RFC8446}}
{: #R-BINDER gi="blockquote"}

> The PskBinderEntry is computed in the same way as the Finished message (Section 4.4.4) but with the BaseKey being the binder_key derived via the key schedule from the corresponding PSK which is being offered (see Section 7.1).
> {{Section 4.2.11.2 of RFC8446}}
{: #R-PSK-BINDER gi="blockquote"}

tlsBinderKey takes a resumption PSK's Early Secret and uses "res binder". The
module has no function for an external PSK.

# Finished

> finished_key = HKDF-Expand-Label(BaseKey, "finished", "", Hash.length)
> {{Section 4.4.4 of RFC8446}}
{: #R-FINISHED-KEY gi="blockquote"}

> verify_data = HMAC(finished_key, Transcript-Hash(Handshake Context, Certificate\*, CertificateVerify\*))
> {{Section 4.4.4 of RFC8446}}
{: #R-VERIFY-DATA gi="blockquote"}

# Traffic Keys

> [sender]_write_key = HKDF-Expand-Label(Secret, "key", "", key_length)
> {{Section 7.3 of RFC8446}}
{: #R-KEY gi="blockquote"}

> [sender]_write_iv = HKDF-Expand-Label(Secret, "iv", "", iv_length)
> {{Section 7.3 of RFC8446}}
{: #R-IV gi="blockquote"}

# Arguments Refused {#refused}

tlsExpandLabel MUST return null for a length below 0 or above 255, an empty label, a label longer than 249 bytes, a context longer than 255 bytes, or a label holding a character outside ASCII.
{: #R-WRONG-LABEL}

RFC 8446 bounds the label to 255 bytes with its "tls13 " prefix and the context
to 255. The bound on the length is the module's own: HKDF-Expand itself allows
255 blocks of the hash.

tlsResumptionPsk MUST return null for a ticketNonce longer than 255 bytes.
{: #R-WRONG-NONCE}

Every function that expands a secret MUST return null when that secret is shorter than Hash.length.
{: #R-WRONG-SECRET}

For a suite that is not 0x1301, 0x1302 or 0x1303, tlsSuiteHashLength and tlsSuiteKeyLength MUST return 0, and tlsTrafficKey and tlsTrafficIv MUST return no bytes.
{: #R-WRONG-SUITE}

# Out of Scope

Out of scope: TlsTranscript, the running hash of a handshake, whose answers need a sequence of calls on one object, which a row cannot make (amritk/vector#282); held to RFC 8448 by tests/link/net_tls_rfc8448

Out of scope: tlsDeriveSecretInto, tlsDeriveSecret through an HkdfScratch, which writes its answer to an argument and returns a boolean (amritk/vector#290), held by tests/link/crypto_held_derive

Out of scope: tlsMasterSecretInto, tlsMasterSecret through an HkdfScratch, which writes its answer to an argument and returns a boolean (amritk/vector#290), held by tests/link/crypto_held_derive

Out of scope: tlsFinishedVerifyDataInto, tlsFinishedVerifyData through an HkdfScratch, which writes its answer to an argument and returns a boolean (amritk/vector#290), held by tests/link/crypto_held_derive

Out of scope: tlsPskEarlySecretInto, tlsPskEarlySecret through an HkdfScratch, which writes its answer to an argument and returns a boolean (amritk/vector#290), held by tests/link/net_tls_psk_wire

Out of scope: tlsBinderKeyInto, tlsBinderKey through an HkdfScratch, which writes its answer to an argument and returns a boolean (amritk/vector#290), held by tests/link/net_tls_psk_wire

Out of scope: tlsHandshakeSaltInto, tlsHandshakeSalt through an HkdfScratch, which writes its answer to an argument and returns a boolean (amritk/vector#290), held by tests/link/net_tls_psk_wire

Out of scope: tlsResumptionPskInto, tlsResumptionPsk through an HkdfScratch, which writes its answer to an argument and returns a boolean (amritk/vector#290), held by tests/link/net_tls_psk_wire

Out of scope: tlsTrafficKeysInto, tlsTrafficKey and tlsTrafficIv through an HkdfScratch, which writes its answers to its arguments and returns a boolean (amritk/vector#290), held by tests/link/net_tls_memory

Out of scope: tlsBinderVerify, a comparison made through an HkdfScratch the caller owns, held by tests/link/net_tls_psk_wire

Out of scope: tlsDeriveSecretHeld, tlsDeriveSecret over held secrets, which writes its answer to an argument and returns a boolean (amritk/vector#290), held by tests/link/crypto_held_derive

Out of scope: tlsHandshakeSecretHeld, tlsHandshakeSecret over held secrets, which writes its answer to an argument and returns a boolean (amritk/vector#290), held by tests/link/crypto_held_derive

Out of scope: tlsMasterSecretHeld, tlsMasterSecret over held secrets, which writes its answer to an argument and returns a boolean (amritk/vector#290), held by tests/link/crypto_held_derive

Out of scope: tlsFinishedVerifyDataHeld, tlsFinishedVerifyData over a held key and a window of an array, held by tests/link/crypto_held_derive

Out of scope: tlsTrafficKeysFromHeld, tlsTrafficKeysInto over a held secret, which writes its answers to its arguments and returns a boolean (amritk/vector#290), held by tests/link/crypto_held_derive

# Test Vectors

A row with S3 or S4 in its Id holds RFC 8448's own
values, from its Section 3 or Section 4: the arguments and the answer are both
printed there. EARLY-S3
cites the trace. The trace prints the other rows' arguments apart from their
answers, so their Source is a command: a reference written from RFC 8446 and
RFC 5869 that shares no code with the module. The rows with neither in their Id
have no print in an RFC and take their answer from it.

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| EARLY-S3 | `tlsEarlySecret(32)` | `secret (32 octets) = 33ad0a1c607ec03b09e6cd9893680ce210adf300aa1f2660e1b22e10f170f92a` | R-EARLY, R-ZEROS, R-EXTRACT | {{Section 3 of RFC8448}} | the Early Secret of the 1-RTT handshake, without a PSK |
| EARLY-384 | `tlsEarlySecret(48)` | `[7e e8 20 6f 55 70 02 3e 6d c7 51 9e b1 07 3b c4 e7 91 ad 37 b5 c3 82 aa 10 ba 18 e2 35 7e 71 69 71 f9 36 2f 2c 2f e2 a7 6b fd 78 df ec 4e a9 b5]` | R-EARLY, R-ZEROS, R-EXTRACT | `python3 -I ../specs/rfc8448-tls-schedule.ref.py early 48` | the SHA-384 Early Secret without a PSK |
| EMPTY-S3 | `tlsEmptyHash(32)` | `[e3 b0 c4 42 98 fc 1c 14 9a fb f4 c8 99 6f b9 24 27 ae 41 e4 64 9b 93 4c a4 95 99 1b 78 52 b8 55]` | R-TRANSCRIPT | `python3 -I ../specs/rfc8448-tls-schedule.ref.py empty 32` | Section 3's hash for "derived": SHA-256 of no message |
| EMPTY-384 | `tlsEmptyHash(48)` | `[38 b0 60 a7 51 ac 96 38 4c d9 32 7e b1 b1 e3 6a 21 fd b7 11 14 be 07 43 4c 0c c7 bf 63 f6 e1 da 27 4e de bf e7 6f 65 fb d5 1a d2 f1 48 98 b9 5b]` | R-TRANSCRIPT | `python3 -I ../specs/rfc8448-tls-schedule.ref.py empty 48` | SHA-384 of no message |
| EXTRACT-S3 | `tlsExtract(32, [6f 26 15 a1 08 c7 02 c5 67 8f 54 fc 9d ba b6 97 16 c0 76 18 9c 48 25 0c eb ea c3 57 6c 36 11 ba], [8b d4 05 4f b5 5b 9d 63 fd fb ac f9 f0 4b 9f 0d 35 e6 d6 3f 53 75 63 ef d4 62 72 90 0f 89 49 2d])` | `[1d c8 26 e9 36 06 aa 6f dc 0a ad c1 2f 74 1b 01 04 6a a6 b9 9f 69 1e d2 21 a9 f0 ca 04 3f be ac]` | R-EXTRACT, R-HANDSHAKE | `python3 -I ../specs/rfc8448-tls-schedule.ref.py extract 32 6f2615a108c702c5678f54fc9dbab69716c076189c48250cebeac3576c3611ba 8bd4054fb55b9d63fdfbacf9f04b9f0d35e6d63f537563efd46272900f89492d` | Section 3's Handshake Secret as one HKDF-Extract |
| EXTRACT-384 | `tlsExtract(48, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e 2f], [40 41 42 43 44 45 46 47 48 49 4a 4b 4c 4d 4e 4f 50 51 52 53 54 55 56 57 58 59 5a 5b 5c 5d 5e 5f])` | `[3c cb 85 8b 64 28 c4 f0 ed 34 e0 f4 24 3b 66 0f c4 85 0d f4 41 76 e9 7a 17 aa b9 ba b5 f1 9a 17 62 45 59 3b 31 b2 aa 80 e0 ae 8f 50 72 69 3f a6]` | R-EXTRACT, R-HASH | `python3 -I ../specs/rfc8448-tls-schedule.ref.py extract 48 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f 404142434445464748494a4b4c4d4e4f505152535455565758595a5b5c5d5e5f` | the same step with SHA-384 |
| EXTRACT-NONE | `tlsExtract(32, [], [])` | `[b6 13 67 9a 08 14 d9 ec 77 2f 95 d7 78 c3 5f c5 ff 16 97 c4 93 71 56 53 c6 c7 12 14 42 92 c5 ad]` | R-EXTRACT | `python3 -I ../specs/rfc8448-tls-schedule.ref.py extract 32 "" ""` | an empty salt and empty keying material |
| EXTRACT-LONG | `tlsExtract(32, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e 2f 30 31 32 33 34 35 36 37 38 39 3a 3b 3c 3d 3e 3f 40], [40 41 42 43 44 45 46 47 48 49 4a 4b 4c 4d 4e 4f 50 51 52 53 54 55 56 57 58 59 5a 5b 5c 5d 5e 5f])` | `[10 57 ab 7a a4 f2 8e 54 0e 96 e6 64 b6 97 8d 93 f7 18 1e c8 77 12 a0 23 bc 40 bb 07 76 f0 d6 81]` | R-EXTRACT | `python3 -I ../specs/rfc8448-tls-schedule.ref.py extract 32 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f303132333435363738393a3b3c3d3e3f40 404142434445464748494a4b4c4d4e4f505152535455565758595a5b5c5d5e5f` | a salt longer than a SHA-256 block |
| LABEL-S3 | `tlsExpandLabel(32, [b6 7b 7d 69 0c c1 6c 4e 75 e5 42 13 cb 2d 37 b4 e9 c9 12 bc de d9 10 5d 42 be fd 59 d3 91 ad 38], "key", [], 16)` | `[3f ce 51 60 09 c2 17 27 d0 f2 e4 e8 6e e4 03 bc]` | R-LABEL, R-LABEL-INFO, R-KEY | `python3 -I ../specs/rfc8448-tls-schedule.ref.py label 32 b67b7d690cc16c4e75e54213cb2d37b4e9c912bcded9105d42befd59d391ad38 key "" 16` | Section 3's server handshake key as one HKDF-Expand-Label |
| LABEL-384 | `tlsExpandLabel(48, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e 2f], "c hs traffic", [80 81 82 83 84 85 86 87 88 89 8a 8b 8c 8d 8e 8f 90 91 92 93 94 95 96 97 98 99 9a 9b 9c 9d 9e 9f a0 a1 a2 a3 a4 a5 a6 a7 a8 a9 aa ab ac ad ae af], 48)` | `[04 3b e9 b6 9e d6 cb 49 84 00 08 39 cf 3b 6f 1c 95 e0 1d 84 b2 e2 e3 b3 3c 50 f6 bd 98 39 57 82 41 37 d4 b5 4b 54 56 f4 24 53 91 30 8b 42 cc bf]` | R-LABEL, R-LABEL-INFO, R-HASH | `python3 -I ../specs/rfc8448-tls-schedule.ref.py label 48 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f "c hs traffic" 808182838485868788898a8b8c8d8e8f909192939495969798999a9b9c9d9e9fa0a1a2a3a4a5a6a7a8a9aaabacadaeaf 48` | one SHA-384 block, with a context |
| LABEL-384-32 | `tlsExpandLabel(48, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e 2f], "key", [], 32)` | `[68 77 d0 22 f1 c6 1d 24 eb b7 48 7c 16 75 2d 9a 47 98 e4 04 31 c7 5b 39 32 0e 53 7c 90 e2 32 25]` | R-LABEL, R-LABEL-INFO, R-HASH | `python3 -I ../specs/rfc8448-tls-schedule.ref.py label 48 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f key "" 32` | part of a SHA-384 block |
| LABEL-0 | `tlsExpandLabel(32, [b6 7b 7d 69 0c c1 6c 4e 75 e5 42 13 cb 2d 37 b4 e9 c9 12 bc de d9 10 5d 42 be fd 59 d3 91 ad 38], "key", [], 0)` | `[]` | R-LABEL | `python3 -I ../specs/rfc8448-tls-schedule.ref.py label 32 b67b7d690cc16c4e75e54213cb2d37b4e9c912bcded9105d42befd59d391ad38 key "" 0` | no output at all |
| LABEL-255 | `tlsExpandLabel(32, [b6 7b 7d 69 0c c1 6c 4e 75 e5 42 13 cb 2d 37 b4 e9 c9 12 bc de d9 10 5d 42 be fd 59 d3 91 ad 38], "key", [], 255)` | `[02 49 2b b0 96 3b 8c 1c 7f c1 65 1e cc d0 0f f6 68 fd 18 d8 d1 65 63 11 dd 38 c5 cc 3d b9 7f dc 9b 16 72 a8 2d a9 6c a9 47 d8 a3 5f df c7 56 59 56 75 a7 b3 db b6 64 46 c8 cc 1e a0 45 8b 35 24 28 ab f1 17 a2 ff b0 b1 10 b1 50 0f 5a da bf e1 74 4b a8 a2 0e 09 68 77 c1 11 03 a8 e5 06 be 80 e3 6f 9a 63 21 c9 eb 2a 23 1d e3 68 fa 53 94 db 8d 33 2e 8f 28 4e d3 a9 2c 9f c1 62 6e fb 5a 6d 98 4d 81 15 b4 fb dc 38 33 f2 40 a0 04 a9 05 91 e4 2d 6f 98 99 7d ec b7 af 9e 9c 3c b8 ec 07 31 b3 d7 47 44 13 39 24 ff 14 2c a4 b4 ab 46 81 2f 64 8f 94 30 21 43 1c 65 9d 8d e1 e5 1d 90 e5 a7 82 65 14 99 6a a6 67 51 10 a6 e1 62 63 55 bf 4f c1 6f d1 93 67 4f 44 2f ee a1 8e 79 ad 96 5a fe 88 3f 2d 60 3b 99 dd 8a d9 48 e4 5e ad d8 ae c2 61 4b 10 b3 b3 68 e3 af 54 d4 1d c6 fc 62 10]` | R-LABEL, R-WRONG-LABEL | `python3 -I ../specs/rfc8448-tls-schedule.ref.py label 32 b67b7d690cc16c4e75e54213cb2d37b4e9c912bcded9105d42befd59d391ad38 key "" 255` | the longest output, of eight SHA-256 blocks |
| LABEL-384-255 | `tlsExpandLabel(48, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e 2f], "key", [], 255)` | `[1a 65 b4 9b a9 a6 0b d4 8b ae 89 7c ca 42 a3 5a 4f 31 0d df b0 15 50 43 5a f5 53 73 36 cf ce 80 45 20 eb 30 66 f0 30 e3 05 21 f2 ce 1d c2 c5 93 4a e1 a9 ee d2 4f 79 d2 8c 98 31 be 89 e2 d7 03 e3 5c 11 c6 7b 97 a2 27 5d e5 46 a9 66 b2 e3 ca fd ea 86 c0 a5 40 a8 56 4e f1 3d 36 ef 7f 30 a1 99 40 17 da ea ef ba b3 3c c8 92 a9 2f 0d 52 0e 80 8e 69 38 ad 4e 22 43 d4 ae 14 11 18 ed 45 05 d1 81 e5 2f c5 2d 96 cc 37 fd 28 e6 b5 a1 d4 81 db 4c 70 a0 3a d2 a0 9a ee d2 c7 8d 5b a5 1b 98 8d 65 dd dc b9 03 a1 d0 6c 9c f8 f1 66 a9 b3 98 f9 13 6b 07 9c 78 e5 74 4f 73 e1 66 51 2b b9 c6 77 ce c6 bc c5 90 27 4d 45 10 63 36 54 c8 49 3a 2c 54 3e f2 72 68 c2 f7 ff 4b fa ac bd e4 2c a8 46 49 53 16 81 9c f2 4a 44 b5 e0 26 ef 5d d6 d4 d1 8f 9b c8 16 4e 4c 96 1a 95 23 38 f1 65 ea]` | R-LABEL, R-WRONG-LABEL | `python3 -I ../specs/rfc8448-tls-schedule.ref.py label 48 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f key "" 255` | the longest output, of six SHA-384 blocks |
| LABEL-256 | `tlsExpandLabel(32, [b6 7b 7d 69 0c c1 6c 4e 75 e5 42 13 cb 2d 37 b4 e9 c9 12 bc de d9 10 5d 42 be fd 59 d3 91 ad 38], "key", [], 256)` | `null` | R-WRONG-LABEL | `python3 -I ../specs/rfc8448-tls-schedule.ref.py label 32 b67b7d690cc16c4e75e54213cb2d37b4e9c912bcded9105d42befd59d391ad38 key "" 256` | a length one past the longest |
| LABEL-384-256 | `tlsExpandLabel(48, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e 2f], "key", [], 256)` | `null` | R-WRONG-LABEL | `python3 -I ../specs/rfc8448-tls-schedule.ref.py label 48 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f key "" 256` | a length one past the longest with SHA-384 |
| LABEL-NEG | `tlsExpandLabel(32, [b6 7b 7d 69 0c c1 6c 4e 75 e5 42 13 cb 2d 37 b4 e9 c9 12 bc de d9 10 5d 42 be fd 59 d3 91 ad 38], "key", [], -1)` | `null` | R-WRONG-LABEL | `python3 -I ../specs/rfc8448-tls-schedule.ref.py label 32 b67b7d690cc16c4e75e54213cb2d37b4e9c912bcded9105d42befd59d391ad38 key "" -1` | a length of -1 |
| LABEL-BLOCKS | `tlsExpandLabel(32, [b6 7b 7d 69 0c c1 6c 4e 75 e5 42 13 cb 2d 37 b4 e9 c9 12 bc de d9 10 5d 42 be fd 59 d3 91 ad 38], "key", [], 8161)` | `null` | R-WRONG-LABEL | `python3 -I ../specs/rfc8448-tls-schedule.ref.py label 32 b67b7d690cc16c4e75e54213cb2d37b4e9c912bcded9105d42befd59d391ad38 key "" 8161` | a length past 255 blocks of SHA-256 |
| LABEL-384-BLOCKS | `tlsExpandLabel(48, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e 2f], "key", [], 12241)` | `null` | R-WRONG-LABEL | `python3 -I ../specs/rfc8448-tls-schedule.ref.py label 48 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f key "" 12241` | a length past 255 blocks of SHA-384 |
| LABEL-249 | `tlsExpandLabel(32, [b6 7b 7d 69 0c c1 6c 4e 75 e5 42 13 cb 2d 37 b4 e9 c9 12 bc de d9 10 5d 42 be fd 59 d3 91 ad 38], "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", [], 32)` | `[c3 f5 24 71 de 3f a5 00 9b 97 93 09 02 a2 b0 0c bb 86 7c ec 30 20 25 f2 89 a2 93 63 df b3 22 d7]` | R-LABEL-INFO, R-WRONG-LABEL | `python3 -I ../specs/rfc8448-tls-schedule.ref.py label 32 b67b7d690cc16c4e75e54213cb2d37b4e9c912bcded9105d42befd59d391ad38 aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa "" 32` | the longest label, 255 bytes with its prefix |
| LABEL-250 | `tlsExpandLabel(32, [b6 7b 7d 69 0c c1 6c 4e 75 e5 42 13 cb 2d 37 b4 e9 c9 12 bc de d9 10 5d 42 be fd 59 d3 91 ad 38], "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", [], 32)` | `null` | R-LABEL-INFO, R-WRONG-LABEL | `python3 -I ../specs/rfc8448-tls-schedule.ref.py label 32 b67b7d690cc16c4e75e54213cb2d37b4e9c912bcded9105d42befd59d391ad38 aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa "" 32` | a label one byte too long |
| LABEL-1 | `tlsExpandLabel(32, [b6 7b 7d 69 0c c1 6c 4e 75 e5 42 13 cb 2d 37 b4 e9 c9 12 bc de d9 10 5d 42 be fd 59 d3 91 ad 38], "a", [], 32)` | `[0c 49 ca 06 07 ad d9 28 0e 41 f1 99 61 b5 98 92 0e ec 22 6a db 49 36 af 0e cb 28 2b 0d e4 93 2a]` | R-LABEL-INFO, R-WRONG-LABEL | `python3 -I ../specs/rfc8448-tls-schedule.ref.py label 32 b67b7d690cc16c4e75e54213cb2d37b4e9c912bcded9105d42befd59d391ad38 a "" 32` | the shortest label |
| LABEL-EMPTY | `tlsExpandLabel(32, [b6 7b 7d 69 0c c1 6c 4e 75 e5 42 13 cb 2d 37 b4 e9 c9 12 bc de d9 10 5d 42 be fd 59 d3 91 ad 38], "", [], 32)` | `null` | R-LABEL-INFO, R-WRONG-LABEL | `python3 -I ../specs/rfc8448-tls-schedule.ref.py label 32 b67b7d690cc16c4e75e54213cb2d37b4e9c912bcded9105d42befd59d391ad38 "" "" 32` | an empty label |
| LABEL-UTF8 | `tlsExpandLabel(32, [b6 7b 7d 69 0c c1 6c 4e 75 e5 42 13 cb 2d 37 b4 e9 c9 12 bc de d9 10 5d 42 be fd 59 d3 91 ad 38], "clé", [], 32)` | `null` | R-ASCII, R-WRONG-LABEL | `python3 -I ../specs/rfc8448-tls-schedule.ref.py label 32 b67b7d690cc16c4e75e54213cb2d37b4e9c912bcded9105d42befd59d391ad38 "clé" "" 32` | a label outside ASCII |
| CONTEXT-255 | `tlsExpandLabel(32, [b6 7b 7d 69 0c c1 6c 4e 75 e5 42 13 cb 2d 37 b4 e9 c9 12 bc de d9 10 5d 42 be fd 59 d3 91 ad 38], "key", [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e 2f 30 31 32 33 34 35 36 37 38 39 3a 3b 3c 3d 3e 3f 40 41 42 43 44 45 46 47 48 49 4a 4b 4c 4d 4e 4f 50 51 52 53 54 55 56 57 58 59 5a 5b 5c 5d 5e 5f 60 61 62 63 64 65 66 67 68 69 6a 6b 6c 6d 6e 6f 70 71 72 73 74 75 76 77 78 79 7a 7b 7c 7d 7e 7f 80 81 82 83 84 85 86 87 88 89 8a 8b 8c 8d 8e 8f 90 91 92 93 94 95 96 97 98 99 9a 9b 9c 9d 9e 9f a0 a1 a2 a3 a4 a5 a6 a7 a8 a9 aa ab ac ad ae af b0 b1 b2 b3 b4 b5 b6 b7 b8 b9 ba bb bc bd be bf c0 c1 c2 c3 c4 c5 c6 c7 c8 c9 ca cb cc cd ce cf d0 d1 d2 d3 d4 d5 d6 d7 d8 d9 da db dc dd de df e0 e1 e2 e3 e4 e5 e6 e7 e8 e9 ea eb ec ed ee ef f0 f1 f2 f3 f4 f5 f6 f7 f8 f9 fa fb fc fd fe], 32)` | `[75 43 38 e5 05 84 33 f7 69 91 90 ff 90 ed 52 76 b2 e0 22 67 06 7c 89 cf a3 2d d2 9d e9 30 d0 99]` | R-LABEL-INFO, R-WRONG-LABEL | `python3 -I ../specs/rfc8448-tls-schedule.ref.py label 32 b67b7d690cc16c4e75e54213cb2d37b4e9c912bcded9105d42befd59d391ad38 key 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f303132333435363738393a3b3c3d3e3f404142434445464748494a4b4c4d4e4f505152535455565758595a5b5c5d5e5f606162636465666768696a6b6c6d6e6f707172737475767778797a7b7c7d7e7f808182838485868788898a8b8c8d8e8f909192939495969798999a9b9c9d9e9fa0a1a2a3a4a5a6a7a8a9aaabacadaeafb0b1b2b3b4b5b6b7b8b9babbbcbdbebfc0c1c2c3c4c5c6c7c8c9cacbcccdcecfd0d1d2d3d4d5d6d7d8d9dadbdcdddedfe0e1e2e3e4e5e6e7e8e9eaebecedeeeff0f1f2f3f4f5f6f7f8f9fafbfcfdfe 32` | the longest context |
| CONTEXT-256 | `tlsExpandLabel(32, [b6 7b 7d 69 0c c1 6c 4e 75 e5 42 13 cb 2d 37 b4 e9 c9 12 bc de d9 10 5d 42 be fd 59 d3 91 ad 38], "key", [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e 2f 30 31 32 33 34 35 36 37 38 39 3a 3b 3c 3d 3e 3f 40 41 42 43 44 45 46 47 48 49 4a 4b 4c 4d 4e 4f 50 51 52 53 54 55 56 57 58 59 5a 5b 5c 5d 5e 5f 60 61 62 63 64 65 66 67 68 69 6a 6b 6c 6d 6e 6f 70 71 72 73 74 75 76 77 78 79 7a 7b 7c 7d 7e 7f 80 81 82 83 84 85 86 87 88 89 8a 8b 8c 8d 8e 8f 90 91 92 93 94 95 96 97 98 99 9a 9b 9c 9d 9e 9f a0 a1 a2 a3 a4 a5 a6 a7 a8 a9 aa ab ac ad ae af b0 b1 b2 b3 b4 b5 b6 b7 b8 b9 ba bb bc bd be bf c0 c1 c2 c3 c4 c5 c6 c7 c8 c9 ca cb cc cd ce cf d0 d1 d2 d3 d4 d5 d6 d7 d8 d9 da db dc dd de df e0 e1 e2 e3 e4 e5 e6 e7 e8 e9 ea eb ec ed ee ef f0 f1 f2 f3 f4 f5 f6 f7 f8 f9 fa fb fc fd fe ff], 32)` | `null` | R-LABEL-INFO, R-WRONG-LABEL | `python3 -I ../specs/rfc8448-tls-schedule.ref.py label 32 b67b7d690cc16c4e75e54213cb2d37b4e9c912bcded9105d42befd59d391ad38 key 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f303132333435363738393a3b3c3d3e3f404142434445464748494a4b4c4d4e4f505152535455565758595a5b5c5d5e5f606162636465666768696a6b6c6d6e6f707172737475767778797a7b7c7d7e7f808182838485868788898a8b8c8d8e8f909192939495969798999a9b9c9d9e9fa0a1a2a3a4a5a6a7a8a9aaabacadaeafb0b1b2b3b4b5b6b7b8b9babbbcbdbebfc0c1c2c3c4c5c6c7c8c9cacbcccdcecfd0d1d2d3d4d5d6d7d8d9dadbdcdddedfe0e1e2e3e4e5e6e7e8e9eaebecedeeeff0f1f2f3f4f5f6f7f8f9fafbfcfdfeff 32` | a context one byte too long |
| LABEL-SHORT | `tlsExpandLabel(32, [b6 7b 7d 69 0c c1 6c 4e 75 e5 42 13 cb 2d 37 b4 e9 c9 12 bc de d9 10 5d 42 be fd 59 d3 91 ad], "key", [], 16)` | `null` | R-WRONG-SECRET | `python3 -I ../specs/rfc8448-tls-schedule.ref.py label 32 b67b7d690cc16c4e75e54213cb2d37b4e9c912bcded9105d42befd59d391ad key "" 16` | a secret of 31 bytes for SHA-256 |
| LABEL-384-SHORT | `tlsExpandLabel(48, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e], "key", [], 32)` | `null` | R-WRONG-SECRET | `python3 -I ../specs/rfc8448-tls-schedule.ref.py label 48 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e key "" 32` | a secret of 47 bytes for SHA-384 |
| DERIVE-S3-DERIVED | `tlsDeriveSecret(32, secret (32 octets) = 33ad0a1c607ec03b09e6cd9893680ce210adf300aa1f2660e1b22e10f170f92a, "derived", [e3 b0 c4 42 98 fc 1c 14 9a fb f4 c8 99 6f b9 24 27 ae 41 e4 64 9b 93 4c a4 95 99 1b 78 52 b8 55])` | `[6f 26 15 a1 08 c7 02 c5 67 8f 54 fc 9d ba b6 97 16 c0 76 18 9c 48 25 0c eb ea c3 57 6c 36 11 ba]` | R-DERIVE, R-DERIVED | `python3 -I ../specs/rfc8448-tls-schedule.ref.py derive 32 33ad0a1c607ec03b09e6cd9893680ce210adf300aa1f2660e1b22e10f170f92a derived e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` | Section 3's "derived" secret, spelled with tlsDeriveSecret |
| DERIVE-S3-CHS | `tlsDeriveSecret(32, [1d c8 26 e9 36 06 aa 6f dc 0a ad c1 2f 74 1b 01 04 6a a6 b9 9f 69 1e d2 21 a9 f0 ca 04 3f be ac], "c hs traffic", [86 0c 06 ed c0 78 58 ee 8e 78 f0 e7 42 8c 58 ed d6 b4 3f 2c a3 e6 e9 5f 02 ed 06 3c f0 e1 ca d8])` | `[b3 ed db 12 6e 06 7f 35 a7 80 b3 ab f4 5e 2d 8f 3b 1a 95 07 38 f5 2e 96 00 74 6a 0e 27 a5 5a 21]` | R-DERIVE | `python3 -I ../specs/rfc8448-tls-schedule.ref.py derive 32 1dc826e93606aa6fdc0aadc12f741b01046aa6b99f691ed221a9f0ca043fbeac "c hs traffic" 860c06edc07858ee8e78f0e7428c58edd6b43f2ca3e6e95f02ed063cf0e1cad8` | Section 3's client handshake traffic secret |
| DERIVE-S3-SHS | `tlsDeriveSecret(32, [1d c8 26 e9 36 06 aa 6f dc 0a ad c1 2f 74 1b 01 04 6a a6 b9 9f 69 1e d2 21 a9 f0 ca 04 3f be ac], "s hs traffic", [86 0c 06 ed c0 78 58 ee 8e 78 f0 e7 42 8c 58 ed d6 b4 3f 2c a3 e6 e9 5f 02 ed 06 3c f0 e1 ca d8])` | `[b6 7b 7d 69 0c c1 6c 4e 75 e5 42 13 cb 2d 37 b4 e9 c9 12 bc de d9 10 5d 42 be fd 59 d3 91 ad 38]` | R-DERIVE | `python3 -I ../specs/rfc8448-tls-schedule.ref.py derive 32 1dc826e93606aa6fdc0aadc12f741b01046aa6b99f691ed221a9f0ca043fbeac "s hs traffic" 860c06edc07858ee8e78f0e7428c58edd6b43f2ca3e6e95f02ed063cf0e1cad8` | Section 3's server handshake traffic secret |
| DERIVE-S3-DM | `tlsDeriveSecret(32, [1d c8 26 e9 36 06 aa 6f dc 0a ad c1 2f 74 1b 01 04 6a a6 b9 9f 69 1e d2 21 a9 f0 ca 04 3f be ac], "derived", [e3 b0 c4 42 98 fc 1c 14 9a fb f4 c8 99 6f b9 24 27 ae 41 e4 64 9b 93 4c a4 95 99 1b 78 52 b8 55])` | `[43 de 77 e0 c7 77 13 85 9a 94 4d b9 db 25 90 b5 31 90 a6 5b 3e e2 e4 f1 2d d7 a0 bb 7c e2 54 b4]` | R-DERIVE, R-DERIVED | `python3 -I ../specs/rfc8448-tls-schedule.ref.py derive 32 1dc826e93606aa6fdc0aadc12f741b01046aa6b99f691ed221a9f0ca043fbeac derived e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` | Section 3's salt for the Master Secret |
| DERIVE-S3-CAP | `tlsDeriveSecret(32, [18 df 06 84 3d 13 a0 8b f2 a4 49 84 4c 5f 8a 47 80 01 bc 4d 4c 62 79 84 d5 a4 1d a8 d0 40 29 19], "c ap traffic", [96 08 10 2a 0f 1c cc 6d b6 25 0b 7b 7e 41 7b 1a 00 0e aa da 3d aa e4 77 7a 76 86 c9 ff 83 df 13])` | `[9e 40 64 6c e7 9a 7f 9d c0 5a f8 88 9b ce 65 52 87 5a fa 0b 06 df 00 87 f7 92 eb b7 c1 75 04 a5]` | R-DERIVE | `python3 -I ../specs/rfc8448-tls-schedule.ref.py derive 32 18df06843d13a08bf2a449844c5f8a478001bc4d4c627984d5a41da8d0402919 "c ap traffic" 9608102a0f1ccc6db6250b7b7e417b1a000eaada3daae4777a7686c9ff83df13` | Section 3's client application traffic secret |
| DERIVE-S3-SAP | `tlsDeriveSecret(32, [18 df 06 84 3d 13 a0 8b f2 a4 49 84 4c 5f 8a 47 80 01 bc 4d 4c 62 79 84 d5 a4 1d a8 d0 40 29 19], "s ap traffic", [96 08 10 2a 0f 1c cc 6d b6 25 0b 7b 7e 41 7b 1a 00 0e aa da 3d aa e4 77 7a 76 86 c9 ff 83 df 13])` | `[a1 1a f9 f0 55 31 f8 56 ad 47 11 6b 45 a9 50 32 82 04 b4 f4 4b fb 6b 3a 4b 4f 1f 3f cb 63 16 43]` | R-DERIVE | `python3 -I ../specs/rfc8448-tls-schedule.ref.py derive 32 18df06843d13a08bf2a449844c5f8a478001bc4d4c627984d5a41da8d0402919 "s ap traffic" 9608102a0f1ccc6db6250b7b7e417b1a000eaada3daae4777a7686c9ff83df13` | Section 3's server application traffic secret |
| DERIVE-S3-EXP | `tlsDeriveSecret(32, [18 df 06 84 3d 13 a0 8b f2 a4 49 84 4c 5f 8a 47 80 01 bc 4d 4c 62 79 84 d5 a4 1d a8 d0 40 29 19], "exp master", [96 08 10 2a 0f 1c cc 6d b6 25 0b 7b 7e 41 7b 1a 00 0e aa da 3d aa e4 77 7a 76 86 c9 ff 83 df 13])` | `[fe 22 f8 81 17 6e da 18 eb 8f 44 52 9e 67 92 c5 0c 9a 3f 89 45 2f 68 d8 ae 31 1b 43 09 d3 cf 50]` | R-DERIVE | `python3 -I ../specs/rfc8448-tls-schedule.ref.py derive 32 18df06843d13a08bf2a449844c5f8a478001bc4d4c627984d5a41da8d0402919 "exp master" 9608102a0f1ccc6db6250b7b7e417b1a000eaada3daae4777a7686c9ff83df13` | Section 3's exporter master secret |
| DERIVE-S3-RES | `tlsDeriveSecret(32, [18 df 06 84 3d 13 a0 8b f2 a4 49 84 4c 5f 8a 47 80 01 bc 4d 4c 62 79 84 d5 a4 1d a8 d0 40 29 19], "res master", [20 91 45 a9 6e e8 e2 a1 22 ff 81 00 47 cc 95 26 84 65 8d 60 49 e8 64 29 42 6d b8 7c 54 ad 14 3d])` | `[7d f2 35 f2 03 1d 2a 05 12 87 d0 2b 02 41 b0 bf da f8 6c c8 56 23 1f 2d 5a ba 46 c4 34 ec 19 6c]` | R-DERIVE | `python3 -I ../specs/rfc8448-tls-schedule.ref.py derive 32 18df06843d13a08bf2a449844c5f8a478001bc4d4c627984d5a41da8d0402919 "res master" 209145a96ee8e2a122ff810047cc952684658d6049e86429426db87c54ad143d` | Section 3's resumption master secret |
| DERIVE-384 | `tlsDeriveSecret(48, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e 2f], "c hs traffic", [80 81 82 83 84 85 86 87 88 89 8a 8b 8c 8d 8e 8f 90 91 92 93 94 95 96 97 98 99 9a 9b 9c 9d 9e 9f a0 a1 a2 a3 a4 a5 a6 a7 a8 a9 aa ab ac ad ae af])` | `[04 3b e9 b6 9e d6 cb 49 84 00 08 39 cf 3b 6f 1c 95 e0 1d 84 b2 e2 e3 b3 3c 50 f6 bd 98 39 57 82 41 37 d4 b5 4b 54 56 f4 24 53 91 30 8b 42 cc bf]` | R-DERIVE, R-HASH | `python3 -I ../specs/rfc8448-tls-schedule.ref.py derive 48 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f "c hs traffic" 808182838485868788898a8b8c8d8e8f909192939495969798999a9b9c9d9e9fa0a1a2a3a4a5a6a7a8a9aaabacadaeaf` | a SHA-384 traffic secret |
| DERIVE-SHORT | `tlsDeriveSecret(32, [1d c8 26 e9 36 06 aa 6f dc 0a ad c1 2f 74 1b 01 04 6a a6 b9 9f 69 1e d2 21 a9 f0 ca 04 3f be], "c hs traffic", [86 0c 06 ed c0 78 58 ee 8e 78 f0 e7 42 8c 58 ed d6 b4 3f 2c a3 e6 e9 5f 02 ed 06 3c f0 e1 ca d8])` | `null` | R-WRONG-SECRET | `python3 -I ../specs/rfc8448-tls-schedule.ref.py derive 32 1dc826e93606aa6fdc0aadc12f741b01046aa6b99f691ed221a9f0ca043fbe "c hs traffic" 860c06edc07858ee8e78f0e7428c58edd6b43f2ca3e6e95f02ed063cf0e1cad8` | a secret of 31 bytes for SHA-256 |
| DERIVE-384-SHORT | `tlsDeriveSecret(48, [1d c8 26 e9 36 06 aa 6f dc 0a ad c1 2f 74 1b 01 04 6a a6 b9 9f 69 1e d2 21 a9 f0 ca 04 3f be ac], "c hs traffic", [80 81 82 83 84 85 86 87 88 89 8a 8b 8c 8d 8e 8f 90 91 92 93 94 95 96 97 98 99 9a 9b 9c 9d 9e 9f a0 a1 a2 a3 a4 a5 a6 a7 a8 a9 aa ab ac ad ae af])` | `null` | R-WRONG-SECRET | `python3 -I ../specs/rfc8448-tls-schedule.ref.py derive 48 1dc826e93606aa6fdc0aadc12f741b01046aa6b99f691ed221a9f0ca043fbeac "c hs traffic" 808182838485868788898a8b8c8d8e8f909192939495969798999a9b9c9d9e9fa0a1a2a3a4a5a6a7a8a9aaabacadaeaf` | a secret of 32 bytes for SHA-384 |
| PSK-S4 | `tlsPskEarlySecret(32, [4e cd 0e b6 ec 3b 4d 87 f5 d6 02 8f 92 2c a4 c5 85 1a 27 7f d4 13 11 c9 e6 2d 2c 94 92 e1 c4 f3])` | `[9b 21 88 e9 b2 fc 6d 64 d7 1d c3 29 90 0e 20 bb 41 91 50 00 f6 78 aa 83 9c bb 79 7c b7 d8 33 2c]` | R-PSK, R-EXTRACT | `python3 -I ../specs/rfc8448-tls-schedule.ref.py early 32 4ecd0eb6ec3b4d87f5d6028f922ca4c5851a277fd41311c9e62d2c9492e1c4f3` | Section 4's Early Secret, from the PSK of Section 3's ticket |
| PSK-384 | `tlsPskEarlySecret(48, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e 2f])` | `[36 07 32 e7 44 7a 7e 51 16 4e bc 69 6c 02 06 1e ad 7f 37 c9 46 91 c4 c8 30 c8 bb 5c cc 75 ad 69 aa 72 ba 3b c5 d8 11 24 86 c6 d0 c5 c6 b9 e0 be]` | R-PSK, R-EXTRACT | `python3 -I ../specs/rfc8448-tls-schedule.ref.py early 48 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f` | a SHA-384 Early Secret from a PSK |
| BINDER-S4 | `tlsBinderKey(32, [9b 21 88 e9 b2 fc 6d 64 d7 1d c3 29 90 0e 20 bb 41 91 50 00 f6 78 aa 83 9c bb 79 7c b7 d8 33 2c])` | `[69 fe 13 1a 3b ba d5 d6 3c 64 ee bc c3 0e 39 5b 9d 81 07 72 6a 13 d0 74 e3 89 db c8 a4 e4 72 56]` | R-BINDER, R-RES-BINDER | `python3 -I ../specs/rfc8448-tls-schedule.ref.py binder-key 32 9b2188e9b2fc6d64d71dc329900e20bb41915000f678aa839cbb797cb7d8332c` | Section 4's binder key |
| BINDER-384 | `tlsBinderKey(48, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e 2f])` | `[a6 f9 57 9b e0 15 a1 75 8b 22 70 fe a3 83 cb 56 03 82 82 c5 e2 6f b2 b7 6d da 37 dc 7b 02 03 6d e7 61 0e 5c f2 fb 55 6d f8 b8 17 e5 90 a6 e3 fa]` | R-BINDER, R-RES-BINDER | `python3 -I ../specs/rfc8448-tls-schedule.ref.py binder-key 48 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f` | a SHA-384 binder key |
| BINDER-SHORT | `tlsBinderKey(32, [9b 21 88 e9 b2 fc 6d 64 d7 1d c3 29 90 0e 20 bb 41 91 50 00 f6 78 aa 83 9c bb 79 7c b7 d8 33])` | `null` | R-WRONG-SECRET | `python3 -I ../specs/rfc8448-tls-schedule.ref.py binder-key 32 9b2188e9b2fc6d64d71dc329900e20bb41915000f678aa839cbb797cb7d833` | an Early Secret of 31 bytes |
| SALT-S3 | `tlsHandshakeSalt(32, secret (32 octets) = 33ad0a1c607ec03b09e6cd9893680ce210adf300aa1f2660e1b22e10f170f92a)` | `[6f 26 15 a1 08 c7 02 c5 67 8f 54 fc 9d ba b6 97 16 c0 76 18 9c 48 25 0c eb ea c3 57 6c 36 11 ba]` | R-DERIVED | `python3 -I ../specs/rfc8448-tls-schedule.ref.py salt 32 33ad0a1c607ec03b09e6cd9893680ce210adf300aa1f2660e1b22e10f170f92a` | Section 3's "derived" secret, spelled with tlsHandshakeSalt |
| SALT-S4 | `tlsHandshakeSalt(32, [9b 21 88 e9 b2 fc 6d 64 d7 1d c3 29 90 0e 20 bb 41 91 50 00 f6 78 aa 83 9c bb 79 7c b7 d8 33 2c])` | `[5f 17 90 bb d8 2c 5e 7d 37 6e d2 e1 e5 2f 8e 60 38 c9 34 6d b6 1b 43 be 9a 52 f7 7e f3 99 8e 80]` | R-DERIVED | `python3 -I ../specs/rfc8448-tls-schedule.ref.py salt 32 9b2188e9b2fc6d64d71dc329900e20bb41915000f678aa839cbb797cb7d8332c` | Section 4's "derived" secret |
| SALT-384 | `tlsHandshakeSalt(48, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e 2f])` | `[85 67 2c 80 16 2b 30 76 b4 a1 46 18 cb bf 66 e5 3d 55 d6 1c db 68 3a ba 9f 7c 48 d5 b6 5a 6a 3b 1c 9d 6c 26 38 ee d9 61 d9 f8 08 78 ec a9 fb 56]` | R-DERIVED | `python3 -I ../specs/rfc8448-tls-schedule.ref.py salt 48 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f` | the SHA-384 "derived" secret |
| SALT-SHORT | `tlsHandshakeSalt(32, [33 ad 0a 1c 60 7e c0 3b 09 e6 cd 98 93 68 0c e2 10 ad f3 00 aa 1f 26 60 e1 b2 2e 10 f1 70 f9])` | `null` | R-WRONG-SECRET | `python3 -I ../specs/rfc8448-tls-schedule.ref.py salt 32 33ad0a1c607ec03b09e6cd9893680ce210adf300aa1f2660e1b22e10f170f9` | an Early Secret of 31 bytes |
| HANDSHAKE-S3 | `tlsHandshakeSecret(32, secret (32 octets) = 33ad0a1c607ec03b09e6cd9893680ce210adf300aa1f2660e1b22e10f170f92a, [8b d4 05 4f b5 5b 9d 63 fd fb ac f9 f0 4b 9f 0d 35 e6 d6 3f 53 75 63 ef d4 62 72 90 0f 89 49 2d])` | `[1d c8 26 e9 36 06 aa 6f dc 0a ad c1 2f 74 1b 01 04 6a a6 b9 9f 69 1e d2 21 a9 f0 ca 04 3f be ac]` | R-HANDSHAKE, R-DERIVED | `python3 -I ../specs/rfc8448-tls-schedule.ref.py handshake 32 33ad0a1c607ec03b09e6cd9893680ce210adf300aa1f2660e1b22e10f170f92a 8bd4054fb55b9d63fdfbacf9f04b9f0d35e6d63f537563efd46272900f89492d` | Section 3's Handshake Secret |
| HANDSHAKE-S4 | `tlsHandshakeSecret(32, [9b 21 88 e9 b2 fc 6d 64 d7 1d c3 29 90 0e 20 bb 41 91 50 00 f6 78 aa 83 9c bb 79 7c b7 d8 33 2c], [f4 41 94 75 6f f9 ec 9d 25 18 06 35 d6 6e a6 82 4c 6a b3 bf 17 99 77 be 37 f7 23 57 0e 7c cb 2e])` | `[00 5c b1 12 fd 8e b4 cc c6 23 bb 88 a0 7c 64 b3 ed e1 60 53 63 fc 7d 0d f8 c7 ce 4f f0 fb 4a e6]` | R-HANDSHAKE, R-DERIVED | `python3 -I ../specs/rfc8448-tls-schedule.ref.py handshake 32 9b2188e9b2fc6d64d71dc329900e20bb41915000f678aa839cbb797cb7d8332c f44194756ff9ec9d25180635d66ea6824c6ab3bf179977be37f723570e7ccb2e` | Section 4's Handshake Secret |
| HANDSHAKE-384 | `tlsHandshakeSecret(48, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e 2f], [40 41 42 43 44 45 46 47 48 49 4a 4b 4c 4d 4e 4f 50 51 52 53 54 55 56 57 58 59 5a 5b 5c 5d 5e 5f])` | `[0d 7a 94 0b f8 5e e1 b4 51 2f 64 b7 7d 22 14 21 98 e8 b6 40 05 31 9b 47 c8 b6 ae a0 e8 d3 5e d2 a3 8e ee f3 b8 e1 66 ab 33 ff 9b fe 3c 5b 60 1e]` | R-HANDSHAKE, R-DERIVED | `python3 -I ../specs/rfc8448-tls-schedule.ref.py handshake 48 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f 404142434445464748494a4b4c4d4e4f505152535455565758595a5b5c5d5e5f` | a SHA-384 Handshake Secret |
| HANDSHAKE-SHORT | `tlsHandshakeSecret(32, [33 ad 0a 1c 60 7e c0 3b 09 e6 cd 98 93 68 0c e2 10 ad f3 00 aa 1f 26 60 e1 b2 2e 10 f1 70 f9], [8b d4 05 4f b5 5b 9d 63 fd fb ac f9 f0 4b 9f 0d 35 e6 d6 3f 53 75 63 ef d4 62 72 90 0f 89 49 2d])` | `null` | R-WRONG-SECRET | `python3 -I ../specs/rfc8448-tls-schedule.ref.py handshake 32 33ad0a1c607ec03b09e6cd9893680ce210adf300aa1f2660e1b22e10f170f9 8bd4054fb55b9d63fdfbacf9f04b9f0d35e6d63f537563efd46272900f89492d` | an Early Secret of 31 bytes |
| MASTER-S3 | `tlsMasterSecret(32, [1d c8 26 e9 36 06 aa 6f dc 0a ad c1 2f 74 1b 01 04 6a a6 b9 9f 69 1e d2 21 a9 f0 ca 04 3f be ac])` | `[18 df 06 84 3d 13 a0 8b f2 a4 49 84 4c 5f 8a 47 80 01 bc 4d 4c 62 79 84 d5 a4 1d a8 d0 40 29 19]` | R-MASTER, R-DERIVED, R-ZEROS | `python3 -I ../specs/rfc8448-tls-schedule.ref.py master 32 1dc826e93606aa6fdc0aadc12f741b01046aa6b99f691ed221a9f0ca043fbeac` | Section 3's Master Secret |
| MASTER-384 | `tlsMasterSecret(48, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e 2f])` | `[c6 a3 af 77 a9 2d 20 8a 3a 09 2d 22 0a 07 29 f5 36 5e 1e f3 2b 20 9b 47 2e 47 c1 10 8a 42 4c a7 32 41 62 1c 83 a0 20 3b 95 ef ed 2b 05 9a 63 a7]` | R-MASTER, R-DERIVED, R-ZEROS | `python3 -I ../specs/rfc8448-tls-schedule.ref.py master 48 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f` | a SHA-384 Master Secret |
| MASTER-SHORT | `tlsMasterSecret(32, [1d c8 26 e9 36 06 aa 6f dc 0a ad c1 2f 74 1b 01 04 6a a6 b9 9f 69 1e d2 21 a9 f0 ca 04 3f be])` | `null` | R-WRONG-SECRET | `python3 -I ../specs/rfc8448-tls-schedule.ref.py master 32 1dc826e93606aa6fdc0aadc12f741b01046aa6b99f691ed221a9f0ca043fbe` | a Handshake Secret of 31 bytes |
| RESUME-S3 | `tlsResumptionPsk(32, [7d f2 35 f2 03 1d 2a 05 12 87 d0 2b 02 41 b0 bf da f8 6c c8 56 23 1f 2d 5a ba 46 c4 34 ec 19 6c], [00 00])` | `[4e cd 0e b6 ec 3b 4d 87 f5 d6 02 8f 92 2c a4 c5 85 1a 27 7f d4 13 11 c9 e6 2d 2c 94 92 e1 c4 f3]` | R-RESUME | `python3 -I ../specs/rfc8448-tls-schedule.ref.py resumption 32 7df235f2031d2a051287d02b0241b0bfdaf86cc856231f2d5aba46c434ec196c 0000` | Section 3's resumption PSK, from its ticket nonce |
| RESUME-384 | `tlsResumptionPsk(48, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e 2f], [01])` | `[7d 09 46 e6 ae 7b ae 56 55 5d ca 7c 6d d4 b6 24 09 cc 69 22 b0 b8 8e 0e 27 72 59 75 13 0e 34 79 0b fa 84 62 d0 83 6b ed 88 96 50 78 16 8c f0 7e]` | R-RESUME | `python3 -I ../specs/rfc8448-tls-schedule.ref.py resumption 48 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f 01` | a SHA-384 resumption PSK |
| RESUME-NONE | `tlsResumptionPsk(32, [7d f2 35 f2 03 1d 2a 05 12 87 d0 2b 02 41 b0 bf da f8 6c c8 56 23 1f 2d 5a ba 46 c4 34 ec 19 6c], [])` | `[3e 33 05 42 11 9f 22 12 2a 71 8d be 7a 4c db 8f 78 ac 29 4d 54 96 37 82 db 41 8c a8 3e e1 4f 7e]` | R-RESUME, R-NONCE | `python3 -I ../specs/rfc8448-tls-schedule.ref.py resumption 32 7df235f2031d2a051287d02b0241b0bfdaf86cc856231f2d5aba46c434ec196c ""` | an empty nonce |
| RESUME-255 | `tlsResumptionPsk(32, [7d f2 35 f2 03 1d 2a 05 12 87 d0 2b 02 41 b0 bf da f8 6c c8 56 23 1f 2d 5a ba 46 c4 34 ec 19 6c], [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e 2f 30 31 32 33 34 35 36 37 38 39 3a 3b 3c 3d 3e 3f 40 41 42 43 44 45 46 47 48 49 4a 4b 4c 4d 4e 4f 50 51 52 53 54 55 56 57 58 59 5a 5b 5c 5d 5e 5f 60 61 62 63 64 65 66 67 68 69 6a 6b 6c 6d 6e 6f 70 71 72 73 74 75 76 77 78 79 7a 7b 7c 7d 7e 7f 80 81 82 83 84 85 86 87 88 89 8a 8b 8c 8d 8e 8f 90 91 92 93 94 95 96 97 98 99 9a 9b 9c 9d 9e 9f a0 a1 a2 a3 a4 a5 a6 a7 a8 a9 aa ab ac ad ae af b0 b1 b2 b3 b4 b5 b6 b7 b8 b9 ba bb bc bd be bf c0 c1 c2 c3 c4 c5 c6 c7 c8 c9 ca cb cc cd ce cf d0 d1 d2 d3 d4 d5 d6 d7 d8 d9 da db dc dd de df e0 e1 e2 e3 e4 e5 e6 e7 e8 e9 ea eb ec ed ee ef f0 f1 f2 f3 f4 f5 f6 f7 f8 f9 fa fb fc fd fe])` | `[b6 89 4c e1 04 91 78 30 22 6e 77 59 7d 50 5d 5f 6e 9f 73 41 19 ca db 77 59 19 0a b6 65 c6 14 77]` | R-RESUME, R-NONCE | `python3 -I ../specs/rfc8448-tls-schedule.ref.py resumption 32 7df235f2031d2a051287d02b0241b0bfdaf86cc856231f2d5aba46c434ec196c 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f303132333435363738393a3b3c3d3e3f404142434445464748494a4b4c4d4e4f505152535455565758595a5b5c5d5e5f606162636465666768696a6b6c6d6e6f707172737475767778797a7b7c7d7e7f808182838485868788898a8b8c8d8e8f909192939495969798999a9b9c9d9e9fa0a1a2a3a4a5a6a7a8a9aaabacadaeafb0b1b2b3b4b5b6b7b8b9babbbcbdbebfc0c1c2c3c4c5c6c7c8c9cacbcccdcecfd0d1d2d3d4d5d6d7d8d9dadbdcdddedfe0e1e2e3e4e5e6e7e8e9eaebecedeeeff0f1f2f3f4f5f6f7f8f9fafbfcfdfe` | the longest nonce |
| RESUME-256 | `tlsResumptionPsk(32, [7d f2 35 f2 03 1d 2a 05 12 87 d0 2b 02 41 b0 bf da f8 6c c8 56 23 1f 2d 5a ba 46 c4 34 ec 19 6c], [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e 2f 30 31 32 33 34 35 36 37 38 39 3a 3b 3c 3d 3e 3f 40 41 42 43 44 45 46 47 48 49 4a 4b 4c 4d 4e 4f 50 51 52 53 54 55 56 57 58 59 5a 5b 5c 5d 5e 5f 60 61 62 63 64 65 66 67 68 69 6a 6b 6c 6d 6e 6f 70 71 72 73 74 75 76 77 78 79 7a 7b 7c 7d 7e 7f 80 81 82 83 84 85 86 87 88 89 8a 8b 8c 8d 8e 8f 90 91 92 93 94 95 96 97 98 99 9a 9b 9c 9d 9e 9f a0 a1 a2 a3 a4 a5 a6 a7 a8 a9 aa ab ac ad ae af b0 b1 b2 b3 b4 b5 b6 b7 b8 b9 ba bb bc bd be bf c0 c1 c2 c3 c4 c5 c6 c7 c8 c9 ca cb cc cd ce cf d0 d1 d2 d3 d4 d5 d6 d7 d8 d9 da db dc dd de df e0 e1 e2 e3 e4 e5 e6 e7 e8 e9 ea eb ec ed ee ef f0 f1 f2 f3 f4 f5 f6 f7 f8 f9 fa fb fc fd fe ff])` | `null` | R-NONCE, R-WRONG-NONCE | `python3 -I ../specs/rfc8448-tls-schedule.ref.py resumption 32 7df235f2031d2a051287d02b0241b0bfdaf86cc856231f2d5aba46c434ec196c 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f303132333435363738393a3b3c3d3e3f404142434445464748494a4b4c4d4e4f505152535455565758595a5b5c5d5e5f606162636465666768696a6b6c6d6e6f707172737475767778797a7b7c7d7e7f808182838485868788898a8b8c8d8e8f909192939495969798999a9b9c9d9e9fa0a1a2a3a4a5a6a7a8a9aaabacadaeafb0b1b2b3b4b5b6b7b8b9babbbcbdbebfc0c1c2c3c4c5c6c7c8c9cacbcccdcecfd0d1d2d3d4d5d6d7d8d9dadbdcdddedfe0e1e2e3e4e5e6e7e8e9eaebecedeeeff0f1f2f3f4f5f6f7f8f9fafbfcfdfeff` | a nonce one byte too long |
| RESUME-SHORT | `tlsResumptionPsk(32, [7d f2 35 f2 03 1d 2a 05 12 87 d0 2b 02 41 b0 bf da f8 6c c8 56 23 1f 2d 5a ba 46 c4 34 ec 19], [00 00])` | `null` | R-WRONG-SECRET | `python3 -I ../specs/rfc8448-tls-schedule.ref.py resumption 32 7df235f2031d2a051287d02b0241b0bfdaf86cc856231f2d5aba46c434ec19 0000` | a resumption master secret of 31 bytes |
| FINISHED-S3 | `tlsFinishedVerifyData(32, [b3 ed db 12 6e 06 7f 35 a7 80 b3 ab f4 5e 2d 8f 3b 1a 95 07 38 f5 2e 96 00 74 6a 0e 27 a5 5a 21], [96 08 10 2a 0f 1c cc 6d b6 25 0b 7b 7e 41 7b 1a 00 0e aa da 3d aa e4 77 7a 76 86 c9 ff 83 df 13])` | `[a8 ec 43 6d 67 76 34 ae 52 5a c1 fc eb e1 1a 03 9e c1 76 94 fa c6 e9 85 27 b6 42 f2 ed d5 ce 61]` | R-FINISHED-KEY, R-VERIFY-DATA | `python3 -I ../specs/rfc8448-tls-schedule.ref.py finished 32 b3eddb126e067f35a780b3abf45e2d8f3b1a950738f52e9600746a0e27a55a21 9608102a0f1ccc6db6250b7b7e417b1a000eaada3daae4777a7686c9ff83df13` | Section 3's client Finished |
| FINISHED-S4 | `tlsFinishedVerifyData(32, [69 fe 13 1a 3b ba d5 d6 3c 64 ee bc c3 0e 39 5b 9d 81 07 72 6a 13 d0 74 e3 89 db c8 a4 e4 72 56], [63 22 4b 2e 45 73 f2 d3 45 4c a8 4b 9d 00 9a 04 f6 be 9e 05 71 1a 83 96 47 3a ef a0 1e 92 4a 14])` | `[3a dd 4f b2 d8 fd f8 22 a0 ca 3c f7 67 8e f5 e8 8d ae 99 01 41 c5 92 4d 57 bb 6f a3 1b 9e 5f 9d]` | R-FINISHED-KEY, R-VERIFY-DATA, R-PSK-BINDER | `python3 -I ../specs/rfc8448-tls-schedule.ref.py finished 32 69fe131a3bbad5d63c64eebcc30e395b9d8107726a13d074e389dbc8a4e47256 63224b2e4573f2d3454ca84b9d009a04f6be9e05711a8396473aefa01e924a14` | Section 4's PSK binder: a Finished over the binder key |
| FINISHED-384 | `tlsFinishedVerifyData(48, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e 2f], [80 81 82 83 84 85 86 87 88 89 8a 8b 8c 8d 8e 8f 90 91 92 93 94 95 96 97 98 99 9a 9b 9c 9d 9e 9f a0 a1 a2 a3 a4 a5 a6 a7 a8 a9 aa ab ac ad ae af])` | `[d7 2b c9 a4 4b 4c 8b 62 00 ee 19 a1 70 3f 28 f1 67 6f 10 0c e3 f0 52 7d 64 8e 8c 31 a7 c3 8d ea 1c e4 1d 81 b5 6e 36 43 87 64 66 63 05 75 f6 bc]` | R-FINISHED-KEY, R-VERIFY-DATA | `python3 -I ../specs/rfc8448-tls-schedule.ref.py finished 48 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f 808182838485868788898a8b8c8d8e8f909192939495969798999a9b9c9d9e9fa0a1a2a3a4a5a6a7a8a9aaabacadaeaf` | a SHA-384 Finished |
| FINISHED-SHORT | `tlsFinishedVerifyData(32, [b3 ed db 12 6e 06 7f 35 a7 80 b3 ab f4 5e 2d 8f 3b 1a 95 07 38 f5 2e 96 00 74 6a 0e 27 a5 5a], [96 08 10 2a 0f 1c cc 6d b6 25 0b 7b 7e 41 7b 1a 00 0e aa da 3d aa e4 77 7a 76 86 c9 ff 83 df 13])` | `null` | R-WRONG-SECRET | `python3 -I ../specs/rfc8448-tls-schedule.ref.py finished 32 b3eddb126e067f35a780b3abf45e2d8f3b1a950738f52e9600746a0e27a55a 9608102a0f1ccc6db6250b7b7e417b1a000eaada3daae4777a7686c9ff83df13` | a base key of 31 bytes |
| KEY-S3-SHS | `tlsTrafficKey(4865, [b6 7b 7d 69 0c c1 6c 4e 75 e5 42 13 cb 2d 37 b4 e9 c9 12 bc de d9 10 5d 42 be fd 59 d3 91 ad 38])` | `[3f ce 51 60 09 c2 17 27 d0 f2 e4 e8 6e e4 03 bc]` | R-KEY | `python3 -I ../specs/rfc8448-tls-schedule.ref.py key 0x1301 b67b7d690cc16c4e75e54213cb2d37b4e9c912bcded9105d42befd59d391ad38` | Section 3's server handshake write key |
| IV-S3-SHS | `tlsTrafficIv(4865, [b6 7b 7d 69 0c c1 6c 4e 75 e5 42 13 cb 2d 37 b4 e9 c9 12 bc de d9 10 5d 42 be fd 59 d3 91 ad 38])` | `[5d 31 3e b2 67 12 76 ee 13 00 0b 30]` | R-IV | `python3 -I ../specs/rfc8448-tls-schedule.ref.py iv 0x1301 b67b7d690cc16c4e75e54213cb2d37b4e9c912bcded9105d42befd59d391ad38` | Section 3's server handshake write IV |
| KEY-S3-CHS | `tlsTrafficKey(4865, [b3 ed db 12 6e 06 7f 35 a7 80 b3 ab f4 5e 2d 8f 3b 1a 95 07 38 f5 2e 96 00 74 6a 0e 27 a5 5a 21])` | `[db fa a6 93 d1 76 2c 5b 66 6a f5 d9 50 25 8d 01]` | R-KEY | `python3 -I ../specs/rfc8448-tls-schedule.ref.py key 0x1301 b3eddb126e067f35a780b3abf45e2d8f3b1a950738f52e9600746a0e27a55a21` | Section 3's client handshake write key |
| IV-S3-CHS | `tlsTrafficIv(4865, [b3 ed db 12 6e 06 7f 35 a7 80 b3 ab f4 5e 2d 8f 3b 1a 95 07 38 f5 2e 96 00 74 6a 0e 27 a5 5a 21])` | `[5b d3 c7 1b 83 6e 0b 76 bb 73 26 5f]` | R-IV | `python3 -I ../specs/rfc8448-tls-schedule.ref.py iv 0x1301 b3eddb126e067f35a780b3abf45e2d8f3b1a950738f52e9600746a0e27a55a21` | Section 3's client handshake write IV |
| KEY-S3-SAP | `tlsTrafficKey(4865, [a1 1a f9 f0 55 31 f8 56 ad 47 11 6b 45 a9 50 32 82 04 b4 f4 4b fb 6b 3a 4b 4f 1f 3f cb 63 16 43])` | `[9f 02 28 3b 6c 9c 07 ef c2 6b b9 f2 ac 92 e3 56]` | R-KEY | `python3 -I ../specs/rfc8448-tls-schedule.ref.py key 0x1301 a11af9f05531f856ad47116b45a950328204b4f44bfb6b3a4b4f1f3fcb631643` | Section 3's server application write key |
| IV-S3-SAP | `tlsTrafficIv(4865, [a1 1a f9 f0 55 31 f8 56 ad 47 11 6b 45 a9 50 32 82 04 b4 f4 4b fb 6b 3a 4b 4f 1f 3f cb 63 16 43])` | `[cf 78 2b 88 dd 83 54 9a ad f1 e9 84]` | R-IV | `python3 -I ../specs/rfc8448-tls-schedule.ref.py iv 0x1301 a11af9f05531f856ad47116b45a950328204b4f44bfb6b3a4b4f1f3fcb631643` | Section 3's server application write IV |
| KEY-S3-CAP | `tlsTrafficKey(4865, [9e 40 64 6c e7 9a 7f 9d c0 5a f8 88 9b ce 65 52 87 5a fa 0b 06 df 00 87 f7 92 eb b7 c1 75 04 a5])` | `[17 42 2d da 59 6e d5 d9 ac d8 90 e3 c6 3f 50 51]` | R-KEY | `python3 -I ../specs/rfc8448-tls-schedule.ref.py key 0x1301 9e40646ce79a7f9dc05af8889bce6552875afa0b06df0087f792ebb7c17504a5` | Section 3's client application write key |
| IV-S3-CAP | `tlsTrafficIv(4865, [9e 40 64 6c e7 9a 7f 9d c0 5a f8 88 9b ce 65 52 87 5a fa 0b 06 df 00 87 f7 92 eb b7 c1 75 04 a5])` | `[5b 78 92 3d ee 08 57 90 33 e5 23 d9]` | R-IV | `python3 -I ../specs/rfc8448-tls-schedule.ref.py iv 0x1301 9e40646ce79a7f9dc05af8889bce6552875afa0b06df0087f792ebb7c17504a5` | Section 3's client application write IV |
| KEY-1302 | `tlsTrafficKey(4866, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e 2f])` | `[68 77 d0 22 f1 c6 1d 24 eb b7 48 7c 16 75 2d 9a 47 98 e4 04 31 c7 5b 39 32 0e 53 7c 90 e2 32 25]` | R-KEY, R-SUITE | `python3 -I ../specs/rfc8448-tls-schedule.ref.py key 0x1302 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f` | an AES-256-GCM key, with SHA-384 |
| IV-1302 | `tlsTrafficIv(4866, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e 2f])` | `[42 82 25 31 a0 fe 88 64 8f c0 9e 9f]` | R-IV, R-SUITE | `python3 -I ../specs/rfc8448-tls-schedule.ref.py iv 0x1302 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f` | an AES-256-GCM IV, with SHA-384 |
| KEY-1303 | `tlsTrafficKey(4867, [b6 7b 7d 69 0c c1 6c 4e 75 e5 42 13 cb 2d 37 b4 e9 c9 12 bc de d9 10 5d 42 be fd 59 d3 91 ad 38])` | `[ac 70 44 3f 7f e3 bd af 56 8b 1d cd b0 a7 f3 fe a0 98 bc a1 89 c3 45 5b a4 1f cd 9d 48 83 48 a4]` | R-KEY, R-SUITE | `python3 -I ../specs/rfc8448-tls-schedule.ref.py key 0x1303 b67b7d690cc16c4e75e54213cb2d37b4e9c912bcded9105d42befd59d391ad38` | a ChaCha20-Poly1305 key, with SHA-256 |
| IV-1303 | `tlsTrafficIv(4867, [b6 7b 7d 69 0c c1 6c 4e 75 e5 42 13 cb 2d 37 b4 e9 c9 12 bc de d9 10 5d 42 be fd 59 d3 91 ad 38])` | `[5d 31 3e b2 67 12 76 ee 13 00 0b 30]` | R-IV, R-SUITE | `python3 -I ../specs/rfc8448-tls-schedule.ref.py iv 0x1303 b67b7d690cc16c4e75e54213cb2d37b4e9c912bcded9105d42befd59d391ad38` | a ChaCha20-Poly1305 IV, with SHA-256 |
| KEY-SHORT | `tlsTrafficKey(4865, [b6 7b 7d 69 0c c1 6c 4e 75 e5 42 13 cb 2d 37 b4 e9 c9 12 bc de d9 10 5d 42 be fd 59 d3 91 ad])` | `null` | R-WRONG-SECRET | `python3 -I ../specs/rfc8448-tls-schedule.ref.py key 0x1301 b67b7d690cc16c4e75e54213cb2d37b4e9c912bcded9105d42befd59d391ad` | a traffic secret of 31 bytes for SHA-256 |
| KEY-1302-SHORT | `tlsTrafficKey(4866, [b6 7b 7d 69 0c c1 6c 4e 75 e5 42 13 cb 2d 37 b4 e9 c9 12 bc de d9 10 5d 42 be fd 59 d3 91 ad 38])` | `null` | R-WRONG-SECRET | `python3 -I ../specs/rfc8448-tls-schedule.ref.py key 0x1302 b67b7d690cc16c4e75e54213cb2d37b4e9c912bcded9105d42befd59d391ad38` | a traffic secret of 32 bytes for SHA-384 |
| IV-SHORT | `tlsTrafficIv(4865, [b6 7b 7d 69 0c c1 6c 4e 75 e5 42 13 cb 2d 37 b4 e9 c9 12 bc de d9 10 5d 42 be fd 59 d3 91 ad])` | `null` | R-WRONG-SECRET | `python3 -I ../specs/rfc8448-tls-schedule.ref.py iv 0x1301 b67b7d690cc16c4e75e54213cb2d37b4e9c912bcded9105d42befd59d391ad` | a traffic secret of 31 bytes for SHA-256 |
| IV-1302-SHORT | `tlsTrafficIv(4866, [b6 7b 7d 69 0c c1 6c 4e 75 e5 42 13 cb 2d 37 b4 e9 c9 12 bc de d9 10 5d 42 be fd 59 d3 91 ad 38])` | `null` | R-WRONG-SECRET | `python3 -I ../specs/rfc8448-tls-schedule.ref.py iv 0x1302 b67b7d690cc16c4e75e54213cb2d37b4e9c912bcded9105d42befd59d391ad38` | a traffic secret of 32 bytes for SHA-384 |
| KEY-1304 | `tlsTrafficKey(4868, [b6 7b 7d 69 0c c1 6c 4e 75 e5 42 13 cb 2d 37 b4 e9 c9 12 bc de d9 10 5d 42 be fd 59 d3 91 ad 38])` | `[]` | R-WRONG-SUITE | `python3 -I ../specs/rfc8448-tls-schedule.ref.py key 0x1304 b67b7d690cc16c4e75e54213cb2d37b4e9c912bcded9105d42befd59d391ad38` | no key for 0x1304, a suite the module does not offer |
| IV-1304 | `tlsTrafficIv(4868, [b6 7b 7d 69 0c c1 6c 4e 75 e5 42 13 cb 2d 37 b4 e9 c9 12 bc de d9 10 5d 42 be fd 59 d3 91 ad 38])` | `[]` | R-WRONG-SUITE | `python3 -I ../specs/rfc8448-tls-schedule.ref.py iv 0x1304 b67b7d690cc16c4e75e54213cb2d37b4e9c912bcded9105d42befd59d391ad38` | no IV for 0x1304, a suite the module does not offer |
| HASHLEN-1301 | `tlsSuiteHashLength(4865)` | `32` | R-SUITE, R-HASH | `python3 -I ../specs/rfc8448-tls-schedule.ref.py hash-length 0x1301` | the hash length of 0x1301 |
| KEYLEN-1301 | `tlsSuiteKeyLength(4865)` | `16` | R-SUITE | `python3 -I ../specs/rfc8448-tls-schedule.ref.py key-length 0x1301` | the key length of 0x1301 |
| HASHLEN-1302 | `tlsSuiteHashLength(4866)` | `48` | R-SUITE, R-HASH | `python3 -I ../specs/rfc8448-tls-schedule.ref.py hash-length 0x1302` | the hash length of 0x1302 |
| KEYLEN-1302 | `tlsSuiteKeyLength(4866)` | `32` | R-SUITE | `python3 -I ../specs/rfc8448-tls-schedule.ref.py key-length 0x1302` | the key length of 0x1302 |
| HASHLEN-1303 | `tlsSuiteHashLength(4867)` | `32` | R-SUITE, R-HASH | `python3 -I ../specs/rfc8448-tls-schedule.ref.py hash-length 0x1303` | the hash length of 0x1303 |
| KEYLEN-1303 | `tlsSuiteKeyLength(4867)` | `32` | R-SUITE | `python3 -I ../specs/rfc8448-tls-schedule.ref.py key-length 0x1303` | the key length of 0x1303 |
| HASHLEN-1304 | `tlsSuiteHashLength(4868)` | `0` | R-WRONG-SUITE | `python3 -I ../specs/rfc8448-tls-schedule.ref.py hash-length 0x1304` | no hash length for 0x1304 |
| KEYLEN-1304 | `tlsSuiteKeyLength(4868)` | `0` | R-WRONG-SUITE | `python3 -I ../specs/rfc8448-tls-schedule.ref.py key-length 0x1304` | no key length for 0x1304 |
