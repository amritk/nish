---
title: "nish/crypto/aes — QUIC header protection with AES"
abbrev: nish/crypto/aes
docname: draft-rfc9001-quic-aes-00
category: info
ipr: trust200902
submissiontype: independent
v: 3
date: 2026-12-17
author:
  - name: Nish Authors
    org: nish
normative:
  RFC9001:
--- abstract

Status: proposed. Module: std/crypto/aes.ts (nish/crypto/aes). What RFC 9001
asks of AES when QUIC protects a packet header under AEAD_AES_128_GCM or
AEAD_AES_256_GCM: the header protection mask of Section 5.4.3, the first five
bytes of AES-ECB over a 16-byte sample of the packet ciphertext.

--- middle

# Introduction

{::boilerplate bcp14-tagged}

RFC 9001 Appendices A.2 and A.3 protect the client's and the server's Initial
packets with AEAD_AES_128_GCM; each prints the sample taken from the packet
ciphertext and the mask that sample gives under the header protection key
Appendix A.1 derives. The vectors below are those two masks, an AES-256 one,
and two samples of the wrong length.

# Interface

~~~ ts-interface
// module: nish/crypto/aes
export const aesHeaderMask = (key: AesKey /* make aesKey(key: u8[]) */, sample: u8[]): u8[] | null
~~~

The key is the 16- or 32-byte header protection key, expanded by `aesKey`.

Out of scope: aesGcmSeal, the AEAD that protects the payload, which RFC 9001 takes from TLS and Appendix A prints only inside whole packets

Out of scope: aesGcmOpen, the AEAD's opening half, for the same reason

Out of scope: aesGcmSealInPlace, aesGcmSeal writing over its own plaintext, out of scope for the same reason; a vector states an answer, not what an argument becomes. tests/link/crypto_aes holds it to aesGcmSeal at every length up to past the widest block loop

# AES-Based Header Protection

> AEAD_AES_128_GCM and AEAD_AES_128_CCM use 128-bit AES in Electronic Codebook (ECB) mode.
> {{Section 5.4.3 of RFC9001}}
{: #R-AES128 gi="blockquote"}

> AEAD_AES_256_GCM uses 256-bit AES in ECB mode.
> {{Section 5.4.3 of RFC9001}}
{: #R-AES256 gi="blockquote"}

> This algorithm samples 16 bytes from the packet ciphertext.
> {{Section 5.4.3 of RFC9001}}
{: #R-SAMPLE gi="blockquote"}

> This value is used as the input to AES-ECB.
> {{Section 5.4.3 of RFC9001}}
{: #R-ECB gi="blockquote"}

> The output of this algorithm is a 5-byte mask that is applied to the protected header fields using exclusive OR.
> {{Section 5.4.1 of RFC9001}}
{: #R-FIVE gi="blockquote"}

# A Sample of Another Length {#wrong-sample}

aesHeaderMask MUST return null for a sample other than 16 bytes.
{: #R-SAMPLE-SIZE}

# Test Vectors

The first two rows are RFC 9001's own: the client's and the server's header
protection keys from Appendix A.1, and the samples and masks of Appendices
A.2 and A.3. Their Source is a command, the `cryptography` package's AES-ECB,
because a vector's arguments must all be printed in one section and the key
is printed in A.1, the sample and mask in A.2 or A.3. The AES-256 row is the
AES-256 example of FIPS 197 Appendix C.3, its first five bytes.

| Id | Call | Expected | Covers | Source | Title |
|----|------|----------|--------|--------|-------|
| A2-MASK | `aesHeaderMask([9f 50 44 9e 04 a0 e8 10 28 3a 1e 99 33 ad ed d2], [d1 b1 c9 8d d7 68 9f b8 ec 11 d2 42 b1 23 dc 9b])` | `[43 7b 9a ec 36]` | R-AES128, R-SAMPLE, R-ECB, R-FIVE | `python3 -I -c 'from cryptography.hazmat.primitives.ciphers import Cipher, algorithms as A, modes as M; print(Cipher(A.AES(bytes.fromhex("9f50449e04a0e810283a1e9933adedd2")), M.ECB()).encryptor().update(bytes.fromhex("d1b1c98dd7689fb8ec11d242b123dc9b"))[:5].hex())'` | RFC 9001 A.2: the client Initial's mask |
| A3-MASK | `aesHeaderMask([c2 06 b8 d9 b9 f0 f3 76 44 43 0b 49 0e ea a3 14], [2c d0 99 1c d2 5b 0a ac 40 6a 58 16 b6 39 41 00])` | `[2e c0 d8 35 6a]` | R-AES128, R-SAMPLE, R-ECB, R-FIVE | `python3 -I -c 'from cryptography.hazmat.primitives.ciphers import Cipher, algorithms as A, modes as M; print(Cipher(A.AES(bytes.fromhex("c206b8d9b9f0f37644430b490eeaa314")), M.ECB()).encryptor().update(bytes.fromhex("2cd0991cd25b0aac406a5816b6394100"))[:5].hex())'` | RFC 9001 A.3: the server Initial's mask |
| AES256-MASK | `aesHeaderMask([00 01 02 03 04 05 06 07 08 09 0a 0b 0c 0d 0e 0f 10 11 12 13 14 15 16 17 18 19 1a 1b 1c 1d 1e 1f], [00 11 22 33 44 55 66 77 88 99 aa bb cc dd ee ff])` | `[8e a2 b7 ca 51]` | R-AES256, R-SAMPLE, R-ECB, R-FIVE | `python3 -I -c 'from cryptography.hazmat.primitives.ciphers import Cipher, algorithms as A, modes as M; print(Cipher(A.AES(bytes(range(32))), M.ECB()).encryptor().update(bytes.fromhex("00112233445566778899aabbccddeeff"))[:5].hex())'` | an AES-256 header protection key |
| SAMPLE-15 | `aesHeaderMask([9f 50 44 9e 04 a0 e8 10 28 3a 1e 99 33 ad ed d2], [d1 b1 c9 8d d7 68 9f b8 ec 11 d2 42 b1 23 dc])` | `null` | R-SAMPLE, R-SAMPLE-SIZE | {{wrong-sample}} | a 15-byte sample is refused |
| SAMPLE-17 | `aesHeaderMask([9f 50 44 9e 04 a0 e8 10 28 3a 1e 99 33 ad ed d2], [d1 b1 c9 8d d7 68 9f b8 ec 11 d2 42 b1 23 dc 9b 00])` | `null` | R-SAMPLE, R-SAMPLE-SIZE | {{wrong-sample}} | a 17-byte sample is refused |
