# Security record: TLS 1.3 — the server and client handshakes, their records and the TCP carrier

The record of `nish/net/tls`, the TLS 1.3 server handshake, and of the record
layer and the TCP carrier put around it (`nish/net/tls/record`,
`nish/net/tls/record-server`, `nish/net/tls-tcp`): what each refuses, what it
keeps secret and how, which secrets it leaves in memory, and the test that
pins each property. It is written with the code rather than after an audit,
so that the audit of the protocol stack starts from evidence.

**Result.** Every refusal is an alert and none is a panic; the client's
Finished and the ECDHE secret are compared in constant time; RFC 8448 §3 is
reproduced byte for byte. The ECDHE secret and the copy of the ephemeral key
it is computed with are `Secret`s, wiped on every path.

The secrets the handshake keeps in `TlsServer`'s fields and hands its carrier
are wiped with `secureZero` once the carrier has what it needs from them and at
every end of the connection (#430's TLS stage, below), and since #674's
secret-fields stage every one of them is a `Secret` field, which nothing
outside `expose` reads (below). TLS-4, the carrier's missing timeout, is
closed by `TlsTcpServer.expire` and `idleTimeout` (below). TLS-1 is closed.

**T2's result.** Every record the trace prints is reproduced byte for byte,
and every refusal of the record layer is an alert, never a panic. Records are
authenticated before a byte of them is used, the inner content type is found
without branching on the padding, and the record counter cannot wrap. A
connection past its handshake allocates nothing that outlives a record, and
neither does a KeyUpdate; a per-connection cap bounds how many a client may
ask for.

On the carrier's path `TlsServer`'s traffic secrets, its handshake
secret and the caller's ephemeral key are wiped once the record layer has
what it needs from them, which narrows TLS-1 for TLS over TCP. TLS-2 (Low),
the AES key schedule zeroed by ordinary stores, was open after T2 and is
closed by #430's TLS stage, which wipes it with `aesKeyWipe` at every end;
TLS-4 (Low), no timeout in the carrier, is closed by an idle timeout. TLS-3, the memory each
handshake left, is closed. TLS-5 is closed too (below), and so is TLS-6, a
reset a client could see in place of the server's close.

**N9's result.** A handshake keeps its state in its slot: `TlsServer`'s
buffers, transcript, secrets and HKDF scratch are made once and `restart`ed
for each connection, and its steps run in `using a = arena()` blocks over
HMAC and HKDF with caller-owned scratch. A thousand ChaCha20-Poly1305
handshakes through one slot, or accepted and closed over loopback through
`TlsTcpServer`, leave `Arena.mark()` where the first left it, and so do a
thousand RFC 8448 AES-128-GCM handshakes and a thousand AES-256-GCM ones over
loopback, the AES key schedule expanded in place by `aesKeyInto`: every
handshake after the first leaves 0 bytes, where RFC 8448's left 52,808
(`net_tls_memory`).

**#430's TLS stage.** Every key a TLS connection holds is wiped when the
connection ends, by a store `opt -O2` keeps, at once on a failure and at the
slot close, in steps after a clean `close`. At every failure (after its alert
is sealed, or on the client's error alert) and at the carrier's slot close
everything is wiped: both directions' keys, IVs and AES schedules, both
traffic secrets the slot keeps for KeyUpdate, and everything `TlsServer`
holds, the resumption master secret and the exchange's words included. The one
failure that waits for the slot close is a buffer the slot's own pool
refuses.

After a clean `close` the resumption master secret is wiped at once and the
write direction once the server's `close_notify` is sealed; the read direction
waits for the client's `close_notify`, and the rest for `wipeKeys`, which the
carrier's slot close calls and a program driving `TlsRecordServer` itself calls
after the connection closes. A slot handed its next connection is wiped by
`restart` (`TlsServer`'s arrays) and `TlsRecordServer.start` (the keys and
traffic secrets). TLS-2 is closed, and TLS-1 is narrowed to the one-shot
answers and what an open connection needs.

**#430's secret-boundary stage.** The schedule's one-shot derivations take
every secret they are given as a `Secret<u8[]>` and answer every secret they
derive as one: `tlsEarlySecret`, `tlsHandshakeSecret`, `tlsMasterSecret`,
`tlsDeriveSecret`, `tlsExtract`, `tlsExpandLabel`, `tlsTrafficKey`,
`tlsTrafficIv` and `tlsNextTrafficSecret` answer `Secret<u8[]>`, and
`tlsFinishedVerifyData` takes its base key as one. Each secret parameter is
typed `Secret<u8[]>`, so the checker refuses a plain array there
(`reject_secret_tls_plain_key`).

Each reads a key only inside `exposeWith` and wipes, with `wipe`'s volatile
store, what it derives on the way: the zero salt and input of the early secret,
the "derived" salts, the master secret's zero input and `finished_key`; HMAC
and HKDF wipe their own key blocks (`std/crypto/hmac.ts`). The `Secret` a
derivation answers is the caller's to wipe, and the checker refuses a function
that neither returns nor wipes one it made. TLS-1 is narrowed to the secrets an
open connection keeps in fields.

**#674's secret-fields stage.** Those fields are `Secret`s now. `TlsServer`
holds the ephemeral key as a readonly `Secret<u8[]>` field that `restart`
copies the caller's key into, wiping the caller's array, and its handshake,
traffic, exporter and resumption secrets, and a resumed handshake's PSK,
early secret and binder key, in two `TlsSecretPool`s, one per hash, whose
ten secrets are readonly `Secret` fields; a bitmask, `held`,
says which are derived, where `null` pointers into the pools did.

Its `readSecret` and `writeSecret`, which answered a traffic secret as a plain
array, are gone: a carrier asks `readKnown` and `writeKnown` and reads the
secret through `expose`. `TlsRecordServer` keeps the traffic secrets for
KeyUpdate in four readonly `Secret` fields, one per direction and hash, that
KeyUpdate ratchets in place. Each holder's `wipe()` wipes every one, which the
checker proves (NL2541), and the checker refuses binding one to a local
(`reject_secret_field_tls_read`), handing it to `console.log`
(`reject_secret_field_tls_log`) or replacing it
(`reject_secret_field_tls_store`). `TlsTcpServer` no longer keeps a copy of
each slot's ephemeral key. TLS-1 is closed.

**TLS-5** (Low) was found in review of the resumption design: every
ChaCha20-Poly1305 seal and open left a copy of its key in ChaCha20 state that
nothing wiped. #639 closed it.

**The client** (#480's tls-client-core stage) is recorded in "The client",
below: `TlsClient` (`nish/net/tls/client`), the sans-IO handshake beside
`TlsServer`, and `TlsRecordClient` (`nish/net/tls/record-client`), its record
layer. It authenticates nothing itself: the caller judges the chain and the
CertificateVerify signature at `WAIT_AUTH`, and nothing goes past it until
the caller says so.

Every malformed, out-of-order or unoffered server choice
is refused with its RFC 8446 alert, the server's Finished is compared in
constant time, and every secret is a `Secret` wiped on every path. Since WP75
S1 it also answers a CertificateRequest, with the P-256 certificate its
configuration holds or an empty one ("Client certificates", under "The
client"). Two Low findings are left open: TLS-7, 0-RTT, client-side resumption
and, unless `allowTls12` is set, TLS 1.2 and below refused by design; TLS-9, a
fatal alert sent in the clear when the handshake fails within the `receive`
that delivered the ServerHello. TLS-8, a server that selects secp256r1
answered with `internal_error`, is closed by `p256Ecdh`.

**Resumption** is built: `TlsServer`, `TlsRecordServer` and `TlsTcpServer`
issue a ticket after a full handshake and resume with `psk_dhe_ke`.
"Resumption" below records the threat model, the ticket-key and anti-replay
decisions, the fallback and abort table, and, under "Properties verified:
resumption", what the tests pin and where the code departs from the design.

## Scope

| File | Functions |
| --- | --- |
| `std/net/tls.ts` | `TlsServer` (`restart`, `receive`, `reserveInput`, `reserveOutput`, `handleMessage`, `handleClientHello`, `ownRecordSizeLimit`, `chooseSuite`, `chooseAlpn`, `takeServerName`, `exchangeKeys`, `writeServerFlight`, `signatureInput`, `sign`, `handleFinished`, `fail`, `wipeResumption`, `enableTickets`, `ticketFits`, `selectTicket`, `bindTicket`, `saltFromEarly`, `resume`, `writeResumedFlight`, `writeResumedHello`, `masterSecretStep`, `resumptionPsk`, `writeTicket`, `issue`, `sent`, `takeOutput`, `clearOutput`, `secrets`, `known`, `readKnown`, `writeKnown`, `wipeSecret`, `wipeEphemeral`, `wipe`), `TlsSecretPool` (`zero`, `wipe`), `tlsExchange` and its `TlsExchangeWords`, `tlsServerStrikeProbe`, `tlsServerTicketCapacity`, `tlsSignEcdsaP256`, `tlsEcdsaDerSignature`, `TlsP256Signer` (`sign`), `TlsRsaSigner` (`sign`, which signs through `rsaSignPssSha256Into`, recorded in [crypto-rsa.md](crypto-rsa.md)), `TlsKeySigner` (`sign`), and the in-place DER writers both encoders share (`tlsEcdsaDerLength`, `tlsEcdsaDerInto`, `tlsDerIntegerLength`, `tlsDerIntegerInto`) |
| `std/net/tls/codec.ts` | `tlsReadClientHello` into a `TlsClientHelloView` and its readers (`tlsRead*`, `tlsReadServerName`, `tlsReadKeyShare`, `tlsReadAlpn`, `tlsReadRecordSizeLimit`, `tlsReadExtension`, `tlsMarkSeen`), `tlsParseClientHello`, the six `tlsWrite*` writers with their `tlsEncode*` wrappers, and `tlsWriteCertificateVerifyContent` / `tlsCertificateVerifyContent`; for the client, `tlsWriteClientHello` / `tlsEncodeClientHello`, and the readers into a `TlsServerFlightView` (`tlsReadServerHello`, `tlsServerHelloDowngrade`, `tlsReadEncryptedExtensions`, `tlsReadCertificate`, `tlsReadCertificateRequest`, `tlsReadCertificateVerify`, `tlsReadNewSessionTicket`, `tlsCopyCertificates`, and under them `tlsFlightOpen`, `tlsFlightClose`, `tlsFlightRefuseExtension`, `tlsReadServerHelloExtension`, `tlsReadEncryptedExtension`, `tlsReadServerExtensions`), and the writers of its own certificate (`tlsWriteCertificate`, `tlsWriteCertificateVerify`, `tlsClientCertificateVerifyContent`) |
| `std/net/tls/schedule.ts` | the key schedule (`tlsEarlySecret`, `tlsHandshakeSecret`, `tlsMasterSecret`, `tlsDeriveSecret`, `tlsExpandLabel`, `tlsExtract`, `tlsFinishedVerifyData`, `tlsTrafficKey`, `tlsTrafficIv`), its in-place forms (`tlsDeriveSecretInto`, `tlsMasterSecretInto`, `tlsFinishedVerifyDataInto`, `tlsTrafficKeysInto`) and `TlsTranscript` |
| `std/net/tls/record.ts` (T2) | `tlsRecordLength`, `TlsRecordReader`, `TlsRecordProtection` (`install`, `reserve`, `derive`, `clear`, `nonceInto`, `seal`, `open`), `tlsNextTrafficSecret` |
| `std/net/tls/record-server.ts` (T2) | `TlsRecordServer`: `receive`, `process`, `handleRecord`, `handleChangeCipherSpec`, `handleHandshake`, `handleApplicationRecord`, `handleAlert`, `handlePostHandshake`, `updateReadKeys`, `advance`, `pump`, `sendKeyUpdate`, `keyUpdate`, `read`, `write`, `writeCap`, `maxChunk`, `sealRecord`, `close`, `sealClose`, `sign`, `resume`, `issue`, `end`, `checkTruncation`, `abort`, `fail`, `wipeKeys`, `wipe`, `wipeTraffic`, `wipeRead`, `wipeWrite` |
| `std/net/tls/client.ts` (the client) | `TlsClientConfig`, `TlsClientCertificate` (its constructor, `sendable`, `wipe`), `tlsClientIsIpLiteral`, `TlsClient` (`start`, `writeHello`, `receive`, `drain`, `handleMessage`, `checkHello`, `handleServerHello`, `handleRetry`, `exchangeKeys`, `handleEncryptedExtensions`, `handleCertificateRequest`, `handleCertificate`, `handleCertificateVerify`, `authenticate`, `reject`, `writeCertificate`, `handleFinished`, `handleTicket`, `peerCertificates`, `verifyScheme`, `verifyContent`, `verifySignature`, `alpn`, `expectedLevel`, `startTranscript`, `reserveInput`, `reserveOutput`, `reserveHandshake`, `takeOutput`, `clearOutput`, `sent`, `secrets`, `known`, `readKnown`, `writeKnown`, `fail`, `wipeKeys`, `wipeUnpicked`, `wipeSecret`, `wipe`; its TLS 1.2 methods are in [tls12.md](tls12.md)) and the helpers under it (`keyLength`, `grow`, `tlsClientConfigFits`, `tlsClientKnowsSuite`, `tlsClientKnowsGroup`, `tlsClientIsAscii`; it shares `tlsHeldClone`, `tlsIsZeroSecret` and `tlsZeroHeld` with `nish/net/tls` and `tlsCopyWindow` with the codec) |
| `std/net/tls/client-auth.ts` (the client) | `tlsClientCertificateFromPem`, and `keyIsFor` under it |
| `std/net/tls/record-client.ts` (the client) | `TlsRecordClient`: `receive`, `process`, `handleRecord`, `handleChangeCipherSpec`, `handleHandshake`, `handleApplicationRecord`, `handleAlert`, `handlePostHandshake`, `updateReadKeys`, `advance`, `pump`, `sealChangeCipherSpec`, `sealQueue`, `sealRecord`, `sealWith`, `sendKeyUpdate`, `keyUpdate`, `authenticate`, `reject`, `interest`, `read`, `write`, `consume`, `close`, `sealClose`, `sendAlert`, `end`, `checkTruncation`, `abort`, `fail`, `wipe`, `wipeRead`, `wipeWrite`; its TLS 1.2 methods are in [tls12.md](tls12.md); `tlsClientInstallHeld`, `tlsClientAdvanceHeld` |
| `std/net/tls-tcp.ts` (T2) | `TlsTcpServer`: `accept`, `readable`, `writable`, `flush`, `read`, `write`, `sign`, `signKey`, `signP256`, `enableTickets`, `resume`, `issue`, `keyUpdate`, `close`; for the client, `TlsTcpClient` (`fd`, `open`, `failure`, `interest`, `connected`, `readable`, `writable`, `flush`, `read`, `write`, `keyUpdate`, `shutdown`, `close`), `tlsConnect` and `tlsConnectWith` |
| `std/net/tls/verify.ts` (the client) | `tlsVerifyCertificateVerify`, `tlsVerifyKeyUsable`, `tlsClientChain`, `tlsClientVerdict`, `tlsClientAuthenticate`, `TlsClientTrust`, `tlsClientTrust`, `tlsClientSystemTrust` |

Out of scope: the primitives underneath (`nish/crypto/*`, each with its own
record in this directory, the HMAC and HKDF scratch the schedule runs in
among them), `nish:net` itself (the C runtime's record), and
QUIC (Q2). The signature over CertificateVerify is the caller's: the server
hands the input out and writes back what it is given.

## Threat model

The attacker is the client, or anyone on the path before the handshake keys
exist: every byte handed to `receive` is theirs, split anywhere and sent at
any level. A win is a panic, an unbounded allocation, a handshake completed
without the server's key or with a secret the attacker can compute, a
negotiation the server did not agree to (a version, suite, group or protocol
outside its configuration), or a secret learned from timing. The caller — the
configuration, the randomness and the signature — is trusted, but its
mistakes still answer an alert rather than a panic.

Under T2 the attacker also holds the network: every record, before and after
the keys exist, is theirs to forge, cut, replay, reorder, pad or truncate, and
the TCP stream may end or reset at any byte. A win adds plaintext accepted
without authentication, a record read under the wrong key or sequence number,
memory or time a peer can make the server spend without bound, and a key or
plaintext left readable after the connection is done with it. The program
driving the carrier is trusted, as the caller of `TlsServer` is.

For the client the roles turn round: the attacker is the server, or anyone on
the path, and every byte handed to `TlsClient.receive` or
`TlsRecordClient.receive` is theirs. A win is a panic, an unbounded
allocation, a handshake completed past a server that was not authenticated
or under a version, suite, group, extension or protocol the client did not
offer, a Finished accepted without the handshake secret, or a secret left in
memory or learned from timing. The caller — the configuration, the
randomness, both private keys and the verdict on the server — is trusted.

**Authentication is the caller's contract**: the client exposes the chain,
the CertificateVerify scheme, the signed content and the signature at
`WAIT_AUTH` and goes no further until `authenticate(true)`; a caller that
answers it without checking the chain against its trust anchors, the host
name and the signature under the leaf's key has authenticated nobody. The
default API is `nish/net/tls/verify`'s `tlsClientAuthenticate`, which
`TlsTcpClient` and `tlsConnect` call for the program: it checks the
CertificateVerify under the leaf's key and then the chain, through
`nish/crypto/pki`'s `pkiVerifyServer`, against the system's roots
(`tlsClientSystemTrust`) or a store the caller names.

On a TLS 1.2 connection the signature is the ServerKeyExchange's, and
`authenticate(true)` checks it under the leaf's key itself, so they call
`tlsClientChain` for the chain and then `authenticate(true)`. A direct caller of `TlsRecordClient` still answers
`WAIT_AUTH` itself.

## Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| TLS-1 | Low | `std/net/tls.ts` (`TlsServer`'s fields while a connection is open, and `TlsSecretPool`); `std/net/tls/record-server.ts` (the traffic secrets `TlsRecordServer` keeps for KeyUpdate); `std/net/tls/schedule.ts` and `std/net/tls/record.ts` (the one-shot derivations, for what a `Secret` cannot reach) | *Rewritten by #674's secret-fields stage; it names functions rather than lines.* **What it was.** While a connection was open its secrets lived in plain `u8[]` fields, since a `Secret` could not be one (NL2430, lifted by `nish:secret`'s `Secret` fields): the caller's ephemeral key until the ServerHello is written, the traffic secrets each direction keeps for KeyUpdate, the exporter secret for the caller, and the resumption master secret; `readSecret` and `writeSecret` answered a traffic secret as a plain array that a carrier could keep or print, and `TlsTcpServer` kept its own copy of each slot's ephemeral key. They were wiped (#430's TLS stage), but nothing but review kept a copy from leaving them. **What it is.** Every one is a readonly `Secret<u8[]>` field, set once in its holder's constructor and read only as an argument of `expose`, `exposeWith` or a function that takes a `Secret`: `TlsServer.ephemeral`, into which `restart` copies the caller's key before it `secureZero`s the caller's array; the ten secrets of each `TlsSecretPool` (`handshake`, `clientHandshake`, `serverHandshake`, `clientApplication`, `serverApplication`, `exporter`, `resumption`, and a resumed handshake's `psk`, `early` and `binderKey`), one pool per hash, with the bitmask `held` saying which a connection has derived; and `TlsRecordServer`'s `readTraffic256`, `readTraffic384`, `writeTraffic256` and `writeTraffic384`, which an install copies the traffic secret into, KeyUpdate ratchets on a clone it writes back in place, and `readHash` and `writeHash` select. `readSecret` and `writeSecret` are gone, a carrier asking `readKnown` and `writeKnown` and installing a key from the pool's field through `expose`, and `TlsTcpServer.keys` is gone. The checker refuses binding a field to a local (NL2544, `reject_secret_field_tls_read`), handing it to `console.log` (NL2432, `reject_secret_field_tls_log`) and replacing it outside the constructor (NL2181, `reject_secret_field_tls_store`), and refuses a holder whose `wipe()` can leave one unwiped (NL2541): `TlsSecretPool.wipe`, `TlsServer.wipe` (the ephemeral key and both pools) and `TlsRecordServer.wipe` (its four traffic secrets, both directions' keys, and `TlsServer.wipe`), which `wipeKeys` calls. Each field is zeroed through `exposeWith` once the carrier has what it needs from it, at the points #430's TLS stage set: the ephemeral key once the ServerHello is written (a hello that offers a ticket waits for `resume` first, so the key is kept until the ServerHello that answers it, resumed or in full), the handshake secret and the client's handshake secret once the flight is signed, the server's handshake and application secrets once its write keys are installed, the client's application secret once its read keys are, the resumption master secret on `close` (with tickets on, once `issue` has sealed the ticket or at once when none is wanted: Properties verified: resumption), the write direction once its `close_notify` is sealed and the read direction once the client's arrives; and every way the connection fails — `fail` (after the alert is sealed), the client's own error alert, a stream cut off without `close_notify`, `abort`, but not a buffer its pool refuses, which waits for the slot close — and the carrier's slot close (`wipeKeys`, which `TlsTcpServer.close` calls) wipe both directions' keys, the four traffic secrets and everything `TlsServer` holds (TLS-2 says what a direction holds). `restart` and `TlsRecordServer.start` wipe what a slot's last connection left before the next is handed it. The one-shot derivations are as #430's secret-boundary stage left them: `tlsEarlySecret`, `tlsHandshakeSecret`, `tlsMasterSecret`, `tlsDeriveSecret`, `tlsExtract`, `tlsExpandLabel`, `tlsFinishedVerifyData`, `tlsTrafficKey`, `tlsTrafficIv` and `tlsNextTrafficSecret` take and answer every secret as a `Secret<u8[]>` (`reject_secret_tls_plain_key`), the in-place forms `TlsServer` uses (`tlsDeriveSecretInto`, `tlsMasterSecretInto`, `tlsFinishedVerifyDataInto`) run on a clone `expose` hands them inside an arena, which the caller `secureZero`s once the answer is copied into its field, and so does `TlsRecordServer`, installing and ratcheting a direction's keys with `TlsRecordProtection.install` and `advance` on a clone it `secureZero`s before the arena block ends. It does not use `installHeld` and `advanceHeld`: the `*Held` derivations under them cannot run inside an arena block (`std/crypto/hkdf.ts`), so every install would leave its HKDF temporaries in the arena, which `net_tls_memory`'s `Arena.mark()` checks refuse. The ECDHE secret and the exchange's copy of the ephemeral key are `Secret`s `tlsExchange` wipes on every path, and `TlsExchangeWords` is wiped whole by `exchangeKeys`. **What is left.** What any `Secret` leaves (docs/LANGUAGE.md, "Secrets"): a key's bytes in registers and stack spills while HMAC, HKDF and AEAD run on it, and a copy a caller takes out with `expose`, which is the caller's own. Beside those, std keeps one plain copy of its own: on every install and every KeyUpdate, `TlsRecordServer`'s live traffic secret exists as a plain `u8[]` clone in the arena for the span of one HKDF and install, which `tlsInstallHeld` and `tlsAdvanceHeld` `secureZero` before their arena block ends, on the failure return too. The `-O2` check pins that wipe only transitively, through `TlsRecordServer.advance` and `updateReadKeys` (690 and 30 in `tests/wipes/tls.js`; `advance` was 561 before the server-resume stage, which added 66 through two new call sites, the NewSessionTicket's `sealQueue` in `pump` (65) and `wipeResumption` (1), and 63 through callees growing, `TlsServer.wipe` from 19 to 25 and `wipeSecret` from 9 to 12, each reached seven times: counted from the `-O2` IR by substituting the old callee counts, since deleting a pool's wipe is refused by NL2541), since the two wrappers have no root of their own. The expected client Finished and the CertificateVerify input are what the wire carries and stay plain, and `TlsSecretPool.wipe` zeroes them too. **Tests.** `tls: the wipes survive opt -O2 (both directions' keys, IVs and AES schedules; the traffic, handshake, exporter and resumption secrets; the exchange's words; a resumed handshake's PSK, early secret, binder key and salt)` and `tls: the one-shot derivations' wipes survive opt -O2 (the early secret's zero salt and input, the derived salts, the master secret's zero input, finished_key)` in `tests/wipes/tls.js` count each wipe after `opt -O2`; `link/${name}: exits with ${wantCode} and stdout matches expected.out` for `net_tls_wipes` and `net_tls_wipes_f64` reads each field back as zero through `expose` after each of those ends, for `net_tls_rfc8448` `TlsServer.fail`'s and for `net_tls_memory` `restart`'s; `` ${name}: rejected with ${needles.map((n) => `"${n}"`).join(", ")} `` (in `tests/run.js`) for `reject_secret_field_tls_read`, `reject_secret_field_tls_log` and `reject_secret_field_tls_store`. | **Closed** by #674's secret-fields stage: every secret an open connection keeps is a `Secret` field its holder's `wipe()` provably reaches, and nothing outside `expose` reads it; what is left is what every `Secret` leaves. |
| TLS-2 | Low | `std/net/tls/record.ts` (`TlsRecordProtection`: `clear`, `derive`), `std/net/tls/record-server.ts` (`TlsRecordServer`: `fail`, `handleAlert`, `checkTruncation`, `abort`, `sealClose`, `wipeKeys`) | *Rewritten by #430's TLS stage; it names functions rather than lines.* **What it was.** A direction's key, IV and AES key schedule live in its fields, since per-record keys cannot be a `Secret` under today's `expose`: sealing writes the output buffer (NL2450) and the AES kernels are C (NL2448). The key and IV were wiped with `secureZero`, but the schedule is `u64` words, which `secureZero` does not take, and was zeroed with ordinary stores, and `aesKeyInto`'s working copy of it with stores the optimiser could drop since nothing read them again; and a connection that failed kept both directions' keys and traffic secrets until its slot was closed or reused. **What closes it.** `clear` wipes each schedule with `aesKeyWipe` (`nish/crypto/aes`, #639): one volatile `wipe` of the whole of `roundKeys`, the runtime kernels' powers of H after the schedule included, and one of H; the key and IV stay `secureZero`'d. `aesKeyInto` wipes its own working copies since #639 (AEAD's record). A direction is cleared when it is installed again, and `TlsRecordServer` now clears both, with both traffic secrets it keeps, at every end: once the fatal alert `fail` sends is sealed, when the client sends an error alert of its own, when the client's stream is cut off without `close_notify`, on `abort`, when the slot is closed (`wipeKeys`) or handed its next connection (`start`); and the write direction alone once the server's `close_notify` is sealed (`sealClose`), since it is the last record the server writes, while the read direction stays for what the client may still send, until the client's own `close_notify`, after which nothing is read, wipes it (`handleAlert`). `derive` writes the key and IV straight into place in the direction's own HKDF scratch, which is wiped after each derivation. `seal` and `open` copy the record's plaintext into arrays their scope releases, unwiped: application data, not keys; the per-record nonce is wiped with `secureZero` on every path. Pinned by `net_tls_wipes` and `_f64` (every array of both directions read back as zero after each end, kernel tail and H included) and by the check `tls: the wipes survive opt -O2 (both directions' keys, IVs and AES schedules; the traffic, handshake, exporter and resumption secrets; the exchange's words; a resumed handshake's PSK, early secret, binder key and salt)`, where `clear` reaches 7 volatile wipes and 3 with ordinary stores in place of `aesKeyWipe`. | **Closed** (#430's TLS stage). |
| TLS-3 | Medium | `std/net/tls.ts` (`TlsServer`), `std/net/tls/record.ts` (`TlsRecordProtection.derive`), `std/net/tls/record-server.ts` (`advance`, `pump`, `handlePostHandshake`, `sendKeyUpdate`), `std/net/tls-tcp.ts` (`accept`) | **What it was.** Each handshake left arena memory behind until the program reset the arena: `TlsServer` kept its messages, transcript and secrets in objects of its own, made per connection, and nothing it allocated along the way could be released, since HMAC, HKDF and `aesKey` stored allocations of their own and so no arena scope and no `using a = arena()` block was allowed around them (NL2424). Measured over RFC 8448's AES-128-GCM handshake through `TlsRecordServer`, **52,808 bytes per handshake** (about 53 MB of RSS after a thousand); a key install left another 5,248, 10,496 for an answered KeyUpdate. A client opening connections in a loop grew a long-running server without bound — denial of service on attacker input. | **Closed** (N9's TLS memory stage). `TlsServer` allocates its buffers, transcript hashers, secret arrays (one of each hash's length per secret), HKDF scratch and ClientHello view once, and `restart` hands them to the slot's next connection; `TlsTcpServer` keeps one per slot, built on the first accept into it (Slots built on the first accept; as of `c21e4a7`, #777's squash commit). `receive` and `sign` run in `using a = arena()` blocks over `nish/crypto/hmac`'s `HmacSha256Scratch` / `HmacSha384Scratch` and `nish/crypto/hkdf`'s `HkdfScratch`, which compute in place; the record layer derives its keys in place and expands the AES schedule into the slot's own `AesKey` with `nish/crypto/aes`'s `aesKeyInto`, in an arena block too; the x25519 exchange, whose `x25519` answers a `Secret` it allocates, runs in `tlsExchange`, which takes only an object of numbers and so gets an arena scope of its own; the ClientHello is read as windows into the input, and every message is written into the output buffers in place, which `TlsRecordServer` seals from directly. Measured (`net_tls_memory`, `net_tls_record_refusals`): after the first handshake in a slot, **0 bytes per handshake** under AES-128-GCM (RFC 8448's, 1,000 handshakes, was 52,808), ChaCha20-Poly1305 (1,000 through one slot) and AES-256-GCM-SHA384 (1,000 accepted, handshaken and closed over loopback through `TlsTcpServer`), `Arena.mark()` exactly where the first left it each time; and **0 bytes per answered KeyUpdate** (was 10,496). Three allocations remain outside the blocks, none of them per handshake in a steady state: the input buffer doubles, once per slot, up to the largest message for a ClientHello longer than 2 KB; the `serverName` string is made when a client names a host other than the last one the slot saw — so clients that alternate between names make one each handshake, as long as the name, at most 64 KiB and in practice a DNS name's 253 bytes; and over QUIC the array the client's transport parameters are copied into, which `TlsServer` keeps and refills, grows when a client's are longer than any before it (N9's QUIC stage; a QUIC connection through a reused slot keeps 0 bytes, QUIC-3). A signature made with `tlsSignEcdsaP256` leaves `p256SignSha256`'s own allocations, which stores what it makes: measured over the carrier, 9,312 bytes a connection, the whole of the 9,376 a TLS connection over `TlsTcpServer` kept accept to close (#489). `TlsTcpServer.signP256` now signs in the pool's `TlsP256Signer`, which signs with `p256SignSha256Into` in a `P256SignScratch` made once and writes the DER into one of its own arrays, one per DER length from 8 to 72 bytes (`TlsServer.sign` takes the length from the array and stores what it computes, so the signature cannot be a temporary): **0 bytes a signature** (`net_tls_memory`: 1,000 connections accepted, signed by `signP256` and closed over loopback with `Arena.mark()` where the first left it, which fails on `tlsSignEcdsaP256`; and 300 `TlsP256Signer.sign` calls over three DER lengths, each `tlsSignEcdsaP256`'s bytes and none after the first moving the mark; the first builds the signer's comb table of G, ECC-7, and keeps that and no more, 22,552 bytes). Over the carrier, `net_loopback`'s TLS and HTTP/1.1 connections keep 64 bytes each from accept to close, where they kept 9,376, in each of 20 runs: the 64 is the test program's own `Secret` copy of its key. `tlsSignEcdsaP256` stays, and keeps what it kept, for a caller that signs once. **What the slot costs instead.** The state a handshake used to allocate per connection is now allocated once per slot. Measured with `Arena.used()` on a fresh chunk, a `TlsServer` is 31,192 bytes (`Arena.used()` around the constructor) where it was 1,728 (most of it the ClientHello view's two 8 KiB duplicate bitmaps, the HKDF scratch and the transcript's six hashers; 80 of it the resumption master secret's two arrays, one per hash), and a `TlsRecordProtection` is 7,368 where it was 64 (its own HKDF scratch, both key sizes and both AES schedules), two of them per slot. Measured as resident memory over a pool of 400, a `TlsTcpServer` slot was about 136 KB where it was about 86 KB, and is 25 kB idle since its record buffers are borrowed per connection, where it was 78 kB (What moves between connections): about 50 KB more per slot, fixed, against the 52,808 bytes every handshake used to add. Over QUIC, which keeps one `TlsServer` per slot and `restart`s it for each connection the slot takes (`QuicConnection`'s `tlsSlot`, QUIC-3), each slot carries the same 29 KB more. `TLS_RECORD_MAX_KEY_UPDATES` (64) stays: it no longer bounds memory but still bounds the work a client can ask a connection for, at the interoperability cost RFC 8446 §4.6.3's lack of a limit implies (a client updating on a schedule of its own is refused at its 65th); lifting it is a separate decision. |
| TLS-4 | Low | `std/net/tls-tcp.ts` (`TlsTcpServer`: `accept`, `readable`, `writable`, `expire`, `idleTimeout`) | **What it was.** The carrier had no clock: a client could hold a slot for as long as it kept the TCP connection open, mid-handshake or idle, and once every slot was held new connections were accepted and closed at once (`TLS_TCP_POOL_FULL`). Memory stayed bounded, since the pool never grows; availability did not, unless the program kept a clock of its own per slot. | **Closed** (WP34's TLS server stage). Each slot keeps the `monotonicNanos()` time of its last activity: its accept, and every `readable` or `writable` call while it is not lingering, so what a lingering slot drains (TLS-6) does not move it. `expire(now)`, called from the program's loop with the clock `Http1Server.expire` reads (H1-1), closes every held slot idle for more than `idleTimeout` milliseconds and answers how many; `idleTimeout` is 60,000 by default, as `Http1Server`'s, and 0 or less turns it off. Before, nothing in the carrier closed an idle slot; after, `net_tls_record_tcp` and `_f64` hold "expire closes no slot that has been idle under a minute", "past a minute it closes both", "a readable socket restarts its slot's clock: at a second past it only the quiet slot is closed", "a writable socket restarts its slot's clock too: a second after it only the slot that did not write is closed" and "an idleTimeout of 0 closes nothing however long". A program that never calls `expire` keeps the old behaviour: the timeout is the loop's, as the clock is. It is an idle limit, not a handshake deadline: a peer that trickles a byte inside every `idleTimeout` keeps its slot, mid-handshake or not, for as long as it keeps trickling; that bounds what one slot costs the client, not how long it can be held. |
| TLS-5 | Low | `std/crypto/chacha20poly1305.ts` (`chacha20State`, `chacha20Poly1305Seal`, `chacha20Poly1305Open`), reached from `std/net/tls/record.ts` (`TlsRecordProtection.seal`, `open` under ChaCha20-Poly1305) and, once the ticket-seal stage lands, `std/net/tls/ticket.ts` | **What it was.** Every ChaCha20-Poly1305 seal and open copied its key's eight words into a fresh ChaCha20 state, and made a keystream block and a Poly1305 one-time key from it; none of them was zeroed before the arena released it, so a later memory disclosure could read the key from that memory until it was reused. That key was a ChaCha20-Poly1305 traffic key; under the resumption design (Resumption, below) it would also have been the ticket key. Found in review of that design, at b515c1b. Low on the README's scale, with TLS-1 and TLS-2: key material left in memory, not a forgery or a leak to the network. | **Closed** by #639 (ab9099e, the crypto-wipe stage of #430): every one-shot call wipes the ChaCha20 state, the keystream block, the Poly1305 key, `r` and the accumulator with `nish:secret`'s `wipe`, on the refusal path too, and `tests/wipes/crypto.js` pins each wipe after `-O2`. The ticket key's AEAD copies are wiped the same way, with nothing more from the resumption design. |
| TLS-6 | Low | `std/net/tls-tcp.ts` (`TlsTcpServer`: `flush`, `readable`, `linger`, `drain`, `close`) | **What it was.** When the server ended a connection — the program's `shutdown`, or a carrier above it such as `Http2TlsServer` after an HTTP/2 `GOAWAY` — the slot sent its `close_notify`, its interest said `TLS_RECORD_DONE`, and the program closed the socket. A socket closed with bytes from the client still unread, or written to by the client after the close, answers with a TCP reset, and a client may report that reset in place of the response and `close_notify` it was already sent. Found in the interop job's Chromium resumption step (`tests/interop/chrome-resume.py`), which failed once with `net::ERR_CONNECTION_RESET` on its first navigation to the HTTP/2 port's `/close`: Chromium acknowledges the server's SETTINGS (a 31-byte TLS record) as the server answers and sends `GOAWAY`, and the server closed over it. Reproduced over loopback against the interop server, with Chromium driven to `/close` in a loop: 4 of 600 navigations reset, and the server found the client's bytes unread at 73% of its closes. Low on the README's scale: a peer sees a reset instead of a clean end, never a byte it should not; but every server-initiated close lost its response to that race. **What closes it.** RFC 9112 §9.6's staged close. Once a connection the server closed has sent everything, `flush` shuts the socket's write side with `netShutdown` (the client reads the response, the `close_notify` and then its end of stream), wipes the slot's keys and returns its record buffers, and answers `TLS_RECORD_WANT_READ`; from then on `readable` reads and discards what the client sends until the client's own end of stream, and only then answers `TLS_RECORD_DONE`, when the program closes a socket with nothing unread. A connection that failed, whose client sent its own `close_notify` (it writes nothing after it, RFC 8446 §6.1), whose client's stream had already ended, or whose shutdown fails, is done at once, as before. Past `lingerLimit` bytes discarded, the slot gives up and is done, so a client cannot keep a closed slot busy by sending. The limit is one field of the server, `TLS_TCP_LINGER_LIMIT` (64 KiB) unless `Http1TlsServer` sets it to an `Http1Config.lingerBytes` above 0. `close` closes at once, as it did, for a program that must. Measured after: 0 resets in 1,500 navigations of the same loop. A connection whose client's application data is decrypted and still unread when the server closes keeps it, and its keys, until the program has read it, and lingers after: lingering returns the buffer that holds it. `lingering` says whether a slot lingers, and `Http1TlsServer` does not count what a lingering slot drains as activity, so its `idleTimeout` bounds how long a client that trickles bytes can hold the slot. **What is left.** A client that neither sends nor hangs up keeps its lingering slot until `expire` finds it idle (TLS-4). **Tests.** In `net_tls_record_tcp` and `_f64`, a client whose last record is unread when the program shuts the connection down, the program closing the socket when the interest says done: `the program shuts the connection down with the client's last record unread: the slot waits to read`, `then the end of the stream, not a reset` (before: the client's read fails with `ECONNRESET`, in each of three runs), `the slot holds no key while it waits for the client to hang up` and `and, once the client hangs up, the program closes the socket`; in `net_http1_server` and `_f64`, over TLS after `Connection: close`, `a byte the client trickles to the lingering slot is drained without moving its idle clock`, `so idleTimeout still bounds the linger` and `a client that sends more than the linger limit after the close is closed anyway`. | **Closed.** What a lingering slot can be held for is bounded by TLS-4's `idleTimeout`. |
| TLS-7 | Low | `std/net/tls/client.ts` (`checkHello`) | TLS 1.2 is spoken only when `TlsClientConfig.allowTls12` is set ([tls12.md](tls12.md)), and nothing below it is. By default a ServerHello without `supported_versions` naming 0x0304 is refused with `protocol_version`, and one whose `server_random` ends in RFC 8446 §4.1.3's downgrade sentinel with `illegal_parameter`, so a client with the default config cannot reach a TLS 1.2-only server. 0-RTT and client-side resumption are left out in the same way: the ClientHello carries no `early_data` and no `pre_shared_key`, and a NewSessionTicket is read and dropped. Pinned by `net_tls_client_refusals` ("missing supported_versions", "downgrade sentinel", "ClientHello: …", "a NewSessionTicket is dropped"). Client certificates were on this list until WP75 S1. | **Open, by design** (#480): refusing the older protocol is the point. The owner decided on an opt-in TLS 1.2 client profile, which WP75 S5 added ([tls12.md](tls12.md)), and the default stays as it is here: a client that does not ask for the profile refuses TLS 1.2. |
| TLS-8 | Low | `std/net/tls/client.ts` (`exchangeKeys`) | A secp256r1 share could be configured and was sent, but `nish/crypto/p256` had no ECDH, so a server that selected secp256r1 — in its ServerHello, or in a HelloRetryRequest the client then answered — failed the handshake with `internal_error` after the client's key was wiped. A server that takes only P-256 could not be reached; nothing was weakened. | **Closed** by `p256Ecdh(priv: Secret<u8[]>, peerPoint: u8[]): Secret<u8[]> \| null` (`docs/security/crypto-ecc.md`): `exchangeKeys` computes a secp256r1 share with it, wipes both private keys as for x25519, and answers a share that is not an uncompressed point on the curve, with `illegal_parameter` (RFC 8446 §4.2.8.2; a product at infinity is refused the same way, defensively: the encoded identity is refused by its length, and a valid point times a key in [1, n) is never infinity). Before, `net_tls_client_refusals` held "a P-256 key share" to `internal_error`; after, it holds the handshake secret of a P-256 share, and of a HelloRetryRequest to P-256, to the one a server computes from the leaf's key ("a P-256 key share: the server's handshake secret", "a retry to P-256: the server's handshake secret"), and refuses "a P-256 share off the curve" and "a compressed P-256 share". |
| TLS-9 | Low | `std/net/tls/record-client.ts` (`fail`, `pump`) | `pump` installs the client's handshake write keys once `TlsClient` has the secret, after the records of a `receive` are processed. When the handshake fails within the same `receive` that delivered the ServerHello (bytes after it, an EncryptedExtensions that breaks a rule), `fail` seals its alert under the clear state, which a server that has moved to its handshake keys may not read. The connection ends either way and nothing secret is sent; the server only loses the alert's reason. | **Open**: install the write keys as soon as `TlsClient` derives them, before the next record is processed. |
| TLS-10 | Low | `std/net/tls.ts` (`TlsServer.selectTicket`) | The number of identities the server tries in one ClientHello is a constant of the server, not of the ClientHello. | **Fixed.** `selectTicket` tries the first `TLS_SERVER_MAX_IDENTITIES` (4) and passes over the rest, so an offer whose only good ticket comes later is a full handshake (row 19 of the [fallback and abort table](#fallback-and-abort-table)). "a good ticket in the fifth place is a full handshake" (`tests/link/net_tls_psk_many`) failed before and passes after; "a good ticket in the fourth place resumes" pins the other side of the bound. |
| TLS-11 | Low | `std/net/tls/record.ts` (`seal`, `open`), `std/net/tls/record12.ts` (`seal`, `open`) | `seal` built the inner plaintext in an arena buffer of its own, and `open` had the AEAD open into one; neither was wiped, so the content of a record stayed in the arena after the record was sent or handed on. | **Fixed.** `seal` encrypts its copy where it lies (`aesGcmSealInPlace`, `chacha20Poly1305SealInPlace`), so the ciphertext replaces it, and wipes it with `secureZero` when the AEAD refuses. `open` wipes its copy on the way out: on the good return, on an inner plaintext over the limit and on one with no content type. A bad tag leaves no plaintext to wipe, because the AEAD compares the tag first. In TLS 1.2 every refusal but a full output buffer comes before the AEAD runs or with an empty plaintext. `tests/wipes/tls.js` counts the volatile stores, and removing any one of the six wipes fails it; the in-place seals are held to the seals that write elsewhere at every length to 1,100 bytes in `tests/link/crypto_aes` and `tests/link/crypto_chacha20poly1305`. This removes the copy the record layer made and no other: in a server that answered one request, one of three copies of the answer, and none of the copies of the request, which are made above the record layer. Sealing in place also relies on the sealed bytes staying as they are until the socket has taken all of them: `tests/suite/net.js` sends 300,000 bytes at both versions, under AES-GCM and ChaCha20-Poly1305, and echoes 200,000 from the TLS 1.3 server, through a window too small for one record, and compares digests; changing one byte left behind by a short write fails all five. AddressSanitizer and UndefinedBehaviorSanitizer ran on the C kernels called with the input and output at one address, not on the compiled Nish around them. |
| TLS-12 | Low | `std/net/tls-tcp.ts` and what is built on it (the HTTP/1.1 and HTTP/2 servers over TLS) | **Copies of a request and its answer above the record layer outlive their connection.** The threat model counts plaintext left readable after a connection is done with it as an attacker's win. The record layer's own buffers meet that (TLS-11, and the four pooled buffers), but the layers above copy the plaintext again and do not wipe what they copied. In a server that answered one request, a search of its memory found every copy of the request that was there before TLS-11's fix, and two of the three copies of the answer. They stay until the arena or the buffer that holds them is used again. | **Open.** What the threat model asks for is not met here, and it stands as written. Each layer that copies a request or an answer has to wipe its copy, or stop making one. |

## Fuzzing

Fuzzed by `tests/fuzz/targets/tls-client-hello.ts`, `tests/fuzz/targets/tls-record.ts`, `tests/fuzz/targets/tls-server-flight.ts`.

| Target | What it drives | Executions |
| --- | --- | ---: |
| `tls-client-hello` | `tlsReadClientHello` and `tlsParseClientHello` (the two must agree on the alert), `tlsWindowHasU16`, `tlsWindowString` and `tlsSelectPskIdentity` over the body at offsets and trims the first two bytes choose, checking every window lies inside the input | 266,879,554 |
| `tls-record` | `TlsRecordReader` and `TlsRecordProtection` under the clear state and each of the three suites with RFC 8448's or a synthetic secret: raw bytes in chunks, or a script the writer seals (KeyUpdate included), checking `next()` against `tlsRecordLength` and what `open` answers | 395,065 (16 KiB buffers and a key install per input make it the slowest target) |
| `tls-server-flight` | The client's readers into a `TlsServerFlightView` (`tlsReadServerHello`, `tlsReadEncryptedExtensions`, `tlsReadCertificate`, `tlsReadCertificateVerify`, `tlsReadNewSessionTicket`) at the offset and trim the first bytes choose, checking every window lies inside the input; and `TlsClient` fed a server's flight in chunks the input sizes, at the levels it chooses, checking a refusal is an alert and leaves the client failed | 2,752,727 |

`tls-client-hello` and `tls-record` each ran for 31 minutes (1,861 s, one core each, four at a time) on a commit of #910's branch that `main` does not hold (the PR squashed, so no SHA names it), starting from its seed corpus in `tests/fuzz/corpus/<target>/`, with libFuzzer's `-timeout=1 -rss_limit_mb=2048`; every panic, sanitizer report, timeout and OOM counts as a finding.

`tls-server-flight`, added later with the client, ran for 30 minutes (`-max_total_time=1800`, one libFuzzer process on its own GitHub-hosted runner) in the job `fuzz (tls-server-flight)` of the scheduled `fuzz.yml` run of 2026-12-12 ([48924976867](https://github.com/amritk/nish/actions/runs/48924976867)) on commit `bb38e84b`, starting from its 12 seeds in `tests/fuzz/corpus/tls-server-flight/`, built with `-fsanitize=fuzzer,address,undefined` and run with libFuzzer's `-timeout=1 -rss_limit_mb=2048`. That job ended with no crash, sanitizer report, timeout or OOM, and the table gives its executions.

The same job also ran for 30 minutes from the same seeds, without a finding, in the nine other `fuzz.yml` runs up to 2026-12-26: [41088949452](https://github.com/amritk/nish/actions/runs/41088949452) (2026-10-30, started by hand), [41163861432](https://github.com/amritk/nish/actions/runs/41163861432) (10-31), [42333459360](https://github.com/amritk/nish/actions/runs/42333459360) (11-07), [43551037262](https://github.com/amritk/nish/actions/runs/43551037262) (11-14), [44860632868](https://github.com/amritk/nish/actions/runs/44860632868) (11-21), [46102417150](https://github.com/amritk/nish/actions/runs/46102417150) (11-28), [47472758347](https://github.com/amritk/nish/actions/runs/47472758347) (12-05), [50436829392](https://github.com/amritk/nish/actions/runs/50436829392) (12-19) and [51889481639](https://github.com/amritk/nish/actions/runs/51889481639) (12-26). Each of the ten runs failed as a whole, on other targets' jobs.

**None found**: no crash, timeout or OOM (a target's own contract check fails by panicking, so it counts too). The libFuzzer harness these targets build against landed with the harness stage of #888; a new finding adds a row to Findings above, with its input kept as a regression and a link check that replays it.

## Properties verified

Each property below is pinned by a test that fails if it stops holding.

**The async fetch verifies as the blocking client does**
(`link/net_fetch_async_https: exits with 0 and stdout matches expected.out`,
and `link/net_fetch_async_https_flat` for its arena): each refusal of a bad
chain, a wrong name or an expired certificate is compared with `fetchSync`'s
on the same URL, code and sentence, and 200 https fetches leave
`Arena.used()` where it was.

**RFC 8448 §3, byte for byte** (`tests/link/net_tls_rfc8448`, and in `f64`
mode `net_tls_rfc8448_f64`): every secret the trace prints — early, both
"derived" salts, handshake, both handshake traffic secrets, master, both
application traffic secrets, the exporter secret and the resumption master
secret, the last readable only once the client's Finished is accepted (none
before, none after a Finished with one bit flipped) and still the trace's
when the handshake secrets are wiped before that Finished, as a carrier wipes
them — and every traffic key and IV; the ServerHello, EncryptedExtensions,
Certificate, CertificateVerify and Finished the server writes; the CertificateVerify input; and acceptance
of the trace's client Finished, fed whole and a byte at a time.

The trace signs with RSA-PSS under a random salt. The stack signs RSA-PSS
with a salt derived from the key and the message (RSA-S3 in
[crypto-rsa.md](crypto-rsa.md)), so it cannot reproduce the trace's
signature: that signature is injected through the hand-off and every byte
after it is checked.

The same server answering a ClientHello that offers only
`TLS_AES_256_GCM_SHA384` is checked against an independent Python model: its
ServerHello, all four traffic secrets, its Finished, acceptance of the
model's client Finished and the resumption master secret after it, since RFC
8448 pins only the SHA-256 suite.

**A production handshake signs with P-256** (`net_tls_ecdsa`, `_f64`): under
each of the three suites a client verifies the CertificateVerify with
`p256VerifySha256` under the certificate's key, verifies the server's
Finished, and is accepted with its own.

**A production handshake also signs with RSA-PSS** under an RSA-2048
certificate (`net_tls_rsa_server`). The stack's own client reads
`rsa_pss_rsae_sha256` in the CertificateVerify, checks that the signature
verifies under the certificate's key with a 32-byte salt and that one with a
flipped bit does not ("the signature verifies under the certificate's key,
salt 32", "a signature with one bit flipped does not"), and connects. The
same check runs over QUIC ("HTTP/3: the handshake, its RSA-PSS signature
verified"). A hello offering only ECDSA P-256 to this server is refused with
`handshake_failure`, and the P-256 signer refuses the RSA key. Against
OpenSSL, `tests/run.js` checks "net_tls_rsa_server: openssl s_client -tls1_3
completes under the RSA certificate: TLSv1.3, an AEAD suite, peer signature
RSA-PSS", the two curl checks ("... GETs the page over HTTP/1.1 under the RSA
certificate" and "... over HTTP/2 under the RSA certificate"), and
"net_tls_rsa_server: an s_client offering only ecdsa_secp256r1_sha256 is
refused with handshake_failure". OpenSSL 3.0 prints the peer's scheme as
`RSA-PSS` and 3.5 as `rsa_pss_rsae_sha256`; the checks accept either. Over
QUIC, "net_tls_rsa_server: openssl s_client -quic -alpn h3 completes the QUIC
handshake under the RSA certificate: an AEAD suite, peer signature RSA-PSS"
and "net_tls_rsa_server: the HTTP/3 listener opens the s_client -quic
connection, closes it and exits 0" meet a third-party QUIC client.
**Untested** there:

- `s_client -quic` came with OpenSSL 3.2, so on an older host both checks
  skip with the version they found. CI's runner has 3.5.5. The container this
  was written in has 3.0.13, so the two checks were first run on CI.
- `s_client` only shakes hands over QUIC. No third-party client sends an
  HTTP/3 request to the RSA server: the GET over HTTP/3 is the in-repo
  client's ("HTTP/3: the handshake, its RSA-PSS signature verified"), and
  curl's HTTP/3 build is not on the runner.
- The refusal is checked only over TCP. No check offers only
  `ecdsa_secp256r1_sha256` over `s_client -quic` and expects the RSA
  listener to refuse it.

**Every refusal is an alert** (`net_tls_ext_refusals`, and every case again
under `f64` in `net_tls_ext_f64`):

- *Malformed input is `decode_error`:* a message announcing more than
  `TLS_MAX_HANDSHAKE_MESSAGE` (64 KiB) bytes, refused from its header, and
  a call carrying more than one maximal message, refused before it is
  copied; a body cut short so that a vector runs past it; a
  session id over 32 bytes; an empty or odd-length `cipher_suites`; an empty
  `supported_versions`; a key share whose length runs past its extension;
  an empty ALPN name; an empty host name or name list; a byte after the
  extensions block; a byte after the contents of a known extension
  (`supported_versions`, `key_share`, ALPN, `server_name`); a Finished of the
  wrong length; and a window outside the parser's buffer.
- *A duplicate is `illegal_parameter`* (RFC 8446 §4.2): an extension sent
  twice, two shares for one group, two host names.
- *Out of turn is `unexpected_message`:* a message at a level the state does
  not expect, a byte after a message that ends the client's flight (RFC 8446
  §5.1), a message of the wrong type, anything while the server waits for its
  own signature, and anything after the handshake.
- *A failed negotiation:* no TLS 1.3 in `supported_versions`
  (`protocol_version`, including a hello with no extensions), or a
  `legacy_version` of SSL 3.0 or below (§D.5); any other `legacy_version`
  is not consulted, as §4.2.1 requires, and a hello saying 0x0301 or 0x0304
  there is accepted. A compression method other than null, or a
  `pre_shared_key` that is not the last extension (§4.2.11), is
  `illegal_parameter`; no common suite, neither x25519 nor secp256r1 in
  `supported_groups`,
  or the server's signature scheme not offered (`handshake_failure`); no
  `signature_algorithms`, `supported_groups` or `key_share`, or no transport
  parameters over QUIC (`missing_extension`); no ALPN protocol in common, or
  none at all over QUIC (`no_application_protocol`, `net_tls_ext_alpn`,
  `net_tls_ext_quic`).
- *The caller's mistakes are `internal_error`:* a random or key of the wrong
  length, an empty certificate chain, a receive window outside its buffer, and
  a signature that is empty, over 65,535 bytes or handed over at the wrong
  time.
- A failed server stays failed and answers the same alert to every call.

**No weak key exchange is completed.** A low-order x25519 share, whose shared
secret is all zeros, is `illegal_parameter` before any ServerHello is written
(RFC 8446 §7.4.2, RFC 7748 §6.1); a share of the wrong length is
`illegal_parameter`. A secp256r1 share goes to `p256Ecdh`, which refuses a
point that is not uncompressed or not on the curve, so that is
`illegal_parameter` too, before any ServerHello (§4.2.8.2;
`net_tls_p256`: "a secp256r1 share off the curve is illegal_parameter", "a
64-byte secp256r1 share is illegal_parameter", "a 66-byte secp256r1 share is illegal_parameter", "a 65-byte
secp256r1 share whose prefix is not 0x04 is illegal_parameter", "a compressed
secp256r1 point is illegal_parameter"). The server picks the group:
X25519MLKEM768 (0x11EC) whenever the client lists it, then x25519, then
secp256r1 only for a client that lists it alone, and a HelloRetryRequest for
the chosen group when the client sent no share for it ("over x25519, the
server's preference"; "a HelloRetryRequest whose key_share names secp256r1",
then "over secp256r1"). A client listing X25519MLKEM768 that shares only
x25519 is asked for the hybrid share (`net_tls_ext_hrr`: "a ClientHello
listing X25519MLKEM768 with only an x25519 share is answered, not refused",
"the server waits for a second ClientHello", "with a HelloRetryRequest whose
key_share names X25519MLKEM768", "the second ClientHello, with the hybrid
share, is accepted", "its ServerHello carries the 1120-byte hybrid share"):
taking its x25519 share would save that round trip and give up the
post-quantum half, which is the point of listing the group. A client listing
x25519 and secp256r1 that shares only secp256r1 is asked for x25519 too ("a
HelloRetryRequest, since x25519 is listed"): taking its P-256 share would
save that round trip, but the HelloRetryRequest vectors other tests check
byte for byte against Python fix this rule, so it stays; a second
ClientHello still without the share is `illegal_parameter` ("a second
ClientHello still without the X25519MLKEM768 share is illegal_parameter,
though it has an x25519 one"), an X25519MLKEM768 share that is not 1,216
bytes is `illegal_parameter` with no HelloRetryRequest ("an X25519MLKEM768
share one byte short is illegal_parameter", "without a HelloRetryRequest"),
an X25519MLKEM768 share whose encapsulation key fails FIPS 203's modulus
check (a coefficient of 4095) is `illegal_parameter` and leaves the server
failed with no ServerHello ("an X25519MLKEM768 share whose key fails the
modulus check is illegal_parameter", "and the server has failed", "without a
ServerHello"; they fail with `encapsulate`'s refusal branch, or with the
modulus guard in `mlkemEncaps` loosened to 4096), `mlkem768EncapsInto` refuses each
wrong size of ek, m, ciphertext and key and an ek failing the modulus check
with K left unwritten, and on ACVP's ML-KEM-768 encapsulation vector (tcId
26) gives the published c and K, the same as `mlkem768EncapsCiphertext` and
`mlkem768EncapsSharedSecret` (`net_tls_ext_hrr`, `encaps.ts`), and one
listing none of the three groups is
`handshake_failure`. The server's ephemeral entropy is `TLS_SERVER_EPHEMERAL_SIZE`
(64) bytes: the first 32 are the x25519 key, or the secp256r1 scalar with
its top bit cleared, below the group order, in the same `Secret` the x25519
exchange wipes. The all-zero test reads all 32 bytes with
`timingSafeEqual`, since the secret is secret, and runs inside `expose`, on a
`Secret` that is wiped on every path whichever way the test goes.

**One HelloRetryRequest, and its transcript** (`net_tls_ext_hrr`): RFC 8448
§5's `message_hash` transcript and the schedule over it, a constructed retry
whose HelloRetryRequest, ServerHello and handshake traffic secrets match an
independent Python model, a second ClientHello still without the share
(`illegal_parameter`, with no second HelloRetryRequest), and one whose suites
no longer allow the chosen suite (`illegal_parameter`).

**The client Finished is compared in constant time.** `handleFinished` checks
the length (public) and then compares all HashLen bytes with
`timingSafeEqualAt`; a single flipped bit is `decrypt_error`.

**Bounded memory.** The input buffer holds at most one message of at most
`TLS_MAX_HANDSHAKE_MESSAGE` bytes plus its header: a call that would take it
past that is refused before its bytes are copied, a message announcing more is
refused from its header, and a byte past the end of a message is refused
rather than kept.

**The one-shot derivations hold their secrets as `Secret`s.** Each secret
parameter is typed `Secret<u8[]>`, so the checker refuses a plain array there
(`tests/cases/reject_secret_tls_plain_key`, Argument 3 of `tlsHandshakeSecret`). `net_tls_rfc8448`, `net_tls_ext_hrr` and
`net_tls_ext_refusals` (in `f64` mode `net_tls_rfc8448_f64` and `net_tls_ext_f64`) reproduce every secret, key and IV
through the `Secret` forms and wipe each one they are answered. The check
`tls: the one-shot derivations' wipes survive opt -O2 (the early secret's zero salt and input, the derived salts, the master secret's zero input, finished_key)`
in `tests/wipes/tls.js` counts each derivation's own wipes after `opt -O2`.

## Properties verified: the record layer and the carrier (T2)

**RFC 8448 §3's records, byte for byte** (`tests/link/net_tls_record_rfc8448`,
and under `f64` in `net_tls_record_f64`): all nine records of the trace —
ServerHello in the clear, the server's flight as one 679-byte record, the
client's Finished, the NewSessionTicket, both sides' application data and
both `close_notify`s — sealed by `TlsRecordProtection` under the trace's keys
at the trace's sequence numbers, and each opened back by its reader; the
ClientHello record is read whatever its legacy version says (§5.1).

Replayed through `TlsRecordServer`, the trace's ClientHello record brings back
the trace's ServerHello record and, once signed, its flight record, and the
client's Finished, data and `close_notify` records open the connection, read as
the fifty bytes and end the stream. Over a socket (`net_tls_record_tcp`,
`_f64`), a Nish client sends the same records to the carrier and gets the same
ServerHello and flight records back.

**Where the stream is cut changes nothing.** The client's stream through
`TlsRecordReader` cut in two at each of its 354 inner points, fed a byte at a
time and under 64 seeded random cuttings, and the whole replay through
`TlsRecordServer` at each of those cuts, a byte at a time and under 16 random
cuttings: the same records, the same bytes sent, the same state.

**Other suites and padding, against an independent model.** ChaCha20-Poly1305
and AES-256-GCM-SHA384 records, records with 3, 7 and 13 bytes of padding and
KeyUpdate's next secret over both hashes match Python's `cryptography` and
`hmac`, and one protection carries each suite in turn
(`net_tls_record_refusals`).

**Every refusal is an alert** (`net_tls_record_refusals`, `_f64`):

- *`record_overflow`:* a header announcing a body over 2^14 + 256 bytes,
  refused from the header before the body is waited for; a cleartext record
  over 2^14 bytes; a decrypted record over 2^14 + 1.
- *`bad_record_mac`:* one flipped bit of a tag or of a ciphertext; a record
  read at the wrong sequence number; a body shorter than a tag and a type; a
  record under keys a KeyUpdate replaced; a cleartext record once the read
  keys exist. A refused record spends no sequence number, and nothing of it
  is used.
- *`unexpected_message`:* a content type nobody defined, outside or inside;
  a protected record that is nothing but padding (§5.4); application data in
  the clear, or before the client's Finished; an empty handshake record; a
  `change_cipher_spec` before the first ClientHello, after the client's
  Finished, inside a protected record, of any value but 1 or any length but
  1; a `change_cipher_spec` or an alert between the records of one handshake
  message, and application data between those of a KeyUpdate (§5.1); a
  KeyUpdate not at the end of its record; and any post-handshake message but
  KeyUpdate.
- *`decode_error`:* an alert that is not two bytes; a KeyUpdate whose length
  is not 1. *`illegal_parameter`:* a `request_update` other than 0 or 1.
- *The peer's alerts:* `close_notify` ends its stream, after which records
  are dropped (§6.1); `user_canceled` is passed over; any other description,
  one nobody defined included, ends the connection with nothing sent back.
- *Too many KeyUpdates:* the sixty-fifth KeyUpdate a connection takes from
  its client is `unexpected_message` (`TLS_RECORD_MAX_KEY_UPDATES`, TLS-3).
- *Records that carry nothing:* seventeen in a row of `change_cipher_spec`,
  empty application data, `user_canceled` or KeyUpdate (each of which costs
  two key derivations) are `unexpected_message`, Go's `maxUselessRecords`;
  application data or a handshake message starts the count again.
- *Ends:* a stream that ends without `close_notify`, or inside a record, is
  truncation and fails the connection; one whose `close_notify` is still
  waiting behind unread data is not, and the alert counts once it is read.
  After the server's own `close_notify` nothing more is sent — no KeyUpdate
  answer, no alert — and a `close_notify` that finds the output full waits
  for room rather than being dropped.
- *The caller's mistakes are `internal_error`, or a negative count:* a window
  outside an array, an output too small, content over 2^14 bytes, a padding no
  record can carry, an unknown suite or a secret of the wrong length, a
  sequence number below 0 or at 2^53 − 1, an AES or ChaCha20 key that is not one, a
  signature when none is due, a P-256 key that is not one, and a `TlsServer`
  that already refused its configuration or randomness. A handshake that
  fails before its ServerHello wipes the ephemeral key it never used.
- *A spent pool or an HKDF refusal is `internal_error`, not a panic*
  (examples-strict S7b). A `TlsRecordReader` that borrows from a shared pool
  whose buffers are all lent answers `-TLS_ALERT_INTERNAL_ERROR` from `push`
  and takes nothing, through `BufferPool.tryTake`; once a buffer comes back
  the same push is taken (`tests/link/net_tls_record_pool_spent`, "exits with
  0 and stdout matches expected.out"; without the test in `push` the pool
  panics and the program exits 1). A `TlsRecordServer` that finds a shared pool
  spent, its reader's included, fails its connection with `internal_error` the
  same way (`tests/link/net_buffer_pool_spent`). A give the pool refuses is
  reported too: the reader's `borrowFrom` and `reset` answer `false`, and a
  `TlsRecordServer` fails its connection with `internal_error`
  (`tests/link/net_buffer_pool_misgiven`). Unlike every other failure, that
  one wipes no key itself: the keys stay until `wipeKeys`, which
  `TlsTcpServer` calls when it closes the slot. The schedule's held forms
  (`tlsDeriveSecretHeld`, `tlsHandshakeSecretHeld`, `tlsMasterSecretHeld`,
  `tlsFinishedVerifyDataHeld`) answer `false` or `null` for an argument out of
  range instead of panicking, and `TlsClient` turns that into
  `internal_error`. **Untested:** the client passes them only the pool's own
  secrets and its own transcript hash, so no check reaches that arm through a
  handshake; the held forms' own refusals are pinned by
  `crypto_hkdf_held_into_hash`, `_into_output` and `crypto_hkdf_held_label`.
  Every early return of `handleFinished`, the new `internal_error` arms
  among them, goes back through `drain` to `fail`, whose `wipe` zeroes both
  pools, the handshake secret with them. **Untested:** no check reaches
  those arms, for the reason above.
- *A refused key derivation leaves no partly written key* (examples-strict
  S7b). `TlsRecordProtection`'s `derive`, `installHeld`, `advance` and
  `advanceHeld` run the direction's `clear`, which zeroes its key, IV and AES
  schedule, before they answer `false` for a secret `tlsTrafficKeysInto`,
  `tlsTrafficKeysFromHeld` or the "traffic upd" step refuses. The wipe is
  counted by the `tls` wipe groups (`TlsRecordServer.advance`,
  `TlsRecordClient.updateReadKeys`, `tlsClientInstallHeld`), which drop if
  the `clear` goes. **Untested:** the record layer passes them only secrets
  of its own suite's hash length, so no check reaches a `false` from them.

**The handshake goes on records the way RFC 8446 puts it there.** The flight
waits for the signature and goes out as one record; everything after the
ServerHello is under the handshake keys, an alert sent before the flight
included (`net_tls_record_tcp`'s signing key that is not one); keys change
only at a record boundary; a client's session id brings one compatibility
`change_cipher_spec` after the server's first handshake message, a
HelloRetryRequest included, and no second; a flight larger than the output
buffer is held back and sealed in records of at most 2^14 bytes as it drains.

**KeyUpdate, both ways and on a schedule.** The client's KeyUpdate moves the
read keys; asked for one, the server answers under its old keys and moves its
own; `keyUpdate(true)` asks the client back; and once a key has protected
`recordLimit` records the writer sends its own KeyUpdate first (tested with
the limit brought forward from 2^24 to 2).

**Bounded memory after the handshake.** The reader, the output, the
application-data buffer and the open scratch are borrowed from pools the
carrier owns and given back, zeroed, when the connection ends (What moves
between connections, below); a caller that reads
slowly makes the connection stop asking to be read rather than buffer more;
two hundred echoes over a socket move the arena by 0 bytes, and so does each
of the 64 KeyUpdates a connection takes, answered (`net_tls_record_refusals`).

**A handshake keeps its state in the slot** (`tests/link/net_tls_memory`,
and under `f64` in `net_tls_memory_f64`). A thousand RFC 8448 handshakes
through one `TlsRecordServer` whose `TlsServer` is `restart`ed for each:
every ServerHello and flight record is the trace's, and after the first
`Arena.mark()` does not move: 0 bytes a handshake under AES-128-GCM, where
it was 52,808. A thousand ChaCha20-Poly1305 handshakes with a
P-256 leaf through one slot, their ClientHello padded past the first input
buffer so the first one grows it: every byte the recorded one, and
`Arena.mark()` unmoved after the first.

A thousand rounds in that slot of a HelloRetryRequest, a `restart` and the same
plain handshake: every plain one the recorded bytes, so `restart` undoes
`retried` and the `message_hash` transcript, and `Arena.mark()` unmoved. A
thousand connections over loopback through `TlsTcpServer`'s pool under
AES-256-GCM-SHA384 — accepted, handshaken and closed — the same: every byte the
recorded one, `Arena.mark()` unmoved, every slot free after. The slot's AES
schedules are secret and stay in it while the connection is open; `wipeKeys`
(what `TlsTcpServer.close` calls) and `start` (a slot handed its next
connection) zero both directions', which `net_tls_memory` pins.

`aesKeyInto` reproduces FIPS 197 Appendix C and `aesKey`'s schedule word for
word, refuses a key of another length or a schedule of the wrong size, and
leaves the arena unmoved inside `using a = arena()` (`crypto_aes_into`). The
HMAC and HKDF scratch the schedule runs in reproduce RFC 4231 and RFC 5869 and
leave the arena unmoved inside `using a = arena()` (`crypto_hkdf_scratch`).
`restart` with randomness of the wrong length fails the server with
`internal_error`, as the constructor does.

**No key reaches another connection.** `accept` copies the caller's ephemeral
key and server random into the slot and wipes the caller's key array, so a
program that refills one buffer of each for every connection (the loopback
test does) never has a slot's wipe reach the next connection's key, which as
an array of zeros would be a publicly known x25519 key, nor has a pending
handshake send the next connection's random. A random that is not 32 bytes,
or an ephemeral that is not `TLS_SERVER_EPHEMERAL_SIZE` (64), is refused with
-22 before any connection is taken, and its array left as it was. `TlsServer`
itself answers `internal_error` for one (`net_tls_ext_refusals`: "a 63-byte
ephemeral is internal_error", "so is a 32-byte x25519 key with no ML-KEM
randomness").

No record buffer carries a byte to the connection that borrows it
next: each is zeroed with `giveSecret` before it goes back to its pool, and
`net_tls_wipes` reads every byte of all four zero in the next borrower's hands
(What moves between connections, below). A failed connection, or the
carrier's slot close (`wipeKeys`),
wipes everything `TlsServer` still held, the exporter secret included
(`net_tls_record_refusals`); a key that does not install fails the connection
rather than leave a direction in the clear, and `seal` refuses application
data in the clear.

**Every key is wiped when the connection ends** (`tests/link/net_tls_wipes`,
and in `f64` mode `net_tls_wipes_f64`): a real handshake under each of the
three suites fills both directions and `TlsServer`, and then each end is
taken in turn. After `fail` on a record whose tag does not verify, whose
`bad_record_mac` the client opens under the write keys first, after the
client's own error alert, after a stream cut off without `close_notify`, and
after `abort`, every array of both
directions (both keys, the IV, every word of both AES schedules and both
words of H), both traffic secrets and every secret `TlsServer` holds read
zero.

After `close` the resumption master secret reads zero at once and the
write direction once the `close_notify` is sealed, after the data it waited
behind when `output` was full, while the read direction still opens what the
client sends, until the client's own `close_notify` wipes it; the carrier's
slot close then wipes the rest, and over loopback
`TlsTcpServer.close` leaves every key of the slot zero.

A program that drives `TlsRecordServer` itself, without `TlsTcpServer`, calls
`wipeKeys` after the connection closes, as the carrier's slot close does: a
clean close leaves the exporter secret, which is the caller's to read, and the
client Finished the server expected in `TlsServer` until then.
`TlsServer.restart` wipes every secret array of both hashes, the
CertificateVerify input's too, and `TlsRecordServer.start` both directions'
keys, IVs and AES schedules and both traffic secrets, so that after the two, as
a slot is handed its next connection, all of them read zero.

Before each end of an open connection (a failure, a close, the slot close, a
restart) each key, IV, round-key and H array, both traffic secrets of the
suite's hash and the resumption and exporter secrets are read as not zero on
its own, so that none of those wipes is shown by an array that was empty; the
failures before the handshake is done check only that the slot holds something,
and `TlsServer`'s handshake arrays (its pool's secrets and scratch, the client
Finished it expects) are pinned by the `-O2` counts rather than by such a read.

A handshake that fails before it is done leaves every key zero
too, whether aborted while it waits for the CertificateVerify signature or
refused with `decrypt_error` at a client Finished that does not verify; by
then the ephemeral key reads zero once the ServerHello is written, and the
handshake secret and the client's handshake secret once the flight is
signed. After a KeyUpdate the client asks to be answered, both traffic
secrets are the next generation written over the one they replace and the
next-secret scratch of both directions reads zero.

The exchange's words, the handshake secret and the ephemeral key read zero
after a handshake, and so do the client's handshake and application secrets
`TlsServer` handed over; the exchange's words read zero after an exchange
refused for a low-order share. On `ab9099e`, before the stage, 39 of the 98
checks it then had fail; each wipe the read-backs pin was also deleted in turn,
on this stage's head, to show a read-back or an `-O2` count fail.

The check `tls: the wipes survive opt -O2 (both directions' keys, IVs and AES schedules; the traffic, handshake, exporter and resumption secrets; the exchange's words; a resumed handshake's PSK, early secret, binder key and salt)`
(`tests/wipes/tls.js`) counts each of those wipes after `opt -O2`, exactly,
per root, and each was deleted in turn to show its root's count drop. Its
roots include the handshake's own wipes: the nonce `TlsRecordProtection.open`
wipes, the master secret `TlsServer.sign` wipes, the handshake secret
`handleFinished` wipes, the last connection's traffic keys
`TlsRecordServer.start` wipes, and the ephemeral key, the handshake and
client handshake secrets and the client's application secret
`TlsRecordServer.advance` wipes.

**The carrier against the world** (the `net_tls_tcp` block of `tests/run.js`):
openssl s_client completes a handshake under each of the three suites,
including a KeyUpdate it asks to be answered, and Node's https GETs a page over
ALPN `http/1.1`, each with the server's own report of the suite, ALPN and
SNI it negotiated. Over loopback the pool sheds a third client for two slots,
closes clients that hang up or reset mid-handshake as a cut stream and as a
socket failure, and frees every slot, with every record buffer back in its
pool.

With tickets on, `net_tls_resume`'s ten `tcp:` checks take a full handshake
through one slot of a `TlsTcpServer` to a ticket `TlsTcpServer.issue` sends,
resume a second connection accepted into the restarted slot through
`TlsTcpServer.resume`, unsigned and on identity 0, refuse the same ticket a
third time as a replay, and answer `resume` and `issue` on a slot the carrier
does not hold with `TLS_RECORD_DONE`.

## Properties verified: record_size_limit (WP39 G3)

RFC 8449 lets a client cap the records it is sent: a client with little
memory, or one that must authenticate a record before it can use any of it,
sends `record_size_limit` (extension 28), and the server may then send no
protected record whose inner plaintext — content, content type and padding —
is longer. The server reads it in `tlsReadRecordSizeLimit` and keeps it in
`TlsServer.peerRecordSizeLimit`; `TlsRecordServer.writeCap` turns it into
the most content and padding one record may carry, which `maxChunk` and
`sealRecord` both apply, so a handshake flight, an application write, a
KeyUpdate and an alert are all held to it. Records in the clear (the
ServerHello, an alert before keys) are not, as §4 says.

| Property | How it holds | Test |
| --- | --- | --- |
| No protected record passes the client's limit | `writeCap` is the limit less one for the content type, never above 2^14; `maxChunk` is that less the padding; `sealRecord` refuses with internal_error any record that does not fit, so nothing past it is ever sealed | `net_tls_record_size_limit`: limits of 64 and 512, with and without padding, read off the record lengths on the wire for the flight and a write; the fullest record is exactly the limit |
| A limit below 64 is illegal_parameter (§4) | `tlsReadRecordSizeLimit` refuses it; the first fault of the hello wins | `net_tls_record_size_limit`: 63 and 0, each a fatal alert in the clear |
| A malformed extension is decode_error | the body must be exactly two bytes, checked before the value, so a short or long body is never read as a limit | `net_tls_record_size_limit`: bodies of 0, 1 and 3 bytes |
| A limit past 2^14 + 1 is the TLS 1.3 maximum (§4) | clamped as it is read | `net_tls_record_size_limit`: 65535 is kept as 16385 and the records are the usual ones |
| The server answers with its own limit only when asked (§4) | `ownRecordSizeLimit`: 16385 in EncryptedExtensions when the client sent the extension and the configuration's `extraExtensions` carries none; nothing otherwise | `net_tls_record_size_limit`; RFC 8448's trace, whose EncryptedExtensions passes its own through `extraExtensions`, still reproduces byte for byte (`net_tls_record_refusals`) |
| QUIC is untouched | QUIC carries the handshake in its own frames, not TLS records, so over QUIC the limit is never kept and none is sent | the `quic` and `net_tls` sections pass unchanged |

**Cost.** Each protected record carries 22 bytes it does not deliver: the
5-byte header, the content type and the 16-byte tag. At 2^14 that is about
0.13% of what is sent; at a client's limit of 64, which leaves 63 bytes of
content a record, it is about 35%, and a write is cut into that many more
records, each a seal. The client chose the limit, and pays in bandwidth what
the server pays in work; the work is bounded per byte written, so a small
limit does not let a client ask for more than a slow reader could.

## Properties verified: resumption

What the psk-wire (#673), ticket-seal (#680), server-resume and interop-resume stages pin, and
where the code departs from the design under "Resumption" below, which is
kept as written.

**Tests.** Each is a link test, named by the link loop's check `` link/${name}:
exits with ${wantCode} and stdout matches expected.out ``: `net_tls_psk_wire`
and `net_tls_psk_wire_f64` (the codec's half of the fallback table and RFC
8448's resumption values), `net_tls_ticket` and `net_tls_ticket_f64` (the seal,
the open, the keys' rotation and the strike register), and `net_tls_resume` and
`net_tls_resume_f64`, 148 checks: rows 1 to 18 of the fallback and abort table,
each with a negative case, and four offers of two identities where the first is
refused (rows 4, 5 and 6 then a ticket that resumes, and a replay then none);
the PSK, early secret, binder key, salt, opened PSK and handshake secret read
back as zero after rows 1 to 9 and 17, and the resumption master secret after
rows 9 and 17 and once rows 2 to 7 are issued their tickets; the ephemeral key
read back as zero once the ServerHello is written, after a resumed run (row 1)
and a ticket-offering fallback (row 2), which keeping it on every
ticket-enabled or every resumed connection fails; every ServerHello's x25519
share, resumed, a ticket-offering fallback or resumed after a HelloRetryRequest
(row 15), equal to the server's own public key and not the zero scalar's;
`issue` pinned (a second call answers false and writes nothing,
`TLS_RECORD_TICKET` drops, a lifetime of 7200, the nonce `[0]`, a
`ticket_age_add` that differs across connections, and no ticket for a server
name over 255 bytes, whose resumption master secret is zeroed); a resumed
ClientHello with a low-order x25519 share failing with the salt zeroed; `QUIC:
enableTickets leaves tickets off`; 100 rounds through one restarted slot, 90
resumed and 10 replays that fall back to a signed full handshake, each issued a
ticket, with `Arena.mark()` unmoved after the first fallback; and twelve `tcp:`
checks through `TlsTcpServer` over loopback (the carrier paragraph above), the
resumed and the fallback ServerHello's share among them. `net_tls_psk_many`, 6
checks, is row 19. `net_tls_resume_bench` is the measurement.

`net_interop_server` and `net_interop_server_f64` run the interop server's
in-process checks, the HTTP/2 port's tickets among them, over loopback:
`tickets: a first connection is a full handshake, its Finished verified, and
issued a ticket`, `its ticket resumes the next connection, the server's
Finished verified, and a new ticket issued`, `the same ticket replayed falls
back to a full handshake`, `/close on the resumed connection: 200, its body,
then GOAWAY`, `and the server closes the connection`.

Then two rotation turns, each made by `rotateTickets` in `h2.ts`, the
function `run`'s own turn calls, after the caller's `wipe` of its previous key:
`a second full handshake under the first key is issued a ticket`,
`after one rotation turn, a ticket sealed under the first key resumes under the previous one`,
`and a full handshake after it is issued a ticket sealed under the second key`,
`after the second turn, a ticket sealed under the first key falls back to a full handshake`,
`and one sealed under the second key resumes under the previous one`.
Every ticket in them comes from a full handshake and is offered once, so the
second turn's refusal is the retired key's, not the strike register's.

That the retired key is wiped is not read back at run time: a `Secret` cannot
be read after its wipe, and the turn cannot leave it unwiped, since `previous`
cannot be assigned again while it holds an unwiped `Secret` (NL2442). The rest
of `run`'s rotation wiring in `cli.ts` is checked by reading only: the
`tlsTicketKeyDue` gate, `previous = current` before `rotateTickets`, and the
order of the keys passed to `step` (current, then previous).

The checks above call `rotateTickets` directly, and in CI the server never runs
long enough, or seals enough tickets, for `run` to rotate. The `-O2` wipe-count
pin on `ticketRotationTurns` (below) covers the rotation turn in
`tests/link/net_tls_ticket`, written against `std/net/tls/ticket.ts`, not the
interop server's. The interop job's checks against curl and Chromium are in the
paragraph below.

**The saving.** `link/net_tls_resume_bench: a resumed handshake costs the
server under 0.85x a full one` reads the medians the bench prints over 41
interleaved rounds of a full handshake, a byte-identical copy of it and a
resumed one, each on a server whose random and x25519 key are drawn fresh.

Re-measured after the stage's first review round, nine runs, eight of them:
full 416–436 µs, its copy within 1.2% of it (the noise band), resumed
256–262 µs, 0.60–0.62x; the ninth, on a loaded machine, was slower in all
three arms alike (full 712 µs, resumed 452 µs, 0.63x). `psk_dhe_ke` still does
the x25519 exchange, and leaves out the certificate and the P-256 signature.
On the wire a full handshake is 854 bytes and a resumed one 637, both sides
and the NewSessionTicket counted.

**Wipes.** The resumption roots of `tls: the wipes survive opt -O2 (both
directions' keys, IVs and AES schedules; the traffic, handshake, exporter and
resumption secrets; the exchange's words; a resumed handshake's PSK, early
secret, binder key and salt)`: `nish.TlsServer.exchangeKeys` 6,
`masterSecretStep` 9, `sign` 17, `selectTicket` 20 (the opened PSK on each
refusal, and `tlsTicketOpen` under both keys), `bindTicket` 8 (the opened PSK
once it is in the pool; the plain copies of the PSK, early secret and binder
key; the PSK's and binder key's arms of `zero`; and the early secret's and
binder key's derivations, 1 each), `saltFromEarly` 1, `writeResumedHello` 3,
`resume` 72, `resumptionPsk` 1, `writeTicket` 10 (the issued ticket's PSK and
`tlsTicketSeal`'s 8), `issue` 11, `TlsServer.wipe` 25 (one for the ephemeral
key and twelve for each of the two `TlsSecretPool`s: its ten secrets, the
expected client Finished and the CertificateVerify input), `restart` 29 and
`fail` 6.

Each was shown counted by deleting it and watching
its root drop, but one: without `resume`'s arm of `zero` for the early
secret, `opt` turns a `zero` it inlined elsewhere into a `nish_wipe` call and
`resume` still reads 72, so `net_tls_resume` reads that secret back as zero
after every row instead.

**Against curl and Chromium** (interop-resume, `.github/workflows/interop.yml`).
The interop server (`tests/link/net_interop_server`) turns tickets on for its
HTTP/2 port: `run` in `cli.ts` holds the current and the previous key in
locals, rotates them as Ticket keys says (it wipes the previous key, the
current one takes its place and `rotateTickets` draws the next), and lends both to each `step` (the
current one as both until the first rotation); the
slot's turn calls `TlsTcpServer.resume` on a ticket offer and
`TlsTcpServer.issue` once the connection is open, and logs `tls: full` or
`tls: resumed` once per connection.

A GET of `/close` answers `closing` and sends GOAWAY, so the next request has
to open a new connection. The curl job's step `curl --http2 resumes a TLS 1.3
session` runs the pinned curl (BoringSSL, without `--ssl-sessions`) once over
two `/close` URLs, so it keeps the first connection's ticket for the second,
and checks `curl --http2 opens a new connection for the second /close`
(`num_connects` reads `1 1`; two URLs on one connection read `1 0`) and `the
server resumed curl's second connection` (the log's new handshake lines are
exactly `tls: full` then `tls: resumed`).

The chrome job's step `Chromium resumes a TLS 1.3 session on a second
connection`, under both its certificates, runs
`tests/interop/chrome-resume.py`: it reads the certificate from the HTTP/2
port, checks its SHA-256 against the server's `--hash-file`, waits for the
server to log that read's handshake and close, launches Playwright's Chromium
with `--ignore-certificate-errors-spki-list` set to the base64 SHA-256 of its
SubjectPublicKeyInfo, and navigates to `/close` twice; it passes only if the
server logged `tls: full` for the first navigation, then closed that connection
(a close line after that handshake's), and logged `tls: resumed` for the
second, and a wait on the log that runs out fails naming what never came. The
verdict is the server's log in both jobs, not the client's.

**Outcome:** Chromium 141.0.7390.37 (Playwright 1.56.0) resumes under the SPKI
pin, with the minted certificate and with one openssl makes; so does curl 8.17
with BoringSSL, and curl 8.5 with OpenSSL run by hand.

**As built.** Where the code departs from the design below:

- **`exchangeKeys` is 6, not 7.** Both salt `secureZero`s run on every
  handshake (What stays in memory).
- **The PSK, the early secret and the binder key are `TlsSecretPool`
  `Secret` fields** (`psk`, `early`, `binderKey`), so `TlsServer.wipe`
  reaches them as it reaches the rest of the pool (twelve secrets a pool,
  counting its plain arrays). The opened ticket's `TlsTicketState.psk` is a
  plain array, `secureZero`d once it is copied in or refused.
- **Two `TlsTicketState`s,** `opened` for the ticket being resumed and
  `issuing` for the one being sealed, so issuing never overwrites what a
  resumption read.
- **A local strike probe.** `tlsServerStrikeProbe` reads the register's chain
  for the id, bounded by `longest` as `take` is (#680), in `selectTicket`
  before the binder: a replayed ticket costs no HMAC. `take` still decides,
  after the binder.
- **A full register still calls `take`,** so the refusal is counted (row 7).
- **The `ticket_nonce` is one byte,** 0; `ticket_age_add` is drawn in
  `writeTicket`, when the ticket is sealed.
- **The previous key is a required parameter** of `resume`; a program with
  one key passes it as both.
- **`signature_algorithms` is checked late only when a ticket is offered**
  (row 14); without `pre_shared_key` the order is as before.
- **`TLS_NO_IDENTITY` is -1,** the index `answerHello` is given for a full
  handshake.
- **The resumption master secret is wiped early,** as the connection opens,
  when no ticket will be issued to it (no `psk_dhe_ke` in the client's modes,
  or a server name longer than a ticket holds), and otherwise by `issue`,
  not only on `close`.
- **The NewSessionTicket is sealed in `pump()`,** the record server's
  output step, after `issue` writes it.
- **`TlsTcpServer.resume` and `issue` answer `flush`'s interest,** and
  `TLS_RECORD_DONE` for a slot the carrier does not hold.
- **The bench's figure is recorded in `tests/run.js`,** beside its check,
  not in `tests/runtime-budgets.js`: it is a ratio, not a ceiling.
- **#680's seal wipes twice** (As built under Ticket keys), and **#680's
  `take` scans only to `longest`** (As built under Anti-replay).

## What moves between connections

*Written with the stage that pools the record buffers (#713); it names
functions rather than lines, as they stand in #713's squash commit on
`main`.*

A `TlsTcpServer` slot used to make its four record buffers in the
constructor and keep them for its life, so a pool of 1,024 slots held four
times 1,024 of them whether or not a client ever connected. They are now
borrowed from four `BufferPool`s the carrier owns (`TlsRecordPools`, made in
`TlsTcpServer`'s constructor and handed to each slot by
`TlsRecordServer.borrowFrom`), taken on the first byte a connection needs
them for, kept while it lasts, and given back when it ends. A buffer
another connection held is the one thing that moves between connections, so
every one goes back through `BufferPool.giveSecret`, whose volatile stores no
optimisation removes, never through `give`:

| Buffer | Pool's size | What it held | Given back, zeroed |
|---|---|---|---|
| `output` | 2 · `TLS_MAX_RECORD` | Records sealed to send: the ServerHello and any alert before the handshake keys in the clear, every later handshake message and the application data as ciphertext | `giveSecret(output, outputUsed)` in `TlsRecordServer.giveBackIdle`, when the connection ends with every byte sent (`outputStart === outputEnd`), else in `release` |
| `plain` | 2 · `TLS_MAX_PLAINTEXT` | Decrypted application data waiting for the caller | `giveSecret(plain, plainUsed)` in `giveBackIdle`, when the connection ends with the caller having read it all, else in `release` |
| `scratch` | `TLS_MAX_PLAINTEXT` | The record being opened, its plaintext once the tag verifies | `giveSecret(scratch, TLS_RECORD_SCRATCH_SIZE)` in `giveBackIdle`, when the connection ends: `open` may write as far as the ciphertext, so all of it |
| reader | `TLS_MAX_RECORD` | Ciphertext records, and the ClientHello, as read off the socket | `giveSecret(buffer, TLS_MAX_RECORD)` in `TlsRecordReader.giveBack`, from `reset`, when the connection ends |

`giveBackIdle` runs in `wipe`, which every close, and every failure but a
buffer its pool refuses, reaches through `wipeKeys` (that one waits for the
slot close), and in `start`, which also resets the reader;
`release`, which `TlsTcpServer.close` calls after the last flush and
`wipeKeys`, drops what is left unsent or unread and gives all four back, so
a free slot holds none when `start` hands it its next connection.

`used` is how far the borrower wrote, so `outputUsed` and `plainUsed` are the
furthest end each buffer reached since it was taken; the scratch and the reader
are given back with all of their size. `sealRecord` counts a record's room in
`outputUsed` before it seals, so a seal that refuses part-way still has what it
wrote zeroed. A free slot is marked failed when it is built
(`TlsTcpServer.make`, which `build` calls on the first accept into it), as it
was when its first handshake was refused for empty randomness, but without
sealing an alert, so a stray call on it fails closed and borrows nothing.

`giveSecret` zeroes the whole buffer whenever `used` is above 0, so a buffer
goes back once a connection, not once a record: giving all four back after
every record, as this stage first did, zeroed some 96 KB a request and cut
HTTPS/1.1 throughput to 0.37 of what it was.

The key-bearing arrays do not move: the traffic secrets, both directions'
keys, IVs and AES schedules, and `TlsServer` with its secret arrays stay in
the slot, made once, and keep the wipes the sections above describe. Two
buffers of `TlsServer` stay per slot too, because each is under 5% of what a
slot now costs: its `input`, which starts at 2,048 bytes (`TLS_INPUT_START`,
3.9% of the slot), and the flight it writes before sealing, sized by
`tlsFlightCapacity` to the certificate it is given — about 0.45 KB for the
interoperability server's minted P-256 leaf of 279 bytes DER, under 1%.

Evidence:

- **Zeroed reuse** (`net_tls_wipes` and `_f64`): with one buffer of each in
  the pools, connection A is sent a record of 4,000 bytes of `0xa5` and seals
  the same back, so all four hold the pattern ("connection A holds the
  pattern it was sent and the record it seals, borrowed from the pools"); A
  ends ("A ends and gives every buffer back: lent() is 0"), and whoever
  borrows next takes the same buffer from each pool, since none other was
  made, and reads every byte zero ("the next borrower takes the same buffer
  from each pool and reads every byte zero: output, plain, scratch,
  reader").

  With the four give-backs changed to `give(buf, 0)`, which zeroes
  nothing, that check fails with `4007 4000 4000 4004` bytes held.
- **Nothing lent once connections end**: `net_tls_record_tcp` ("with every
  connection ended the record pools have lent nothing: lent() is 0", and
  "over every connection of the run, two slots made two output, scratch and
  reader buffers and one plain one: the pools only grow to what is borrowed
  at once", which pins `2 1 2 2`) and `net_tls_memory`
  ("and with every connection ended the record pools have lent nothing:
  lent() is 0", after its thousand over loopback).
- **Flat after warm-up**: `net_tls_memory`'s thousand connections over
  loopback make four buffers in all, one of each ("the first connection made
  one buffer of each of the four pools and the other 999 made none: flat
  after warm-up"), and move `Arena.mark()` 0 bytes after the first. The
  0-byte checks above pass: `net_tls_record_refusals`' echoes and
  KeyUpdates and `net_http2_tls` unchanged, and `net_tls_memory`'s
  handshakes in one slot with their mark taken after the second `start`,
  the slot's first give-back, which grows each pool's free list once.
- **An idle pool holds none**: a `TlsTcpServer` of 1,024 slots that no
  client connects to has made no buffer in any pool (`net_tls_memory`, "a
  TlsTcpServer with 1,024 slots and no connections has made no buffer in any
  pool").

Measured with `bench/pool-rss.mjs --per-pool --slots 1024` (three runs
each, every run alike), the interoperability server's HTTPS/1.1 pool of 1,024
slots with nothing connected is resident at 40.2 MB where it was 92.8 MB,
and listens in 19 ms where it took 40: 25 kB a slot over the one-slot server,
where it was 78 kB. HTTPS/1.1 throughput (`bench/h2load.mjs`, h2load `--h1`,
16 clients, five rounds) is 1.016 (0.839–1.081) of what it was, against an
A/A band of 0.996 (0.910–1.365): no change outside the noise.

### Slots built on the first accept

*Written with the stage that builds TLS slots lazily (#753, #744); it names
functions rather than lines, as of `c21e4a7` (#777), the commit that merged it;
`Http2TlsServer`'s connections followed in `cfecc62` (#767).*

A `TlsTcpServer` used to build every slot's `TlsRecordServer`, `TlsServer`
and server random in its constructor, so a pool sized for its peak paid for
the peak before its first connection. Its size is now a cap, as
`Http1Server`'s is (#734): the constructor builds no slot, and `accept`
takes the slot closed last from a free stack (`free`), else the next slot
past the high-water mark (`fds.length`), else answers `TLS_TCP_POOL_FULL`
and closes the socket without building anything.

A slot past the mark is built there, by `build`, and kept for every later
connection: so the first accepts take slots 0, 1, 2 …, finding a slot is O(1),
and `size()` answers the cap. `Http1TlsServer` builds the slot's
`Http1Connection` beside it, on the same accept, and `Http2TlsServer` its
`Http2Connection` (#767), except slot 0's, which its constructor builds so that
an `Http2Config` RFC 9113 does not allow is refused when the server is made
rather than at a client's first accept.

`build` makes what the constructor used to make for each slot, in the same
way: a 32-byte server random of the slot's own, a 32-byte zero key standing
in for the private key of a first handshake that never runs, and a
`TlsRecordServer` over a `TlsServer` of the two, marked failed without
sealing an alert, with tickets on if `enableTickets` has run.

Neither array reaches a handshake: `accept` copies the connection's own
randomness into the slot's random and hands it, with the caller's ephemeral
key, to `TlsServer.restart` before `start`, on every accept, exactly as it did
to a prebuilt slot, so the handshake's randomness and key are what they were
and a slot built this way is in the state a prebuilt one was in when its first
connection came.

What a stray call can reach is unchanged too: a slot never
built holds no descriptor, so `holds` refuses it and `flush` answers
`TLS_RECORD_DONE`, and `connection` of one answers `vacant`: one failed
connection no slot holds, shared by every such slot and allocated on the
first such read, once per server, with no ALPN, no tickets and never open, as a free slot's own connection reads. It is never slot 0's,
which may be another client's live session, and reading it builds no slot.
`Http1TlsServer.connection`, `alpn` and `refused` read the same way. A
slot out of range still names slot 0's connection, or `vacant` while slot
0 is not built.

Evidence:

- **`TlsTcpServer`** (`net_tls_record_tcp` and `_f64`): "a pool of three
  builds no slot before its first accept"; "a pool built as it accepts takes
  slots 0, 1, 2 in order, building each on its first accept"; "with size
  slots busy the next is shed with TLS_TCP_POOL_FULL and nothing more is
  built"; "a closed slot is taken again, its TLS state kept rather than built
  anew"; "the first accept into each slot moves Arena.mark(); closing
  one and accepting into it again leaves it where it was"; and, over a pool of 16,384 on
  no socket, "a pool of 16,384 reports its size with no slot built", "a slot
  never built holds nothing: no descriptor, done to every call, -22 to reads
  and writes", "closing it and enabling tickets build nothing", "an accept
  with no listener answers tcpAccept's -9 and builds nothing" and "a
  never-built slot's connection is one no slot holds, made once, failed, with
  no ALPN, and building no slot".
- **`Http1TlsServer`** (`net_http1_server` and `_f64`): "TLS: a pool built as
  it accepts takes slots 0, 1, 2 in order, building each slot's connection
  and TLS state on its first accept", "TLS: a closed slot is taken again, its
  connection kept rather than built anew", "TLS: a slot never built holds
  nothing: no descriptor, H1_ERROR to next, done to the rest" and the rest
  of its `TLS: ` checks.
- **`Http2TlsServer`** (`net_http2_tls` and `_f64`): "one client at a time
  has used slot 0 alone, and slot 1's connection is not made (1 made)", "and
  a second fills the pool, accepted into slot 1", "and has made one slot's
  connection, slot 0's (1)" and "and names slot 0's connection, making none
  for itself". A bad config is known in the constructor and answered, not a
  panic: `net_http2_bad_config_tls` makes a server on the defaults, whose
  `whyRefused` is empty, then one with a `maxFrameSize` of 1,024, whose
  `whyRefused` names the cap. A client that connects to it is sent
  `close_notify` and closed, `accept` answers `TLS_TCP_POOL_FULL`, and no slot
  is taken.
- Start-up is a ceiling, `tests/run.js`'s templated check "`${unit}: a
  16,384-slot ${name} takes at most ${ceilingName} before its first
  connection`", run for `TlsTcpServer` under `TLS_TCP_START_BYTES` (41,728
  bytes, measured at 41,640, `tests/runtime-budgets.js`), for
  `Http1TlsServer` under `HTTP1_TLS_SERVER_START_BYTES` (58,368, measured at
  58,296) and for `Http2TlsServer` under `HTTP2_TLS_SERVER_START_BYTES`
  (58,624, measured at 58,560 with slot 0's connection).
- The handshakes over a lazily built slot are the ones above: every check of
  `net_tls_record_tcp`, `net_tls_memory` and `net_loopback` runs through
  slots built by `accept`, with `net_tls_memory`'s 0 bytes per handshake
  after the first in a slot unchanged.

Measured with `bench/pool-rss.mjs --per-pool` (three runs each, every copy
of a build within 0.1 MB of it), the interoperability server's HTTPS/1.1 pool
with nothing connected is resident at 4.6 MB where it was 31.2 MB at 1,024
slots and 18.1 MB at 256, and listens in 6 ms where it took 21 at 1,024; its
HTTP/2 pool, whose TLS slots this built lazily while its connections were
still prebuilt, was 27.8 MB where it had been 78.2 at 1,024 slots; all pools
together were 281.7 MB where they had been 358.7.

Once `Http2TlsServer` built its connections on the first accept too (#767,
measured in #787), that pool was 11.7 MB at 1,024 slots, 7 kB a slot where it
was 23 (`HTTP2_TLS_SERVER_START_BYTES` in `tests/runtime-budgets.js` records
how).

## The client

`TlsClient` and `TlsRecordClient` (#480's tls-client-core stage). Each
property below names the test that fails if it stops holding; what no test
drives yet is listed last, under "Not pinned".

**A full handshake against `TlsServer`, per suite** (`net_tls_client_handshake`,
`net_tls_client_record`): the client's ClientHello is read by `TlsServer`,
the server's flight by the client, both reach `CONNECTED` with the same
application secrets and ALPN protocol; through `TlsRecordClient` and
`TlsRecordServer`, AES-128-GCM, AES-256-GCM and ChaCha20-Poly1305 each carry
application data both ways and close with `close_notify` both ways. A
HelloRetryRequest (the server asks for a group the client did not share) is
answered once, with the cookie echoed and the transcript restarted with
`message_hash`; SNI reaches the server; a KeyUpdate the client asks for is
answered, the sequence numbers reset, and the server's own is followed.

**The ClientHello offers what this page says, and no more.**
`net_tls_client_refusals` reads the first ClientHello back field by field:
`legacy_version` 0x0303, the random, a 32-byte session id, the three suites
in order, null compression only, and the extensions `server_name`,
`supported_groups`, `signature_algorithms`, ALPN, `supported_versions` and
`key_share` in that order, each byte for byte — `supported_versions` only
0x0304, `signature_algorithms` exactly ECDSA P-256 and P-384 then RSA-PSS
SHA-256, -384 and -512, one share of the configured group, no cookie
("ClientHello: …").

**X25519MLKEM768 is offered first, by default (PQ S4).** A default
`TlsClientConfig` lists X25519MLKEM768 (0x11EC), X25519 and secp256r1 in that
order and shares X25519MLKEM768 in the first ClientHello: ML-KEM-768's
1,184-byte encapsulation key, made from the constructor's 64-byte
`mlkemSeed`, then the 32-byte x25519 public key, 1,216 bytes
("ClientHello by default: supported_groups", "ClientHello by default: one
X25519MLKEM768 share"). A server share must be 1,120 bytes, the ciphertext
first and the x25519 share after; the shared secret is the ML-KEM key
followed by the x25519 secret, 64 bytes, as draft-ietf-tls-ecdhe-mlkem
orders them. The seed is held as a `Secret` and wiped with the other private
keys: when the server picks another group (its ServerHello or a
HelloRetryRequest), once the exchange is done, and on any failure. A server
that does not speak the group (OpenSSL before 3.5) asks for x25519 with one
HelloRetryRequest, which costs that round trip; `TlsServer` speaks it since
PQ S5 and answers the hybrid share on the first ServerHello. Most
hand-built server flights in `net_tls_client_refusals` answer an x25519
share, so that program configures x25519 alone for them; its X25519MLKEM768
cases build the server's share as a server would, encapsulating to the
client's key with `mlkem768EncapsCiphertext`, and derive the handshake secret
from `mlkem768EncapsSharedSecret` and the server's x25519 key: the client
reaches the same secret on the first ServerHello ("an X25519MLKEM768 share:
the server's handshake secret"), after a retry from the hybrid share to
secp256r1 ("a retry from X25519MLKEM768 to P-256: the server's handshake
secret") and after a retry from x25519 onto it ("a retry onto
X25519MLKEM768: the server's handshake secret"). An x25519 ServerHello
answering the hybrid share, before a retry or after one onto it, a hybrid
share's bytes named x25519, a hybrid share a byte short, a byte long or of
the client's 1,216 bytes, and one whose x25519 half is all zero are each
`illegal_parameter` ("an x25519 share answering an X25519MLKEM768 share",
"after a retry onto X25519MLKEM768, an x25519 share", "an X25519MLKEM768
share named x25519", "an X25519MLKEM768 share a byte short", "… a byte
long", "… with the client's own 1216 bytes", "… with an all-zero x25519
half"); a `mlkemSeed` of 63 bytes fails the client at `start()` with
`internal_error` and no hello ("an ML-KEM seed of 63 bytes"). Each guard was
reverted once against these cases: with the group comparison gone, "… named
x25519" fails; with the share-length comparison loosened to `<`, "… a byte
long" and "… the client's own 1216 bytes" fail; without the zero check, "…
an all-zero x25519 half" fails; and with the seed-length comparison gone,
"an ML-KEM seed of 63 bytes" fails. `exchangeHybrid`'s arms for a null decapsulation key, x25519
secret or ML-KEM secret are not reached by any test and cannot be: those
functions answer null only for arguments of the wrong length (or a key
failing its check), and the client hands them its 64-byte seed, its 32-byte
key and fixed windows of a share whose length it has already checked. Those arms are untested: removing one changes no
test's answer, and they stay as defence against a later caller that passes
other lengths. Every `std/` client built on `TlsClient` sends
the hybrid share: tests/run.js, "tls-client-groups: tcp's ClientHello offers
and shares X25519MLKEM768 first" (and `fetch`'s, and `postgres`'s), reads
the first record `tlsConnect`, `fetchSync` and `PgCarrier` send to a
listener and fails without 0x11EC first in `supported_groups` and as the
1,216-byte share. The handshake itself is proven against Go's crypto/tls
restricted to the group (below).

`server_name` is left out for an IPv4 or IPv6 literal
(RFC 6066 §3) and ALPN when none is configured ("ClientHello to an IPv4
literal: no server_name", "ClientHello to an IPv6 literal: no server_name",
"ClientHello with no ALPN: no ALPN extension").

**Nothing past `WAIT_AUTH` without the caller.** The client stops after
CertificateVerify (`TLS_RECORD_AUTH` in `TlsRecordClient.interest`), hands out
the chain, scheme, signed content and signature, and reads no Finished until
`authenticate(true)`. What it hands out is what a caller can check:
`net_tls_client_refusals` finds the server's certificate as the leaf, the
scheme `ecdsa_secp256r1_sha256`, and the content (64 spaces, the server's
context string, a zero byte, the transcript hash) under which the DER
signature, read as r and s, verifies with `p256VerifySha256` under the leaf's
key, and with one byte of the content flipped does not ("at WAIT_AUTH: the
signature verifies under the leaf's key", "at WAIT_AUTH: not over other
content").

It holds a bad Finished at `WAIT_AUTH` ("a bad Finished is held", "waits on the
caller"), and `authenticate(false)` sends `bad_certificate` ("the caller
refuses the chain"); `reject(alert)` sends the caller's alert ("the caller's
own alert"), `bad_certificate` for one outside 1 to 255 ("an alert out of
range"), and `internal_error` before a verdict is due ("a refusal before one is
due"); through `TlsRecordClient` the server reads the caller's alert
(`net_tls_client_record`, "refusal: the server reads it").

The states between
are pinned one message at a time: `START` before `start()`,
`WAIT_SERVER_HELLO` after it, then `WAIT_ENCRYPTED_EXTENSIONS`,
`WAIT_CERTIFICATE` and `WAIT_CERTIFICATE_VERIFY` ("after the ServerHello: …",
"after EncryptedExtensions: …", "after the Certificate: …"); a second
`start()` or an `authenticate(true)` before `WAIT_AUTH` is `internal_error`,
and a failed client answers its alert to both ("a second start", "a verdict
before one is due"). `tlsClientIsIpLiteral`, which decides whether
`server_name` is sent, is pinned on `127.0.0.1`, `::1`, `1234`, `localhost`,
`a.b` and the empty name.

**Every refusal is its RFC 8446 alert** (`net_tls_client_refusals`, 312 checks;
each case checks the alert, that the client is `FAILED`, and that a later call
answers the same alert):

| Server's flight | Alert |
| --- | --- |
| Extensions cut short; a message longer than the input could hold; a Certificate with no entries; a CertificateVerify cut short or with bytes after it; a NewSessionTicket with no ticket | `decode_error` |
| A duplicate extension; an unoffered suite; a share or retry for an unoffered group; a retry for the group already shared; the session id not echoed; a suite changed after the retry; an unoffered ALPN protocol; the TLS 1.2 or TLS 1.1 downgrade sentinel; a `legacy_version` other than 0x0303; `supported_versions` selecting anything but 0x0304; non-null compression; an extension known but out of place (ALPN in the ServerHello, `key_share` in EncryptedExtensions, ALPN, `pre_shared_key`, `early_data`, `psk_key_exchange_modes`, `record_size_limit` or `quic_transport_parameters` in a CertificateRequest, RFC 8446 §4.2); a secp256r1 share off the curve or compressed; an all-zero x25519 share; an x25519 share answering an X25519MLKEM768 one; an X25519MLKEM768 share of the wrong length or with an all-zero x25519 half; a retry with neither `key_share` nor `cookie`; a Certificate or a CertificateRequest with a request context; a CertificateVerify scheme the client did not offer | `illegal_parameter` |
| No `supported_versions`, unless `allowTls12` is set | `protocol_version` |
| No `key_share`; a CertificateRequest with no `signature_algorithms` | `missing_extension` |
| `server_name` acknowledged when none was sent; ALPN when none was offered; an unknown extension in the ServerHello or EncryptedExtensions; a Certificate entry with an extension | `unsupported_extension` |
| Bytes after the ServerHello at its level; a second retry; EncryptedExtensions at the Initial level; Certificate before EncryptedExtensions; a Finished first; a CertificateRequest before EncryptedExtensions, after the Certificate, or a second time | `unexpected_message` |
| A retry cookie too long for the second ClientHello's extensions to hold; any message to a client already wiped; a second `start()`; a verdict before one is due; an ML-KEM seed other than 64 bytes | `internal_error` |
| A bad server Finished | `decrypt_error` |

**The Finished and the session id are compared with `timingSafeEqualAt`**
(in `handleFinished` and `checkHello`; no test measures the timing), and an all-zero
x25519 secret is `illegal_parameter` (`tlsIsZeroSecret`,
`timingSafeEqual`; RFC 7748 §6.1; "an all-zero x25519 share"). A retry that
changes only the cookie is answered with the same share and the cookie echoed
("a retry with only a cookie"); a NewSessionTicket after the handshake is
checked and dropped, the client staying `CONNECTED` ("a NewSessionTicket is
dropped").

A secp256r1 share goes to `p256Ecdh`, which validates the point before it
multiplies (RFC 8446 §4.2.8.2); its shared secret is the product's x, which SEC
1 lets be zero, so it has no all-zero check (TLS-8).

**The record layer** mirrors `TlsRecordServer`: the compatibility
`change_cipher_spec` is sent once, and the server's is tolerated only between
its ServerHello and its Finished (every handshake in `net_tls_client_record`
carries one, since the client sends a session id and `TlsRecordServer` answers
it in compatibility mode), never mid-message, and counted with the
other records that carry nothing (`idle`) (§D.4), against the server's
`TLS_RECORD_IDLE_LIMIT`, a cap no client test drives — `net_tls_client_record`
refuses one before any handshake record, one mid-message and one after the
server's Finished with `unexpected_message` ("ccs before any handshake",
"ccs mid-message", "ccs after the server's Finished"); a KeyUpdate from the server is answered, and no more than
`TLS_RECORD_MAX_KEY_UPDATES` are taken; `close` seals `close_notify` and
wipes the write direction; the server's `close_notify` ends reading and wipes
the read direction once the handshake is done, and before that fails the
connection like any other alert, so a handshake the caller never authenticated
cannot end as a clean end of stream; a stream cut off without one is a
truncation.

`close` before the client's Finished is sealed wipes the read
keys and everything `TlsClient` holds, which a wiped `TlsClient` answers with
`internal_error` from then on ("close before the verdict", "a wiped client");
the test closes at `WAIT_AUTH`, and the same path once the server's Finished
has opened the connection, which needs a full output buffer to reach, is
not driven.

**Client certificates.** `TlsClientConfig.clientCertificate` holds a
certificate chain and the P-256 key of its first certificate. A server that
sends a CertificateRequest, in its one place between EncryptedExtensions and
its Certificate, gets a Certificate and a CertificateVerify in the client's
last flight. A server that sends none gets the client's Finished alone
(`net_http_fetch_tls_client_cert`, "a server that asks for no certificate
still answers": `TlsServer` refuses any other message there).

- **What is signed.** The signature is `ecdsa_secp256r1_sha256` over RFC 8446
  §4.4.3's client context string and the transcript through the client's
  Certificate. `net_tls_client_handshake` checks it with the certificate's
  public key, over a transcript the test keeps for itself, under SHA-256 and
  SHA-384 and with a chain of two ("a certificate, SHA-256: the signature", "a
  certificate, SHA-384: the signature", "a chain of two: the signature"), and
  the Finished that follows it (": Finished"). A request that names a context,
  which RFC 8446 §4.3.2 keeps for post-handshake authentication, is refused
  with `illegal_parameter` ("a CertificateRequest with a context").
- **When it is sent.** The answer is written once the server's Finished has
  been checked, and that message is not read before the caller has
  authenticated the server ("Nothing past `WAIT_AUTH`", above). A server the
  caller rejects therefore sees no certificate.
- **When it is empty.** With no certificate configured, or when the request's
  `signature_algorithms` lacks the one scheme the client signs with, the
  client sends a Certificate with no entries and no CertificateVerify, and
  leaves the verdict to the server ("none configured", "no scheme the
  client signs with": "two messages", "an empty Certificate"). The request's
  `certificate_authorities` and `oid_filters` are not used to choose: the one
  configured certificate is sent whatever they say.
- **The key.** `TlsClientCertificate` copies the key into a `Secret` of its
  own. The configuration borrows that object, so one certificate serves many
  connections, and the owner calls `wipe` after the last. A client whose
  certificate was wiped first fails with `internal_error` and does not sign
  with zeros ("a wiped key: failed", "a wiped key: the alert"). Wiping a client
  leaves the certificate whole for the next one ("one certificate, two
  clients: the second is connected", "… sends three messages").
- **A flight cut off.** After a signing that failed, `TlsClient.takeOutput`
  still hands over the Certificate it wrote before it; `TlsRecordClient` fails
  first and never sends it. A `TlsRecordClient` driven by hand answers open
  while a chain longer than its output buffer is still being sealed, so one
  closed before `output` is drained sends part of a Certificate and then its
  `close_notify`. The server sees a handshake that did not finish.
  `tlsConnectWith` and both fetch clients drain the flight before they answer.
  **Untested:** no check drives either case.
- **What `start` refuses.** An empty chain, an empty certificate, a key of
  other than 32 bytes and a chain too long for one handshake message are
  `internal_error` before a byte is written ("an empty chain", "an empty
  certificate", "a key of 31 bytes", "a chain past the longest message":
  "refused", "nothing written").
- **From PEM.** `tlsClientCertificateFromPem` answers `null` for a chain with
  no certificate, a malformed one or more than one handshake message holds
  ("the longest chain of its certificate", "a chain one certificate longer"),
  and for a key that is encrypted, not P-256, or not the first
  certificate's. It wipes its own copy of the key (NL2440 refuses the module without that). `net_tls_client_auth` has a case
  for each refusal and for both key encodings. The PEM text it is given is a
  string, which nothing can wipe: that is X509-7 in
  [`crypto-x509.md`](crypto-x509.md). Dates, key usage and issuer are not
  checked, because the server judges them.
- **A late refusal.** In TLS 1.3 the client is connected before the server
  has read its certificate, so a server that refuses it says so in an alert
  after `CONNECTED`. `tests/suite/net.js` runs `tlsConnectWith` against
  `openssl s_server`, which accepts the certificate when it asks and when it
  insists, takes a chain that needs more than one record, and goes on without
  a certificate when it only asks. When it insists and gets
  none, the connection opens and the first read fails with alert 116,
  `certificate_required` ("net_tls_client_tcp: openssl s_server -verify, the
  client presents …").

**Fuzzed** by `tls-server-flight` (Fuzzing, above), whose seeds are each
message of a real server flight, a retry with and without a cookie, a
downgraded ServerHello, and a ServerHello fed to `TlsClient` whole and byte by
byte. It has no mode for `tlsReadCertificateRequest` and no seed that holds a
CertificateRequest, so only `net_tls_client_refusals` drives that reader.

**Not pinned.** The 2026-10 sweep of every public member against the tests
left these with no check that fails if they break; each is a test to add, not
a claim this page makes:
- `TlsClient`'s constructor refusing a bad random or key length, an empty or
  unknown group list, a `shareGroup` not in `groups`, or an over-long ALPN or
  server name; and the caller's key arrays reading zero after it (only the
  wipe count in `tests/wipes/tls.js` sees that);
- a narrowed `config.suites`; a key share of the wrong length; an
  EncryptedExtensions cut short or with a duplicate extension; `server_name`
  acknowledged after one was sent; a Finished of the wrong length or with
  bytes after it; a `receive` window outside its array;
- the exporter secret compared with the server's (only the application and
  handshake secrets are), and the secrets reading zero after a refusal
  (only wipe counts);
- in `TlsRecordClient`: `authenticate(true)`'s answer and
  `authenticate(false)` reaching the server as `bad_certificate`; the count
  of `change_cipher_spec` records the client sends; a malformed
  `change_cipher_spec` and the idle cap; `user_canceled` and a malformed
  alert; a KeyUpdate split across records or of the wrong length,
  `keyUpdate(false)`; a NewSessionTicket at the record level; `write`
  after `close` or failure, chunking past 2^14, the automatic KeyUpdate at
  the record limit, `padding`; `read` and `receive` windows, back-pressure
  with full buffers, `space()`; `TLS_RECORD_WANT_READ` and
  `TLS_RECORD_WANT_WRITE` from `interest()`; data written before `close`
  arriving ahead of its `close_notify`;
- the certificate sent to a server whose `certificate_authorities` names some
  other issuer (only that the extension is accepted is checked);
- TLS-9's alert in the clear (open, above).

**The wipes survive `opt -O2`.** `tls: the client's wipes survive opt -O2
(both private keys, the ECDHE, early, handshake and traffic secrets, the
Finished verify data, the caller's key arrays, the plaintext buffers)` in
`tests/wipes/tls.js` counts each root's volatile wipes after `-O2`; each wipe
was deleted in turn to show its root's count move (a `Secret` field's wipe
cannot be deleted: NL2541 refuses the holder).

The check `tls: the wipes survive the linked program's -flto (-Oz, -O2, -O3)`
(`tests/wipes/linked.js`) reads the program a release profile links: every
store in `nish_wipe` is still volatile, and `giveSecret` and the record layer's
`seal` and `open` still call it. The same link with its sixteen-byte store made
plain is the control, and it has to fail at each level. The IR read is the
x86-64 or arm64 host's that runs the suite.

Both private keys are copied into `Secret` fields and the caller's arrays
zeroed in the constructor; the key of the group not picked is wiped when the
server picks (`wipeUnpicked`), both once the exchange is done (`wipeKeys`); the
ECDHE and early secrets are wiped before `exchangeKeys` returns; the handshake,
traffic and exporter secrets are `Secret` fields `wipe` reaches, each wiped
once the record layer has installed it; a client certificate's key is its
owner's to wipe, and no `wipe` of a client reaches it; `fail` and `TlsRecordClient`'s `fail`,
`abort`, `close` and `wipe` wipe everything left.

What a `Secret` cannot reach is what TLS-1 lists for the server: registers and
spills while HMAC, HKDF and AEAD run, and the plain clone
`tlsClientInstallHeld` and `tlsClientAdvanceHeld` `secureZero` before their
arena block ends.

## The client carrier and verify

`TlsTcpClient`, `tlsConnect` and `tlsConnectWith` (`nish/net/tls-tcp`) and
`nish/net/tls/verify` (#480's tls-client-tcp stage). The carrier owns one
non-blocking socket and a `TlsRecordClient`; at `TLS_RECORD_AUTH` it calls
`tlsClientAuthenticate` itself with the wall clock, or under TLS 1.2
`tlsClientChain` and then `authenticate(true)`, which checks the key
exchange's signature ([tls12.md](tls12.md)). So no program reaches
application data past an unauthenticated server and none can skip the step.

**The CertificateVerify is checked under the leaf's key, before the chain**
(`net_tls_client_tcp`): an ECDSA P-256 signature over the content verifies,
and is refused over other content, under the P-384 or RSA-PSS scheme, under
Ed25519 (never offered) and when empty; a server whose CertificateVerify
signs other bytes is refused with `decrypt_error`, which the server
reads. An empty chain is `bad_certificate`, and so is a self-signed leaf
with no extensions that the store does not hold.

**The chain may be signed with ML-DSA-65** (RFC 9881), which this record
says on the change that adds it, whose base is `d34466df`. A P-256 leaf under
an ML-DSA-65 issuer connects ("ml-dsa issuer: opened", "chain: a P-256 leaf
under an ML-DSA-65 issuer"), and is refused once that signature is altered
("chain: its ML-DSA-65 signature altered").

- **This does not protect a connection from a quantum attacker.** The server
  still proves itself with a P-256, P-384 or RSA key, whatever signs its
  chain, and whoever breaks that key can answer in its place. The hybrid key
  exchange covers what is recorded today, not who the server is.
- **A leaf whose own key is ML-DSA-65 is refused** with `bad_certificate`. The
  client offers no scheme such a key can sign with, so no CertificateVerify
  under it is accepted, even a sound one ("verify: an ML-DSA-65 leaf under no
  scheme", "ml-dsa leaf: bad_certificate", which the server reads in "ml-dsa
  leaf: the server reads it").
- **Any server can make a client check ML-DSA-65 signatures**, before the
  client knows who it is. `PKI_MAX_SIGNATURES` caps them at 64 and
  `TLS_MAX_HANDSHAKE_MESSAGE` caps the chain at 64 KiB: a median of 11 ms of
  work for the chain measured, about what RSA-2048 costs and far less than
  RSA-8192 does ([crypto-pki.md](crypto-pki.md#bounds) has the table).

**The async `fetch` is a second carrier** (`std/net/fetch.ts`,
`httpClientSecureAsync`; its record is `docs/security/fetch.md`, HF-12). It
drives a `TlsRecordClient` over its own non-blocking socket from a task,
flushing each flight with `writable` and reading each record with `readable`,
and at `TLS_RECORD_AUTH` calls the same `tlsClientAuthenticate`, with the wall
clock and the roots `fetchSync` loads, through one helper the blocking path
calls too; no answer reaches the caller before it passes. It keeps no TLS
state between fetches: an https connection is never pooled, and each sends
its `close_notify` and is closed once its body is read. `net_fetch_async_https`
checks that an expired certificate, one for another name and a chain to an
untrusted root are refused with `fetchSync`'s code and sentence.

**Against openssl s_server** (tests/run.js, "`nish/net/tls-tcp`'s client,
against openssl s_server"; a CA and P-256, P-384 and RSA-2048 leaves made at
run time): each of the three suites, an X25519 and a P-256 share, a
HelloRetryRequest to P-256, ALPN `h2` and `http/1.1` chosen and a server
with no common protocol answering `no_application_protocol`, SNI picking the
second certificate and an unknown name answered `unrecognized_name`, the
CertificateVerify under a P-384 leaf (ECDSA P-384) and an RSA leaf (RSA-PSS
rsae), a P-256 leaf under a P-384 intermediate and an RSA-PSS leaf under an
RSA intermediate (the intermediate sent as `-cert_chain`), and a TLS 1.2-only
server refused with `protocol_version`, each against the run's CA as the
client's only root, read through `tlsClientSystemTrust` from
`SSL_CERT_FILE`; a name the leaf does not carry, and a leaf that names
`localhost` in its CN alone with no subjectAltName, are refused with
`bad_certificate` after the signature verified.

**The blocking calls against openssl s_server** (the same block, "the
blocking calls"): a program with no loop of its own runs `tlsConnect` (or
`new TlsTcpClient` and a first `readWait`, which drives the handshake),
`writeAll`, `keyUpdate` and `readWait` alone. Straight after `tlsConnect`
nothing is still queued (`sending()` is false). A `readWait` with nothing
to read answers `-110` after its timeout and the connection goes on to
carry everything after it; a `writeAll` window past its data answers -22.

It writes, sends a KeyUpdate asking for the server's and writes under its
new key, which the server reads; it reads s_server's KeyUpdate asking for
its own (`K`) and answers it, and the server reads the next line under
that key — the harness requires every step it sends s_server to have
fired, the last on that line; `-rev` answers the KeyUpdate it owed and the
data, and its close_notify ends the client's stream as 0; the default
mode's `q`, which closes TCP with no close_notify, is read as the failure
it is, -104, not as an end.

After `close`, `readWait` answers how the stream ended (-104 failed, -32
otherwise) and `writeAll` -32.

**Data and a close against openssl s_server** (the same block, "data and a
close"): under each of the three suites (`-ciphersuites`) and each group the
client offers (`-groups X25519` with X25519 alone offered, `-groups P-256`
with P-256 alone), `tlsConnectWith` opens, the client writes a line and reads
`-rev`'s answer, writes CLOSE and reads s_server's close_notify as 0. Against
the default mode it reads the answer s_server is given, then `close`s first,
and s_server, let run to its own exit, prints DONE: its read of the client's
`close_notify`. A TCP close with none is an unexpected EOF there, printed
ERROR, and an ERROR fails the check even beside a DONE — it does when `close` skips the `close_notify`.

**X25519MLKEM768 against Go's crypto/tls** (`tests/run.js`, "Go crypto/tls,
…"): the client's handshake on the hybrid group is proven against `tests/interop/go-tls-mlkem`, a crypto/tls server
whose `CurvePreferences` is X25519MLKEM768 alone, built with
`GOTOOLCHAIN=local`. It exits 0 only once a handshake completes, and each
case reads both programs' exit statuses and the client's printed group.
With the default groups the client opens on group 4588 (0x11EC) with no
retry ("the default groups share X25519MLKEM768 first"); offering the hybrid
group but sharing X25519, it opens on 4588 after the server's
HelloRetryRequest ("an X25519 share retried onto X25519MLKEM768"); offering
X25519 and P-256 alone, the server exits non-zero and the client reads
handshake_failure (40) ("a client that does not offer X25519MLKEM768 is
refused"), which is what proves the server takes nothing else. Without `go`
on PATH the block is a counted skip; CI's test job installs Go.

**X25519MLKEM768 for Go's crypto/tls client** (`tests/run.js`,
`net_tls_tcp`: "Go crypto/tls client, …"): the server side is proven the
other way round, with `tests/interop/go-tls-mlkem-client`, a crypto/tls
client built with `GOTOOLCHAIN=local` against `net_tls_tcp`'s `TlsTcpServer`
(`serve 2`). The client tees the server's first flight and parses the
ServerHello's `key_share` itself, so a check reads the group the server put
on the wire and the share's length, not only crypto/tls's own verdict, and it
echoes one line over the connection. Offering X25519MLKEM768 alone it prints
`open group 4588 retried false share 1120 echo ok` ("a client offering
X25519MLKEM768 alone handshakes on it"), and offering X25519MLKEM768 and
X25519 with both shares it prints the same line ("a client sharing
X25519MLKEM768 and X25519 is answered on X25519MLKEM768"), which an
x25519-preferring server fails; the server must then exit 0 ("the server
serves both Go clients and exits 0"). Go 1.24's crypto/tls always shares its
first group, so it cannot make the server send a HelloRetryRequest for the
hybrid group: that path is `net_tls_ext_hrr`'s, above. Without `go`, or with
one older than 1.24, the block is a counted skip.

**Against `TlsTcpServer` over loopback** (`net_tls_client_tcp`): the verdict
reaches the server as an alert, ALPN and the name reach it, an IP literal
sends no `server_name` and is matched against the leaf's iPAddress, a chain
that also carries its root opens, application data goes both ways ("open:
the server read all the client sent, across its key updates",
"open: the client read the pong"), a KeyUpdate asking for the peer's goes
each way and is answered ("keyupdate: the client read the server's answer
and its request", "keyupdate: the server read the client's request and its
answer"), the server's
`close_notify` ends the client's stream ("open: close_notify ends the
client's stream"), the client ends closed with `TLS_RECORD_DONE`, and a read
after `close` answers -32.

A wrong host, an untrusted root, an expired leaf and a forged CertificateVerify
are refused with the alerts above, and the server reads each.

**`tlsConnect` is bounded** (`net_tls_client_tcp`): a refused connection
answers `-111`, an address shorter than `nish:net`'s answers `-22`, and a
listener that never answers is given up on after the timeout (`-110`), with
the elapsed time checked on both sides; the socket is closed on each.
Against the same listener, a `readWait` straight after `new TlsTcpClient`
and a `writeAll` before the handshake ends each answer `-110`. A
config the client refuses (an empty ALPN protocol) is never dialled: it
answers its alert, `internal_error`, with no socket.

**Not exercised.** The system's root store as
`tlsConnect` finds it with no `SSL_CERT_FILE` (the distribution's bundle, or
`SSL_CERT_DIR`), since no test dials a public host; an empty `serverName`; a
leaf with no usable key (RSA under 2048 bits, Ed25519), which the code answers
`bad_certificate`; that a forged CertificateVerify is refused with
`decrypt_error` before a chain that would also fail is looked at (the forged
case has a good chain); the rsa_pss_pss schemes, which are never offered and so
refused; a KeyUpdate that does not ask for the peer's, from either end; name
resolution, which the client does not do (the address is numeric and the TLS
name is always the caller's); any public host; a `writeAll` that times out part
way through a message, which leaves the stream unusable, as its comment says;
and a refusal of the server's certificate whose alert cannot be flushed before
the deadline, which `tlsConnect` answers with the alert, not `-110`; a
`writeAll` that answers -104 because the connection fails during the call (the
tests pin only the -32 of a call on a client already closed or failed);
`shutdown` followed by `readWait`, which answers -32 once the `close_notify` is
sent, and data already read off the socket still reading after `shutdown`; and
`tlsConnect`'s wait for its last flight when that write would block (`-11`):
the client's Finished always leaves in the same flush, so the tests pin that
nothing is queued when `tlsConnect` returns, not that path.

## What is not checked here

- The caller's signature. A wrong one is the caller's bug, and the client's
  verification catches it; the server does not hold the public key's
  algorithm to check it with.
- The certificate chain. It is sent as configured; nothing here parses it.
  On the client, the server's chain and its CertificateVerify signature are
  the caller's to check at `WAIT_AUTH` (Threat model); the client copies them
  out as the server sent them.
- Constant-time properties of the primitives, which their own records cover.
  The handshake branches only on public values: lengths, types, the offered
  lists and the state. The record layer branches on record lengths, header
  types and the result of authentication, all public; the one secret-dependent
  value it computes is the length of a record's padding, next.
- The length of a record's padding. `innerEnd` finds it: it reads every byte, eight at a time since #4096,
  keeps the last word that is not zero by mask, then reads that word's eight
  bytes the same way. No branch or address depends on them: each choice is a
  `ctSelect`, whose result the optimizer cannot see through, so a profile gives
  it no choice between two values to turn into a jump (CT-25 in
  [ct-verification.md](ct-verification.md) says what was read and what was not). The copy of the
  content that follows takes as long as the content, whose length the caller
  learns anyway.
- The checks of that scan. `tests/ct-asm.js` reads it in the fixture
  `ct_asm_tls_record` on
  x86-64, x86-64-v3 and aarch64 ("ct_asm: ct_asm_tls_record innerEnd on …"),
  beside a scan that stops at the last byte that is not zero, which it must
  refuse. "ct_asm: ct_asm_tls_record's innerEnd matches
  std/net/tls/record.ts" holds the fixture to the module's text. That
  the scan finds the right byte is `net_tls_record_refusals`: "open: the
  content ends where its padding starts, at every length of both" and "open:
  nothing but padding is unexpected_message at every length".
- The peer's `record_size_limit` (RFC 8449): the server writes records of up
  to 2^14 bytes whatever the client asks for.

## Resumption

The design of TLS 1.3 session resumption with tickets (#481), recorded before
any of it is written, so that the stages that build it are reviewed against
decisions rather than make them. Each property names the test that pins it.
The psk-wire, ticket-seal and server-resume stages have landed, and what their
tests pin, with every place the code departs from the design, is under
"Properties verified: resumption" below; the design text is kept as written,
so a reader can see each departure against it.

Names of files, functions and tests are those the stages use, and RFC sections
are RFC 8446's; the existing code it describes is as of commit b515c1b, and its
anchors are by function name, except those stated at 4bbb392; the line numbers it once gave were taken at a commit that is not on `main`. What #652 and #665 changed when `main` was
merged at 4bbb392 is described as of 4bbb392, and each sentence that says so
names it.

Before the server-resume stage a `pre_shared_key` offer was checked for
being the last extension (§4.2.11) and otherwise ignored, so every connection
was a full handshake; `TlsServer` derived the resumption master secret all
the same, nothing read it, and since #652 the record layer wiped it when the
connection closed or failed (`TlsServer.wipeResumption`; TLS-1). It still
does, for a server that never calls `enableTickets`: with tickets off, an
offer is ignored as before.

### What the later stages add

| Stage | Files | What |
| --- | --- | --- |
| psk-wire | `std/net/tls/codec.ts`, `std/net/tls/schedule.ts` | `TlsClientHelloView` reads `pre_shared_key`'s identities and binders and `psk_key_exchange_modes`; `tlsWriteNewSessionTicket` and the ServerHello `pre_shared_key` writer; the PSK early secret, binder key, binder verify, the handshake-secret salt from the PSK early secret, and `tlsResumptionPsk`, in place; a one-shot form of any of them, for tests against RFC 8448's vectors, takes and answers `Secret<u8[]>` as #665's do |
| ticket-seal | `std/net/tls/ticket.ts` (new, `nish/net/tls/ticket`) | `tlsTicketSeal` and `tlsTicketOpen` over ChaCha20-Poly1305 under a borrowed `Secret` key; `TlsTicketKeyInfo`, `tlsTicketKeyDraw` and `tlsTicketKeyDue`; `TlsTicketStrikes`, the strike register |
| server-resume | `std/net/tls.ts`, `std/net/tls/record-server.ts`, `std/net/tls-tcp.ts` | `TlsServer`'s ticket hand-off states and resumed path, `TlsExchangeWords` gaining the salt's words; `TlsRecordServer` sends the NewSessionTicket; `TlsTcpServer`'s per-slot calls that lend the program's keys |
| interop-resume | `tests/link/net_interop_server`, `tests/interop`, `.github/workflows/interop.yml` | curl and Chromium each resume a session against the server |

Resumption is server side and over TCP only (`TlsRecordServer`,
`TlsTcpServer`). QUIC keeps tickets off: its connections never call the
hand-off, so a QUIC ClientHello that offers a PSK gets a full handshake, as
today. There is no client-side ticket store beyond what the tests need, and no
client authentication, so a ticket never stands for a client's identity.

### Attacker and win

The attacker of "Threat model" above, with three more abilities: it records
every ClientHello, and with it every ticket a client offers, which travels in
the clear (§4.2.11); it replays any recorded ClientHello, whole or altered, to
the same process or to another that shares its ticket keys; and it may later
learn a ticket key, or the memory a ticket was opened in. A NewSessionTicket
travels under the server's application traffic keys, so a ticket the client
has not yet offered is not the attacker's unless it has broken that session.

A win adds: a resumed handshake completed without the PSK the ticket was
issued for, or with a ticket the server did not seal or no longer accepts; a
ticket accepted twice by one process; a ticket accepted under a hash, server
name or key exchange mode other than this design's; a resumed session's
traffic, or a full session's, read from a ticket key learned afterwards; a
ticket key or opened PSK left readable after the server is done with it;
memory a client can make the server spend without bound; and early data
accepted.

### Ticket keys

A ticket key is 32 random bytes held as a `Secret<u8[]>`, with a public 16-byte
key id drawn beside it. The program owns its keys, not the module: it keeps
them where it chooses and lends them, as parameters, to the call that needs
them — the way `TlsTcpServer.signP256` borrows the
P-256 key — and the module that seals and opens tickets holds no `Secret` past
the call's return.

The checker refuses a `Secret` as an argument to any file,
network or console builtin (NL2432), so a key reaches disk or the wire only by
the program `expose`ing it on purpose; this design never does, and the
interop server does not.

- **The key's record.** Beside each key the program keeps a
  `TlsTicketKeyInfo`, an object of public fields: the key id, the time the
  key was drawn, and how many tickets it has sealed. It is a class, so it may
  be a field and be kept anywhere; the key it describes may not.
- **The clock.** Every time in this design — a key's creation, a ticket's
  issue time and its chain's start, a strike entry's expiry — is
  `monotonicNanos()`, never the wall clock. Keys never leave the process, so
  no ticket outlives the process that sealed it, and a process-local clock
  serves; unlike `Date.now()`, it cannot step. A wall clock that stepped
  forward by a lifetime and back again would make live strike entries look
  expired, let them be reused, and then accept their tickets a second time.
  The clock is read outside `expose`, which reaches no clock (NL2448), and
  handed in as `now`.

  A monotonic clock that stops while the machine sleeps
  lengthens a ticket's server-side life by the sleep; the client still drops
  it at `ticket_lifetime` by its own clock (§4.2.11.1). The same is true of a
  key: every bound on a key below is in *awake time*, the time the machine
  ran, since `monotonicNanos()` is `CLOCK_MONOTONIC` and stops in suspend. A
  clock that counts suspend (`CLOCK_BOOTTIME`) is not exposed to Nish
  programs today; the design takes awake time rather than the wall clock,
  because a wall clock can step back and reopen replay. A program on a
  machine that sleeps for long stretches rotates on resume.
- **Lifetime, enforced.** A key seals tickets for 12 hours of awake time after
  it was drawn (its *issue window*), and opens them for one ticket lifetime
  more (2 hours), as the *previous* key. The module enforces both from the key's record,
  whatever the program does: `tlsTicketSeal` refuses a key past its issue
  window, and `tlsTicketOpen` refuses a ticket under a key past 14 hours, so
  the client gets a full handshake.

  A ticket sealed at the last moment of its key's issue window expires exactly
  as its key stops opening, so no ticket outlives its key, and a key rotated at
  the end of its issue window ends no ticket early. A rotation before that — at
  the seal cap, or when the program chooses — wipes the previous key, and with
  it whatever of that key's tickets were still within their lifetime, if the
  previous rotation was less than one lifetime before.

  The design accepts that: those clients get a full
  handshake and nothing else, and keeping a third key to spare them would
  add a `Secret` the turn has to shuffle for a case the cap makes rare (2^30
  tickets in under 2 hours is 150,000 a second). What the module
  cannot do is wipe the program's key: the wipe is the program's, at rotation.

  A program that never rotates keeps a key's bytes in memory, but no ticket
  under it opens after 14 hours of awake time and no client offers one after
  its 2-hour lifetime by the client's clock (§4.2.11.1), so the bound on what
  a leaked key opens holds either way: 14 hours of awake time, longer in wall
  time only by the time the machine slept.
- **Rotation.** The program holds at most two keys, current and previous, in
  locals. `tlsTicketKeyDraw(info, now): Secret<u8[]> | null` draws a fresh
  id and key with `crypto.getRandomValues`, handling its `Err`, moves the key into a `Secret`,
  fills `info` (new id, `now`, a count of 0) and returns the key. When the
  operating system gives no randomness it answers `null` and leaves `info`
  as it was, its id, time and count, so the caller can keep its current key
  (#2559); `tlsTicketSeal` answers 0, no ticket, when its nonce cannot be
  drawn, and `TlsRecordServer.issue` answers `false`, sealing and sending
  none and leaving the key's count as it was, when its age obfuscation
  cannot be, which it draws before the seal. A `TlsTcpClient` whose client
  random or key shares cannot be drawn fails before it dials, `failure()`
  `TLS_TCP_NO_ENTROPY`: no connection reaches the listener it was aimed at.
  `tests/run.js`, "net_tls_ticket: with getrandom refused, tlsTicketKeyDraw
  answers null with its info untouched and tlsTicketSeal answers 0, exit 0"
  and "net_tls_resume: with getrandom refused, TlsRecordServer.issue answers
  false with nothing sealed or sent, TlsTcpClient fails with
  TLS_TCP_NO_ENTROPY and dials nothing, and fetchSync and fetch fail with
  HTTP_E_TLS having sent no byte, exit 0", run each route under a seccomp filter that
  refuses `getrandom` (all but the 16-octet draws, the map seed's and a key
  id's, and for `net_tls_resume` the 12-octet seal nonce, so `issue`'s
  4-octet age draw is the one refused); each fails with its route's check
  removed. `net_tls_resume` prints what each property needs: `issue`'s
  answer, whether it left bytes to send, the key's sealed count, and how
  many connections its listener took, so letting the age draw fall through
  to the seal fails it (`issue` answers true and sends), and so does
  dropping the constructor's `abort()` and `return` together (the client
  dials: 3 connections, not 2). The `return` alone is backed by `abort()`,
  whose failed state the next guard also returns on.
  `tlsTicketKeyDue(info, now): boolean` says when the current key should be
  replaced.

  The turn itself is the caller's, because a function hands back at
  most one `Secret` and may not reassign a borrowed one (NL2429, NL2442,
  NL2444): draw into a fresh record first, and only on a key `wipe(previous)`
  if there is one, `previous = current`, copy the current record into the
  previous one and the fresh one into the current, then `current` is the
  drawn key. A program written that way compiles under `nish:secret` today.
  The interop server rotates that way (`rotateTickets` in
  `tests/link/net_interop_server/h2.ts`), and read from its code, a refused
  draw moves neither record and the still-due current key is tried again next
  turn; no check refuses the server's draw, so this is untested.
- **A ticket under a retired or unknown key** fails to open — its key id
  names neither key — and the client gets a full handshake (§4.2.11: unknown
  PSKs SHOULD be ignored). So does every ticket after the process restarts,
  since keys never leave memory. A ticket longer than 65,535 bytes, which no
  `identity<1..2^16-1>` can carry (§4.2.11), and a key record whose id is
  not 16 bytes fail the same way, before the key is exposed
  (`tlsTicketNamesKey`). On the seal side a key record whose id is not
  16 bytes seals nothing: `tlsTicketSeal` answers 0, so the server issues
  no ticket rather than one no key could open. Every refusal of
  `tlsTicketSeal` leaves the state's `issuedAt` as it was; only a sealed
  ticket stamps it with `now`.
- **A vector too long for its length field is refused.** `tlsWriteNewSessionTicket`
  answers -1, and `tlsEncodeNewSessionTicket` empty, for a nonce past 255 bytes
  or a ticket past 65,535, where they once wrote the length's low bits over
  the whole vector; the ServerHello and ClientHello writers do the same for a
  session id past 255 (`tlsPutLength`). Pinned by the two refusal checks in
  `tests/link/net_tls_psk_wire` (a 256-byte nonce, a 65,536-byte ticket).
- **Nonces, enforced.** Each ticket is sealed under a fresh 12-byte random
  nonce. Under one key, n tickets collide with probability about n² / 2^97.
  The issue window bounds time, not the number of connections, so the count
  is kept: the key's record counts the tickets it has sealed, and
  `tlsTicketSeal` refuses a key that has sealed 2^30 (its *seal cap*, a field
  of the record with that default), which bounds a collision at 2^60 / 2^97 =
  2^-37 whatever the connection rate.

  `tlsTicketKeyDue` answers true at the
  cap as at the end of the window, and until the program rotates, connections
  are issued no ticket; nothing else about them changes. A repeated nonce
  would let the attacker forge a ticket; the cap is what rules it out.
- **The ticket.** Key id (16, public, authenticated as AAD) ‖ nonce (12) ‖
  ChaCha20-Poly1305 ciphertext of the state ‖ tag (16). The state is what a
  resumed handshake reads, and nothing else: the suite, the time the ticket
  was issued, its lifetime, the time of the full handshake its chain started
  from, the server name the session agreed (empty when the client sent none),
  and the resumption PSK, `HKDF-Expand-Label(resumption_master_secret,
  "resumption", ticket_nonce, Hash.length)` (§4.6.1). The ALPN protocol is not
  in it: only 0-RTT needs it to match (§4.2.10), and a resumed handshake
  negotiates ALPN as a full one does.

  `ticket_age_add` is not in it either:
  it is drawn fresh for every ticket, as §4.6.1 requires, and would be read
  back only to check the client's ticket age (§4.2.10, §8.3). §4.2.10 makes
  that check a MUST, and names what follows from an age outside tolerance:
  reject 0-RTT, and take no other action that assumes the ClientHello is
  fresh. This server rejects 0-RTT always and assumes no ClientHello fresh,
  so the check could change nothing, and the server does not make it; its own
  issue time, in the sealed state, is what expiry is measured from. A session
  whose server name is longer than 255 bytes is issued no ticket.
- **The AEAD.** ChaCha20-Poly1305 (`nish/crypto/chacha20poly1305`) takes its
  key as raw bytes, so it runs inside `expose` with no expanded key schedule
  left in a field, which an AES ticket key would leave (TLS-2).
- **Expiry.** A ticket opens only when the time now is no earlier than its
  issue time, no later than issue time plus lifetime, and no later than 24
  hours after the full handshake its chain started from. The sealed fields
  are not trusted for more than the server would have written: a ticket whose
  sealed lifetime is longer than the server's own (7200 s), or whose chain
  start is after its issue time, fails to open, since only a holder of the
  ticket key can seal such a ticket and this server never does.

  A resumed connection issues a ticket that carries the chain's start forward,
  so resumption cannot extend a certificate-authenticated session's keying
  material for ever (§4.6.1 RECOMMENDS a limit); a client resuming every hour
  pays one full handshake a day. A ticket whose issue time is after `now`,
  which a monotonic clock gives only to a ticket sealed under another process's
  clock, fails to open. The `ticket_lifetime` sent is 7200 seconds, under
  §4.6.1's 604,800 cap.

Pinned (#680) by `net_tls_ticket` and `net_tls_ticket_f64` (round trip, a
flipped bit in each region, expiry at each bound, retired and unknown key ids,
the chain bound; a ticket sealed under a live key with a lifetime over 7200 s,
or a chain start after its issue time, failing to open; a key past its issue
window refused by `tlsTicketSeal` and past 14 hours by `tlsTicketOpen`; the
seal cap, brought forward to 2 as `recordLimit` is for KeyUpdate;
`tlsTicketKeyDue` at the window's end and at the cap; and the caller's rotation
turn run three times, with a ticket under the previous key opening until the
turn after and failing to open then) and by the wipe-count check `tls: the
wipes survive opt -O2 (a session ticket's plaintext on seal and open, the PSK
of a failed open, the rotation turn's keys)` in `tests/wipes/tls.js`. Its roots
are `tlsTicketOpen`, with two `secureZero`s (of the plaintext, and of the
state's PSK array on a failed parse); `tlsTicketSeal`, with one, of the
plaintext, and a second #680 added (As built, below); and the test's rotation
turn, `ticketRotationTurns`, pinned at its total, 55. Each wipe of open and
seal is shown counted on its own by deleting it and watching its root's count
drop.

The rotation turn's `wipe(previous)` needs no deletion step: the checker
enforces it, since `previous` cannot be assigned again while the `Secret` it
holds is neither wiped nor returned (NL2442), so a turn without it does not
compile; its root shows only that the wipes survive `opt -O2`.

Two more, under "What stays in memory" below, are roots #652 already counts in
`tests/wipes/tls.js` at 4bbb392 (the check named, since the server-resume
stage, `tls: the wipes survive opt -O2 (both directions' keys, IVs and AES
schedules; the traffic, handshake, exporter and resumption secrets; the
exchange's words; a resumed handshake's PSK, early secret, binder key and
salt)`), whose counts move: `nish.TlsServer.exchangeKeys`, which counts
`tlsExchange`'s wipes, now at 6 (What stays in memory), and
`nish.TlsServer.sign`, whose master-secret wipe moves to a new root beside it,
the master-secret step `TlsServer.masterSecretStep`, run once the server
Finished is sent.

`tlsTicketKeyDraw` is not a root: it moves the drawn array into a
`Secret` (NL2445) and has nothing of its own to wipe.

The count shows that each wipe exists and survives `opt -O2`; it matches calls,
not paths, so that the wipe is reached on every path is for review to check.

Each of open and seal wipes its plaintext once, at a point every path reaches —
after the branch on the tag and on the parse, as `chacha20Poly1305Open` wipes
its state once after its branch — not once on each path: `opt -O2` merges a
wipe placed on each of two paths into one store, and the count could then not
see either go missing (`tests/wipes/crypto.js`).

**As built (#680).** `tlsTicketSeal` wipes its plaintext twice, not once. The
function it hands `exposeWith`, `tlsTicketSealExposed`, takes the key id,
nonce and plaintext in one array, copies the plaintext out of it for
`chacha20Poly1305Seal`, and wipes that copy with `wipe` (a `secureZero` is C,
which a function run inside `expose` may not reach); `tlsTicketSeal` then
`secureZero`s the array once, after the seal and its refusals, as designed.
Both are counted: `nish.tlsTicketSeal` is pinned at 8 (the two, and
`chacha20Poly1305Seal`'s own 6) and `nish.tlsTicketOpen` at 9 (its two, and
`chacha20Poly1305Open`'s own 7), and deleting any one of the four lowers its
root's count by 1.

A wiped `Secret` cannot be read again (NL2443) and the plaintext
is a local no object keeps, so the IR is where those wipes can be seen. The
check is a group in `tests/wipes/tls.js`, the TLS area's file in the harness
#639 added, beside the two groups #652 and #665 put there (4bbb392).

### Anti-replay

Tickets are single-use in each process (§8.1). `TlsTicketStrikes` is a strike
register of ticket ids, each kept until its ticket expires or one server
lifetime (7200 s) after it was recorded, whichever is sooner, so no entry
outlives `now` + 7200 s at its recording whatever its ticket says. The open
check (row 3) already refuses a ticket that claims more, so the clamp is a
second bound, held by the register itself: `TlsTicketStrikes.take(id,
expiresAt, now)` records `min(expiresAt, now + 7200 s)`, whatever it is
handed.

An entry is held through its expiry inclusive and free strictly
after it, as a ticket opens while `now` is no later than issue time plus
lifetime. `take` answers true when it recorded the id, and false when the id
is still held (row 6) or no entry is free (row 7), the second counted as a
refusal for being full. The register is an open-addressed
table made once at the capacity the program gives (65,536 ids by default; a
12-byte id and an 8-byte expiry each, so about 1.3 MB), whose expired entries
are reused, and which never grows.

Before `take` reuses an expired entry
on an id's probe chain it scans the rest of the chain for a live entry of the
same id, so an expired entry ahead of it cannot let the id be recorded twice.
**As built (#680),** that scan reaches only as far as the register's
`longest`, the farthest any id has been recorded from its home slot, and
stops at the first free slot from there: no entry of any id lies past
`longest`, so the guarantee holds, and a `take` costs the longest probe so
far rather than the capacity.

The server's `tlsServerStrikeProbe` reads the
same chain, to the same bound, before the binder is checked (Properties
verified: resumption). The program owns it and lends it to the
call that opens tickets, as it lends the keys. The id is the ticket's seal nonce, which
the AEAD authenticates, so an id comes only from a ticket this server sealed.

- **The order.** Identities are read in the client's order, the first four of
  them and no more (TLS-10), and the first that
  opens, has not expired, is under the hash of the suite the server has already
  chosen (§4.2.11, §4.6.1), names the server name of this ClientHello, and is
  not in the register is selected; then its binder alone is verified (§4.2.11:
  SHOULD NOT validate multiple binders), and only once it verifies is its id
  recorded. So the register holds only ids from ClientHellos whose binder
  verified (as §8.2 requires of a recorded ClientHello's key): an attacker who
  has seen a ticket cannot spend it with a ClientHello of its own making, since
  it holds no PSK to bind one. It can spend it with the client's: a whole
  ClientHello carries the client's valid binder, so an on-path attacker that
  delivers it first, or drops the client's copy and replays it, gets the id
  recorded, and the client's own offer is passed over (row 6). What it wins is
  denial of resumption for that ticket — the client gets a full handshake — and
  no key, since finishing the handshake needs the client's x25519 private key.
  A ticket already recorded is passed over like one that does not open.
- **The entry's life is the server's.** A strike entry needs to outlive only
  the window in which its ticket could open again, and the server, not the
  ticket, bounds that window at one lifetime. So the sizing below, capacity
  over one server lifetime, holds for any ticket, a forged one included.
- **One call, no gap.** Opening the identities, checking the register,
  verifying the selected binder and recording its id happen in one call, the
  ticket hand-off for one ClientHello, which returns only once the id is
  recorded or no identity is selected. The ClientHello is whole by then, so
  the binder needs nothing more from the client.

  A carrier serves its slots
  one call at a time on one thread, so two slots offering the same ClientHello
  cannot both pass the check: the first records, and the second is row 6. A
  register is not shared between threads; a program that serves on several
  threads gives each its own register and its own keys, and is to that
  extent several processes (Per process, below).
- **Recorded is spent.** Once its binder has verified, a ticket is spent,
  whatever happens after: a client Finished that fails, a stream cut, a slot
  closed. The id is not released, because the server cannot tell a client
  that failed from an attacker that replayed a whole ClientHello it cannot
  finish, and releasing would let that attacker hold one ticket open for
  replay as often as it liked. The client loses one ticket and gets a full
  handshake next time.
- **Full fails closed.** A register with no free entry selects no ticket, and
  the client gets a full handshake. Evicting a live entry would make a ticket
  usable twice. Because a resumed connection is issued a ticket of its own,
  one full handshake starts a chain that can fill the register on its own:
  keeping it full takes resumptions at its capacity over the ticket lifetime,
  about 9.1 a second at the default, each a real connection with an x25519
  exchange on the attacker's side too, sustained for as long as the effect is
  wanted. That is the cost to an attacker without a ticket key.

  One that holds a live key (Forward secrecy and a leaked ticket key, below)
  seals tickets under PSKs of its own choosing, binds ClientHellos to them, and
  never finishes: each id is recorded once its binder verifies, so it fills the
  register at the speed it can send ClientHellos, for as long as the key opens
  tickets. A key opens tickets until the program wipes it, or until 14 hours of
  awake time after its draw, whichever is first; rotating it once does not stop
  it, since it then opens as the previous key for 2 hours more.

  A program that believes a key leaked retires it at once rather than waiting
  out its window: a previous key it wipes on the spot, and a current one it
  turns twice, which wipes it and leaves two fresh keys. No entry outlives its recording by more than one server
  lifetime (above), so the register is free of the attacker's entries at most
  2 hours after the key stops opening: at most about 16 hours of awake time
  after the key was drawn, if the program never retires it. It gains no more
  than that: it can already resume, and impersonate the server to clients
  that do.
- **While the register is full**, every client resumes no session and pays a full
  handshake, as it would on a server without tickets: a cost in CPU, never a
  key, a forged ticket or a ticket accepted twice. The design accepts that
  rather than bound it per chain or per client: a per-chain allowance only
  makes the attacker start a chain with a full handshake every few seconds,
  and a per-client one needs an identity a server without client
  authentication does not have.

  What it adds is sight and size:
  `TlsTicketStrikes` counts the resumptions it refused for being full, which
  the program reads to alert on or to size by, and the program sizes the
  register at least to its legitimate resumption rate times the ticket
  lifetime, about 20 bytes an id.
- **Why single-use when there is no 0-RTT.** A replayed ClientHello that
  offers a ticket under `psk_dhe_ke` wins the attacker no key: completing the
  handshake needs the PSK and the private half of the client's key share, and
  without 0-RTT the ClientHello carries no application data to replay.

  What
  single-use buys is the rest: a recorded ClientHello resumes at most once, so
  whatever a resumption costs the server or tells the program happens once;
  reusing a ticket, which links a client's connections for anyone watching
  (§C.4: clients SHOULD NOT), buys the client nothing; and §8.1's anti-replay
  is in place now, so that a later decision on 0-RTT does not change what a
  ticket means. A replayed ticket that is passed over gets a full handshake,
  which any client can ask for anyway.
- **Per process.** The register is not shared. A fleet whose processes share
  ticket keys accepts each ticket once in each process; under this design that
  costs a handshake per process and yields no key. Sharing the register is out
  of scope, documented rather than solved.
- **Tickets issued.** One NewSessionTicket per connection, full or resumed,
  sent after the client's Finished verifies, so a client always has a fresh
  ticket for its next connection (§C.4: SHOULD issue new tickets with every
  connection). A client that opens several connections at once after a single
  one holds one ticket, and its other connections are full handshakes: a cost
  in CPU, accepted for bounded per-connection work.

  A client whose `psk_key_exchange_modes` does not list `psk_dhe_ke`, or that
  sent none, is issued no ticket (§4.2.9: SHOULD NOT send tickets incompatible
  with the advertised modes). Nor is a connection whose current key is past its
  issue window or at its seal cap, until the program rotates. The
  `ticket_nonce` is one byte, 0, unique among the one ticket a connection gets
  (§4.6.1).

Pinned by `net_tls_ticket` and `net_tls_ticket_f64` (replay refused; the register full refusing
and counting each refusal, and taking ids again once entries expire;
`TlsTicketStrikes.take` called directly with an expiry a week away: a second
`take` of the same id false at `now + 7200 s`, and true one nanosecond later;
`take` false and counted on a full register; a register of a few entries in
which an id's probe chain has an expired entry ahead of the id's live entry:
`take` of that id false, and the register holding one entry for it) and by
`net_tls_resume` and `net_tls_resume_f64` (each row of the fallback and abort
table below, rows 17 and 18 included, and over `TlsTcpServer` the same ticket
offered twice: the second a full handshake, one strike live).

### 0-RTT

Out of scope, and off: no ticket carries an `early_data` extension, so none
permits early data (§4.6.1), and EncryptedExtensions never carries one, so the
server never accepts it (§4.2.10). The reasons: early data, unlike a
ClientHello, is application data, and a replay delivers it again. §8 requires
each server instance to accept 0-RTT for a handshake at most once and asks
deployments to share that state; a per-process register gives the minimum for
one process, and a fleet sharing ticket keys would deliver a request once per
process.

Accepting it would also need the freshness check (§4.2.10, §8.3), and
with it `ticket_age_add` and the ALPN protocol in the ticket, plus trial
decryption of rejected early data, and every application above it to say
which requests are safe to replay (§8). None of that is needed for 1-RTT
resumption, which is what #481 asks for.

A ClientHello that offers `early_data` anyway is answered as if the extension
were absent, resumed or full: §4.2.10's first way, ignoring the extension.
That way skips records that fail deprotection under the handshake keys, up to
the server's configured `max_early_data_size`; this server configures none,
having advertised none on any ticket, so it skips nothing. A 0-RTT record that
follows does not open under the client's handshake keys and fails the
connection with `bad_record_mac`, as such a record does today. A client
sends early data only on a ticket that carries `early_data` (§4.2.10, §4.6.1),
and none of this server's does.

### Forward secrecy and a leaked ticket key

Resumption uses `psk_dhe_ke` only (§4.2.9): the resumed handshake runs an
x25519 exchange as a full one does, and its handshake secret is extracted
from the ECDHE secret over the early secret the PSK gave (§2.2, §7.1).
`psk_ke` alone is never selected, and a client that offers only it gets a full
handshake: under `psk_ke` every secret of the resumed session comes from the
PSK alone, so a later leak of a ticket key would open the recorded traffic of
every session resumed under it (§2.2: PSK alone loses forward secrecy for the
application data).

What a leaked ticket key exposes. Resumption and impersonation last until its
tickets stop opening — at most 14 hours of awake time after the key was drawn
(The clock, above). The contents of tickets already recorded stay readable to
whoever holds the key's bytes, for good, and the bytes stay in the process
until the program's rotation turn wipes them: the second turn after the draw,
about 24 hours after it for a program that rotates at the end of each issue
window, and never for one that does not rotate (Lifetime, enforced, above). In
detail:

- the state of every ticket sealed under it that the attacker has recorded:
  the PSK, the suite, the times and the server name. Recorded means offered by
  the client in a ClientHello, since issued tickets travel encrypted;
- with an active attacker on the path, impersonation of the server to a client
  that resumes with such a ticket: the attacker intercepts the ClientHello,
  opens the ticket, and completes the handshake with the PSK and a share of
  its own. A PSK authenticates the server (§2.2), so a ticket key is worth, for
  its lifetime, what the certificate's private key is worth to a client that
  resumes. The short lifetime, the rotation and the wipe are what bound this.

What it does not expose: the traffic of any session, full or resumed, that the
attacker only recorded — a resumed session's needs the client's or the server's
x25519 private key too, and a full session's resumption master secret cannot
be recovered from the PSK derived from it (HKDF-Expand, §4.6.1, §7.1); the
certificate's private key; and tickets sealed under any other key. Since
there is no client authentication, resuming as the client gains the attacker
nothing a fresh anonymous connection would not.

### What stays in memory

As TLS-1 records for the other secrets:

- **Ticket keys** are the program's `Secret`s and are wiped by the program's
  rotation turn when retired (Rotation, above). What the AEAD makes from a
  key while it runs — the ChaCha20 state holding the key's eight words, the
  keystream and the Poly1305 key — is wiped by the primitive since #639
  (TLS-5, closed).
- **The opened state.** The function `tlsTicketOpen` hands `exposeWith` may
  not write through the argument it is given (NL2450), so it cannot decrypt
  into the caller's state. It opens the sealed bytes into fresh arrays and
  answers the plaintext — the suite, times, server name and resumption PSK —
  as a plain `u8[]`, empty when the tag fails; what the AEAD makes on the way
  is wiped by the primitive (TLS-5).

  Outside `expose`, `tlsTicketOpen` parses that array into the caller's
  `TlsTicketState`, copying the PSK into the state's own array, and wipes the
  plaintext with `secureZero` once, after the branch on the tag and on the
  parse, so the one wipe covers every path, a failed parse's included. On a
  failed parse it also wipes the state's PSK array before it answers, so no
  partial copy stays.

  Sealing is the same
  shape the other way: the plaintext is built outside `expose` from bytes
  that are not a `Secret`, sealed by the function `exposeWith` runs, and wiped
  once, after the seal and its refusals. Both run in a `using a = arena()` block, so what they allocate
  is released once wiped (the 0 bytes per handshake below).
- **The opened PSK after the hand-off.** The hand-off call wipes the
  state's PSK array with `secureZero` before it returns, whatever it answers:
  an identity resumed (row 1), passed over (rows 4 to 8), or whose binder
  failed (row 9). Only on row 1 does the PSK go on, copied into a `Secret<u8[]>`
  field of its holder (`TlsServer`, or the hash's `TlsSecretPool`), set once
  in the constructor as the traffic secrets are (TLS-1); the holder zeroes it
  through `exposeWith` once the early secret is extracted, on failure, and in
  `restart`, and its `wipe()` must reach it (NL2541). A handshake that ends full therefore holds no PSK.
- **The PSK early secret and the binder key** are `Secret<u8[]>`
  fields of the same holder, made in place by the schedule's `Held`
  functions, which wipe their own scratch. Their caller, the hand-off call,
  zeroes the binder key through `exposeWith` once the binder is compared, verified or not, and
  `TlsServer` wipes the PSK early secret once the handshake-secret salt is
  derived from it, as `TlsServer.masterSecretStep` wipes the master secret once its secrets are
  out, and on failure and in `restart`. The binder is compared in constant
  time, as the client Finished is.
- **The handshake-secret salt.** On a resumed handshake the salt the
  handshake secret is extracted under is `Derive-Secret(PSK early secret,
  "derived", "")` (§7.1): a secret of the connection, not the constant
  `TLS_DERIVED_SALT_*` a full handshake uses. It is derived in place outside
  `expose`, since Expand-Label may panic with a computed message, which a
  function run inside `expose` may not reach (NL2448). It reaches
  `tlsExchange` as words in `TlsExchangeWords` beside the ephemeral key, so
  the class stays numbers and the exchange keeps its own scope (TLS-3).

  `exchangeKeys` writes the salt's words, beside the key's
  (`std/net/tls.ts:1155-1163` at 4bbb392), and on a resumed handshake then
  wipes the derived salt's bytes with `secureZero`, before it calls
  `tlsExchange`; a full handshake's salt is the public constant, whose array
  is not wiped. The words
  need no wipe of their own: since #652 `exchangeKeys` wipes the whole of
  `TlsExchangeWords` with one `wipe`, a volatile store, after the branch on
  the exchange's alert, so a refused exchange leaves it zero too (4bbb392),
  and the salt's words are wiped with the key's by that store.

  `tlsExchange` reads the salt's words at its top, beside the key's and before
  any of its returns (an `internal_error`, or `illegal_parameter` for a
  low-order share). The extract needs the salt as bytes, and the function
  `exposeWith` runs cannot wipe its argument (NL2450), so `tlsExchange`
  rebuilds the salt array from the words at its top, where it reads them, and
  wipes it with `secureZero` once, at a point every path reaches: the two early
  refusals set their alert rather than return, the extract runs only when no
  alert is set, and the wipe follows it, before the one return.

  A wipe before each return instead is one `opt
  -O2` may merge, as under Ticket keys. `tlsExchange` needs no flag to tell
  the two handshakes apart: the caller always writes the salt's words, the
  `TLS_DERIVED_SALT_*` constant's on a full handshake and the derived salt's
  on a resumed one, so `tlsExchange` always rebuilds the array, extracts
  under it and wipes it, and its one `secureZero` is unconditional. The
  constant moves out of `tlsHandshakeFromEcdhe256` and
  `tlsHandshakeFromEcdhe384` (`std/net/tls.ts`),
  which take the salt instead; wiping a public constant's copy costs one
  store.
- **The master secret.** A resumed handshake sends no Certificate or
  CertificateVerify, so it never runs `sign`, where a full handshake derives
  the master secret and wipes it (`tlsMasterSecretInto` to `secureZero(master)`,
  in `TlsServer.sign`). That step is split out of `sign`
  into one method both paths call once the server Finished is sent, the
  master-secret step `TlsServer.masterSecretStep`.

  Before its `using arena()` block opens, it points `clientApplicationSecret`,
  `serverApplicationSecret`, `exporterSecret` and `expectedClientFinished` at
  the slot's arrays, as `sign` does today (the assignments at the top of `sign`), so the derivations below write into the pool's `Secret` fields
  `TlsServer.wipe` reaches, not into ones the block releases. Then, in order,
  as `sign` does today, it derives the master secret from the handshake secret;
  the client and server application traffic secrets ("c ap traffic", "s ap
  traffic") and the exporter secret ("exp master") from the master; and the
  expected client Finished from the client handshake secret. It then absorbs
  that Finished into the transcript, since the resumption master secret is
  taken over the transcript through the client Finished (§7.1), and derives the
  resumption master secret ("res master") from the master. Last, as in `sign`,
  it wipes the master with `secureZero`, on every path, and then sets
  `TLS_STATE_WAIT_FINISHED`, which the carrier's state-driven wipes of the
  handshake secrets key on. The handshake secret is wiped as today, by
  `handleFinished`, `TlsServer.wipe` and `restart`, which a resumed connection
  reaches as a full one does.
- **Issuing.** The resumption PSK for a NewSessionTicket is derived, sealed
  and wiped with `secureZero` before the record carrying it is sent; once its
  ticket is sealed, or at once on a connection that is issued none, the
  connection's resumption master secret is wiped too.

  A connection that
  fails or closes first — row 17, or a full handshake cut short — is wiped by
  `TlsRecordServer.wipeKeys`, which the slot close and every failure but a
  buffer its pool refuses reach (that one waits for the slot close),
  through `TlsServer.wipe`; since #652 that wipes the resumption master secret
  (`TlsServer.wipeResumption`), and `close` wipes it at once (4bbb392).
  The PSK, the PSK early secret, the binder key and the resumption PSK are
  `Secret` fields of their holder, which `TlsServer.wipe` must reach (NL2541),
  so no path leaves one behind.
  Together that closes that part of TLS-1 for TLS over TCP.
- **Memory.** A resumed handshake through a reused slot leaves `Arena.mark()`
  where a full one leaves it, and so do a fallback's signature and `issue`'s
  ticket: 0 bytes per handshake (TLS-3).

Pinned by the wipe-count checks in `tests/wipes/tls.js`, seen in the IR since
no object keeps these arrays for a test to read: `tls: the wipes survive opt
-O2 (a session ticket's plaintext on seal and open, the PSK of a failed open,
the rotation turn's keys)` holds `tlsTicketOpen` at 9 and `tlsTicketSeal` at 8
(As built under Ticket keys), and `tls: the wipes survive opt -O2 (both
directions' keys, IVs and AES schedules; the traffic, handshake, exporter and
resumption secrets; the exchange's words; a resumed handshake's PSK, early
secret, binder key and salt)` holds `nish.TlsServer.exchangeKeys` at 6, not
the 7 the design expected (two more than its 5 at 4bbb392): its own
`secureZero` of the derived salt's bytes and the `secureZero` of
`tlsExchange`'s rebuilt salt array both run on every handshake, full or
resumed, and deleting either gives 5, so each is counted.

The master-secret step `TlsServer.masterSecretStep` is pinned at 9 and
`nish.TlsServer.sign`, which `opt` inlines it into, at 17, the master secret's
`secureZero` shown counted on its own by deleting it, as the open and seal
wipes are.

Each other resumption root and its total is under Properties verified:
resumption.

And by `net_tls_resume` and `net_tls_resume_f64` (the PSK, the PSK early
secret, the binder key, the salt's bytes and its words in `TlsExchangeWords`,
the handshake secret and the resumption master secret zero after a resumed
handshake, and the same arrays zero after row 2, after row 3 (an expired
ticket), after a row 4 to 8 fallback, after row 9 and after row 17 (the
resumption master secret, which a fallback that opens keeps for its own ticket,
once rows 2 to 7 are issued theirs); a resumed ClientHello whose x25519 share
is low-order, after which the salt's words in `TlsExchangeWords` and its bytes
are zero; 0 bytes per resumed handshake through a reused slot, and per replayed
one that falls back to a signed full handshake, each issued its ticket).

### Fallback and abort table

What the server does with each ClientHello that offers `pre_shared_key`, and
the rule it rests on. The checks the server makes today come first, in their
order, but for the two a resumed handshake does not need, which row 14
decides after the identities are read and a selected identity's binder
decided: `signature_algorithms` present, and
the server's signature scheme in it. A
*full handshake* is the certificate handshake the server makes today, ticket
and binder unread, with nothing recorded in the strike register. Every later
stage's tests cite this table by row.

| # | The client offers | The server | Rule |
| --- | --- | --- | --- |
| 1 | an identity that opens, unexpired, unrecorded, under the chosen suite's hash and this ClientHello's server name, with a binder that verifies, and `psk_dhe_ke` | resumes: ServerHello with `pre_shared_key` naming it and a `key_share`, then EncryptedExtensions and Finished, no Certificate or CertificateVerify; records its id | §2.2, §4.2.9, §4.2.11 |
| 2 | no identity that opens (tampered, truncated, an unknown or retired key id, a key past 14 hours) | full handshake | §4.2.11 (unknown PSKs SHOULD be ignored) |
| 3 | an identity that opens but has expired, by lifetime or by the 24-hour chain bound, is dated in the future, or carries a lifetime over the server's or a chain start after its issue time | full handshake | §4.6.1 (a server MAY treat a ticket as valid for less) |
| 4 | an identity whose suite's hash is not the chosen suite's | passed over; full handshake if none other qualifies | §4.2.11, §4.6.1 (same KDF hash) |
| 5 | an identity issued for another server name | passed over; full handshake if none other qualifies | §4.6.1 (declining every other name keeps the reported name the session's) |
| 6 | an identity already recorded | passed over; full handshake if none other qualifies | §8.1 |
| 7 | any identity, when the strike register is full | full handshake | this design (fails closed) |
| 8 | `psk_key_exchange_modes` without `psk_dhe_ke` | full handshake | §4.2.9 (MUST NOT select a mode not listed); this design |
| 9 | an identity selected as in row 1 whose binder does not verify, or is not the hash's length | `decrypt_error`, nothing recorded | §4.2.11 (MUST abort), §6.2 |
| 10 | `pre_shared_key` without `psk_key_exchange_modes` | `missing_extension` | §4.2.9 (MUST abort), §6.2 |
| 11 | `pre_shared_key` that is not the last extension | `illegal_parameter` (today's check) | §4.2.11 (MUST) |
| 12 | identities and binders of different counts | `illegal_parameter` | §4.2.11, §6.2 |
| 13 | a malformed `pre_shared_key` or `psk_key_exchange_modes` (a vector past its bounds, an identity or binder of a length the syntax forbids, an empty mode list) | `decode_error` | §4.2.9, §4.2.11, §6.2 |
| 14 | `pre_shared_key` without `signature_algorithms`, or without the server's scheme in it, when row 1 does not apply | `missing_extension`, or `handshake_failure` for the scheme, as today | §4.2.3 (MUST abort when authenticating by certificate), §9.2 |
| 15 | `psk_dhe_ke` without an x25519 share | one HelloRetryRequest, as today; identities are read in the second ClientHello, whose binders cover the first, the retry and the truncated second | §4.1.4, §4.2.11.2 |
| 16 | `early_data` | the extension is ignored and the handshake goes on by the rows above; a 0-RTT record that follows is `bad_record_mac` | §4.2.10 |
| 17 | an identity resumed as in row 1, then a client Finished that fails, a stream cut or a slot closed | the connection fails as today; the id stays recorded, and a later offer of the ticket is row 6 | §8.1; this design (recorded is spent) |
| 18 | the same ClientHello on two slots before either finishes | the first resumes as in row 1; the second is row 6 | §8.1; this design (one call, no gap) |
| 19 | an identity as in row 1 after the first four | not tried; full handshake if none of the first four qualifies | §4.2.11 (a non-PSK handshake when no acceptable PSK is found); this design (TLS-10) |

Rows 2 to 8, 18 and 19 never abort for a reason of the ticket: a client the server
cannot resume gets the handshake it would have had without a ticket. Where
one of them meets row 14 — a ticket that does not open, say, in a ClientHello
without `signature_algorithms` — row 14 wins and the handshake is
`missing_extension`, as it is today without a ticket. A ClientHello that meets
rows 9 and 14 gets row 9's `decrypt_error`: whether the server authenticates
by certificate, and so whether row 14 applies, is known only once the binder
is decided, and a binder that fails is an abort §4.2.11 requires.

Row 9 is the one place a ticket that opened can fail a connection, and it tells
the attacker that the identity opened and was not recorded (§E.6). Tickets are
in the clear in the ClientHello, the attacker cannot seal one, and what it
learns is whether a ticket it saw is still unspent; the design accepts that.

Over QUIC, rows 1 to 9, 17 and 18 are all a full handshake or today's handling,
since its connections never open a ticket, and rows 10 to 15 hold as over TCP,
the codec being shared. Of row 16, the first half holds over QUIC (the
extension is ignored); the second does not apply, since QUIC carries no TLS
records and its 0-RTT packets are the QUIC record's (`quic.md`), not this
one's. A ClientHello with no `pre_shared_key` is handled as today, but for
`psk_key_exchange_modes`: the codec reads it from every ClientHello to decide
issuance, so a malformed one is row 13's `decode_error` with or without
`pre_shared_key`.

Pinned by `net_tls_psk_wire` and `net_tls_psk_wire_f64` (rows 10 to 13 as codec refusals, and a
malformed `psk_key_exchange_modes` in a ClientHello without `pre_shared_key`
as row 13's `decode_error`; RFC
8448 §3's NewSessionTicket and §4's resumption PSK, early secret and binder
byte for byte) and by `net_tls_resume` and `net_tls_resume_f64` (every row,
over `TlsRecordServer`, each with a negative case, and the same malformed
modes with no `pre_shared_key`, end to end).

## Addendum: a refused transcript window fails closed (S5, #2471)

`Sha256.update` now answers `false` for a window outside its array, where
it panicked. `TlsTranscript.update` reads that answer under SHA-256 and
marks the transcript refused until the next `reset`
(`net_tls_transcript_refused`; with the mark removed a bad window reads
`refused: false`). A HelloRetryRequest restart (`restartWithMessageHash`,
`tryRestartWithMessageHash`) keeps the mark: the same test prints `refused
after restartWithMessageHash: true`, which reads `false` when the restart
drops the saved flag. The server's `handleFinished` answers
`TLS_ALERT_INTERNAL_ERROR` on a refused transcript instead of connecting.
`tlsFinishedVerifyDataInto` answers `false` when its transcript-hash window
is refused; the server marks its transcript refused on that answer, and
`tlsBinderVerify` reads it as an unverified binder. Untested: every server
transcript window is a message the server parsed or wrote whole, and the
three `tlsFinishedVerifyDataInto` callers pass a 48-byte array at offset 0
with a hash length of 32 or 48, so no handshake reaches the alert. Under
SHA-384 a refused window still panicked until KDF S1 (below). Details:
[crypto-k1.md](crypto-k1.md#addendum-hmac-sha-256-answers-its-refusals-s5-2471).

## Addendum: SHA-384 transcripts and HMAC-SHA-384 refuse too (KDF S1, #2517)

`Sha384.update` and `HmacSha384Scratch`'s `begin`, `update` and
`finishInto` now answer `false` for a window outside its array, where they
panicked. `TlsTranscript.update` reads `Sha384.update`'s answer as it reads
`Sha256.update`'s, and marks the transcript refused
(`crypto_sha512_tls_refusals`: a 48-byte transcript fed a window past its
array prints `sha384 bad window refused: true`, and `false` with the mark
removed). `tlsFinishedVerifyDataInto` answers `false` for a transcript-hash
or output window outside its array under either hash: the same test prints
`hash window past its array: false` and `out window past its array: false`
for hash lengths 32 and 48, where before this stage both panicked under 48;
with the `update` or the `finishInto` step dropped from the SHA-384 side's
`&&` chain, its line reads `true`. The callers are unchanged: no handshake reaches these refusals, for
the reason in the addendum above.

## Addendum: HKDF answers its refusals, and the schedule passes them on (KDF S2, #2517)

`std/crypto/hkdf.ts` no longer panics on its input: its windowed forms take
the hash as `HkdfHash` rather than a length (a plain number is a compile
error, `tests/cases/reject_hkdf_hash_i32`), the Expand-Label forms answer
`null` and the `Into` and `Held` forms answer `false` for a label, context or
length out of range, a short key or a window outside the output
([crypto-k1.md](crypto-k1.md#addendum-hkdf-takes-an-enum-hash-and-answers-its-refusals-kdf-s2-2517)
lists the check that pins each). `std/net/tls/schedule.ts` passes the
answers on: the one-shot derivations (`tlsBinderKey`, `tlsHandshakeSalt`,
`tlsMasterSecret`, `tlsTrafficKey`, `tlsTrafficIv` and their kin) answer
`Secret<u8[]> | null`, `tlsFinishedVerifyData` answers `u8[] | null`, and
the `Into` forms (`tlsPskEarlySecretInto`, `tlsBinderKeyInto`, …) answer
`boolean`. `TlsServer`, `TlsClient` and `TlsRecordProtection` read each
answer and take the `internal_error` (or `false`) arm the held forms already
took, with the wipes that arm runs. That alert is deferred on the server's
side, as S7b's transcript refusals are: a refused `deriveInto`,
`saltFromEarly` or `masterSecretStep` calls `transcript.refuse()` and the
handshake carries on, so the server's flight still goes out, and
`handleFinished` answers `internal_error` when the client's Finished arrives
(`std/net/tls.ts`, "A transcript window refused on the way here"), before
any connection is made. **Untested:** the schedule passes the
expand only its own fixed labels, a transcript hash of the suite's length and
secrets it derived itself, so no handshake reaches the new arms; the
refusals themselves are pinned in `std/crypto/hkdf.ts`'s cases.
The new arms' wipes raise `tests/wipes/tls.js`'s pins for `TlsServer.writeTicket`
(10 to 11) and `TlsServer.issue` (11 to 12), measured on this stage's head and
moved with it: the one added is `secureZero(issuing.psk)` on the arm where
`resumptionPsk` answers that its derive refused.

## Addendum: the carrier's socket windows are proven (WP88 S4)

`TlsTcpServer` and `TlsTcpClient` read into and write from the socket through
four windows the prover now holds inside their buffers, so
`std/net/tls-tcp.ts` keeps no `slice` site on a `netRead` or `netWrite` line
(`tests/std-panics.json` drops its four).

- `readable`, server and client: the read's length `want` is the smaller of
  the record layer's room and `scratch.length`, and the loop's break test now
  also refuses `want > scratch.length`, which that `min` never leaves true.
- `send` (server) and `flush` (client): each turn reads the record layer's
  `outputStart` and `outputEnd` into locals, ends the loop when `end <= start`,
  and refuses `start < 0 || end > output.length` by aborting the connection
  and ending the loop. The record layer keeps its output window inside
  `output`, so that branch is never taken. The window was a clamped length
  from a helper before; the helper is gone, and what is written is unchanged.

The four buffers and windows are the carrier's or the record layer's own, so no
program reaches the new branches: they are untested at run time. Each test is
pinned by a copy of the module with it taken out, whose call's slice must come
back unproven: `net_window_s4: tls-tcp TlsTcpServer.readable: …`,
`TlsTcpClient.readable: …`, `TlsTcpServer.send: …` and `TlsTcpClient.flush: …
taken out leaves that call's slice unproven`; `net_window_s4: std/net/tls-tcp.ts
has no unproven slice on a net-call line` checks the module whole.
