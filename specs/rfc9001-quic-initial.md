---
title: "nish/net/quic-packet — QUIC key update, sealing and Retry integrity"
abbrev: nish/net/quic-packet
docname: draft-rfc9001-quic-initial-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-30
author:
  - name: Nish Authors
    org: nish
normative:
  RFC9000:
  RFC9001:
--- abstract

Status: proposed. Module: std/net/quic-packet.ts (nish/net/quic-packet). What
RFC 9001 asks of the module once the keys exist: the secret of a key update,
the packet AEAD\_CHACHA20\_POLY1305 protects, and the integrity tag of a Retry
packet, held to Appendices A.4 and A.5. The Initial secrets and keys of
Appendix A.1 are not covered; Out of Scope says why.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

RFC 9001 Appendix A.5 prints a ChaCha20-Poly1305 packet with the secret, key,
IV and header protection key behind it, and the secret a key update makes from
that one. Appendix A.4 prints the Retry packet that answers Appendix A.2's
Initial. The rows below are those values, with other lengths, suites and header
forms beside them, and the arguments each function refuses.

Appendix A.1's secrets, keys, IVs and header protection keys are printed for
the Destination Connection ID 0x8394c8f03e515708. No row below holds them:
quicInitialSecrets and quicKeys answer classes the contract cannot read, as Out
of Scope records.

# Interface

~~~ ts-interface
// module: nish/net/quic-packet
export const quicKeyUpdateSecret = (aead: i32, trafficSecret: Secret<u8[]>): Secret<u8[]> | null
export const quicSealPacket = (keys: QuicKeys /* make new QuicKeys(aead: i32, key: u8[], iv: u8[], hp: u8[]) */, header: u8[], packetNumber: i64, payload: u8[]): u8[] | null
export const quicRetryIntegrityTag = (odcid: u8[], retryWithoutTag: u8[]): u8[] | null
export const quicRetryPacket = (dcid: u8[], scid: u8[], token: u8[], odcid: u8[], unused: i32): u8[] | null
export const quicRetryVerify = (odcid: u8[], datagram: u8[], header: QuicHeader /* make quicParseHeader(parsed: u8[], at: i32, shortDcidLength: i32) */): boolean
~~~

aead is 1 for AEAD\_AES\_128\_GCM, 2 for AEAD\_AES\_256\_GCM and 3 for
AEAD\_CHACHA20\_POLY1305. A quicSealPacket row gives the key, IV and header
protection key themselves, which the module takes only for
AEAD\_CHACHA20\_POLY1305: the AES suites need the expanded keys the
quicKeys functions make.
header is the unprotected header, its packet number included. A
quicRetryVerify row gives the datagram twice, once to verify and once to parse.

quicSealPacket finds a long header's Length as quicLongHeader writes it, in the
two bytes before the packet number; the rows refuse one header that writes it in
one byte and one that uses four. It reads a variable-length integer there, and
does not check that the integer ends where the packet number starts, nor the
fields before it, so a header whose bytes at that place happen to count right
is sealed as it is; no row covers one.
quicRetryVerify answers for the integrity tag alone, so the client that calls
it still has to discard a Retry whose token is empty.

# Key Update

