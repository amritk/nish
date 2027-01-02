# Security record: QUIC

The record for `nish/net/quic-packet`, for the connection built on it,
`nish/net/quic` and its parts, and for what a server answers before any
connection exists, `nish/net/quic-listener`, with the connection's idle
timeout and key update, for loss recovery, `nish/net/quic-recovery` and its use in the connection and the
listener's pacer, and for streams and datagrams,
`nish/net/quic-stream` and `nish/net/quic-datagram`, the connection as a
reusable slot that allocates nothing per packet, and the listener's GSO
flight, and for the connection's path MTU discovery.

It says which functions hold secrets and which of them are wiped, as every
`std/crypto` and `std/net` record does, and it names the tests that pin the modules' refusals.

## Scope

| File | Functions |
| --- | --- |
| `std/net/quic-packet.ts` | `quicInitialSecrets`, `quicKeys`, `quicKeyUpdateSecret`, `quicKeysUpdate`, their in-place forms `quicInitialSecretsInto`, `quicKeysInto`, `quicKeyUpdateSecretInto`, `quicKeysUpdateInto` and the `QuicKeysSlot` they write into, `quicKeysWipe`, `quicSealPacket`, `quicRemoveHeaderProtection`, `quicDecryptPacket`, `quicOpenPacket`, the Retry functions, and the varint, packet-number and header codecs |
| `std/net/quic-frame.ts` | `quicParseFrame` and the frame writers |
| `std/net/quic-conn-params.ts` | `quicParseTransportParameters`, `quicEncodeTransportParameters`, and their in-place forms `quicParseTransportParametersInto`, `quicEncodeTransportParametersInto` |
| `std/net/quic-conn-ack.ts` | `QuicAckRanges` |
| `std/net/quic-conn-cid.ts` | `QuicCidTable` |
| `std/net/quic.ts` | `QuicConnection`: `receive`, `receiveWindow`, `sign`, `takeDatagram`, `takeDatagramInto`, `readStream`, `writeStream`, `nextStreamEvent`, `openStream`, `streamRead`, `streamWrite`, `streamReset`, `streamStopSending`, `sendDatagram`, `readDatagram`, `close`, `release`, `reset`, `acceptRetry`, `deadline`, `handleTimer`, `updateKeys`; `quicStatelessResetToken` |
| `std/net/quic-stream.ts` | `QuicStreams`: `onStream`, `onReset`, `onStopSending`, `onMaxStreamData`, `onStreamDataBlocked`, `onMaxData`, `onMaxStreams`, `open`, `write`, `read`, `resetStream`, `stopSending`, `putNextChunk`, `putNextControl`, `chunkAcked`, `chunkLost`, `controlAcked`, `controlLost`, `nextEvent` |
| `std/net/quic-datagram.ts` | `QuicDatagramQueue`: `push`, `pop`, `putFrame` |
| `std/net/quic-recovery.ts` | `QuicRecovery`: `onPacketSent`, `onAck`, `deadline`, `onTimeout`, `discardSpace`, `evictOldest`, `pacerDelay`, `onPaced`, and the CUBIC controller it runs when asked; `quicRecoveryCbrt`; `QuicSentPackets` |
| `std/net/quic-listener.ts` | `QuicListener`: `handleWindow`, and `handle` over it (Version Negotiation, Retry and its token, the stateless reset), and `release`; `QuicListenerAnswer.wipe`; `quicListenerTakePaced`, `quicListenerPaceTime`, `quicListenerTakeFlight`, `quicListenerReceiveSegments` |

Out of scope: the primitives they call, `nish/crypto/aes`,
`chacha20poly1305`, `hkdf`, `hmac` and `ct`, whose records are
[crypto-aead.md](crypto-aead.md) and [crypto-k1.md](crypto-k1.md), and the
TLS 1.3 handshake `nish/net/quic` drives, whose record is [tls.md](tls.md).

## Threat model

The peer controls every byte of every datagram: `quicParseHeader`,
`quicRemoveHeaderProtection`, `quicDecryptPacket`, `quicOpenPacket` and
`quicRetryVerify` take attacker input of any length and value. A win for the
attacker is a panic or an unbounded loop or allocation on that input, a packet
accepted that the key holder did not seal, or a traffic secret or key learned
from memory or timing. The builders (`quicLongHeader`, `quicShortHeader`,
`quicSealPacket`, `quicRetryPacket`) take this side's own arguments, and
answer `null` rather than panic when those are out of range.

