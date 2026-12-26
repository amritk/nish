# WP75: TLS client reach — the opt-in TLS 1.2 profile

**Status: the profile is fixed here (S3); its PRF and record protection are
S4, and the handshake that uses them is S5.** Client certificates (S1) and
macOS Keychain roots (S2) are the package's other two stages; their contract
is their own code and guide page, not this note. Issue
[#4177](https://github.com/amritk/nish/issues/4177) tracks the package.

The TLS client behind `nish/net/fetch` speaks TLS 1.3 and nothing older. Some API servers still end TLS on a load
balancer that stops at 1.2, and no program built on this client can reach
one. This note says exactly which TLS 1.2 the client may speak, so that S4 and
S5 build one profile and a reviewer has a list to check them against.

## 1. The decision

**The owner decided to allow TLS 1.2 in the client, opt-in only.** It is an
exception to TLS-7 of [the TLS record](security/tls.md), which refuses
the older protocol on purpose, and it narrows that finding without closing it:

- S5 adds the option, `HttpOptions.minTlsVersion`, and it defaults to TLS 1.3.
  A program that does not set it sends the ClientHello it sends today and
  refuses every older version.
- A program that sets it to TLS 1.2 gets the profile in §2, and no other part
  of TLS 1.2. There is no option that widens it.
- The server stays TLS 1.3 only. TLS 1.1 and older stay refused everywhere.

## 2. The profile

| Area | Allowed | Refused |
| --- | --- | --- |
| Key exchange | ECDHE over x25519 or secp256r1, with a fresh key for each connection | RSA key transport, static ECDH, finite-field DHE, anonymous ECDH, PSK, any other curve, an explicitly described curve |
| Cipher suites | the six in §3 | CBC, RC4, NULL, export and every other suite |
| Server signatures (ServerKeyExchange, chain) | ECDSA with P-256 (or P-384, on the chain only), RSA-PSS, and RSA PKCS#1 v1.5, each with SHA-256 or stronger | SHA-1, MD5, DSA |
| Master secret | the extended master secret only (RFC 7627) | the RFC 5246 §8.1 master secret |
| Extensions the server must send | `extended_master_secret`; `renegotiation_info` with an empty `renegotiated_connection` (RFC 5746 §3.4) | a ServerHello without either; an extension the client did not offer |
| Renegotiation | none | a HelloRequest is ignored, and any other handshake message after Finished is a fatal alert |
| Resumption | none: the client keeps no session and sends no `session_ticket`. Its session id is the made-up one of RFC 8446 §D.4, which the TLS 1.3 offer sends for middleboxes | a TLS 1.2 ServerHello that echoes the session id, which would be a resumption (RFC 5246 §7.4.1.3): `illegal_parameter` |
| Compression | the null method only | any other method |
| Record protection | AEAD, §4 | MAC-then-encrypt and encrypt-then-MAC |

The client offers x25519 and secp256r1, and a server's own certificate must
respect that list (RFC 8422 §5.3). So P-384 is there for the signatures of the
authorities above it. A server whose own key is on P-384 may not choose an
`ECDHE_ECDSA` suite, and reaching one would need secp384r1 in the offer, which
is outside this profile.

PKCS#1 v1.5 is in the list because it is what most RSA servers sign a TLS 1.2
ServerKeyExchange with. TLS 1.3 forbids it there, and a TLS 1.3 handshake of
this client keeps refusing it.

The extended master secret is required because without it a master secret is
not bound to the handshake that made it: an attacker in the middle can give
two connections the same one (the triple handshake attack). RFC 7627 §5.2 lets
a client continue without the extension. This one does not.

### Versions and downgrade

TLS 1.3 is always offered first: `supported_versions` lists 0x0304, then
0x0303 only when the program opted in. A server picks TLS 1.2 by leaving
`supported_versions` out of its ServerHello and answering `legacy_version`
0x0303.

A TLS 1.3 server that is made to answer TLS 1.2 marks the last eight bytes of
its `server_random` with the sentinel of RFC 8446 §4.1.3. **The client refuses
the sentinel with `illegal_parameter` whether or not the program opted in.**
Because every ClientHello offers 1.3, a sentinel always means that both ends
speak 1.3 and something between them removed it. Opting in is for a server
that has no TLS 1.3, and such a server sends no sentinel.

| The ServerHello | Default | With TLS 1.2 allowed |
| --- | --- | --- |
| `supported_versions` names 0x0304 | TLS 1.3 | TLS 1.3 |
| no `supported_versions`, `legacy_version` 0x0303, no sentinel | `protocol_version` | the profile above |
| the same, with either sentinel | `illegal_parameter` | `illegal_parameter` |
| `legacy_version` below 0x0303 | `protocol_version` | `protocol_version` |

## 3. Suites

| Suite | Code point | PRF hash | Key | Fixed IV | Explicit nonce |
| --- | --- | --- | --- | --- | --- |
| `TLS_ECDHE_ECDSA_WITH_AES_128_GCM_SHA256` | 0xC02B | SHA-256 | 16 | 4 | 8 |
| `TLS_ECDHE_ECDSA_WITH_AES_256_GCM_SHA384` | 0xC02C | SHA-384 | 32 | 4 | 8 |
| `TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256` | 0xC02F | SHA-256 | 16 | 4 | 8 |
| `TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384` | 0xC030 | SHA-384 | 32 | 4 | 8 |
| `TLS_ECDHE_RSA_WITH_CHACHA20_POLY1305_SHA256` | 0xCCA8 | SHA-256 | 32 | 12 | 0 |
| `TLS_ECDHE_ECDSA_WITH_CHACHA20_POLY1305_SHA256` | 0xCCA9 | SHA-256 | 32 | 12 | 0 |

The suite fixes the certificate's key type, so an RSA certificate under an
`ECDHE_ECDSA` suite is refused, and the reverse.

## 4. Keys and records

`std/net/tls/prf12.ts` holds the key schedule and `std/net/tls/record12.ts`
the record protection. Neither knows about the handshake: S5 hands them the
premaster secret, the transcript hashes and the randoms.
The record of what was reviewed is [`security/tls12.md`](security/tls12.md).

- **PRF.** `P_hash` over HMAC with the suite's hash (RFC 5246 §5).
- **Master secret.** `PRF(pre_master_secret, "extended master secret",
  session_hash)`, 48 bytes, where the session hash covers ClientHello to
  ClientKeyExchange (RFC 7627 §3 and §4). The module has no function for the
  older master secret, so a handshake cannot fall back to it.
- **Key block.** `PRF(master_secret, "key expansion", server_random +
  client_random)`, split into the client's key, the server's key, the client's
  IV and the server's IV (§6.3). An AEAD suite takes no MAC keys from it.
- **Finished.** 12 bytes of `verify_data` over the transcript hash, under
  `client finished` or `server finished` (§7.4.9).
- **Nonce.** AES-GCM: the 4-byte fixed IV, then 8 bytes sent at the front of
  the record (RFC 5288 §3). The sender writes its record sequence number
  there, so a nonce does not repeat while each key is installed once and the
  caller leaves `sequence` alone.
  ChaCha20-Poly1305: the 12-byte IV with the sequence number XOR-ed into its last 8 bytes, and
  nothing sent (RFC 7905 §2).
- **Additional data.** 13 bytes: sequence number, content type, version 0x0303
  and the length of the *plaintext* (RFC 5246 §6.2.3.3).
- **Limits.** A plaintext is at most 2^14 bytes. A record that opens to more is
  `record_overflow`; one that fails authentication is `bad_record_mac`. TLS 1.2
  has no KeyUpdate and this profile has no renegotiation, so a direction that
  has protected 2^24 records seals no more: the connection ends there.