> The endpoint creates a new write secret from the existing write secret as performed in Section 7.2 of [TLS13].
> {{Section 6.1 of RFC9001}}
{: #R-KU gi="blockquote"}

> This uses the KDF function provided by TLS with a label of "quic ku".
> {{Section 6.1 of RFC9001}}
{: #R-KU-LABEL gi="blockquote"}

# Packet Protection

> The exclusive OR of the padded packet number and the IV forms the AEAD nonce.
> {{Section 5.3 of RFC9001}}
{: #R-NONCE-XOR gi="blockquote"}

> The associated data, A, for the AEAD is the contents of the QUIC header, starting from the first byte of either the short or long header, up to and including the unprotected packet number.
> {{Section 5.3 of RFC9001}}
{: #R-AAD gi="blockquote"}

> The output of this algorithm is a 5-byte mask that is applied to the protected header fields using exclusive OR.
> {{Section 5.4.1 of RFC9001}}
{: #R-MASK gi="blockquote"}

> The four least significant bits of the first byte are protected for packets with long headers;
> {{Section 5.4 of RFC9001}}
{: #R-LONG-BITS gi="blockquote"}

> the five least significant bits of the first byte are protected for packets with short headers.
> {{Section 5.4 of RFC9001}}
{: #R-SHORT-BITS gi="blockquote"}

> The sample of ciphertext is taken starting from an offset of 4 bytes after the start of the Packet Number field.
> {{Section 5.4.2 of RFC9001}}
{: #R-SAMPLE gi="blockquote"}

> To ensure that sufficient data is available for sampling, packets are padded so that the combined lengths of the encoded packet number and protected payload is at least 4 bytes longer than the sample required for header protection.
> {{Section 5.4.2 of RFC9001}}
{: #R-SAMPLE-ROOM gi="blockquote"}

> The first 4 bytes of the sampled ciphertext are the block counter.
> {{Section 5.4.4 of RFC9001}}
{: #R-COUNTER gi="blockquote"}

> The remaining 12 bytes are used as the nonce.
> {{Section 5.4.4 of RFC9001}}
{: #R-CC-NONCE gi="blockquote"}

> The encryption mask is produced by invoking ChaCha20 to protect 5 zero bytes.
> {{Section 5.4.4 of RFC9001}}
{: #R-CHACHA gi="blockquote"}

# Retry Packet Integrity

> The Retry Integrity Tag is a 128-bit field that is computed as the output of AEAD_AES_128_GCM [AEAD] used with the following inputs:
> {{Section 5.8 of RFC9001}}
{: #R-TAG gi="blockquote"}

> The secret key, K, is 128 bits equal to 0xbe0c690b9f66575a1d766b54e368c84e.
> {{Section 5.8 of RFC9001}}
{: #R-KEY gi="blockquote"}

> The nonce, N, is 96 bits equal to 0x461599d35d632bf2239825bb.
> {{Section 5.8 of RFC9001}}
{: #R-NONCE gi="blockquote"}

> The plaintext, P, is empty.
> {{Section 5.8 of RFC9001}}
{: #R-PLAINTEXT gi="blockquote"}

> It is computed by taking the transmitted Retry packet, removing the Retry Integrity Tag, and prepending the two following fields:
> {{Section 5.8 of RFC9001}}
{: #R-PSEUDO gi="blockquote"}

> The ODCID Length field contains the length in bytes of the Original Destination Connection ID field that follows it, encoded as an 8-bit unsigned integer.
> {{Section 5.8 of RFC9001}}
{: #R-ODCID-LENGTH gi="blockquote"}

# Retry Packets

> As shown in Figure 18, a Retry packet uses a long packet header with a type value of 0x03.
> {{Section 17.2.5 of RFC9000}}
{: #R-RETRY gi="blockquote"}

> The value in the Unused field is set to an arbitrary value by the server; a client MUST ignore these bits.
> {{Section 17.2.5 of RFC9000}}
{: #R-UNUSED gi="blockquote"}

> Clients MUST discard Retry packets that have a Retry Integrity Tag that cannot be validated; see Section 5.8 of [QUIC-TLS].
> {{Section 17.2.5.2 of RFC9000}}
{: #R-VALIDATE gi="blockquote"}

> A client MUST discard a Retry packet with a zero-length Retry Token field.
> {{Section 17.2.5.2 of RFC9000}}
{: #R-NO-TOKEN gi="blockquote"}

# Arguments Refused {#refused}

quicKeyUpdateSecret MUST return null for an aead that is not 1, 2 or 3, and for a secret that is not as long as the hash of its AEAD: 48 bytes for 2, 32 for the others.
{: #R-WRONG-SECRET}

quicSealPacket MUST return null when the packet number is negative or over 2^62 - 1, when the header does not end with its low bytes, when the header is too short for its packet number length, when the variable-length integer that starts two bytes before a long header's packet number does not count the packet number, payload and tag, and when the packet number and payload are under 4 bytes together.
{: #R-WRONG-SEAL}

quicSealPacket MUST return null for an aead that is not 1, 2 or 3, for a key or header protection key that is not as long as its AEAD's key, for an IV that is not 12 bytes, and for an AES suite's keys that hold no expanded key schedules.
{: #R-WRONG-KEYS}

quicRetryIntegrityTag and quicRetryPacket MUST return null for a connection ID over 20 bytes, and quicRetryPacket for an empty token and for an unused value outside 0 to 15.
{: #R-WRONG-RETRY}

quicRetryVerify MUST return false for a datagram that does not parse as a Retry packet, and for an odcid over 20 bytes.
{: #R-NOT-RETRY}

# Out of Scope

Out of scope: quicInitialSecrets, the two Initial secrets of a Destination Connection ID; it answers a QuicInitialSecrets, whose secrets are the fields client and server, and vector 0.8.1 reads a class result back only through a method or an exported function that takes the class. It refuses `/* project .client: u8[] */` ("in /* project */, expected `(`, got `:`") and `/* project .client(): u8[] */` ("quicInitialSecrets is read back by .client, but nish/net/quic-packet exports no class QuicInitialSecrets with that method"); the missing form is amritk/vector#307. tests/link/net_quic_packet holds quicInitialSecrets to Appendix A.1

Out of scope: quicInitialSecretsInto, quicInitialSecrets into two caller buffers through an HkdfScratch; it writes two arrays and answers a boolean, and vector 0.8.1 (amritk/vector#290) refuses two buffers ("a function has at most one `/* out CAP */` buffer") and, with one, the boolean ("declare `u8[]` or `u8[] | null`, not `boolean`"). tests/link/net_quic_memory compares it with quicInitialSecrets, which tests/link/net_quic_packet holds to Appendix A.1

Out of scope: quicKeysInto, quicKeys over a plain secret through an HkdfScratch; vector 0.8.1 refuses `/* make new HkdfScratch() */` ("nish/net/quic-packet exports no class HkdfScratch with a constructor"). tests/link/net_quic_memory compares it with quicKeys, which tests/link/net_quic_packet holds to Appendix A.1

Out of scope: quicKeys, the AEAD key, IV and header protection key of a traffic secret, which Appendix A.1 prints for both Initial secrets; it answers a QuicKeys and takes a Secret, and vector 0.8.1 refuses to emit a test for the pair ("quicKeys: a class argument or result beside a Secret or a window is not emitted yet"), which is amritk/vector#287. tests/link/net_quic_packet holds quicKeys to Appendices A.1 and A.5

Out of scope: QuicHeader, a class, whose fields a Call row reads only through a method or a function that takes it

Out of scope: QuicKeys, a class, whose fields a Call row reads only through a method or a function that takes it

Out of scope: QuicInitialSecrets, a class, whose fields a Call row reads only through a method or a function that takes it

Out of scope: QuicPacket, a class, whose fields a Call row reads only through a method or a function that takes it

Out of scope: QuicKeysSlot, a class, whose fields a Call row reads only through a method or a function that takes it

Out of scope: quicVarintSize, a function of RFC 9000's variable-length integers, whose contract is rfc9000-quic-varint

Out of scope: quicVarintPut, a function of RFC 9000's variable-length integers, whose contract is rfc9000-quic-varint

Out of scope: quicPacketGrow, a helper that grows an output array and protects nothing

Out of scope: quicVarintPushSized, a function of RFC 9000's variable-length integers, whose contract is rfc9000-quic-varint

Out of scope: quicVarintPush, a function of RFC 9000's variable-length integers, whose contract is rfc9000-quic-varint

Out of scope: quicVarintLength, a function of RFC 9000's variable-length integers, whose contract is rfc9000-quic-varint

Out of scope: quicVarintRead, a function of RFC 9000's variable-length integers, whose contract is rfc9000-quic-varint

Out of scope: quicPacketNumberLength, RFC 9000 Appendix A.2's choice of a length to send, held by tests/link/net_quic_packet

Out of scope: quicPacketNumberDecode, a function of RFC 9000's packet numbers, whose contract is rfc9000-quic-varint

Out of scope: quicPacketCopy, a helper that copies bytes and protects nothing

Out of scope: quicLongHeaderSize, part of reading or writing a packet header, which is RFC 9000's, held by tests/link/net_quic_packet

Out of scope: quicPutLongHeader, part of reading or writing a packet header, which is RFC 9000's, held by tests/link/net_quic_packet

Out of scope: quicLongHeader, part of reading or writing a packet header, which is RFC 9000's, held by tests/link/net_quic_packet

Out of scope: quicPutShortHeader, part of reading or writing a packet header, which is RFC 9000's, held by tests/link/net_quic_packet

Out of scope: quicShortHeader, part of reading or writing a packet header, which is RFC 9000's, held by tests/link/net_quic_packet

Out of scope: quicParseHeaderInto, part of reading or writing a packet header, which is RFC 9000's, held by tests/link/net_quic_packet

Out of scope: quicParseHeader, the header the quicRetryVerify rows are given, which RFC 9000 defines, held by tests/link/net_quic_packet

Out of scope: quicKeysUpdate, the next key phase's keys as a QuicKeys, held by tests/link/net_quic_packet

Out of scope: quicKeysWipe, it clears a slot and answers nothing, held by tests/link/net_quic_wipes

Out of scope: quicKeysUpdateInto, quicKeysUpdate through an HkdfScratch, held by tests/link/net_quic_memory

Out of scope: quicKeyUpdateSecretInto, quicKeyUpdateSecret through an HkdfScratch, held by tests/link/net_quic_memory

Out of scope: quicKeysHeldInto, quicKeysInto over a held key; it answers a QuicKeys and takes a Secret, which vector 0.8.1 refuses to emit a test for as it does for quicKeys (amritk/vector#287); held by tests/link/crypto_held_derive

Out of scope: quicKeyUpdateSecretHeldInto, quicKeyUpdateSecretInto over a held key, held by tests/link/crypto_held_derive

Out of scope: quicSealInPlace, quicSealPacket in the caller's buffer, which answers a length and not the packet. tests/link/net_quic_packet seals Appendix A.2 with it and holds two of its refusals, no room for the tag and a packet number the header does not carry. Neither that test nor a row here holds the refusals that only a buffer larger than the packet reaches, such as a packet number and payload under 4 bytes together

Out of scope: quicUnprotectHeader, the opening side, which answers through a class; held to Appendix A by tests/link/net_quic_packet

Out of scope: quicRemoveHeaderProtection, the opening side, which answers through a class; held to Appendix A by tests/link/net_quic_packet

Out of scope: quicDecryptPayload, the opening side, which answers through a class; held to Appendix A by tests/link/net_quic_packet

Out of scope: quicDecryptPacket, the opening side, which answers through a class; held to Appendix A by tests/link/net_quic_packet

Out of scope: quicOpenPacket, the opening side, which answers through a class; held to Appendix A by tests/link/net_quic_packet

# Test Vectors

KU-A5, SEAL-A5, TAG-A4, RETRY-A4 and VERIFY-A4 are RFC 9001's own values, from
Appendices A.4 and A.5. The appendices print a row's arguments and answer in
different forms and sections, so every Source is a command: a reference
written from RFC 9001 and RFC 9000 that shares no code with the module. The
other rows have no print in an RFC and take their answer from it.

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| KU-A5 | `quicKeyUpdateSecret(3, [9a c3 12 a7 f8 77 46 8e be 69 42 27 48 ad 00 a1 54 43 f1 82 03 a0 7d 60 60 f6 88 f3 0f 21 63 2b])` | `[12 23 50 47 55 03 6d 55 63 42 ee 93 61 d2 53 42 1a 82 6c 9e cd f3 c7 14 86 84 b3 6b 71 48 81 f9]` | R-KU, R-KU-LABEL | `python3 -I ../specs/rfc9001-quic-initial.ref.py ku 3 9ac312a7f877468ebe69422748ad00a15443f18203a07d6060f688f30f21632b` | RFC 9001 A.5: the secret "ku" |
| KU-AES128 | `quicKeyUpdateSecret(1, [9a c3 12 a7 f8 77 46 8e be 69 42 27 48 ad 00 a1 54 43 f1 82 03 a0 7d 60 60 f6 88 f3 0f 21 63 2b])` | `[12 23 50 47 55 03 6d 55 63 42 ee 93 61 d2 53 42 1a 82 6c 9e cd f3 c7 14 86 84 b3 6b 71 48 81 f9]` | R-KU, R-KU-LABEL | `python3 -I ../specs/rfc9001-quic-initial.ref.py ku 1 9ac312a7f877468ebe69422748ad00a15443f18203a07d6060f688f30f21632b` | the same secret under AEAD\_AES\_128\_GCM, whose hash is also SHA-256 |
| KU-AES256 | `quicKeyUpdateSecret(2, [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f 20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e 2f])` | `[d2 1f 52 42 77 39 0b a9 6b 86 48 4d 9c 68 7f 85 0f 1e 4d 1f 99 70 33 bb a0 60 51 12 91 79 a7 62 a9 40 67 d0 65 f3 f7 15 e8 3d 65 a7 bf 8c 79 b9]` | R-KU, R-KU-LABEL | `python3 -I ../specs/rfc9001-quic-initial.ref.py ku 2 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f202122232425262728292a2b2c2d2e2f` | AEAD\_AES\_256\_GCM, whose hash is SHA-384 |
| KU-SHORT | `quicKeyUpdateSecret(3, [9a c3 12 a7 f8 77 46 8e be 69 42 27 48 ad 00 a1 54 43 f1 82 03 a0 7d 60 60 f6 88 f3 0f 21 63])` | `null` | R-KU, R-WRONG-SECRET | `python3 -I ../specs/rfc9001-quic-initial.ref.py ku 3 9ac312a7f877468ebe69422748ad00a15443f18203a07d6060f688f30f2163` | a secret one byte under Hash.length is refused |
| KU-LONG | `quicKeyUpdateSecret(1, [9a c3 12 a7 f8 77 46 8e be 69 42 27 48 ad 00 a1 54 43 f1 82 03 a0 7d 60 60 f6 88 f3 0f 21 63 2b 00])` | `null` | R-KU, R-WRONG-SECRET | `python3 -I ../specs/rfc9001-quic-initial.ref.py ku 1 9ac312a7f877468ebe69422748ad00a15443f18203a07d6060f688f30f21632b00` | a secret one byte over Hash.length is refused |
| KU-AES256-32 | `quicKeyUpdateSecret(2, [9a c3 12 a7 f8 77 46 8e be 69 42 27 48 ad 00 a1 54 43 f1 82 03 a0 7d 60 60 f6 88 f3 0f 21 63 2b])` | `null` | R-KU, R-WRONG-SECRET | `python3 -I ../specs/rfc9001-quic-initial.ref.py ku 2 9ac312a7f877468ebe69422748ad00a15443f18203a07d6060f688f30f21632b` | a SHA-256 secret under a SHA-384 suite is refused |
| KU-AEAD-0 | `quicKeyUpdateSecret(0, [9a c3 12 a7 f8 77 46 8e be 69 42 27 48 ad 00 a1 54 43 f1 82 03 a0 7d 60 60 f6 88 f3 0f 21 63 2b])` | `null` | R-KU, R-WRONG-SECRET | `python3 -I ../specs/rfc9001-quic-initial.ref.py ku 0 9ac312a7f877468ebe69422748ad00a15443f18203a07d6060f688f30f21632b` | 0 names no AEAD |
| KU-AEAD-4 | `quicKeyUpdateSecret(4, [9a c3 12 a7 f8 77 46 8e be 69 42 27 48 ad 00 a1 54 43 f1 82 03 a0 7d 60 60 f6 88 f3 0f 21 63 2b])` | `null` | R-KU, R-WRONG-SECRET | `python3 -I ../specs/rfc9001-quic-initial.ref.py ku 4 9ac312a7f877468ebe69422748ad00a15443f18203a07d6060f688f30f21632b` | 4 names no AEAD here |
| TAG-A4 | `quicRetryIntegrityTag([83 94 c8 f0 3e 51 57 08], [ff 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e])` | `[04 a2 65 ba 2e ff 4d 82 90 58 fb 3f 0f 24 96 ba]` | R-TAG, R-KEY, R-NONCE, R-PLAINTEXT, R-PSEUDO, R-ODCID-LENGTH | `python3 -I ../specs/rfc9001-quic-initial.ref.py tag 8394c8f03e515708 ff000000010008f067a5502a4262b5746f6b656e` | RFC 9001 A.4: the tag |
| TAG-ODCID-0 | `quicRetryIntegrityTag([], [ff 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e])` | `[a2 bc 51 01 f9 1e d4 79 2a 6f e4 28 d7 ed 1d 80]` | R-TAG, R-KEY, R-NONCE, R-PLAINTEXT, R-PSEUDO, R-ODCID-LENGTH | `python3 -I ../specs/rfc9001-quic-initial.ref.py tag "" ff000000010008f067a5502a4262b5746f6b656e` | a zero-length ODCID still writes its length octet |
| TAG-ODCID-20 | `quicRetryIntegrityTag([00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13], [ff 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e])` | `[fb 80 a0 b4 5e 19 2b 3b 18 20 68 d6 9b 8d cd 98]` | R-TAG, R-KEY, R-NONCE, R-PLAINTEXT, R-PSEUDO, R-ODCID-LENGTH | `python3 -I ../specs/rfc9001-quic-initial.ref.py tag 000102030405060708090a0b0c0d0e0f10111213 ff000000010008f067a5502a4262b5746f6b656e` | an ODCID of 160 bits, the longest |
| TAG-ODCID-21 | `quicRetryIntegrityTag([00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14], [ff 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e])` | `null` | R-PSEUDO, R-WRONG-RETRY | `python3 -I ../specs/rfc9001-quic-initial.ref.py tag 000102030405060708090a0b0c0d0e0f1011121314 ff000000010008f067a5502a4262b5746f6b656e` | an ODCID one byte too long is refused |
| RETRY-A4 | `quicRetryPacket([], [f0 67 a5 50 2a 42 62 b5], [74 6f 6b 65 6e], [83 94 c8 f0 3e 51 57 08], 15)` | `[ff 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e 04 a2 65 ba 2e ff 4d 82 90 58 fb 3f 0f 24 96 ba]` | R-RETRY, R-UNUSED, R-TAG, R-PSEUDO | `python3 -I ../specs/rfc9001-quic-initial.ref.py retry "" f067a5502a4262b5 746f6b656e 8394c8f03e515708 15` | RFC 9001 A.4: the whole packet, whose token is "token" |
| RETRY-LONGEST | `quicRetryPacket([00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13], [20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e 2f 30 31 32 33], [40 41 42 43 44 45 46 47 48 49 4a 4b 4c 4d 4e 4f 50 51 52 53 54 55 56 57], [60 61 62 63 64 65 66 67 68 69 6a 6b 6c 6d 6e 6f 70 71 72 73], 0)` | `[f0 00 00 00 01 14 00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 20 21 22 23 24 25 26 27 28 29 2a 2b 2c 2d 2e 2f 30 31 32 33 40 41 42 43 44 45 46 47 48 49 4a 4b 4c 4d 4e 4f 50 51 52 53 54 55 56 57 5e 1a d9 8c 4c 87 3e 5c 71 df a5 0a c0 ca 74 d9]` | R-RETRY, R-UNUSED, R-TAG, R-PSEUDO | `python3 -I ../specs/rfc9001-quic-initial.ref.py retry 000102030405060708090a0b0c0d0e0f10111213 202122232425262728292a2b2c2d2e2f30313233 404142434445464748494a4b4c4d4e4f5051525354555657 606162636465666768696a6b6c6d6e6f70717273 0` | three connection IDs of 160 bits, and the Unused bits clear |
| RETRY-SCID-0 | `quicRetryPacket([f0 67 a5 50 2a 42 62 b5], [], [74 6f 6b 65 6e], [83 94 c8 f0 3e 51 57 08], 15)` | `[ff 00 00 00 01 08 f0 67 a5 50 2a 42 62 b5 00 74 6f 6b 65 6e 26 ae 0e 91 24 b3 b7 50 9b a2 b3 30 2b d0 8e bc]` | R-RETRY, R-UNUSED, R-TAG, R-PSEUDO | `python3 -I ../specs/rfc9001-quic-initial.ref.py retry f067a5502a4262b5 "" 746f6b656e 8394c8f03e515708 15` | a zero-length Source Connection ID |
| RETRY-DCID-21 | `quicRetryPacket([00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14], [f0 67 a5 50 2a 42 62 b5], [74 6f 6b 65 6e], [83 94 c8 f0 3e 51 57 08], 15)` | `null` | R-RETRY, R-WRONG-RETRY | `python3 -I ../specs/rfc9001-quic-initial.ref.py retry 000102030405060708090a0b0c0d0e0f1011121314 f067a5502a4262b5 746f6b656e 8394c8f03e515708 15` | a Destination Connection ID one byte too long |
| RETRY-SCID-21 | `quicRetryPacket([], [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14], [74 6f 6b 65 6e], [83 94 c8 f0 3e 51 57 08], 15)` | `null` | R-RETRY, R-WRONG-RETRY | `python3 -I ../specs/rfc9001-quic-initial.ref.py retry "" 000102030405060708090a0b0c0d0e0f1011121314 746f6b656e 8394c8f03e515708 15` | a Source Connection ID one byte too long |
| RETRY-ODCID-21 | `quicRetryPacket([], [f0 67 a5 50 2a 42 62 b5], [74 6f 6b 65 6e], [00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14], 15)` | `null` | R-RETRY, R-WRONG-RETRY | `python3 -I ../specs/rfc9001-quic-initial.ref.py retry "" f067a5502a4262b5 746f6b656e 000102030405060708090a0b0c0d0e0f1011121314 15` | an ODCID one byte too long |
| RETRY-NO-TOKEN | `quicRetryPacket([], [f0 67 a5 50 2a 42 62 b5], [], [83 94 c8 f0 3e 51 57 08], 15)` | `null` | R-NO-TOKEN, R-WRONG-RETRY | `python3 -I ../specs/rfc9001-quic-initial.ref.py retry "" f067a5502a4262b5 "" 8394c8f03e515708 15` | a packet every client must discard |
| RETRY-UNUSED-16 | `quicRetryPacket([], [f0 67 a5 50 2a 42 62 b5], [74 6f 6b 65 6e], [83 94 c8 f0 3e 51 57 08], 16)` | `null` | R-RETRY, R-WRONG-RETRY | `python3 -I ../specs/rfc9001-quic-initial.ref.py retry "" f067a5502a4262b5 746f6b656e 8394c8f03e515708 16` | a value over the four Unused bits |
| RETRY-UNUSED-NEG | `quicRetryPacket([], [f0 67 a5 50 2a 42 62 b5], [74 6f 6b 65 6e], [83 94 c8 f0 3e 51 57 08], -1)` | `null` | R-RETRY, R-WRONG-RETRY | `python3 -I ../specs/rfc9001-quic-initial.ref.py retry "" f067a5502a4262b5 746f6b656e 8394c8f03e515708 -1` | a negative value for the Unused bits |
| VERIFY-A4 | `quicRetryVerify([83 94 c8 f0 3e 51 57 08], [ff 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e 04 a2 65 ba 2e ff 4d 82 90 58 fb 3f 0f 24 96 ba], [ff 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e 04 a2 65 ba 2e ff 4d 82 90 58 fb 3f 0f 24 96 ba], 0, 0)` | `true` | R-VALIDATE, R-TAG, R-PSEUDO | `python3 -I ../specs/rfc9001-quic-initial.ref.py verify 8394c8f03e515708 ff000000010008f067a5502a4262b5746f6b656e04a265ba2eff4d829058fb3f0f2496ba` | RFC 9001 A.4: the packet as printed |
| VERIFY-UNUSED-0 | `quicRetryVerify([83 94 c8 f0 3e 51 57 08], [f0 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e 3e 1f 42 42 96 0d 20 f9 b1 3d 9f 4e 00 02 77 41], [f0 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e 3e 1f 42 42 96 0d 20 f9 b1 3d 9f 4e 00 02 77 41], 0, 0)` | `true` | R-VALIDATE, R-UNUSED, R-PSEUDO | `python3 -I ../specs/rfc9001-quic-initial.ref.py verify 8394c8f03e515708 f0000000010008f067a5502a4262b5746f6b656e3e1f4242960d20f9b13d9f4e00027741` | the same packet sent with the Unused bits clear, which a client ignores |
| VERIFY-ODCID | `quicRetryVerify([83 94 c8 f0 3e 51 57 09], [ff 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e 04 a2 65 ba 2e ff 4d 82 90 58 fb 3f 0f 24 96 ba], [ff 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e 04 a2 65 ba 2e ff 4d 82 90 58 fb 3f 0f 24 96 ba], 0, 0)` | `false` | R-VALIDATE | `python3 -I ../specs/rfc9001-quic-initial.ref.py verify 8394c8f03e515709 ff000000010008f067a5502a4262b5746f6b656e04a265ba2eff4d829058fb3f0f2496ba` | another connection's ODCID |
| VERIFY-ODCID-21 | `quicRetryVerify([00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14], [ff 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e 04 a2 65 ba 2e ff 4d 82 90 58 fb 3f 0f 24 96 ba], [ff 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e 04 a2 65 ba 2e ff 4d 82 90 58 fb 3f 0f 24 96 ba], 0, 0)` | `false` | R-VALIDATE, R-NOT-RETRY | `python3 -I ../specs/rfc9001-quic-initial.ref.py verify 000102030405060708090a0b0c0d0e0f1011121314 ff000000010008f067a5502a4262b5746f6b656e04a265ba2eff4d829058fb3f0f2496ba` | an ODCID too long to have been sent |
| VERIFY-TAG-FIRST | `quicRetryVerify([83 94 c8 f0 3e 51 57 08], [ff 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e 05 a2 65 ba 2e ff 4d 82 90 58 fb 3f 0f 24 96 ba], [ff 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e 05 a2 65 ba 2e ff 4d 82 90 58 fb 3f 0f 24 96 ba], 0, 0)` | `false` | R-VALIDATE | `python3 -I ../specs/rfc9001-quic-initial.ref.py verify 8394c8f03e515708 ff000000010008f067a5502a4262b5746f6b656e05a265ba2eff4d829058fb3f0f2496ba` | the tag's first byte altered |
| VERIFY-TAG-LAST | `quicRetryVerify([83 94 c8 f0 3e 51 57 08], [ff 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e 04 a2 65 ba 2e ff 4d 82 90 58 fb 3f 0f 24 96 bb], [ff 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e 04 a2 65 ba 2e ff 4d 82 90 58 fb 3f 0f 24 96 bb], 0, 0)` | `false` | R-VALIDATE | `python3 -I ../specs/rfc9001-quic-initial.ref.py verify 8394c8f03e515708 ff000000010008f067a5502a4262b5746f6b656e04a265ba2eff4d829058fb3f0f2496bb` | the tag's last byte altered |
| VERIFY-TOKEN | `quicRetryVerify([83 94 c8 f0 3e 51 57 08], [ff 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6f 04 a2 65 ba 2e ff 4d 82 90 58 fb 3f 0f 24 96 ba], [ff 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6f 04 a2 65 ba 2e ff 4d 82 90 58 fb 3f 0f 24 96 ba], 0, 0)` | `false` | R-VALIDATE | `python3 -I ../specs/rfc9001-quic-initial.ref.py verify 8394c8f03e515708 ff000000010008f067a5502a4262b5746f6b656f04a265ba2eff4d829058fb3f0f2496ba` | the token's last byte altered |
| VERIFY-FIRST-BYTE | `quicRetryVerify([83 94 c8 f0 3e 51 57 08], [fe 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e 04 a2 65 ba 2e ff 4d 82 90 58 fb 3f 0f 24 96 ba], [fe 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e 04 a2 65 ba 2e ff 4d 82 90 58 fb 3f 0f 24 96 ba], 0, 0)` | `false` | R-VALIDATE | `python3 -I ../specs/rfc9001-quic-initial.ref.py verify 8394c8f03e515708 fe000000010008f067a5502a4262b5746f6b656e04a265ba2eff4d829058fb3f0f2496ba` | one Unused bit altered after the tag was made |
| VERIFY-CUT | `quicRetryVerify([83 94 c8 f0 3e 51 57 08], [ff 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e 04 a2 65 ba 2e ff 4d 82 90 58 fb 3f 0f 24 96], [ff 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e 04 a2 65 ba 2e ff 4d 82 90 58 fb 3f 0f 24 96], 0, 0)` | `false` | R-VALIDATE | `python3 -I ../specs/rfc9001-quic-initial.ref.py verify 8394c8f03e515708 ff000000010008f067a5502a4262b5746f6b656e04a265ba2eff4d829058fb3f0f2496` | the last byte cut off |
| VERIFY-NO-TAG | `quicRetryVerify([83 94 c8 f0 3e 51 57 08], [ff 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 04 a2 65 ba 2e ff 4d 82 90 58 fb 3f 0f 24 96], [ff 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 04 a2 65 ba 2e ff 4d 82 90 58 fb 3f 0f 24 96], 0, 0)` | `false` | R-VALIDATE, R-NOT-RETRY | `python3 -I ../specs/rfc9001-quic-initial.ref.py verify 8394c8f03e515708 ff000000010008f067a5502a4262b504a265ba2eff4d829058fb3f0f2496` | fewer bytes than a tag after the connection IDs |
| VERIFY-NO-LENGTH | `quicRetryVerify([01], [e0 00 00 00 01 00 00], [e0 00 00 00 01 00 00], 0, 0)` | `false` | R-VALIDATE, R-NOT-RETRY | `python3 -I ../specs/rfc9001-quic-initial.ref.py verify 01 e0000000010000` | a Handshake header that ends where its Length should start |
| VERIFY-EMPTY | `quicRetryVerify([83 94 c8 f0 3e 51 57 08], [], [], 0, 0)` | `false` | R-VALIDATE, R-NOT-RETRY | `python3 -I ../specs/rfc9001-quic-initial.ref.py verify 8394c8f03e515708 ""` | an empty datagram |
| VERIFY-INITIAL | `quicRetryVerify([83 94 c8 f0 3e 51 57 08], [cf 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e d9 32 d6 92 f8 a1 76 a7 6b 1c 45 6f 3f 92 90 ca], [cf 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e d9 32 d6 92 f8 a1 76 a7 6b 1c 45 6f 3f 92 90 ca], 0, 0)` | `false` | R-VALIDATE, R-NOT-RETRY | `python3 -I ../specs/rfc9001-quic-initial.ref.py verify 8394c8f03e515708 cf000000010008f067a5502a4262b5746f6b656ed932d692f8a176a76b1c456f3f9290ca` | an Initial packet type, whose last 16 bytes are the tag a Retry of these bytes would carry |
| VERIFY-ZERO-RTT | `quicRetryVerify([83 94 c8 f0 3e 51 57 08], [df 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e 92 42 b8 75 4a 94 9f bb c2 20 2f 5f 2f ff 6d 1a], [df 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e 92 42 b8 75 4a 94 9f bb c2 20 2f 5f 2f ff 6d 1a], 0, 0)` | `false` | R-VALIDATE, R-NOT-RETRY | `python3 -I ../specs/rfc9001-quic-initial.ref.py verify 8394c8f03e515708 df000000010008f067a5502a4262b5746f6b656e9242b8754a949fbbc2202f5f2fff6d1a` | a 0-RTT packet type, likewise |
| VERIFY-FIXED-BIT | `quicRetryVerify([83 94 c8 f0 3e 51 57 08], [bf 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e eb 63 de 24 e6 28 e9 f0 34 a9 53 ff 4e 93 61 fb], [bf 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e eb 63 de 24 e6 28 e9 f0 34 a9 53 ff 4e 93 61 fb], 0, 0)` | `false` | R-VALIDATE, R-NOT-RETRY | `python3 -I ../specs/rfc9001-quic-initial.ref.py verify 8394c8f03e515708 bf000000010008f067a5502a4262b5746f6b656eeb63de24e628e9f034a953ff4e9361fb` | the Fixed Bit clear, with a tag made over it |
| VERIFY-VERSION | `quicRetryVerify([83 94 c8 f0 3e 51 57 08], [ff 00 00 00 02 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e 06 e8 7b 37 ad 26 46 b0 1d 3d 18 8d 50 90 dd 5f], [ff 00 00 00 02 00 08 f0 67 a5 50 2a 42 62 b5 74 6f 6b 65 6e 06 e8 7b 37 ad 26 46 b0 1d 3d 18 8d 50 90 dd 5f], 0, 0)` | `false` | R-VALIDATE, R-NOT-RETRY | `python3 -I ../specs/rfc9001-quic-initial.ref.py verify 8394c8f03e515708 ff000000020008f067a5502a4262b5746f6b656e06e87b37ad2646b01d3d188d5090dd5f` | another QUIC version, with a tag made over it |
| VERIFY-CID-21 | `quicRetryVerify([83 94 c8 f0 3e 51 57 08], [ff 00 00 00 01 15 00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 00 74 6f 6b 65 6e c2 04 dc bd 8e 43 26 4b a0 c2 af 7e 93 8b 80 b2], [ff 00 00 00 01 15 00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 00 74 6f 6b 65 6e c2 04 dc bd 8e 43 26 4b a0 c2 af 7e 93 8b 80 b2], 0, 0)` | `false` | R-VALIDATE, R-NOT-RETRY | `python3 -I ../specs/rfc9001-quic-initial.ref.py verify 8394c8f03e515708 ff0000000115000102030405060708090a0b0c0d0e0f101112131400746f6b656ec204dcbd8e43264ba0c2af7e938b80b2` | a Destination Connection ID of 21 bytes, with a tag made over it |
| VERIFY-NO-TOKEN | `quicRetryVerify([83 94 c8 f0 3e 51 57 08], [ff 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 33 8e a9 37 e4 d1 7e 49 54 5c 14 26 1e 0f b2 72], [ff 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 33 8e a9 37 e4 d1 7e 49 54 5c 14 26 1e 0f b2 72], 0, 0)` | `true` | R-VALIDATE, R-TAG, R-PSEUDO | `python3 -I ../specs/rfc9001-quic-initial.ref.py verify 8394c8f03e515708 ff000000010008f067a5502a4262b5338ea937e4d17e49545c14261e0fb272` | a zero-length Retry Token under a valid tag: the answer is for the tag alone |
| SEAL-A5 | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [42 00 bf f4], 654360564, [01])` | `[4c fe 41 89 65 5e 5c d5 5c 41 f6 90 80 57 5d 79 99 c2 5a 5b fb]` | R-NONCE-XOR, R-AAD, R-SAMPLE, R-MASK, R-SHORT-BITS, R-COUNTER, R-CC-NONCE, R-CHACHA | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 4200bff4 654360564 01` | RFC 9001 A.5: the protected packet |
| SEAL-LONG | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [e1 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 40 14 12 34], 4660, [01 00])` | `[e5 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 40 14 d7 2b a2 60 d7 9f 0d 42 88 96 0c 1e bf dc 05 44 70 90 d8 18]` | R-NONCE-XOR, R-AAD, R-SAMPLE, R-MASK, R-LONG-BITS, R-COUNTER, R-CC-NONCE, R-CHACHA | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 e1000000010008f067a5502a4262b540141234 4660 0100` | a long header, four of whose first byte's bits are masked |
| SEAL-LONG-BIT-4 | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [e1 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 40 14 12 34], 4660, [01 03])` | `[e1 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 40 14 31 73 a2 63 f7 40 76 c4 32 94 c9 a6 3d 83 61 b0 05 51 04 8d]` | R-NONCE-XOR, R-AAD, R-SAMPLE, R-MASK, R-LONG-BITS, R-COUNTER, R-CC-NONCE, R-CHACHA | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 e1000000010008f067a5502a4262b540141234 4660 0103` | a mask whose fifth bit is set, which a long header leaves alone |
| SEAL-LONG-256 | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [e1 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 41 12 12 34], 4660, [01 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00])` | `[ea 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 41 12 b6 f5 a2 60 a2 2b 38 b3 bf 49 8f 04 30 f5 dc 09 e7 96 a5 12 9c d6 30 fc 07 4b 35 0b 5d 12 d2 05 18 21 f8 f7 a2 0c 3f 49 0a 96 fe d4 5a d5 f4 44 a7 fc e2 15 f5 98 f6 10 11 de 4b 17 67 54 85 7c d9 6a 3e 77 30 aa d8 e4 00 c9 b9 a6 c3 73 6c 49 a9 84 54 78 7c a4 ae 8f b9 42 36 90 9a e5 3b 20 59 f8 8a e6 10 48 9d 5c 69 5c b9 41 66 ab c3 97 97 d8 c8 2e 8e cd 77 14 22 cc b1 76 d1 ad 09 db f7 80 36 57 c6 0c e7 24 35 74 71 c4 a2 47 3b f1 70 a0 51 02 09 a1 af 52 3b 57 00 b5 09 cb 64 5d 26 e6 64 59 17 0b d6 bd a4 67 68 44 e0 ff 5b c2 4a 0d 5e 35 0d 14 2d 90 95 6e 1f 61 7b e6 01 b3 ad 6d 95 fc 02 36 a0 b3 b4 6d eb 31 f3 59 55 a8 5c 85 93 50 58 ff e7 d8 c4 2d 10 d2 28 d6 35 77 63 06 8b e3 df 20 3e e0 05 2f 7c 80 b2 e8 fe 36 66 06 b4 72 1a 39 ea e8 16 a8 33 99 8d 1d e5 d9 45 0b 38 03 50 a0 b6 6a fb d8 68 95 e1 dd 4e bc 02 70]` | R-NONCE-XOR, R-AAD, R-SAMPLE, R-MASK, R-LONG-BITS, R-COUNTER, R-CC-NONCE, R-CHACHA | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 e1000000010008f067a5502a4262b541121234 4660 01000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000` | a Length over 255, whose two bytes both count |
| SEAL-PN-1 | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [40 07], 7, [01 00 00])` | `[54 1e ee 9c ee 2d ba f3 b6 a0 84 e5 8b 69 98 93 75 ce f6 be 45]` | R-NONCE-XOR, R-AAD, R-SAMPLE, R-MASK, R-SHORT-BITS, R-COUNTER, R-CC-NONCE, R-CHACHA | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 4007 7 010000` | a packet number of one byte, with the least payload it allows |
| SEAL-PN-4 | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [43 00 00 00 07], 7, [])` | `[5e 37 a6 3a 1e 5a d1 60 a9 51 27 fb 63 00 98 0f 54 5f 54 5b fc]` | R-NONCE-XOR, R-AAD, R-SAMPLE, R-MASK, R-SHORT-BITS, R-COUNTER, R-CC-NONCE, R-CHACHA | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 4300000007 7 ""` | a packet number of four bytes, which needs no payload |
| SEAL-PN-0 | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [40 00], 0, [01 00 00])` | `[41 72 42 12 51 44 a6 e3 56 7b 6b 9f 34 dd 46 24 ca 27 93 6d ae]` | R-NONCE-XOR, R-AAD, R-SAMPLE, R-MASK, R-SHORT-BITS, R-COUNTER, R-CC-NONCE, R-CHACHA | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 4000 0 010000` | packet number 0, the first of every packet number space |
| SEAL-PN-MAX | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [43 ff ff ff ff], 4611686018427387903, [01])` | `[53 aa cc 9a 7f 1b 5f 55 24 e3 dc c6 28 fa a7 f5 40 f2 ef 25 f9 d1]` | R-NONCE-XOR, R-AAD, R-SAMPLE, R-MASK, R-SHORT-BITS, R-COUNTER, R-CC-NONCE, R-CHACHA | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 43ffffffff 4611686018427387903 01` | the largest packet number, 2^62 - 1 |
| SEAL-PN-OVER | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [43 00 00 00 00], 4611686018427387904, [01])` | `null` | R-NONCE-XOR, R-WRONG-SEAL | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 4300000000 4611686018427387904 01` | a packet number of 63 bits is refused |
| SEAL-PN-NEG | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [43 ff ff ff ff], -1, [01])` | `null` | R-NONCE-XOR, R-WRONG-SEAL | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 43ffffffff -1 01` | a negative packet number is refused |
| SEAL-NO-SAMPLE | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [40 07], 7, [01 00])` | `null` | R-SAMPLE-ROOM, R-WRONG-SEAL | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 4007 7 0100` | a payload one byte too short to sample is refused |
| SEAL-PN-DIFFERS | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [42 00 bf f5], 654360564, [01])` | `null` | R-WRONG-SEAL | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 4200bff5 654360564 01` | a header carrying another packet number is refused |
| SEAL-LENGTH-DIFFERS | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [e1 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 40 15 12 34], 4660, [01 00])` | `null` | R-WRONG-SEAL | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 e1000000010008f067a5502a4262b540151234 4660 0100` | a Length that counts another payload is refused |
| SEAL-PN-HIGH-BYTE | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [42 01 bf f4], 654360564, [01])` | `null` | R-WRONG-SEAL | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 4201bff4 654360564 01` | a header whose packet number differs in its first byte is refused |
| SEAL-PN-MIDDLE-BYTE | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [42 00 be f4], 654360564, [01])` | `null` | R-WRONG-SEAL | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 4200bef4 654360564 01` | a header whose packet number differs in its second byte is refused |
| SEAL-NO-HEADER | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [], 7, [01 00 00])` | `null` | R-WRONG-SEAL | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 "" 7 010000` | an empty header is refused |
| SEAL-PN-ONLY | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [00], 0, [01 00 00])` | `null` | R-WRONG-SEAL | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 00 0 010000` | a header of one byte, too short for its packet number, is refused |
| SEAL-PN-FIRST | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [43 00 00 07], 1124073479, [01])` | `null` | R-WRONG-SEAL | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 43000007 1124073479 01` | a header that is all packet number is refused |
| SEAL-LENGTH-1 | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [e1 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 14 12 34], 4660, [01 00])` | `null` | R-WRONG-SEAL | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 e1000000010008f067a5502a4262b5141234 4660 0100` | a Length of one byte, so the two bytes before the packet number do not count the rest |
| SEAL-LENGTH-4 | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [e1 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 80 00 00 14 12 34], 4660, [01 00])` | `null` | R-WRONG-SEAL | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 e1000000010008f067a5502a4262b5800000141234 4660 0100` | a Length of four bytes, so the two bytes before the packet number do not count the rest |
| SEAL-LENGTH-RUNS-ON | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [e1 00 00 00 01 00 08 f0 67 a5 50 2a 42 62 b5 80 00 00 14], 20, [01 00])` | `null` | R-WRONG-SEAL | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 e1000000010008f067a5502a4262b580000014 20 0100` | a Length that would count the rest only by running on into the packet number |
| SEAL-LONG-NO-LENGTH | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [c0 07], 7, [01 00 00])` | `null` | R-WRONG-SEAL | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 c007 7 010000` | a long header with no room for a Length |
| SEAL-AEAD-0 | `quicSealPacket(0, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [40 07], 7, [01 00 00])` | `null` | R-WRONG-KEYS | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 0 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 4007 7 010000` | 0 names no AEAD |
| SEAL-AEAD-4 | `quicSealPacket(4, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [40 07], 7, [01 00 00])` | `null` | R-WRONG-KEYS | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 4 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 4007 7 010000` | 4 names no AEAD here |
| SEAL-AES128-BARE | `quicSealPacket(1, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b], [40 07], 7, [01 00 00])` | `null` | R-WRONG-KEYS | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 1 c6d98ff3441c3fe1b2182094f69caa2e e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b 4007 7 010000` | AEAD\_AES\_128\_GCM keys that were not expanded |
| SEAL-AES256-BARE | `quicSealPacket(2, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [40 07], 7, [01 00 00])` | `null` | R-WRONG-KEYS | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 2 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 4007 7 010000` | AEAD\_AES\_256\_GCM keys that were not expanded |
| SEAL-KEY-31 | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [40 07], 7, [01 00 00])` | `null` | R-WRONG-KEYS | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 4007 7 010000` | a key one byte short |
| SEAL-KEY-33 | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8 00], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [40 07], 7, [01 00 00])` | `null` | R-WRONG-KEYS | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c800 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 4007 7 010000` | a key one byte long |
| SEAL-IV-11 | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [40 07], 7, [01 00 00])` | `null` | R-WRONG-KEYS | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c1 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 4007 7 010000` | an IV one byte short |
| SEAL-IV-13 | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44 00], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4], [40 07], 7, [01 00 00])` | `null` | R-WRONG-KEYS | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c14400 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a4 4007 7 010000` | an IV one byte long |
| SEAL-HP-31 | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7], [40 07], 7, [01 00 00])` | `null` | R-WRONG-KEYS | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7 4007 7 010000` | a header protection key one byte short |
| SEAL-HP-33 | `quicSealPacket(3, [c6 d9 8f f3 44 1c 3f e1 b2 18 20 94 f6 9c aa 2e d4 b7 16 b6 54 88 96 0a 7a 98 49 79 fb 23 e1 c8], [e0 45 9b 34 74 bd d0 e4 4a 41 c1 44], [25 a2 82 b9 e8 2f 06 f2 1f 48 89 17 a4 fc 8f 1b 73 57 36 85 60 85 97 d0 ef cb 07 6b 0a b7 a7 a4 00], [40 07], 7, [01 00 00])` | `null` | R-WRONG-KEYS | `python3 -I ../specs/rfc9001-quic-initial.ref.py seal 3 c6d98ff3441c3fe1b2182094f69caa2ed4b716b65488960a7a984979fb23e1c8 e0459b3474bdd0e44a41c144 25a282b9e82f06f21f488917a4fc8f1b73573685608597d0efcb076b0ab7a7a400 4007 7 010000` | a header protection key one byte long |