`QuicConnection.receive` takes every datagram a client sends, and every
frame in it is attacker input: `quicParseFrame`, `quicParseTransportParameters`
(the client's parameters arrive inside its ClientHello), `QuicAckRanges` and
`QuicCidTable` all read values the peer chose.

A win for the attacker there is a panic, a buffer it can grow without bound, a
state the connection reaches that RFC 9000 forbids (data delivered past its
final size or credit, a frame acted on in a packet type that may not carry it,
a 1-RTT packet processed before the handshake completes), more bytes sent to an
unvalidated address than three times what it sent (RFC 9000 §8.1), or a secret
the connection holds learned from memory. A key update the client starts is
attacker input too: the Key Phase bit costs nothing to flip, and every update
it really makes costs the server two key derivations.

`QuicListener.handle` takes every datagram no connection owns, from anyone,
from any address. A win for the attacker there is a Retry token it can forge,
replay from another address, or use past its lifetime; an answer larger than
what it sent, so the server amplifies traffic toward a spoofed address; a
stateless reset that two endpoints answer back and forth forever, or one that
reveals the token of a connection still alive (RFC 9000 §21.11); or an answer
that tells it whether a guess at a connection ID or token was right.

Every ACK frame a client sends is attacker input to loss recovery too:
which packet numbers it names, its ACK Delay, and when it arrives. A win for
the attacker there is a panic or a loop it can make long, a timer it can push
out of range, a buffer of retransmissions it can grow without bound, or a
congestion window it can open wider than the path it is on, so that the
server sends faster toward it than the network carries (the optimistic ACK of
RFC 9000 §21.4). A client that acknowledges nothing at all is a win if it
makes the server send without limit.

Every stream frame and every DATAGRAM frame is attacker input too, and so is
the pace of it: a client opens streams, sends data out of order and past
what it was given, resets and stops streams, asks for credit it was not
given, and sends datagrams as fast as it likes.

A win for the attacker there is a buffer it can grow (a stream's, the
connection's, the queue of datagrams or of owed frames), a stream it can open
past the limit or bring back after it finished, data delivered past a final
size, a state RFC 9000 §3 forbids, or arena memory the server keeps per packet,
which over a long connection is the same as a buffer without a bound.

## Findings

| Id | Severity | Where | Finding | Status |
| --- | --- | --- | --- | --- |
| QUIC-1 | Low | `std/net/quic-packet.ts` (`quicKeys`, `quicKeysUpdate`, `quicKeyUpdateSecret`, `quicKeysWipe`, and the `QuicKeysSlot` the first two derive into) | *Rewritten by #430's secret-boundary stage and again by #674's secret-fields stage; it names functions rather than lines.* **What was open: the allocating key forms.** `quicKeys` and `quicKeysUpdate` take a Handshake or 1-RTT traffic secret and answer a `QuicKeys` that holds the packet key, the IV and the header-protection key, with both AES keys expanded; `quicKeyUpdateSecret` takes the current secret and answers the next generation's. They took and answered plain arrays, left their HKDF-Expand-Label outputs in arena memory, and answered a `QuicKeys` the module allocated and nothing zeroed. **What is wiped now.** All three take the traffic secret as a `Secret<u8[]>` from `nish:secret`, and `quicKeyUpdateSecret` answers one, so a caller holds its secrets under the language's rule that a `Secret` is wiped or returned on every path. Since #674, `quicKeys(slot, aead, secret)` and `quicKeysUpdate(slot, keys, next)` derive into a `QuicKeysSlot` the caller passes and answer its `keys` (D6 of #674's plan): the key, IV and header-protection key are expanded straight into the slot by `quicKeysInto` and `quicKeysUpdateInto` over an `HkdfScratch`, which wipes its keyed hashers and output blocks before each call returns, and the plain copy of the secret `expose` hands the derivation is zeroed before the call returns, so neither function leaves a key in arena memory: what each leaves there is the `HkdfScratch` it makes, wiped before it returns. `quicKeysUpdate` answers `null`, deriving nothing, for keys that live in the slot it is handed, which it would overwrite as it read them. `quicKeysWipe` zeroes a `QuicKeys` with volatile stores: its key, IV and header-protection key with `secureZero`, and both AES schedules with `aesKeyWipe`, H and the kernels' powers of it included; `QuicKeysSlot.wipe` does the same for the whole slot. A next generation from `quicKeysUpdate` holds its own copy of the header-protection key and its own schedule of it, so wiping one generation's slot leaves the other whole and usable. **The terms it is closed on.** A slot the caller owns is the caller's to wipe: the keys in it stay readable until the caller runs `QuicKeysSlot.wipe` or `quicKeysWipe`, as a buffer a caller hands `aesKeyInto` is the caller's, and the module keeps nothing of its own. A key in a register or a spill of one (AEAD-4), and anything a caller copies out, no wipe reaches. A connection does not use these forms: its keys go through the in-place `quicKeysInto`, `quicKeysUpdateInto` and `quicKeyUpdateSecretInto` into the slots of its own spaces, over its own `HkdfScratch`, and are wiped (QUIC-2). **What needs no wipe:** the Initial secrets and keys (`quicInitialSecrets`, which still answers plain arrays, and `quicKeys` of a copy of its answer) are not secret, because anyone who reads the client's first Destination Connection ID derives them (RFC 9001 §5.2). The Retry key and nonce are published constants (§5.8). **Tests:** `link/${name}: exits with ${wantCode} and stdout matches expected.out` for `net_quic_wipes` and `net_quic_wipes_f64` derive two generations from held secrets into slots of their own under each suite and read back as zero, after `quicKeysWipe`, the next generation's key, IV, header-protection key and schedules, then that the first generation's keys and schedules are still held, then the first's after its own `quicKeysWipe`; `quic: the one-shot key derivations' wipes survive opt -O2 (each HKDF output once copied out, and quicKeysWipe's keys and AES schedules)` (`tests/wipes/quic.js`) counts `quicKeys`' 22, `quicKeysUpdate`'s 15 and `quicKeysWipe`'s 7 volatile wipes after `opt -O2` (13, 13 and 7 until #2517's refused arms added the zeroed key and IV, 2, to both and `quicKeysInto`'s `quicKeysWipe`, 7, to `quicKeys`); `reject_secret_quic_plain_key` refuses a plain array where `quicKeys` takes a `Secret`. | **Closed** (#430; the `QuicKeys` the module allocated, by #674's D6: a slot the caller owns is the caller's to wipe). |
| QUIC-2 | Low | `std/net/quic.ts` (`QuicConnection`, the `QuicConnSpace` of each level), `std/net/quic-packet.ts` (`QuicKeysSlot`, `quicSealInPlace`, `quicUnprotectHeader`, `quicDecryptPayload`) | *Rewritten by #674's secret-fields stage; it names functions rather than lines.* **What a connection holds between calls.** A connection keeps each level's `QuicKeys` (packet key, IV, header-protection key, and for the AES suites both keys expanded) in its space's `QuicKeysSlot`s, its `TlsServer` (whose `Secret` fields hold the ephemeral key and the handshake, traffic, exporter and resumption secrets, TLS-1, closed by #674), the seed its connection IDs are derived from, both sides' stateless reset tokens, and for key update (RFC 9001 §6) the current 1-RTT read and write secrets, the next generation's read secret and read keys, and for a probe timeout after an update the previous generation's read keys, for as long as the connection lives. Since #674 the ephemeral key and the 1-RTT secrets are `Secret` fields of the connection (`ephemeral`, and `readSecret`, `nextReadSecret` and `writeSecret` at each of the two widths, 256 and 384), which are read only as a call's argument (NL2544, `reject_secret_field_quic_read`), rewritten in place through `exposeWith`, and ended by `QuicConnection.wipe()`, which the checker refuses to compile if it leaves one unwiped. **What is wiped, and when.** Every wipe is a store no optimiser removes: `secureZero` for a byte array, and `aesKeyWipe` for an AES schedule (a volatile `llvm.memset` over the whole of `roundKeys`, the kernels' powers of H included, and over H), which replaced the ordinary stores of `quicPacketClearAes`. *A level*, when it is discarded (the Initial keys on the first Handshake packet, the Handshake keys when the handshake is confirmed, RFC 9001 §4.9): `discard` wipes the read and write keys and every `QuicKeysSlot` of the space, all four schedules of each, and discarding the Handshake level also wipes `TlsServer`'s client and server handshake traffic secrets, which nothing reads after it (TLS wipes the handshake secret itself). *A key generation*: `updateWriteKeys` wipes the replaced write key, IV and packet-key schedule at once and ratchets the write secret in place, so the replaced secret is overwritten rather than kept, and `prepareNextReadKeys` the previous read generation's the same way a probe timeout later; the header-protection key and its schedule, which every generation shares, go with the level. *The connection*: `release()`, `reset`, the idle timeout, and the end of the closing or draining period run `wipeAll`, which takes every level, the next generation's read keys, the Initial secrets, the connection's `Secret` fields through `QuicConnection.wipe()` (the key-update secrets and the ephemeral key), the seed, both sides' stateless reset tokens (`QuicCidEntry.resetToken`, the client's parameters' `stateless_reset_token`, and the server's encoded transport parameters, which carry its first ID's token) and every secret `TlsServer` holds, its expected client Finished and its resumption master secret among them, which `TlsServer.wipe` zeroes whether or not the handshake has derived them yet. A connection that closes keeps its keys through the closing or draining period, three probe timeouts (RFC 9000 §10.2), and `runClocks` wipes them at the period's end, which `deadline()` names, so a connection that has taken its CONNECTION_CLOSE, or owes none, does not keep them for the rest of the process even if it is never released. The module sends the CONNECTION_CLOSE once and never again in the closing state (it answers nothing there, as RFC 9000 §10.2.1 permits), so the period is kept for its timing, and the keys outlive their last use by those three probe timeouts. After `close` or `fail` the closing period starts only when `takeCloseInto` hands out the CONNECTION_CLOSE, not when the connection closes: until then `deadline()` answers -1, so however long the caller waits before its next `takeDatagram`, the close it owes is still sealed with keys the connection holds, and nothing a connection sends changes. The draining period on the client's CONNECTION_CLOSE, and a `begin` refused for its entropy or configuration, which owe nothing, start theirs at once. *Each packet*: the nonce, which is the IV with a public packet number XORed in and so gives the IV away, and the header-protection mask are wiped once used, by `quicSealInPlace`, `quicUnprotectHeader` and `quicDecryptPayload`. The caller's entropy is wiped as soon as it is copied (`begin`), each derived connection ID's and stateless reset token's HMAC output and scratch hasher once it is split (`deriveConnectionId`, `quicConnResetTokenInto`, `quicStatelessResetToken`), the first ID's token once it is in the transport parameters (`establish`), the Initial secret once both directions' are expanded (`quicInitialSecretsInto`), the next read secret once the peer's key update is confirmed (`applyPhase`), the plain copy of a secret `expose` hands each derivation (`keysFrom`, `nextKeys`), the ephemeral key once `TlsServer` holds its own copy (`establish`), and every derivation runs in the slot's `HkdfScratch`, which wipes its keyed hashers and output blocks before each call returns. **What no wipe reaches:** a key while it sits in a register or a spill of one (AEAD-4); a `QuicKeysSlot` the caller owns and does not wipe, and the next secret `quicKeyUpdateSecret` answers until the caller wipes it (QUIC-1), and `quicStatelessResetToken`'s output (QUIC-5); a close owed and never taken, whose keys stay until `release()` or `reset` because they must still seal it (`runClocks` starts no idle timeout in that state); the plaintext of each sent packet (whose NEW_CONNECTION_ID frames carry tokens) and of `TlsServer`'s EncryptedExtensions until that arena memory is reused; and anything a caller copies out. **Tests:** `link/${name}: exits with ${wantCode} and stdout matches expected.out` for `net_quic_wipes` and `net_quic_wipes_f64` read back as zero the arrays a server connection exposes to them: each level's keys, IVs, header-protection keys and AES schedules after it is discarded (the handshake traffic secrets with the Handshake level, and `TlsServer`'s copies of the application traffic secrets once the connection takes them), the replaced write key, IV and schedule and the replaced read secret after a key update, at every end of life (the end of the closing period after a close and after a failure, the end of the draining period, the idle timeout, `release()` and `reset`) every key slot, the 1-RTT read and write secrets, the Initial secrets, the connection-ID seed, the ephemeral key and `TlsServer`'s secrets, which the connection still holds (`qwConnZero`); at `release()` and `reset` only, besides those, the server's own reset tokens and the encoded transport parameters, which a snapshot taken before the end keeps (`QwSnapshot`); and the caller's entropy once a connection takes it, under each of the three suites; they read the keys still held a millisecond before the period ends, and check that the CONNECTION_CLOSE still goes out when the caller next asks ten probe timeouts after the close or failure; `quic: the wipes survive opt -O2 (a key slot's keys and AES schedules, each packet's nonce and mask, a key update's replaced generation, a discarded level and its handshake secrets, the reset tokens, connection IDs and entropy once used, and every key at release, reset, the idle timeout and the end of the closing or draining period)` (`tests/wipes/quic.js`) counts each root's volatile wipes after `opt -O2` over the QUIC, AES and HMAC modules. Each of the 66 wipe lines in `quic.ts` and `quic-packet.ts` was deleted in turn by #674's secret-fields stage (#430 had done the same for the 64 there were): 56 lower at least one of the 23 roots' counts in `tests/wipes/quic.js`; the seven `wipe(this.f)` lines of `QuicConnection.wipe()` the checker refuses to delete, since a holder's `wipe()` that can leave a `Secret` field unwiped does not compile; and three lower none: `wipeAll`'s call to `TlsServer.wipe` and `afterTls`' two calls to `TlsServer.wipeSecret` for the handshake traffic secrets, whose wipes are in `nish/net/tls`, which `opt` does not inline into this group, and are counted by `tls: the wipes survive opt -O2 (both directions' keys, IVs and AES schedules; the traffic, handshake, exporter and resumption secrets; the exchange's words; a resumed handshake's PSK, early secret, binder key and salt)` (`tests/wipes/tls.js`). Deleting any of the three fails the read-backs instead (`qwConnZero` reads every field back as zero, and the Handshake level's discard reads `TlsServer`'s handshake secrets). `afterTls`' two calls for the application secrets, which lowered no count before #674, now each lower `afterTls` by 13, because the connection takes the secrets into its fields where `opt` sees the call. The wipes no read-back sees, pinned by the count alone: `wipeAll`'s loop over the peer's connection-ID tokens and its wipe of the peer's `stateless_reset_token` (a client never issues the tokens the server tests would need), its wipe of the other read generation and `prepareNextReadKeys`' (whose slot the same call refills), the plain copy of a secret `keysFrom` and `nextKeys` hand each derivation, and the next read secret and the ephemeral key `quicConnZeroHeld` zeroes in place (`applyPhase`, `establish`). `wipeAll`'s loops over the read and write secret pools are gone: the fields they held are `QuicConnection.wipe()`'s, which `qwSecretsZero` reads back; so is `updateWriteKeys`' wipe of the replaced write secret, which the ratchet now overwrites in place. Anchors are function names. | **Closed** (#430). |
| QUIC-3 | Medium | `std/net/quic.ts` (`receive`, `takeDatagram`) | **Per-packet allocation.** Every datagram a connection read and every one it wrote allocated from the arena (the parsed header, the packet's plaintext, the reassembly runs, the sealed packet), and nothing was given back while the connection lived, so a connection's memory grew with the traffic its peer sent: 174 bytes kept for each 100-byte stream packet in and its echo out, measured on `main` before Q4 over 300 such rounds, on top of 29,056 bytes for each new `QuicConnection` (Q3's record of packets in flight) and 105,408 for its handshake's server calls. **What Q4 changed.** A connection is a slot: every buffer it uses is made by the constructor, sized by the configuration, and reused — the record of packets in flight, one CRYPTO reassembly buffer for all levels, the connection-ID table's slots, the PATH_CHALLENGE ring, the datagram rings — and `reset(entropy)` makes it a new connection for the next client after wiping the last one's secrets. A packet is opened (`receiveWindow`) and a datagram built and sealed (`takeDatagramInto`) inside a `using a = arena()` block: the AEAD's and header protection's temporaries are released when it ends, and the compiler refuses the block (NL2424) if anything it reaches could store an allocation, which is the proof. Headers are read as windows (`quicParseHeaderInto`), frames written in place (the `put` writers), NEW_CONNECTION_ID's ID and token copied into the table's slots, and TLS handed its CRYPTO bytes from the reassembly buffer itself. **Measured** (`tests/link/net_quic_stream`, `arena.ts`, every server call measured on its own): 300 rounds of a stream packet in and its echo out, with ACKs and credit updates, keep **0** bytes; 200 datagrams in and their echoes out keep **0** (`net_quic_datagram`); `reset` keeps **0**; and through one slot, a connection keeps **0** after its handshake, while the handshake keeps **88,344** bytes of server calls, exactly the same for every connection from the second on (the first, 89,624, grows the CRYPTO stream's array once). A slot costs 49,600 bytes made once under the echo configuration without streams; a stream's receive and send buffers and their bitmaps (36,960 bytes for a 16 KiB stream) are not the slot's but **lent**: fixed-size buffers taken from a `QuicStreamPools` the first time a side of a stream is used, and given back, zeroed over the extent written, when the receive side has been read to its end or reset and the send side has every byte up to its final size acknowledged or is reset (`std/net/quic-stream.ts` at `462b0092`: `:359` `keep`, `:803` `giveRecv`, `:832` `giveSend`, `:1933` in `chunkAcked`), so retransmission always reads a send buffer still held. No pool is touched inside a packet's arena block, where the compiler would refuse a free-list push or pop: before the block, `prime` (`:274`, called from `std/net/quic.ts:1781` for 0-RTT and 1-RTT packets) readies a fixed-length reserve beside the free lists, and inside it a first STREAM byte takes a buffer from the reserve (`lend`, `:321`) and a give-back puts it there zeroed (`keep`), by index alone. `prime` first gives the reserve back down to `hold` buffers (one connection's stream count) and then tops it up to as many receive sides as the packet could start, which is no more than the sides holding none, nor than one per three bytes. The peer's remaining stream credit is not used as a tighter bound: an ACK earlier in the same packet can finish a stream, and `release` raises the limit before a later STREAM frame opens a stream past the old one, so a reserve sized by the credit would come up short and the lend would fail. `lend` and `keep` once panicked on an empty and a full reserve; now `lend` answers `false`, on which `borrowRecv` closes the connection with INTERNAL_ERROR, and `keep` stores nothing and leaves the stream its zeroed pair, as a fresh loan would be. The sizing here leaves both unreached. `prime` runs before the packet is authenticated, on its length alone, so a 0-RTT or 1-RTT packet that then fails its AEAD check can still pull buffers into the reserve; nothing lends them, and the next `prime`, or the `drain` before a read or `release` keeps into the reserve, gives them back down to `hold`, all within the ceiling. Once warm, `prime` takes and gives nothing and costs a handful of comparisons. The reserve is three times `hold` long, so a packet that takes back every buffer its connection held still fits, and the pools count the reserve's buffers as lent: `prime` and the `drain` before each give-back outside a packet trim it to `hold` for the whole server, while `keep` inside a packet can raise it to three times `hold` until the next `prime` or `drain`. Since those idle buffers count against the ceiling, a send side that borrows when the pools are out (the free list empty and every buffer made) takes the reserve's last pair instead (`lendSend`, `:339`): a side that wants a buffer holds none, so not every buffer is lent and the reserve has one. A read that finishes a receive side, and `release`, run outside any block and trim the reserve before keeping into it (`:766` `giveBack`, `:1523` in `read`). `Http3Server` shares one pair of pools across its slots, made by its constructor for the stream table its configuration gives every slot and lent to each slot's `QuicConnection` as the slot is built on the first Initial accepted into it (`std/net/http3-server.ts` `build`, from `unowned`, at `0fcab5c`, #779), with a ceiling of slots × streams × 2 so a take never fails — the slots, and so the stream buffers they lend, reach their full count at run time, one slot per accepted Initial, never past `size`, as H3-1 records — and a standalone `QuicConnection` makes a private pair, every buffer its slots could hold made at once by its first packet (`ownPools`, `:725`; `std/net/quic.ts:1783`), so that how many it holds, which turns on the peer's acknowledgements, never allocates after it; an idle server slot holds none, and a standalone connection that `share`s a server's pools leaves its private ones behind, made once and unused. **The give-back zeroes with `BufferPool.give`'s plain fill, not `giveSecret`'s `secureZero`:** the next borrower reads the buffer, so `-O2` cannot drop the fill as a dead store; `secureZero` clears the whole buffer, 16 KiB for a stream that wrote 10 bytes, where the fill costs the bytes written; and the bytes are stream data under the packet keys, not keys. A give the pool refuses (`false`, nothing kept) closes the connection with `INTERNAL_ERROR`; only a caller that gives a shared pool a buffer it did not borrow reaches that (`tests/link/net_buffer_pool_misgiven`). A take a shared pool cannot answer ends no process either: `prime` leaves the reserve as it stands and `lendSend` answers `false`, on which the write is refused and the connection closed with `INTERNAL_ERROR` at its next stream frame; under a ceiling of slots × streams × 2 no peer reaches it, only a program that holds the pool's buffers itself (`tests/link/net_buffer_pool_spent`). Before this change no stream buffer was wiped at all: each slot's buffers held the last connection's bytes until a new stream overwrote them. The data buffer is always zeroed over the extent written. A bitmap is zeroed only if a bit of it may be set. A bit is set only for a byte that arrived past a missing one, so between `recvContiguous` and `recvHighest`, or was acknowledged past one still owed, so between `sendBase` and `ackedTop`, and it is cleared as the gap before it closes. A side with no gap open therefore gives its bitmap back all zero, as it was lent. `tests/link/net_quic_stream` (`marks.ts`, `pool.ts`) checks both halves: traffic in order sets no bit, and after a gap the buffers and bitmaps in the pool are zero again. `cryptoIn` (18,432 bytes), the datagram rings (19,264 at a 1,200-byte frame) and the eight key slots (27,488) stay the slot's own, 65,184 bytes of arrays; a carrier sizes `maxStreamData` and the stream limits for what it holds, and a configuration whose stream buffers would pass `QUIC_CONN_MAX_STREAM_BUFFERS` (64 MiB a connection) is refused rather than allocated. The datagram rings are made only when `maxDatagramFrameSize` offers DATAGRAM frames, up to 1,500 bytes, and each receive entry holds a whole frame of the size offered. **What still allocates**, once a connection and bounded: the handshake's 88,344 bytes — `TlsServer` and its key schedule (TLS-3 in [tls.md](tls.md)), the packet keys of each level (HKDF, which stores allocations of its own until N9's TLS memory work gives it caller-owned scratch), the stateless reset token and each new connection ID (HMAC), and the transport parameters both ways; a first Initial that does not authenticate costs its Initial key derivation before anything else is made; a key update the client starts (QUIC-4, capped at 64); and a connection ID the client retires, which is replaced with two HMACs, capped at `QUIC_CONN_MAX_ISSUED_CIDS` (64) IDs a connection. The allocating forms `takeDatagram`, `readStream` and `writeStream` stay for tests and recordings and say so. **The handshake's remainder (H3-1), closed by N9's QUIC stage.** The handshake now keeps its state in the slot as TLS over TCP does since #467: one `TlsServer` a slot, made by its first handshake and `restart`ed for each after it; each level's packet keys, the next read keys and a key update's keys derived in place by `quicKeysInto` and `quicKeysUpdateInto` into `QuicKeysSlot`s the space made once (both key sizes, the IV, both AES schedule sizes, through `HkdfScratch` and `aesKeyInto`), the generations of a key update taking turns in two slots and two secrets a direction; the Initial secrets derived by `quicInitialSecretsInto` from the DCID read in place; the stateless reset tokens and connection IDs computed in the HMAC scratch inside arena blocks and copied into the table; the server's transport parameters encoded, and the client's parsed, into the slot's own objects and arrays (`quicEncodeTransportParametersInto`, `quicParseTransportParametersInto`); and TLS's flight read out of its output buffers in place. **Measured** (`tests/link/net_quic_memory`, every server call metered from a chunk of its own, so a call that crosses chunks is counted whole; then `Arena.mark()` read across a hundred more): after two warm-up connections, a connection through one slot kept **109,776** bytes before and keeps **0** after under aioquic's AES-128-GCM recording, **87,328** → **0** under ChaCha20-Poly1305 and **127,312** → **0** under AES-256-GCM-SHA384, the last two each with a key update the client starts and the probe timeout after it; over a hundred more connections each, `Arena.mark()` does not move; and every datagram the server writes is the first connection's, byte for byte. The last allocation to go was `TlsServer.handleClientHello`'s copy of the client's `quic_transport_parameters` (56 or 96 bytes here), which it now refills into an array the `TlsServer` keeps, as the connection does with the server's (TLS-3). The slot costs more instead, once: about 42 KB more a `QuicConnection` (eight key slots with both AES schedule sizes, the HKDF scratch, the secret pools, the parameter objects), and the slot's `TlsServer`, 30,904 bytes, made by its first handshake where every handshake used to make one. | **Closed** (WP34 Q4; the handshake's remainder by N9's QUIC stage). |
| QUIC-4 | Low | `std/net/quic.ts` (`notePhase`, `updateWriteKeys`, `prepareNextReadKeys`) | **What a key update leaves in the arena, and what it costs.** Each key update the client starts makes the server derive two generations of keys: its own next write keys at once (RFC 9001 §6.2) and, a probe timeout later, the next read keys after that (§6.3). `quicKeyUpdateSecret` and `quicKeysUpdate` leave their HKDF and HMAC state and the AES schedule `aesKey` answers in the arena, as T2's record install does (TLS-3), and for the same reason: `Arena.release` is gone (#428), and a `using a = arena()` block is refused (NL2424) while those callees store allocations. Measured under AES-128-GCM over sixty-four updates in `net_quic_lifecycle`, an update the client starts, its packet read and both derivations made, leaves 11,200 bytes behind (of which reading any 1-RTT packet is about 640, QUIC-3). The 1-RTT keys' install derives one generation ahead too, once a connection. **The bound:** a connection follows at most `QUIC_CONN_MAX_KEY_UPDATES` (64) updates from its client and closes on the next with KEY_UPDATE_ERROR, having derived nothing for it, so a client can make the server derive at most 64 × 11,200 = 716,800 bytes a connection this way; and since the next read keys exist only a probe timeout after the last update, a client can update at most once per probe timeout (RFC 9002's: 1,022 ms before the first RTT sample, about a round trip plus 25 ms after it). The cap, not the rate, is what bounds the total. A packet whose Key Phase bit is flipped but that does not authenticate under the next keys, which were derived in advance, derives nothing at all (608 bytes, the cost of any dropped packet). **The cap is an interoperability trade-off, like TLS-3's:** RFC 9001 sets no limit on how many key updates a peer starts, so a conforming long-lived client that updates on a schedule of its own, more than 64 times, is disconnected. A client that updates only when an AEAD's confidentiality limit requires it (§6.6) reaches the cap after 2^29 packets. **Since the handshake moved into the slot** (QUIC-3's remainder), the generations take turns in two `QuicKeysSlot`s and two secret arrays a direction, derived in place by `quicKeyUpdateSecretInto` and `quicKeysUpdateInto` inside arena blocks, so an update leaves nothing: measured the same way over the same sixty-four updates, **11,200 → 0** bytes each (`net_quic_lifecycle`), and a ChaCha20-Poly1305 or AES-256-GCM-SHA384 connection with an update keeps nothing more than one without (`net_quic_memory`). The cap stays: it no longer bounds memory, but still bounds the derivations a client can ask a connection for, at the interoperability cost above. | **Closed** for memory (N9's QUIC stage); the cap remains as a bound on work, and lifting it is a separate decision. Updates the server starts with `updateKeys()` are the application's to bound, besides the one `beforeDatagram` now starts itself at three quarters of the confidentiality limit (QUIC-6, #784), at most one per 6,291,456 (3 × 2^21) packets sealed, since the count restarts at each update. |
| QUIC-5 | Low | `std/net/quic.ts` (`QuicServerConfig`), `std/net/quic-listener.ts` (`QuicListener.release`), `std/net/http3-server.ts` (`Http3Server.stop`) | **The static keys and the listener's seed.** The stateless reset key and the Retry token key (`statelessResetKey`, `retryTokenKey`) are fields of the caller's `QuicServerConfig`, and the listener's 32-byte seed a field of `QuicListener`, for the server's whole life: a reset key has to outlive a restart to be any use (RFC 9000 §10.3.2), and `QuicServerConfig` and the listener are not yet holders of `Secret` fields (`nish:secret`'s `Secret` fields lifted NL2430; making them holders is left to a follow-up of #674). Since H3-3 ([http3.md](http3.md)) the listener computes each token's MAC, each reset token and each of the generator's blocks in its own `HkdfScratch`'s HMAC scratch inside an arena block, wiping the keyed hashers and the full tag after each, and the generator's block is one 32-byte pool refilled in place, each byte zeroed as it is taken. The Initial keys an INVALID_TOKEN close is sealed with stay in the listener's two key slots until the next such close: anyone who saw the client's DCID can derive them (RFC 9001 §5.2). **What is wiped, and when.** `QuicListener.release()` wipes the seed, the generator's pool, the tag, the `HkdfScratch` (its HMAC-SHA256 and HMAC-SHA384 hashers and blocks), both Initial secrets, both key slots and `handle`'s spare `QuicListenerAnswer`, which holds the last answer (a Retry's token, a reset's token, the IDs), across each array's whole room rather than its length; from then on `handle` and `handleWindow` answer nothing and drop every datagram. The listener's other methods (`refill`, `randomByte`, `retry`, `statelessReset`, `tokenMac`) still run after it, `refill` under the zeroed seed, and are its caller's not to call. `Http3Server.stop()` releases every slot's connection (`QuicConnection.release`, QUIC-2) and the listener, then wipes the configuration's `statelessResetKey` and `retryTokenKey`, the connection-ID index's salt, the connections' entropy scratch and the server's own `QuicListenerAnswer`, across its room; the server drops every datagram after it. The configuration's two keys are the server's once it is made with them, as `Http3Server.stop`'s doc comment says, and `stop` zeroes them in place: any other listener, connection or server made with the same `QuicServerConfig` then MACs Retry tokens and derives stateless reset tokens under an all-zero key, which anyone can forge. One configuration serves one server, and its `stop` ends the configuration for every other user, as `stop`'s doc comment and the user guide say. Nothing a server sends before release changes: the wipes run only at release. **What no wipe reaches:** a copy of either key the caller keeps (to start the next server with, the reset key has to be kept), which is the caller's to wipe; a server driven by `QuicListener` and `QuicConnection` without `Http3Server`, whose program wipes the configuration's keys itself when it stops; the keys while they sit in a register or a spill of one (AEAD-4); the digests `Sha256` answers inside `finishInto`, wiped there, and the arena block's other temporaries, released unwiped (K1's record); the token `quicStatelessResetToken` answers, in a plain array that is its caller's (tests and vectors use it; the listener and every connection derive theirs with `quicConnResetTokenInto` instead, QUIC-2), which wipes its full MAC but not the token it returns; the `QuicListenerAnswer` `handle` returns, a copy of the spare that is its caller's to wipe; the bytes of an answer that grew past its room beyond the longest length its `wipe` reaches (the listener's and the server's are made with `QUIC_LISTENER_ANSWER_SIZE`, which no answer exceeds); and `Http3Server`'s TLS signing key, the caller's `Secret` handed to each `receive` (TLS's record). The listener's Retry integrity key is RFC 9001 §5.8's published constant, not a secret. A memory disclosure of the reset key while the server runs lets the reader end any of its connections; of the token key, forge Retry tokens for any address, which undoes the address validation Retry is for, though not the TLS handshake after it. **Tests:** `link/${name}: exits with ${wantCode} and stdout matches expected.out` for `net_quic_server_wipes` and `net_quic_server_wipes_f64` drive a listener through a Retry, a stateless reset, an accepted token and a forged one (an INVALID_TOKEN close), check that the seed, the pool, both Initial secrets, both key slots, the HMAC-SHA384 hashers and the spare answer's reply read non-zero before `release()` and every one of them zero after it, the reply across its whole room and both IDs across their 20 bytes; the tag, the HKDF block and the HMAC-SHA256 hashers already read zero before it, wiped after each use, so their wipes at release are shown by the -O2 count alone, as are the spare's IDs beyond their length; that a released listener answers none of five kinds of datagram, and that a second listener on the same configuration answers the same Retry and reset byte for byte; and drive an `Http3Server` through a handshake, check that both keys, the salt, the listener's seed and the connection in use read non-zero before `stop()` and zero after it; that the entropy scratch (zero before, wiped by `begin` once taken), the listener's pool and key slots, the unused slot's connection and the server's answer across its room read zero after it, though on this drive none of them is shown non-zero first, so their wipes are shown by the -O2 count and by the standalone listener's drive; and that it then accepts no new Initial. `quic-server: the wipes survive opt -O2 (the listener's seed, generator, scratch, INVALID_TOKEN keys and last answer at release, and the stateless reset and Retry token keys, the index's salt, the server's last answer and every connection at stop)` (`tests/wipes/quic-server.js`) counts each root's volatile wipes after `opt -O2`: 3 in `QuicListenerAnswer.wipe`, 47 in `QuicListener.release` and 228 in `Http3Server.stop`. Each of the 21 wipe lines in `QuicListenerAnswer.wipe`, `QuicListener.release` and `Http3Server.stop` was deleted in turn, and every one lowered a count: each `secureZero` in `release` and `stop` by one, `kdf.wipe()` and either key slot's `wipe()` by 13 in both roots, `listener.release()` by 47 in `stop`, either arm of `stop`'s loop by 87, `spare.wipe()` and `answer.wipe()` by 3, each of the answer's three array wipes by one in `QuicListenerAnswer.wipe` and `release` and by two in `stop`, and the `secureZero` they share by 3, 3 and 6. Anchors are function names. | **Closed** (#430) for what the modules hold; a key the caller copies out stays the caller's to wipe, and a second server on the same configuration is left keyed with zeros. |
| QUIC-6 | Low | (rewritten, anchors at `15ee55f`) `std/net/quic.ts:385` (`QUIC_CONN_CONFIDENTIALITY_LIMIT` and the integrity limits after it), `:2701` (`afterTls` sets them per suite), `:3334` (`beforeDatagram`, the key update), `:3650` (`sealAt`: the check at `:3654`, the count at `:3698`), `:2058` (`updateWriteKeys` zeroes the count), `:1908` (`openScoped`: the failed-open count at `:1927`) | **The AEAD limits of RFC 9001 §6.6 were not enforced.** The connection did not count the packets it seals under one key, so it did not start a key update itself before AES-GCM's confidentiality limit of 2^23 packets, and it did not count packets that fail authentication against the integrity limit (2^52 for AES-GCM, 2^36 for ChaCha20-Poly1305), so it did not close with AEAD_LIMIT_REACHED. Before Q4 a connection carried at most `maxData` plus its own `maxStreamData` per stream, far under 2^23 packets; with credit raised as the application reads it can carry any amount, and 2^23 packets of 1,200 bytes is about 10 GB; a forgery attempt rate high enough to approach 2^36 over one connection's life is not a loopback scenario, but it is one the RFC asks to be bounded. | **Closed.** *What changed.* `sealedUnderKey` counts the packets sealed under the current 1-RTT write key, and `updateWriteKeys` zeroes it. Before each datagram is built, outside its arena block because a key update stores the keys it derives, `beforeDatagram` calls `updateKeys()` once the count is at three quarters of `confidentialityLimit` (2^23 under AES-GCM), so the update goes as soon as §6.1 allows one: within a quarter of the limit, 2^21 packets, the client has to acknowledge a packet of the current phase. If it never does, `sealAt` seals up to the limit and then closes with AEAD_LIMIT_REACHED, sealing nothing more under the key, its CONNECTION_CLOSE included: the close cannot be sent without breaking the limit it reports, and the closing period ends the connection. ChaCha20-Poly1305 has no confidentiality limit, so its `confidentialityLimit` is `QUIC_MAX_VARINT`, which no packet number reaches. `authFailures` counts every packet whose AEAD fails to open, at every level and under every key, over the connection's life, and the next past `integrityLimit` (2^52 for AES-GCM, 2^36 for ChaCha20-Poly1305) closes it with AEAD_LIMIT_REACHED. The suite is known only once the 1-RTT keys are in, so until `afterTls` sets the limit the count is held to AES-GCM's 2^52, which no handshake comes near; a packet whose header protection cannot be removed opened nothing and is not counted, nor is a first Initial that fails, since no connection was started and the slot starts afresh on the next. `reset` returns all four fields to AES-GCM's limits and zero, and forgets the skipped numbers (QUIC-7). The limits are fields so a test can lower them; nothing else sets them. Tests: Pinned in `link/${name}: exits with ${wantCode} and stdout matches expected.out` for `net_quic_lifecycle` and `net_quic_lifecycle_f64`: "under AES-GCM a write key seals at most 2^23 packets and 2^52 may fail to authenticate (RFC 9001 §6.6)", "under ChaCha20-Poly1305 2^36 may fail to authenticate, and no count of packets reaches its confidentiality limit", "at three quarters of the confidentiality limit, 6 packets of 8, the server starts a key update (RFC 9001 §6.6)", "with no update possible, the key seals up to the limit and the connection closes with AEAD_LIMIT_REACHED, sealing nothing more, its close included", "packets that fail to authenticate are counted, and up to the integrity limit the connection stays", "the next past the limit closes it with AEAD_LIMIT_REACHED (RFC 9001 §6.6)", "a first Initial that fails to authenticate is not counted: no connection is started" and "reset forgets the skipped numbers and zeroes the counts, and the limits are AES-GCM's again". |
| QUIC-7 | Low | (rewritten, anchors at `15ee55f`) `std/net/quic.ts:400` (`QUIC_CONN_SKIP_RING`, `QUIC_CONN_SKIP_MIN`, `QUIC_CONN_SKIP_SPREAD`), `:3048` (`scheduleSkip`), `:2703` (the first draw, in `afterTls`), `:3334` (`beforeDatagram`, the skip), `:2331` (`receiveAck`), `:2360` (`acksSkipped`) | **An optimistic ACK was not detected.** RFC 9000 §21.4 describes a client that acknowledges packets before it receives them, to open the server's congestion window wider than its path, and suggests skipping packet numbers now and then to catch it: a client that acknowledges a number never sent is lying. The connection refused an ACK of a number at or past the next one it would send (PROTOCOL_VIOLATION, §13.1), but sent every number in order, so an ACK of one in flight could not be told from a real one. What bounds the effect: the anti-amplification limit until the address is validated, the credit the client itself gave, and the Application Data record of 128 packets in flight, which caps what the server has outstanding toward any one client at about 150 KiB however wide the window is. | **Closed.** *What changed.* Once the 1-RTT keys are in, `scheduleSkip` draws the next Application Data packet number to skip, 128 to 1024 packets on: the distance is the first four bytes of the ID seed's HMAC under a counter past any connection ID's sequence number, modulo 897, so a client that saw where the last gaps fell learns nothing of the next, and the scratch it is read from is zeroed. `beforeDatagram` skips the number when it comes up: it is never sealed nor recorded in loss recovery, it goes into a ring of the last `QUIC_CONN_SKIP_RING` (8) skipped, and the next is drawn from the number after it. `receiveAck` refuses with PROTOCOL_VIOLATION an Application Data ACK whose stored ranges, every one of them and not only the first, take in any number in the ring: the client acknowledged a packet it never received. The ring reaches back at least 903 packets (seven gaps of at least 129), seven times the Application Data record of 128 in flight, so a number is forgotten only long after an honest ACK could name it. *What a client can still do*: acknowledge a packet in flight that was sent, which no sender can tell from a real ACK; the skips make each such lie a gamble that ends the connection once a gap falls inside the range it claims, and the bounds this row named before still cap what it gains. The Initial and Handshake spaces skip nothing: their packets are few and the anti-amplification limit bounds them. Tests: Pinned in `link/${name}: exits with ${wantCode} and stdout matches expected.out` for `net_quic_lifecycle` and `net_quic_lifecycle_f64`: "once the 1-RTT keys are in, a packet number is due to be skipped 128 to 1024 packets on (RFC 9000 §21.4)", "the number due is never sent: the next packet carries the one after", "and the next skip is drawn 128 to 1024 packets on again", "and its distance is not the last one's: each is drawn afresh", "an ACK of the packets sent around it is read", "an ACK that takes in the skipped number is PROTOCOL_VIOLATION, an optimistic ACK", "an ACK of two ranges, neither taking in the skipped number, is read", "an ACK that takes in the skipped number in its second range is PROTOCOL_VIOLATION too", "two numbers skipped on one connection are both remembered, and an ACK of the packets around them is read", "an ACK that takes in the older skipped number and not the newer is PROTOCOL_VIOLATION", "reset forgets the skipped numbers and zeroes the counts, and the limits are AES-GCM's again" and "on the reused slot the next connection sends the number the last one skipped, and an ACK of it is read"; the scratch the draw is read from is a wipe root, `nish.QuicConnection.scheduleSkip`, in `tests/wipes/quic.js`'s "quic: the wipes survive opt -O2 (a key slot's keys and AES schedules, each packet's nonce and mask, a key update's replaced generation, a discarded level and its handshake secrets, the reset tokens, connection IDs and entropy once used, and every key at release, reset, the idle timeout and the end of the closing or draining period)" check. |
| QUIC-8 | Low | `std/net/quic.ts` (`probe`, `resendEarly`, `recordSent`) | **A lost handshake flight was sent again once a probe timeout, and only then.** The interop runner's `handshakeloss` case against quic-go's client (30% loss each way, 50 connections) failed about one run in three. The server's first flight, ServerHello through Finished, is one 1,200-byte datagram; when it was lost, the probe timeout sent it again as one datagram, and with no RTT sample that timeout is about a second and doubles, so the copies left at t, t+1, t+3 and t+7 s. Meanwhile the client's ClientHello had been acknowledged, so its probes were PINGs, which drew ACKs and nothing more. At 30% loss all four copies are lost about once in 120 connections (0.3⁴), and quic-go's handshake timer expired first. The run's simulator captures showed exactly that: the flight left at 21.025 s and was probed at 22.020, 24.015 and 28.003 s, and none of the four reached the client. Nothing here is unsafe; a client on a lossy path simply could not connect. | **Closed** (#463's handshake-probe stage). **Two probes** (RFC 9002 §6.2.4, which allows two full-size datagrams a probe timeout and asks for unacknowledged data in them): in the Initial and Handshake spaces a probe timeout now sends two ack-eliciting datagrams, each carrying the oldest CRYPTO data not acknowledged (`QUIC_CONN_HANDSHAKE_PROBES`), so a lost flight's copies are lost together only 0.3⁸ of the time over the same four timeouts. **Early resend** (§6.2.3, "for a limited number of times per connection"): a client Initial carrying CRYPTO data the server already read, or an ack-eliciting Handshake packet, while the server's own packets at that level are in flight, sends the oldest one's CRYPTO data again at once, one datagram, at most `QUIC_CONN_EARLY_RESENDS` (2) times a connection and never while a probe is still owed. A counter bounds it, not a scan, and a PING-only Initial asks for nothing, since §6.2.3 names repeated CRYPTO data. **Accepted:** an actor who saw the client's first Initial can derive its Initial keys and forge two Initials repeating its CRYPTO data, which spends `QUIC_CONN_EARLY_RESENDS` early; the connection then falls back to the two-datagram probes at the probe timeout, and every datagram either way stays within the anti-amplification limit. **The anti-amplification limit** (RFC 9000 §8.1) holds both: a one-datagram flight and its two probes fill the 3,600 bytes a 1,200-byte ClientHello allows exactly, and a probe the limit forbids waits, owed, until the client sends more. Pinned by `tests/link/net_quic_recovery`'s `handshake.ts` (and its `_f64` twin): the flight and the first probe lost, the second completes the handshake at the first probe timeout, which fails on the code before; both probe datagrams elicit an ACK and carry CRYPTO data; two repeated ClientHellos bring two immediate copies and a third only an ACK; a PING, a repeat once the flight is acknowledged and a Handshake packet acknowledging everything bring none; and the limit lets one of two probes go and the other once the client sends more. **A space with nothing in flight probes while its lost CRYPTO data waits** (a regression of #3082, found by the interop runner's `handshakeloss` case against ngtcp2): the server's preference for X25519MLKEM768 costs a HelloRetryRequest, and the hybrid flight after it is three datagrams. When every Initial carrying that flight's tail had been declared lost, the Initial space had nothing in flight, so `probe` skipped it, and the tail's resend waited on a congestion window that the Handshake space's probes kept full, probes the client could not acknowledge without the tail. From then on the server sent only Handshake probes and ACK-only Initials until the client gave up. `probe` now probes a space that still has CRYPTO data queued (`cryptoResendLow` set, or bytes not yet sent), as it does one with packets in flight, and probes are not held by the window (RFC 9002 §7.5). Pinned by `handshake.ts`'s `hsHybridTailLost`: the HelloRetryRequest lost once, the flight's last datagram and the probe timeout's whole burst lost, then the client's acknowledgement of packets 3, 4 and 8. The next probe timeout sends the tail, and the handshake completes. On the code before, the tail never goes, and the check fails. |
| QUIC-9 | Low | `std/net/quic-recovery.ts` (`micros`, `fineNow`, `fineSample`, `updatePacerRtt`, `pacerRefill`, `pacerDelay`, `pacerQuantum`) | **The pacer counted whole milliseconds.** With a round trip under a millisecond, `smoothedRtt` truncated to 0, the pacer took 1 ms for it, earned nothing until the millisecond changed and answered a wait of at least 1 ms, so a response's second flight waited for the next millisecond (H3-8 in [http3.md](http3.md)). *What changed.* A caller with a finer clock sets `micros`; the pacer's budget, its time and its own smoothed RTT, `pacerRtt`, count microseconds, and each packet's send time is kept on that clock too (`QuicSentPackets.fineSent`). `pacerRtt` follows §5.3's UpdateRtt on the same samples as `smoothedRtt`: the first sample is taken whole, a later one less the peer's ACK delay when that leaves it at or above min_rtt, the delay bounded by max_ack_delay once the handshake is confirmed, and an Initial ACK's delay ignored. `smoothedRtt`, `rttvar`, `minRtt`, the loss delay and the probe timeout are unchanged and still count milliseconds, at least kGranularity, so §6.1.2's and §6.2.1's floors hold whatever the pacer measures; max_ack_delay enters the probe timeout only for Application Data once the handshake is confirmed, as before. The burst stays at most the initial window. *What a peer can do with it*: raise the pacing rate by acknowledging quickly, up to what the congestion window allows in flight (H3-8 weighs it). *Bounds.* A `micros` outside the millisecond `now` names is not read, so a stale or missing one paces on `now × 1000` exactly as before; the refill counts at most 60 s and a window of at most 4 GiB, which keeps `elapsed × window × 5` inside an `i64`; the wait is rounded up to whole milliseconds for the caller's timers, at least 1. *The flight quantum.* `pacerQuantum` answers what the pacer earns in a millisecond, `window × 5 × 1000 / (pacerRtt × 4)`, clamped to the caller's bounds. The listener waits for that much credit before it starts a flight (H3-8). The window it reads is at most 4 GiB, so the product stays inside an `i64`. Before an RTT sample it is 45 bytes, so the lower bound, one datagram, holds. | **Closed.** Pinned in `link/${name}: exits with ${wantCode} and stdout matches expected.out` for `net_quic_recovery` and `net_quic_recovery_f64`: "the pacer's RTT is the 200 µs the clock measured", "20 µs later, inside the same millisecond, it may go", "the pacer still holds the datagram past a burst of the initial window (§7.7)", "an idle of milliseconds refills only the initial window, though the window is 13200", "so the loss delay still floors at kGranularity, 1 ms (§6.1.2)", "and the probe timeout at kGranularity plus max_ack_delay: 5 + 1 + 25", "before confirmation a sub-millisecond Handshake probe timeout is kGranularity alone, no max_ack_delay", "an ACK delay past max_ack_delay counts only max_ack_delay once confirmed (§5.3)", "a micros outside the millisecond now names is not read", "with no micros a round trip inside one millisecond counts as kGranularity, as it always did", "before an RTT sample a flight starts on one datagram: 12000 × 5/4 per 333 ms is 45 bytes a millisecond", "at a 5 ms RTT on a millisecond's earning: 12000 × 5/4 / 5" and "and under a millisecond on at most four datagrams"; the millisecond pacer's checks run unchanged, "and restarts the pacer's clock there, in microseconds" reading its 50 ms as 50,000 µs. Anchors are function names. |
| QUIC-10 | Low | `std/net/quic-recovery.ts` (`ecnCodepoint`, `onEctSent`, `onAckEcn`, `processEcn`, `packetsLost`), `std/net/quic.ts` (`ecnMarking`, `datagramEcn`, `takeDatagramInto`, `sealAt`, `recordSent`, `receiveAck`), `std/net/quic-listener.ts` (`quicListenerTakeFlight`, `QuicFlight`), `std/net/http3-server.ts` (`build`, `send`, `unmark`, `flushSlot`, `receive`, `serve`), `std/net/quic-conn-ack.ts` (`countEcn`, `hasEcn`, `pushAck`, `putAck`, `clear`), `std/net/quic-frame.ts` (`quicPutAckEcn`, `quicAckEcnSize`), `std/net/quic.ts` (`arrivalEcn`, `openScoped`) | **ECN counts were parsed and ignored** (#474). `quic-frame.ts` read ACK_ECN's ECT(0), ECT(1) and ECN-CE counts, and recovery threw them away, so a peer on a path whose routers mark congestion with CE instead of dropping saw the window never shrink for it (RFC 9002 §7.1), and nothing checked that a path or peer that claims ECN handles it (RFC 9000 §13.4.2). *What changed.* Recovery keeps, per packet-number space, how many packets went out ECT(0) and which recorded ones did, and the counts last validated. `onAckEcn` validates an ACK's counts before it uses them, after the RTT sample and before loss detection as A.7 orders it: an ACK that newly acknowledges a marked packet without counts, a count that falls, a count (or the sum of ECT(1) and CE, or of all three) past the packets marked, or ECT(0) and CE together rising by less than the marked packets newly acknowledged fails validation; so does every recorded packet of the testing period being lost (RFC 9000 A.4). A failed path is marked no more for the connection's life and its counts are not read again. Counts on an ACK that does not raise the largest acknowledged are neither validated nor used, as §13.4.2.1 allows: they may be older than those read. An ACK that raises it to a packet recovery never recorded (one that elicits no ACK) acknowledges nothing recorded, and its counts are still read, or a peer could report a CE rise there and have it skipped for good; its event is timed from the next recorded packet's send, or the ACK's arrival. A rise in ECN-CE that validates is a congestion event from the send time of the largest packet newly acknowledged (B.7), so it halves the window once per recovery period, as a loss does. Only the first 10 packets are marked until one validates (`QUIC_RECOVERY_ECN_TESTING_PACKETS`). *What a peer can do with it*: report CE to halve the window, at most once a round trip, which a peer can always do by not acknowledging; report counts that fail validation, which turns ECN off for its own connection and nothing else. Each count is a varint, so the bounds are checked by subtraction and no sum overflows an `i64`. *What the carriers do.* The connection marks only when its carrier says it sends the ECN bits it is given: `ecnMarking`, false by default, and `datagramEcn`, the codepoint of the datagram `takeDatagramInto` just wrote. Before this was closed, `http3-server.ts` and `quic-listener.ts` sent with ECN 0 and left `ecnMarking` false, so nothing was marked, and a peer's counts, being past the zero packets marked, failed validation and were ignored. Now `Http3Server` sets `ecnMarking` on every slot's connection as it is built and sends each flight with `QuicFlight.ecn`; a CONNECTION_CLOSE goes Not-ECT, since `takeDatagramInto` zeroes `datagramEcn` before it writes one, and the listener's own answers (Version Negotiation, Retry, a stateless reset) go unmarked. `quicListenerTakeFlight` records the flight's codepoint and ends a flight before a datagram the connection would mark otherwise, since one GSO send carries one codepoint: without that, the datagrams after the tenth testing packet would leave marked though recovery counted them as not, and the peer's correct counts would fail validation. Where the platform sends no ECN (Darwin's `udpSendTo` answers -95 to a marked send), the first marked send goes again unmarked and `unmark` clears `ecnMarking` on every slot and for every slot built after, for the life of the server. A -95 is ambiguous: it is also what a platform without segmentation offload answers to a GSO send. So a refused GSO send goes again one datagram at a time, still marked, and only a -95 to one of those, which carries no segment, turns marking off; a kernel that refuses the GSO cmsg alone keeps marking; the packets that send counted as marked then fail their connection's validation, which turns ECN off for that connection only, as it should. *The receive side* (§13.4.1). Until #759 the server wrote no ECN counts in its own ACKs, so a client validating its own path saw a plain ACK of its marked packets and turned ECN off. Now each packet-number space's `QuicAckRanges` keeps ECT(0), ECT(1) and ECN-CE counts, and `openScoped` adds one to the count of the datagram's codepoint (`arrivalEcn`, its low two bits; Not-ECT counts nothing) only when `record` takes the packet as new: a duplicate, or a packet that fails to open, counts nothing, and each packet coalesced in a datagram counts once, in its own space. Once any count of a space is above zero its ACKs are ACK_ECN (type 0x03, `quicPutAckEcn`), and `clear` forgets the counts with the ranges when a slot's connection is reset for another peer. The carrier says what arrived: `Http3Server.receive` takes the bits from `udpRecvFrom`'s `meta[1]` and `serve` hands them to the connection before each datagram; a carrier that sets nothing, as `quic-listener.ts`'s callers do unless they set `conn.arrivalEcn`, and Darwin, where `meta[1]` is always 0, leave it 0 and every ACK plain, as before. *What a peer can do with it*: choose what its datagrams' ECN bits say, which only raises counts the server reports back to that same peer; each count grows by at most one per packet that opens, so it stays far below a varint's 2^62. | **Closed**: recovery validates ECN counts and reacts to CE (#474's ECN part, #914), and the carriers mark ECT(0) and send each datagram with its codepoint. Pinned by `tests/link/net_http3_ecn` (and its `_f64` twin): across loopback, a slot's connection marks where the platform sends ECN, the packets counted as marked arrive ECT(0), an ACK_ECN counting them validates the path, marking continues past the ten testing packets once it has, a CE rise is a congestion event that shrinks the server's window, and on a path never validated the ten testing packets go marked and the rest unmarked; on `main` before the change eight of its twelve checks fail; and `unmark` turns marking off for the server and every slot, and a connection built after it sends nothing marked. The -95 branch that calls `unmark` is reached only on Darwin, and no CI job runs it today: `ci.yml`'s `runtime-net (macos-latest)` job, which runs every `net_` section there, is disabled, and Nish has no function value to stub `udpSendTo` with on Linux. `tests/link/net_quic_ecn` (and its `_f64` twin): a flight that would cross the end of the testing packets is cut there, marked then unmarked, each counted as sent, and a connection that does not mark sends whole unmarked flights; for the receive side, ACK_ECN round-trips through `quicPushAckEcn` and `quicParseFrame` with its counts, a negative count is refused and a short buffer left untouched, a space counts each codepoint into its own count and writes a plain ACK until one is above zero, the server's Initial ACK counts the client's ECT(0) Initial, its Application Data ACK counts only that space's CE packets, a packet delivered again counts nothing, and a connection told nothing writes plain ACKs; before the change the suite does not compile, for want of the writer and `arrivalEcn`. Recovery itself is pinned by `tests/link/net_quic_recovery` (and its `_f64` twin), `unit.ts`'s `rcEcnChecks`: a CE rise halves the window, a second within the recovery period does not and one for a packet sent after it does; counts on an ACK that raises nothing are not read, and a CE rise on one that raises the largest to an unrecorded packet is; ECT(1) beside enough ECT(0) validates; a plain ACK of a marked packet, counts past the packets marked, a short increase, ECT(1) for ECT(0) packets, a falling CE count and the whole testing period lost each fail validation; ten packets acknowledged as ECT(0) validate an unknown path; and `conn.ts`'s `rcEcn`: a connection that does not mark sends Not-ECT and fails a peer's CE count, one that marks validates, halves its window on a CE rise, and stops marking after a plain ACK of a marked packet. Anchors are function names. |
| QUIC-11 | Low | `std/net/quic.ts` (`receive`, `notePath`, `migrate`, `sendResponsesBack`, `drawChallenge`, `runPathClock`, `receivePathResponse`, `pathConfirmed`, `endValidation`, `pathBudget`, `buildPathFrames`, `buildPayloadInto`, `stageProbe`, `takeProbeInto`, `sendAddress`), `std/net/quic-recovery.ts` (`resetPath`, `restartEcn`), `std/net/http3-server.ts` (`serve`, `flushSlot`) | **A peer's address change was not followed** (#1210). After the handshake a server connection kept sending to the address it was accepted from, so a client whose NAT rebound mid-connection saw every reply go to a port that no longer reached it, and an HTTP/3 or WebTransport session through `Http3Server` died; the only path frame handled was answering a PATH_CHALLENGE. *What changed.* After the handshake, a non-probing packet from a new address that is numbered above the largest yet received moves the connection there (RFC 9000 §9.3); a replay of a packet already read, a late packet numbered below the newest, a probing-only packet and anything before the handshake is confirmed move nothing. The new path is sent a PATH_CHALLENGE of eight fresh random bytes in a datagram padded to 1200 bytes (§8.2.1), sent even with the congestion window closed, so the first packet on the new path always carries it; until a matching PATH_RESPONSE arrives, what goes there is capped at three times what came from it (§8.1, §9.3.1), so a forged source address borrows at most that much traffic, and the next packet from the real address takes the connection back at once (§9.3.3). A validation lasts max(3 PTO, 6 kInitialRtt) (§8.2.4); unanswered, the connection falls back to the last validated address. Only an answer to one of the last three challenges validates; a PATH_RESPONSE with other data validates nothing and closes nothing (§8.2.3). Once validated, a new address restarts the congestion window and RTT estimate unless only the port changed (§9.4), and ECN's test always restarts (§13.4.2), every packet still in flight losing its mark, those sent on the old path and those sent to the new one before it was validated alike, so that their loss cannot fail the new path's test. A probing packet's PATH_CHALLENGE is answered on its own path, alone in a padded datagram, within three times its size. A PATH_RESPONSE goes to the address its challenge came from (§8.2.2): one still owed when the connection moves, or falls back, in the same receive goes back on that probe route, within what that path may still be sent, rather than to the new address. `Http3Server` sends each slot's datagrams to the connection's current address. | **Closed.** Pinned in `link/${name}: exits with ${wantCode} and stdout matches expected.out` for `net_quic_path` and `net_quic_path_f64` (72 checks): "a copy of the client's packet from a forged source moves the connection there", "but sends there at most three times what came from it (§9.3.1)", "the client's next packet takes the connection back at once (§9.3.3)", "unanswered, it fails, and the connection goes back to the last validated address", "a replay of a packet already read, from elsewhere, is dropped and moves nothing", "a late packet from the old address, numbered below the newest, does not move it back", "a client Finished from another address mid-handshake is dropped unread", "a closed congestion window still lets the move's datagram go", "and the first packet on the new path carries the PATH_CHALLENGE", "a small probe's answer stays within three times its size (§8.1)", "nothing sent to the new address answers it", "and the response is still owed to that path", "packets marked on the old path lose their mark when ECN is tested again", "and their loss, declared after the restart, does not count toward the new path's ECN test" and "fifty rebinds, each challenged and answered, keep no arena memory"; and end to end over real sockets by `net_http3_server`'s `rebind.ts` ("after the client's port changes, the next response reaches the new port", "and nothing after the rebinding went to the first port"), `net_loopback`'s WebTransport rebinding and `net_relay`'s `rebind.ts`. Built against the code before the change, five of `rebind.ts`'s six checks fail, and the three closed-window checks fail against the change without `buildPathFrames`'s closed-window rule. The ECN loss check fails with `restartEcn`'s mark clearing taken out. The Interop workflow runs quic-interop-runner's `rebind-port` and `rebind-addr`. Anchors are function names. |
| QUIC-12 | Low | `std/net/quic.ts` (`earlyProbeAt`, `runEarlyProbe`, `deadline`, `handleTimer`, `QuicServerConfig.maxStreamData`), `std/net/quic-stream.ts` (`bufferBlocked`, `room`) | **A NAT rebinding was missed while one lost packet held up a stream** (#1485). A stream's send buffer is `maxStreamData` bytes, so once a single packet of it is lost the server can send nothing new until the client acknowledges the resend: it sends only that resend, and from the client's ACK of it until the burst that ACK frees reaches the client, a round trip later, nothing is on its way to the client. A rebinding of the client's NAT in that gap was never seen, since the client had nothing to answer and so sent nothing from its new port, and every later packet the server sent, the PTO probe included, went to the old binding; the transfer stalled until the idle timeout. Path handling (QUIC-11) was not at fault: it follows as soon as a packet arrives from the new address. *What changed.* While a stream is held behind bytes in flight with nothing of it left to send (`bufferBlocked`), the server sends one ACK-eliciting probe max(sRTT/2, 1 ms) after its last ACK-eliciting packet, at most once per new acknowledgement and never while the sent ring is full, ignoring the congestion window as a PTO probe does; the client's ACK of it comes from whatever port its NAT now gives it, and the connection follows. The cost is up to two full datagrams a round trip outside the window, also in a buffer-limited transfer that lost nothing, since a probe carries any other stream's queued data. After a validated migration `resetPath` puts the smoothed RTT back to the 333 ms initial RTT, so until the new path's first sample the probe waits about 166 ms. *What remains.* With the NAT beside the client, a rebinding after the probe reaches the client and before the burst does, half a round trip, is still missed; only the client sending can close it. With the NAT halfway along the path, as quic-interop-runner's simulator places it, the gap is closed. No configuration was added: the send buffer stays tied to `maxStreamData`, which is the memory bound a stream's send side holds, now said so on `QuicServerConfig.maxStreamData` and `room`. | **Closed.** Pinned in `link/${name}: exits with ${wantCode} and stdout matches expected.out` for `net_interop_server` and `net_interop_server_f64` by `rebind.ts`'s timed transfer, a NAT halfway along the path that rebinds a quarter round trip after the client receives the hole's resend: "played in time, the rebind comes after the client received the hole's resend", "the server's early probe draws an ACK from the new port, and the server follows within two round trips" and "and 256 KiB, four buffers, arrive in order within twenty round trips". Built without the early probe, the last two fail: the server never follows, 64 KiB of the 256 KiB arrive, and the transfer stalls until the test gives up. Anchors are function names. |

## Fuzzing

Fuzzed by `tests/fuzz/targets/quic-header.ts`, `tests/fuzz/targets/quic-frame.ts`.

| Target | What it drives | Executions |
| --- | --- | ---: |
| `quic-header` | `quicParseHeaderInto` and `quicParseHeader` over coalesced packets, every window checked against the packet, and packet-number decoding checked against RFC 9000 A.3 for the truncated number and length the prefix chooses | 231,221,793 |
| `quic-frame` | `quicParseFrame` in a loop over one payload, with its windows and ACK ranges checked, and `quicFrameAllowed` and `quicFrameAckEliciting` on every frame | 366,275,647 |

Each target ran for 31 minutes (1,861 s, one core each, four at a time) on commit `b52b765`, starting from its seed corpus in `tests/fuzz/corpus/<target>/`, with libFuzzer's `-timeout=1 -rss_limit_mb=2048`; every panic, sanitizer report, timeout and OOM counts as a finding. **None found**: no crash, timeout or OOM (a target's own contract check fails by panicking, so it counts too). The libFuzzer harness these targets build against lands with the harness stage of #888; a new finding adds a row to Findings above, with its input kept as a regression and a link check that replays it.

## Properties verified

Each property is pinned by a check in `tests/link/net_quic_packet` that also
runs under `--number-mode f64` in `net_quic_packet_f64`.

- **No input panics a parse.** Every read in `quicParseHeader` is
  bounds-checked against the datagram. Each refusal is reached by an input
  built to reach it alone: an empty or out-of-range start, a header cut inside
  its version, either connection ID or its length, a token length, a token or
  a Length (`QUIC_ERR_TRUNCATED`); a clear fixed bit in either header form
  (`QUIC_ERR_FIXED_BIT`); another version, with its connection IDs read
  (`QUIC_ERR_VERSION`); a version 1 connection ID of 21 bytes
  (`QUIC_ERR_CID_LENGTH`); a Length past the datagram, including RFC 9001 A.2
  cut by one byte (`QUIC_ERR_LENGTH`).
- **No input panics an open.** A packet too short to sample, a header read
  from a longer datagram and a header built by hand are `QUIC_ERR_SAMPLE`.
  A flipped ciphertext byte and the wrong keys are `QUIC_ERR_DECRYPT`, and the
  AEADs check the whole tag before decrypting anything. Reserved bits set
  under a valid tag are `QUIC_ERR_RESERVED_BITS`, in both header forms.
- **A caller's mistake is not a forgery.** Keys `quicKeys` did not make are
  `QUIC_ERR_KEYS` at both halves of an open, and `null` at the seal.
- **The Retry tag is compared in constant time** (`timingSafeEqual`), and a
  changed token byte, a changed tag byte or the wrong original DCID fails it.
- **Packet numbers stay in range.** `quicPacketNumberDecode` answers inside
  [0, 2^62) at both ends of the space, including the input RFC 9000 §A.3's
  pseudocode lets out (2^62 − 1 as the largest packet number), and
  `quicPacketNumberLength` refuses more than 2^31 packets in flight.
- **The wire layer holds no panic site.** `quic-packet.ts`, `quic-frame.ts`,
  `quic-conn-ack.ts`, `quic-conn-cid.ts`, `quic-conn-params.ts` and
  `quic-datagram.ts` compile with no index, slice, array-length, divide or
  overflow site the prover leaves open: each is proven by a guard, or the
  input that would reach it is refused with -1, `null`, `false` or an empty
  answer. Sites of kind call, oom and unchecked are not counted. None of the
  six is listed in `tests/std-panics.json`, so a new site fails
  `std-panics: no std/ module gains its first panic site`. That check, not a
  `net_quic_packet` case, is what pins this bound.

### Q2's connection

Each property is pinned by a check in `tests/link/net_quic_frame`,
`net_quic_conn_parts` or `net_quic_conn`, each of which also runs under
`--number-mode f64` (`*_f64`), and the whole exchange by
`tests/link/net_quic_conn_replay`.

- **No frame panics a parse.** `quicParseFrame` reads only inside the window
  it is given; every break §19 names is reached by bytes built to reach it
  alone and answers its transport error (`net_quic_frame`).
- **No parameter panics a parse**, and each bound of §18.2 is refused at its
  boundary and accepted just inside it (`net_quic_conn_parts`).
- **Every protocol violation closes the connection** with RFC 9000's error and
  says so in a CONNECTION_CLOSE naming the frame: an empty packet, a frame a
  packet type may not carry, NEW_TOKEN, HANDSHAKE_DONE or an unsolicited
  PATH_RESPONSE to a server, an ACK of a packet never sent, CRYPTO at 1-RTT,
  each stream-ID, flow-control and final-size break, each connection-ID break,
  reserved bits under a valid tag, bad transport parameters, and a TLS alert
  as CRYPTO_ERROR (`net_quic_conn`, `refusals.ts`). Before the handshake is
  confirmed the close goes in every space the server has keys for.
- **What cannot be used is dropped, not acted on:** a first datagram under
  1200 bytes, one that does not parse or authenticate (leaving no state
  behind), a DCID under 8 bytes, a 0-RTT or Retry packet, a packet for keys
  not yet held or already discarded, an Initial from another SCID, a 1-RTT
  packet to an ID the server never issued or before the handshake completes,
  and a duplicate packet number (`net_quic_conn`, `data.ts`).
- **Every buffer a peer fills is bounded**: CRYPTO data 16 KiB ahead is
  CRYPTO_BUFFER_EXCEEDED, stream data past its credit FLOW_CONTROL_ERROR, a
  burst of PATH_CHALLENGEs does not grow a queue, ACK ranges stop at 32, and
  owed retirements at twice the ID limit (QUIC-3 is the sum of them over time).
- **The anti-amplification limit holds:** a flight of five datagrams goes out
  three before the client sends more, and the rest once it does (`data.ts`).
- **The keys are wiped as their level is discarded, by `release()`, and at
  the end of the closing or draining period**, AES schedules included, with
  stores no optimiser removes (QUIC-2; `data.ts` checks the bytes are zero,
  and `net_quic_wipes` every end of life).
- **A real client agrees.** aioquic 1.3.0 completed a handshake and a stream
  echo against the server, and the replay sends its recorded datagrams from a
  Nish UDP client and requires every answer byte for byte
  (`net_quic_conn_replay`).

### Q3: loss recovery

Each property is pinned by a check in `tests/link/net_quic_recovery`, which
also runs under `--number-mode f64` (`net_quic_recovery_f64`); the aioquic
replays of Q2 (`net_quic_conn_replay`, `net_quic_lifecycle_replay` and their
`_f64` twins) are unchanged, byte for byte, with recovery in.

- **The arithmetic is RFC 9002's.** Appendix A's RTT estimate (the first
  sample, the ACK delay taken off only above `min_rtt`, capped at
  `max_ack_delay` once the handshake is confirmed, ignored for Initial
  packets), loss by packet threshold (3, counted from the largest
  acknowledged) and by time threshold (9/8 of the larger RTT, at least 1 ms),
  the probe timeout with `max_ack_delay` for Application Data only and only
  once confirmed, and Appendix B's NewReno (slow start, one halving per
  recovery period, congestion avoidance, the 2400-byte floor, persistent
  congestion over three probe timeouts with nothing acknowledged between)
  are each worked by hand in the test, figure by figure.
- **Nothing a client acknowledges loops, overflows or grows a buffer.** An
  ACK's ranges are read only up to its count and the array; an ACK of a
  number never sent is still PROTOCOL_VIOLATION; an ACK Delay too large to
  scale, or an exponent past 20, is held at a bound before any arithmetic;
  the backoff stops doubling at 16, so no deadline overflows; and a client
  that acknowledges nothing gets a probe per probe timeout, each twice as
  far apart, until the idle timeout ends the connection after a handful.

  One Application Data packet number in every 128 to 1024 is skipped, and an
  ACK that names one is PROTOCOL_VIOLATION, an optimistic ACK (QUIC-7,
  `net_quic_lifecycle`).
- **What is lost is sent again, and only what may be.** A lost handshake
  flight is sent again from the CRYPTO bytes the level kept and completes
  the handshake; lost stream bytes go again at their offsets, with the FIN;
  HANDSHAKE_DONE, NEW_CONNECTION_ID and RETIRE_CONNECTION_ID go again once
  each, but not a NEW_CONNECTION_ID for an ID the client has retired, not a
  PATH_RESPONSE (RFC 9000 §13.3), and not a stream's data after the client's
  STOP_SENDING.
- **A lost handshake flight goes twice a probe timeout, and early when the
  client shows it lacks it** (QUIC-8). A probe timeout sends two
  ack-eliciting datagrams in the Initial and Handshake spaces, each with the
  oldest CRYPTO data not acknowledged (RFC 9002 §6.2.4); a repeated
  ClientHello or an ack-eliciting Handshake packet brings the flight again
  at once, at most twice a connection (§6.2.3); and the anti-amplification
  limit holds every one of them, a probe it forbids waiting until the
  client sends more. A space whose packets were all declared lost still
  probes while its CRYPTO data waits to be sent again.
- **The window and the record hold sending back, never acknowledging.**
  With the window full an ACK still goes, and with the Application Data
  record full new data waits while a probe still gets out, by giving up the
  oldest record.
- **The pacer** lets a burst of at most the initial window go, then one
  datagram as its credit allows, and time handed in backwards earns it
  nothing. Given a clock in microseconds it counts them, and lets a
  datagram go inside the millisecond its credit is earned, while loss
  detection and the probe timeout keep their 1 ms floor (QUIC-9).
- **ECN counts are validated before they are used** (QUIC-10). An ACK_ECN's
  counts pass RFC 9000 §13.4.2.1's checks against the packets marked, or ECN
  is off for the connection and its counts are read no more; a rise in
  ECN-CE then halves the window once per recovery period, as a loss does
  (RFC 9002 §7.1, B.7). Nothing is marked unless the carrier says it sends
  the codepoint (`ecnMarking`); `Http3Server` does wherever the platform
  sends ECN, with every datagram sent with the codepoint it was marked with,
  so a deployed server on Linux validates its paths and answers CE. Its
  own ACKs echo, per packet-number space, the ECN bits its carrier says
  each new packet arrived with, as ACK_ECN (RFC 9000 §13.4.1).
- **A forged source address cannot move a connection for good** (QUIC-11).
  A packet from a new address moves the connection only when it is newly
  numbered and not probing-only; the new path gets at most three times what
  came from it until its PATH_CHALLENGE is answered, the next packet from the
  real address takes it back at once, and an unanswered validation falls
  back to the last validated address.
- **A rebinding is seen while a stream waits on a lost packet** (QUIC-12).
  With a stream's send buffer, `maxStreamData` bytes, held behind bytes in
  flight, the server sends an ACK-eliciting probe half a round trip after its
  last ACK-eliciting packet, so a client whose NAT rebound in that gap
  answers from its new port and the connection follows; the buffer, not a
  new setting, stays the memory bound of a stream's send side.

### Congestion control

`QuicServerConfig.congestion` picks the controller every connection runs:
`QUIC_RECOVERY_NEWRENO` (0, RFC 9002 Appendix B) or `QUIC_RECOVERY_CUBIC`
(1, RFC 9438); `QUIC_RECOVERY_DEFAULT` names CUBIC, and the relay example
passes it. Any other value fails
`quicConnConfigFits`, so a server never starts on a controller it does not
have. Both share slow start, the recovery period, the 2400-byte floor and
persistent congestion; CUBIC replaces what happens in congestion avoidance
and on a congestion event. Its properties are pinned in
`tests/link/net_quic_recovery` (`cubic.ts`, and its `_f64` twin), each window
recomputed by `cubic_model.py` beside it, an integer port of the module
that guards the arithmetic (`python3 tests/link/net_quic_recovery/cubic_model.py`);
the RFC-level checks are the hand-derived K = 5000 ms and W(1000) = 169280.

- **The arithmetic is integer and the same on every machine.** W_cubic(t)
  is W_max + 2 × size × (t − K)³ / (5 × 10⁹) bytes with t in milliseconds
  (C = 0.4 segments/s³); K comes from `quicRecoveryCbrt`, a bisection with
  no floating point, so `--number-mode f64` builds give the same windows.
  K and every t − K are clamped to ±40 s, so the cube times twice the
  largest UDP payload stays inside an `i64` (2 × 65535 × 40000³ < 2⁶³); the
  clamp is reached only after a fall of about 30 MB.
- **What a peer controls is what it always did.** A congestion event keeps
  0.7 of the window (β, §4.6) and, under fast convergence, plateaus W_max at
  0.85 of a window that fell below the last W_max (§4.7); the Reno-friendly
  estimate W_est grows with α = 0.53 of a datagram a round trip until W_est
  reaches cwnd_prior, then one (§4.3); a step toward the curve is at
  most half the window a round trip (§4.4's target bound). A peer can still
  shrink the window by not acknowledging, and widen it only by
  acknowledging, which QUIC-7's skipped numbers bound as before.
- **An idle sender does not bank growth** (§5.8, the app-limited rule). A
  window with less than half of it in flight is not grown, and the time it
  sat so is added to the epoch, so the curve resumes where it stopped
  rather than leaping ahead; persistent congestion and a new path start
  CUBIC over from slow start with no epoch.

**The default is CUBIC.** `bench/quic-goodput.ts` measures goodput
through a userspace shim on a virtual clock: a 20 Mbit/s bottleneck with a
drop-tail queue of one bandwidth-delay product (125,000 bytes), 25 ms each
way, 1% of datagrams lost at random each way, and a client that acknowledges
every second datagram or after 25 ms. Each of 41 seeds runs NewReno then
CUBIC with the same seed; the spread across seeds is the variance across
loss draws, not a noise floor (no wall clock is read). In kbit/s:

| Transfer | Controller | Median | Quartiles | Range | CUBIC first |
| --- | --- | ---: | --- | --- | --- |
| 125,000 B (1 BDP) | NewReno | 3537 | 2732..4029 | 1034..4029 | |
| 125,000 B (1 BDP) | CUBIC | 3547 | 2612..4029 | 1696..4029 | 17 of 41 |
| 4,000,000 B (32 BDP) | NewReno | 2257 | 2054..2490 | 1706..3574 | |
| 4,000,000 B (32 BDP) | CUBIC | 2658 | 2312..3325 | 1897..5121 | 41 of 41 |
| 16,000,000 B (128 BDP) | NewReno | 2066 | 2011..2153 | 1890..2477 | |
| 16,000,000 B (128 BDP) | CUBIC | 2357 | 2282..2533 | 2038..2696 | 40 of 41 |

The rule applied: CUBIC becomes the default if, on the longer transfers, its
median lies above NewReno's upper quartile, a win outside the spread of loss
draws. It does on both: 2658 against 2490 at 32 BDP (+18%), where it finishes
first on every seed, and 2357 against 2153 at 128 BDP (+14%), first on 40 of
41. On the BDP-sized transfer the two are level, medians 0.3% apart and well
inside either's quartiles, since slow start carries most of a one-BDP
transfer and the two share it; CUBIC loses nothing there. NewReno's median
on the long transfers matches the Mathis estimate for 1% loss at 50 ms
(about 2.3 Mbit/s), which says the shim is sane. `congestion` has no
default value: a server passes `QUIC_RECOVERY_DEFAULT`, or names a
controller. What the shim leaves out: the handshake crosses it at no delay,
and nothing is paced against the bottleneck.

### Q4: streams, datagrams and the slot

Each property is pinned by a check in `tests/link/net_quic_stream` or
`tests/link/net_quic_datagram`, each of which also runs under
`--number-mode f64` (`*_f64`); the aioquic replays of Q2
(`net_quic_conn_replay`, `net_quic_lifecycle_replay` and their `_f64`
twins) are unchanged, byte for byte, with all of it in.

- **No stream frame breaks the state machines** (`refusals.ts`). STREAM,
  RESET_STREAM and STREAM_DATA_BLOCKED on the server's unidirectional
  stream, MAX_STREAM_DATA and STOP_SENDING on the client's, and any frame
  for a server stream not yet opened are STREAM_STATE_ERROR; a client stream
  past the limit advertised is STREAM_LIMIT_ERROR; data past a stream's
  credit or the connection's, and a RESET_STREAM's final size past it, are
  FLOW_CONTROL_ERROR; data past a FIN, a second FIN at another size, a FIN
  or RESET_STREAM below what arrived, and a RESET_STREAM at another size
  than the FIN are FINAL_SIZE_ERROR. A frame for a stream that finished and
  left its slot is ignored, never reopened.
- **Every buffer a peer fills is fixed.** A stream's credit is never more
  than its buffer can hold past what the application read, so its buffer
  cannot overflow; the connection's is a window raised only as the
  application reads; MAX_STREAMS is raised only as the client's streams
  finish, so the slots, which are its limits, are never short; datagrams the
  receive ring cannot hold are dropped and counted; owed frames are flags,
  not queues.
- **No frame costs work that grows with the table per stream it opens**
  (`transfer.ts`). A frame naming a high stream ID opens every lower one of
  its type (§3.2), so one 10-byte STREAM frame for the client's 1,024th
  stream opens 1,024 at once, and `release` lets it do so again each time
  half the limit finishes.

  A stream is found through a hash index and its
  slot taken from a stack of free slots, so that frame costs 1,024 pops.
  Scanning the table for each slot, as the code first did, cost about
  525,000 slot comparisons (1,024 · 1,025 / 2). The check opens all 1,024
  with one frame, gives every slot back and opens the next 1,024 in them,
  each in a slot of its own.
- **An open, idle stream costs a packet's data nothing**
  (`net_quic_stream_ready` and its `_f64` twin). `putNextChunk` takes the
  streams that may have something to send from two rings, one `i32` a slot
  each: `ready` for the streams with bytes never sent, and `lost` for what
  needs no credit, which is lost bytes, a lost FIN, or a FIN with no bytes left
  before it. A slot may be in both. A mark on the stream for each ring
  (`sendQueued`, `freeQueued`) keeps it there at most once, so neither ring can
  overflow. The code looked at every slot before, so a client that held its
  limit of streams open and idle made each packet cost a walk of the table.
- **A long response cannot hold the others' new bytes back for more than one
  turn** (`net_quic_stream_ready`). The stream at the front of `ready` keeps its
  turn until it has no new bytes, has spent its own credit, or has sent a
  buffer's worth (`readyTurn`) and the rest of the frame that passes it; then
  the next one gets it. A stream therefore waits for at most one turn of each
  stream ahead of it. That holds too when the client gives the connection's
  credit a little at a time: the stream at the front keeps what is left of its
  turn while the connection has none, where it first went to the back of the
  ring and began a whole turn with the next credit. It bounds bytes, not time:
  a client that gives the connection no credit stops all its new bytes.

  `lost` is sent first, in the order the streams joined it, also when the
  stream still has its place in `ready`, and takes nothing from the turn of the
  stream at the front of `ready`. What goes from it is outside the bound above:
  a client whose ACKs keep leaving packets out makes the server resend their
  bytes before any new ones, as fast as the congestion window allows. It slows
  its own connection only.

  What still grows with the streams, each bounded by the table's slots: a
  stream that waits for its own credit stays in `ready`, so a client that gives
  its streams none makes each packet look once at every one of them (a
  connection out of credit stops at the first stream that could send);
  `putNextControl` walks the slots while some stream may owe a control frame
  (`streamOwes`); and `bufferBlocked` walks them when it is asked. Sending asks
  it only once the early probe's time has come (`earlyProbeAt`), so a flight
  sent before then costs no walk; `deadline` still asks when that time comes
  before every other timer. `link/net_quic_recovery` pins both sides: "a flight
  sent before the early probe is due walks the streams for none of its
  datagrams" and "the walk is made once the time has come".
- **An acknowledgement out of order moves nothing it does not name**
  (`ragged.ts`). `chunkAcked` marks a chunk in the stream's ring only when bytes
  before it are still owed, and moves the send base over a chunk at the base
  without marking it. Moving the base clears every mark it passes, so a mark
  never stands for the bytes that take its place on the ring's next lap; a
  stale one would release bytes the client never acknowledged. The base stops at
  the first owed byte: "the send base stops at the first unacknowledged byte
  through out-of-order, mid-byte acknowledgements" and "the next lap of the ring
  owes the bytes that lie where the far half was".
- **What a byte costs does not grow with the number of gaps**
  (`generated.ts` checks the behaviour). A frame marks or clears only its own
  bytes and the marked run its arrival joins to the front, and each marked byte
  is joined once. The bitmaps are as long as the buffers, so gaps take no
  memory.
- **The worst order costs up to 11% more than bytes in order.** A peer that
  sends every second byte of a stream in a frame of its own, and then the bytes
  between, makes the server spend 118,787, 118,248 and 118,434 instructions a
  packet of 128 frames with 64, 1,024 and 8,192 ranges open at once, against
  107,028 for the same bytes in order. Decryption, parsing and the
  acknowledgement sent are included. The version before, which marked every
  byte whatever its order, spent 123,948, 123,371 and 123,556, and 123,190 in
  order. These are instruction counts on x86-64 at `--opt-level speed`; no check
  pins them.
- **Flow control works both ways** (`flow.ts`): a stream takes exactly its
  credit, MAX_STREAM_DATA and MAX_DATA follow reading half a buffer and half
  the window; the client's credit holds the server's data back, with
  STREAM_DATA_BLOCKED and DATA_BLOCKED once per limit, and MAX_STREAM_DATA
  and MAX_DATA let the rest go; a write larger than the send buffer is taken
  in part and the stream named again when acknowledgements free room.
- **A stream ends as §3 says** (`refusals.ts`): RESET_STREAM from the client
  reaches the application with its code; STOP_SENDING is answered with
  RESET_STREAM carrying its code and what was sent (§3.5), sent until
  acknowledged; the server's own RESET_STREAM and STOP_SENDING go out, and a
  stream finished both ways frees its slot.
- **DATAGRAM frames keep RFC 9221's rules** (`datagram.ts`): one exactly at
  the server's `max_datagram_frame_size` is taken and one byte over is
  PROTOCOL_VIOLATION, with and without a Length, as is any when none was
  offered; the server sends one exactly at the client's limit, or at what
  fits a 1200-byte packet, and refuses one byte over; one waits for the
  congestion window and counts as bytes in flight; a lost one is never sent
  again.
- **GSO and GRO** (`gso.ts`): the listener's flight is paced as a whole,
  written back to back and sent in one `udpSendTo` with `UDP_SEGMENT`, read
  back through a `UDP_GRO` socket over loopback byte for byte, and a GRO
  receive is handed to a connection segment by segment in place.
- **Nothing is kept per packet, and the slot does not grow** (`arena.ts`,
  `datagram.ts`): see QUIC-3 for the figures.
- **A packet's record of what it carried is fixed, and larger since #4095.**
  A connection keeps, for each of the 129 rows of its application space's
  record (128 packets in flight and the one being built), room for
  `QUIC_CONN_PACKET_STREAMS` STREAM frames, 21 bytes each. That limit went
  from 4 to 32, so that one packet can carry the answers to many small
  requests. A packet that carried 32 streams and is lost sends all 32 again
  (`net_quic_recovery`, `conn.ts`: "the first carries thirty-two streams",
  "and each of its thirty-two streams goes again").
- **What that record costs is made once with the slot, whatever the peer
  sends**: 75,848 bytes more a connection. It took an HTTP/3 slot from
  113,232 bytes to 189,080, and a slot is 189,272 now ("net_http3_server:
  building one Http3Server slot takes exactly HTTP3_SERVER_SLOT_BYTES").
- **A stream's buffers are lent, kept until acknowledged and zeroed on the
  way back** (`tests/link/net_quic_stream`, `pool.ts`; `net_http3_server`,
  `loopback.ts`; `net_quic_memory`): a send buffer stays lent while any byte
  up to the final size is unacknowledged, and the bytes declared lost go
  again from it unchanged; a buffer taken again after a give-back reads as
  zeroes; a reset gives both sides back; after warm-up the shared pools make
  no more buffers, every buffer is back once every connection has ended, and
  1,024 idle slots have made none.
- **A resend range acknowledged before it went again does not stall the
  stream** (`resend.ts`): `putNextChunk` clears it and sends the stream's new
  bytes in the same packet, where it used to answer none and leave a flight
  empty (H3-7 in [http3.md](http3.md), fixed here at its source).
- **A handshake keeps its state in the slot** (`tests/link/net_quic_memory`,
  and `_f64`): connection after connection through one reset slot, under
  each of the three suites, keeps 0 bytes, with every server datagram the
  first connection's
  byte for byte; each in-place derivation and parameter codec equals its
  allocating form and refuses what it does; and `reset` zeroes every key
  slot, AES schedule and secret the last connection left. See QUIC-3.
- **A broken stream invariant is an error, not a panic** (examples-strict
  S8c). `QuicStreams.share` refuses pools whose buffers are not the table's
  size and answers `false`, keeping the pools it had, where it panicked
  (`pool.ts`, "pools of 2,048-byte buffers shared with a table of 1,024-byte
  streams are refused", "refused, the table keeps no pools"; with the size
  test removed the first fails). `Http3Server` and `pool.ts`'s other tables
  make their pools at the table's size and ignore the answer. The ring
  copies `quicStreamRingIn` and `quicStreamRingOut` answer `false` for a
  slice outside the ring, which `onStream` turns into QUIC_ERROR_INTERNAL and
  `write` and `read` into QUIC_STREAM_ERR_UNKNOWN; every caller passes a slot
  below the ring's length and a count of at most a ring, so no test reaches
  those three arms: they are read from the code and untested.
  `quicWorkerFault` names the `QuicServerConfig` rule `quicWorkerCheck`
  panics on, so a caller can test a configuration first.

### Path MTU discovery (WP34, after Q4)

A connection sends 1,200-byte datagrams until DPLPMTUD (RFC 9000 §14.3,
RFC 8899) validates a larger path. Each property is pinned by a check in
`tests/link/net_quic_recovery/pmtu.ts` or `tests/link/net_quic_datagram/gso.ts`,
each of which also runs under `--number-mode f64`.

- **A peer cannot make the server send past what it was told it may.** The
  search never goes above the smallest of the carrier's `pathMtuLimit`, the
  room the carrier hands `takeDatagramWithin`, 1,452 bytes
  (`QUIC_CONN_DATAGRAM_MAX`) and the client's `max_udp_payload_size`. A
  limit the carrier lowers through `setPathMtuLimit` after the search began
  holds from the next datagram and the next probe: a validated `pathMtu`
  above it falls to it, and a probe acknowledged after it raises the path
  no higher than it.
  1,200 bytes is the floor and the size every connection starts at, and a
  limit of 1,200 or less turns discovery off.
- **Only an acknowledgement validates a size.** A probe is a PING padded
  to its size, ack-eliciting and sealed like any other packet, and the path
  moves up only when the client acknowledges it. A client that
  acknowledges a number it was never sent is still PROTOCOL_VIOLATION
  (Q3), so it cannot validate a probe it did not receive.
- **A lost probe is no congestion** (RFC 9000 §14.4). Its loss never
  cuts the window or starts a recovery period. Three losses of one size
  lower the top of the search below it, so a path that drops probes costs
  at most three probes a size, over the five or so sizes a search tries.
  A lost probe is passed over when persistent congestion is judged, but an
  acknowledged one still breaks the run of losses (RFC 9002 §7.6.2), and
  lost probes never count toward a black hole.
- **A black hole falls back to 1,200** (RFC 8899 §4.3). Three loss events,
  each losing a packet past 1,200 bytes that was not a probe, with no
  packet past 1,200 acknowledged between, set the path back to 1,200 and
  restart the search below the size that failed. A queued DATAGRAM that no
  longer fits the smaller packet is dropped and counted, never truncated.
- **Recovery counts in the datagram size** (RFC 9002 §7.2). The initial and
  minimum windows scale with the validated size, the initial window still
  capped at 14,720 bytes, and fall back with it. A size under 1,200 is taken
  as 1,200.
- **A new path starts again at 1,200.** A migration resets the search, and
  a path still being validated sends 1,200-byte datagrams whatever the old
  path had validated. A queued DATAGRAM past that size is held, not dropped,
  until validation ends: it is moved behind the others, which go out ahead of
  it, so it never blocks the queue.
- **Open: a busy sender does not probe.** A probe goes only in a datagram
  that would otherwise not be sent, so a sender that always has stream or
  DATAGRAM data due stays at 1,200 bytes until it runs dry. That costs
  throughput, not safety.

### Q2b: what a server answers without a connection, the idle timeout and key update

Each property is pinned by a check in `tests/link/net_quic_lifecycle`, which
also runs under `--number-mode f64` (`net_quic_lifecycle_f64`), and each
behaviour end to end against aioquic 1.3.0 by
`tests/link/net_quic_lifecycle_replay` (and `_f64`), whose five recordings are
replayed byte for byte from a Nish UDP client.

- **Version Negotiation** answers a long header of any version but 1 in a
  datagram of at least 1200 bytes, with the connection IDs swapped and version
  1 listed (RFC 9000 §17.2.1). A smaller datagram is dropped (§5.2.2), so the
  answer, at most 521 bytes, is never larger than what came in; a packet of
  version 0, itself Version Negotiation, is never answered (§6.1); and a
  connection ID too long for version 1 is echoed all the same, since version
  1's rules may not decide this (§17.2.1). aioquic, opened in version 2,
  negotiates down to 1 and completes an echo.
- **A Retry token cannot be forged, moved or kept.** It carries a 128-bit
  HMAC-SHA256 under the token key over the time it was issued, the client's
  original DCID, the connection ID the Retry told the client to use, and the
  client's address and port, compared in constant time (§8.1.4).

  A changed MAC byte, a changed time, a token cut short, a DCID length that
  runs past it, another address or port, another destination ID, a token a
  lifetime old and one issued later than now are each refused with
  INVALID_TOKEN in an Initial the client can read (§8.1.2), and the one
  returned a millisecond inside its lifetime is accepted.

  A token is good for `retryTokenLifetime`, at most a
  minute, which is what limits its replay (§8.1.4 asks for replay to be
  "prevented or limited"; within that minute, a replay from the same address
  and port opens a second handshake to the same client, which proves nothing
  and amplifies nothing, since the address is the one the token was sent to).

  The INVALID_TOKEN close is sent only when the client's Initial authenticates
  under the Initial keys of the ID it was sent to, so noise gets silence, and
  it is far smaller than the 1200 bytes it answers. A token without this
  server's marker byte, another server's, counts as no token (§8.1.3).
- **Retry validates the address.** The connection `acceptRetry` sets up names
  the original DCID and the Retry's SCID in its transport parameters (§7.3)
  and sends its whole first flight at once, where an unvalidated client is held
  to three times what it sent. aioquic follows a Retry and completes an echo.
- **A stateless reset is neither an amplifier, a loop nor an oracle**
  (§10.3, §10.3.3, §21.11):
  - *Size.* A reset answers only a short-header datagram, and is always
    shorter than it: one byte shorter up to 43 bytes, between 43 bytes and one
    byte short of the datagram above that, and never more than 1200. A datagram
    of 21 bytes or fewer gets none, since a reset is at least 21 bytes (§10.3).
    So it amplifies nothing, and two endpoints resetting each other shrink to
    silence in at most a datagram's length of rounds.
  - *Rate.* At most `QUIC_LISTENER_RESET_BURST` (16) at once, then one every
    `QUIC_LISTENER_RESET_INTERVAL` (100 ms); the rest are counted and dropped
    (§10.3.3 suggests the limit; it is one for the whole listener, not per
    address, so a flood from one address can use up another's resets for a
    while, which costs only the speed at which a broken connection is noticed).
  - *Never answering a reset with a reset.* A reset from a peer is a
    short-header datagram like any other, so the size rule is what ends an
    exchange of them, together with the rate limit; a long header, which a
    reset may also look like in other versions (§10.3), is never answered with
    one.
  - *No oracle.* The token is HMAC-SHA256 under the static key of the
    packet's connection ID, cut to 16 bytes (§10.3.2), so it reveals nothing
    of the key or of any other ID's token. The listener sees only datagrams no
    live connection owns, which is the caller's routing (`ownsConnectionId`)
    and is stated in the module header as the condition under which a reset
    cannot end a live connection (§21.11). The rest of each reset comes from
    the listener's HMAC generator, so two resets for the same packet differ in
    everything but the token.
  - *The connection's side.* Every ID the server issues, its first in the
    `stateless_reset_token` transport parameter (§18.2) and each later one in
    its NEW_CONNECTION_ID, carries the token the static key gives it, so a
    restarted server with the same key ends the connections it lost. aioquic
    1.3.0 keeps the token but does not check datagrams against it, so the
    recording's client script does, as §10.3.1 describes, and finds the reset.
- **The idle timeout** is the smaller of the two `max_idle_timeout`s, or the
  one that is not 0, raised to three probe timeouts; with neither, there is
  none (§10.1). A packet received and processed restarts it, and so does the
  server's first ack-eliciting packet since, and nothing else. When it passes
  the connection closes silently, sends nothing, wipes every key, and ignores
  every datagram after; a handshake the client abandons times out the same
  way. aioquic, silent after an echo, sees no close, and the server's own
  timer ends the connection three seconds on.
- **Key update, both ways** (RFC 9001 §6). A packet with the Key Phase bit
  flipped that authenticates under the next keys is the client updating; the
  server's write keys follow before it acknowledges anything (§6.2). The
  server starts an update only once confirmed, with the client's last update
  more than a probe timeout old, and once the client has acknowledged a packet
  of the current phase (§6.1).

  A packet under the previous keys numbered below
  the update is read for a probe timeout after it (§6.5); one numbered above a
  packet under newer keys, or one under the next keys numbered below one under
  the current, is KEY_UPDATE_ERROR (§6.4). The next read keys are derived in
  advance, outside any packet's processing, so a forged Key Phase bit derives
  nothing and shows no timing difference (§6.3). Replaced keys are wiped
  (QUIC-2), and an update leaves nothing in the arena, its generations
  taking turns in the slot's key slots (QUIC-4). aioquic updates first and follows the server's update after.
- **The AEAD limits hold** (RFC 9001 §6.6, QUIC-6). From three quarters of
  AES-GCM's confidentiality limit the server starts an update itself; at the
  limit with none made it closes with AEAD_LIMIT_REACHED and seals nothing
  more under the key. Past the integrity limit of packets that fail to
  authenticate over the connection it closes with AEAD_LIMIT_REACHED too
  (`net_quic_lifecycle`, with the limits lowered).

## Addendum: refused HMAC windows fail closed (S5, #2471)

`HmacSha256Scratch.update` now answers `false` for a window outside its
array, where it panicked. `quicConnResetTokenInto` reads that answer: it
answers `false` and writes no token, and the listener's `statelessReset`
then sends no reset (`net_quic_reset_token_window` prints `false` and no
byte written; with the check removed it answers `true` and writes a token).
The listener's `tokenMac` answers `false` and writes no tag, so its token
check refuses the token and a Retry is not sent. Untested: its windows are
a header the parser read inside the datagram and the listener's own
buffers, so no datagram reaches it. The two callers that ignore the answer
pass `localScid` or `cidScratch`, each made once as
`new Array<u8>(QUIC_CONN_CID_LENGTH)` and read with that length. Details:
[crypto-k1.md](crypto-k1.md#addendum-hmac-sha-256-answers-its-refusals-s5-2471).

## Addendum: HKDF answers its refusals, and the packet keys pass them on (KDF S2, #2517)

`std/crypto/hkdf.ts` now answers `null` or `false` where it panicked
([crypto-k1.md](crypto-k1.md#addendum-hkdf-takes-an-enum-hash-and-answers-its-refusals-kdf-s2-2517)),
and takes its hash as `HkdfHash`; `std/net/quic-packet.ts` maps an AEAD to
one with `quicPacketHkdfHash`. Each derivation passes the answer on:
`quicPacketExpandLabel` and `quicPacketExpandHeld` answer `null`,
`quicPacketDeriveInto` answers `false` and zeroes the key and IV it wrote,
the keys forms wipe the whole `QuicKeys` (`quicKeysWipe`) and answer `null`
when any expand refuses, and the key-update forms answer `false`.
A refused `quicPacketDeriveInto` in `quicKeysInto` zeroes the key and IV
after `quicPacketPoint` has pointed the slot at them, and `quicKeysInto`
answers `null` without wiping the rest, so the slot's AES schedules and
header-protection key keep what an earlier derive into that slot left; no refusal reaches it, as below, so this is recorded
rather than fixed. **Untested:** every label, length and hash there is fixed by the AEAD, and
each secret is one the packet code derived at the AEAD's length, so no
datagram reaches these arms; the refusals are pinned in `std/crypto/hkdf.ts`'s
cases.
The new arms' wipes raise `tests/wipes/quic.js`'s pins, measured on this
stage's head and moved with it: `QuicConnection.updateWriteKeys` 20 to 24,
`prepareNextReadKeys` 12 to 14, `runClocks` 220 to 222, `afterTls` 195 to 242,
`applyPhase` 22 to 26 and `openPacket` 355 to 406, and the one-shot
`quicKeys` 13 to 22 and `quicKeysUpdate` 13 to 15. A connection's `keysFrom`
goes from 13 to 22 and `nextKeys` from 8 to 10; the comments above those pins
derive each root from them.

## Addendum: X25519MLKEM768 on the server (PQ S5, #2713)

The server now answers a client that lists X25519MLKEM768 on that group
(the choice and its refusals are in [tls.md](tls.md)), so a QUIC
connection draws `QUIC_CONN_ENTROPY_SIZE` = 136 random bytes, where it
drew 104: 32 for the TLS server random, 64 for the TLS server's handshake
entropy (the x25519 key, then the 32 bytes of ML-KEM-768 randomness an
X25519MLKEM768 answer encapsulates with), 8 for the first connection ID
and 32 for the connection-ID seed. `begin` copies the 64 into the
connection's `ephemeral` `Secret` and zeroes the caller's array, as it did
the 32; a slot's first handshake copies them over a new `TlsServer`'s
`ephemeral` and `mlkemRandom`, and a restart hands them on as before.
That copy is pinned: the hybrid ServerHello's ciphertext is the one
ML-KEM-768 gives for the entropy's bytes 64 to 96, not for an all-zero m
(`net_quic_conn`, `data.ts`: "its ML-KEM ciphertext is encapsulated with
the entropy's bytes 64 to 96", "not with all-zero randomness"); both fail
with the `exposeWith` copy in `establish` removed.
Each HTTP/3 slot grows by those 32 bytes
([http3.md](http3.md), H3-1: 189,272 bytes a slot).

A hybrid ClientHello carries a 1216-byte key share and does not fit one
1,200-byte Initial, so a client sends it in two. The server buffers the
CRYPTO data until the ClientHello is whole, in either arrival order, and
the amplification limit still holds over the larger flight
(`net_quic_conn`, `data.ts`: "a hybrid ClientHello does not fit one
1200-byte Initial", "its second half, first, waits for the first", "then
the first half completes it, and the client accepts the flight", "the
ServerHello carries a 1120-byte X25519MLKEM768 share", "the server sends no
more than three times the client's 2400 bytes (RFC 9000 §8.1)"). The test
client's hybrid share is pinned in
`tests/link/net_tls_client_handshake/main.ts`: "client shares
X25519MLKEM768".
