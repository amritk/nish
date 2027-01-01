/**
 * `nish/net/quic` — the server side of a QUIC version 1 connection (RFC 9000,
 * RFC 9001, RFC 9221): the TLS 1.3 handshake carried in CRYPTO frames at
 * three encryption levels, transport parameters both ways, acknowledgements
 * per packet number space, the connection-ID table, streams both ways
 * (`nish/net/quic-stream`) and DATAGRAM frames once the handshake is done.
 * Sans-IO, like the rest of `nish/net`.
 *
 *     import { QuicConnection, QuicServerConfig } from "nish/net/quic";
 *     import { TlsKeySigner } from "nish/net/tls";
 *
 *     const signer = new TlsKeySigner(config.signatureScheme);  // config: QuicServerConfig; P-256 or RSA-PSS
 *     const conn = new QuicConnection(config, entropy);   // entropy: QUIC_CONN_ENTROPY_SIZE random bytes
 *     conn.receiveWindow(buf, off, len, now);              // every datagram the client sends; now in ms
 *     const input: u8[] | null = conn.signatureInput();
 *     if (input !== null) {
 *       const signature: u8[] | null = signer.sign(key, input);   // key: Secret<u8[]>, the leaf's own key
 *       if (signature !== null) { conn.sign(signature); }
 *     }
 *     let n: i32 = conn.takeDatagramInto(out, 0, now);     // out: at least QUIC_CONN_DATAGRAM_SIZE bytes
 *     while (n > 0) { … send out[0 .. n) to the client … ; n = conn.takeDatagramInto(out, 0, now); }
 *     let id: i64 = conn.nextStreamEvent();                 // a stream with news: read it, write it
 *     … conn.streamRead(id, buf, 0, size) / conn.streamWrite(id, data, 0, n, fin) …
 *     … and at conn.deadline(), conn.handleTimer(now); once done, conn.reset(entropy) for the next peer
 *
 * **What it is.** One connection, from the client's first Initial to a
 * CONNECTION_CLOSE either way. The handshake is `nish/net/tls`'s `TlsServer`,
 * driven over QUIC as RFC 9001 §4 describes: the bytes it writes at each
 * level go out in CRYPTO frames of the matching packet number space, the
 * bytes the client sends in CRYPTO frames are put back in order and handed to
 * it, and each level's packet keys are made with `nish/net/quic-packet`'s
 * `quicKeys` as soon as `TlsServer` knows the secret. The server's transport
 * parameters, `original_destination_connection_id` and
 * `initial_source_connection_id` among them, go into EncryptedExtensions; the
 * client's are parsed and checked (RFC 9000 §7.3, §7.4) before the server's
 * flight leaves.
 *
 * **Streams.** They are `nish/net/quic-stream`'s: both kinds, opened by either
 * side, with flow control per stream and for the connection raised as the
 * application reads, and the stream limits raised as streams finish. The
 * application sees them through a small surface: `nextStreamEvent` names a
 * stream with something new (opened, readable, finished, reset, stopped, or
 * writable again), `streamRead` and `streamWrite` move bytes a chunk at a
 * time with back-pressure, `openStream` opens one of the server's,
 * `streamReset` and `streamStopSending` abandon a side. `readStream` and
 * `writeStream` are the all-at-once forms, which allocate.
 *
 * **Datagrams** (RFC 9221). With `maxDatagramFrameSize` above 0 the server
 * advertises `max_datagram_frame_size` and takes DATAGRAM frames up to it; a
 * DATAGRAM frame it did not offer to take, or one larger, is
 * PROTOCOL_VIOLATION. `sendDatagram` queues a payload when the client
 * offered to take one that size and it fits a packet; it goes out within the
 * congestion window, and is never sent again. `readDatagram` hands out what
 * arrived. Each way is a fixed ring (`nish/net/quic-datagram`).
 *
 * **Loss recovery** (RFC 9002). It is `nish/net/quic-recovery`'s: every
 * ack-eliciting packet is recorded in its space's ring with what it carried
 * (its CRYPTO range, its STREAM chunks, HANDSHAKE_DONE and the control frames),
 * the client's ACKs give the RTT estimate and show what was lost by packet or
 * time threshold, and what a lost packet carried is sent again, from the CRYPTO
 * bytes a level keeps until it is discarded and the bytes a stream keeps until
 * they are acknowledged; a control frame goes again with its current value.
 *
 *  When nothing is acknowledged for a probe timeout, with its backoff,
 *  everything in flight is queued again and a probe goes out in each space that
 *  has packets in flight, a PING if there is nothing to resend (§6.2.4) — two
 *  datagrams of them during the handshake, each with the oldest CRYPTO data not
 *  acknowledged. A client that shows it lacks the server's handshake data (an
 *  Initial repeating CRYPTO data, an ack-eliciting Handshake packet) gets it
 *  again at once, a datagram each time, up to `QUIC_CONN_EARLY_RESENDS` times
 *  (§6.2.3).
 *
 *  NewReno's window holds back everything ack-eliciting but a probe; an ACK
 *  always goes. PATH_RESPONSE and DATAGRAM are never sent again (RFC 9000 §13.3,
 *  RFC 9221 §5.2). Pacing, and GSO batching, are the carrier's:
 *  `nish/net/quic-listener`. Once the 1-RTT keys are in, one Application Data
 *  packet number in every 128 to 1024 is skipped, at a distance drawn from the
 *  ID seed, and the last `QUIC_CONN_SKIP_RING` are remembered: an ACK of one
 *  acknowledges a packet never sent, an optimistic ACK meant to widen the
 *  congestion window, and is PROTOCOL_VIOLATION (RFC 9000 §21.4).
 *
 * **Nothing allocated per packet** (QUIC-3). A connection is a slot: every
 * buffer it uses — the packet record, the CRYPTO reassembly, the connection-ID
 * table, the datagram rings — is made by the constructor and reused, and
 * `reset` makes the slot a new connection for the next peer.
 *
 *  The stream buffers are borrowed instead (`QuicStreamPools` in
 *  `nish/net/quic-stream`): a receive side takes one on its first byte and a
 *  send side on its first write, each goes back zeroed once the stream is done
 *  with it, and a server's connections share one set of pools, so idle slots
 *  hold none. A standalone connection makes private pools as large as all its
 *  slots at its first packet. The pools are primed before a packet's arena block
 *  and never touched inside it.
 *
 *  A packet is opened (`receiveWindow`) and a datagram built and sealed
 *  (`takeDatagramInto`) inside a `using a = arena()` block, so the AEAD's and
 *  the header protection's temporaries go when the block ends, and the compiler
 *  refuses the block if anything in it could store one.
 *
 *  The handshake keeps its state in the slot too: one `TlsServer`, made by the
 *  slot's first handshake and `restart`ed by each after it; every level's packet
 *  keys, and a key update's, derived in place into `QuicKeysSlot`s
 *  (`nish/net/quic-packet`) over the slot's HKDF scratch; the Initial secrets,
 *  the stateless reset tokens and the connection IDs computed in arena blocks;
 *  the transport parameters encoded and parsed into the slot's own objects.
 *  After the first connection in a slot, a connection keeps nothing at all
 *  (QUIC-3 in `docs/security/quic.md`).
 *
 * **Time.** The connection has no clock: `receive`, `takeDatagram` and
 * `handleTimer` take the caller's monotonic time in milliseconds, and
 * `deadline()` says when `handleTimer` is next due. Six things run on it. The
 * idle timeout (RFC 9000 §10.1) is the smaller of the two sides'
 * `max_idle_timeout`, never under `QUIC_CONN_IDLE_FLOOR` or three probe
 * timeouts; once it passes with nothing received, the connection closes
 * silently (`QUIC_STATE_TIMED_OUT`) and wipes its keys. Loss recovery's timer
 * declares packets lost by the time threshold or fires the probe timeout.
 * While a stream's send buffer is full behind bytes in flight, an early
 * ACK-eliciting probe goes half a round trip after the last ACK-eliciting
 * packet, so a client whose NAT rebinds while nothing else is sent still
 * answers from its new port (QUIC-12).
 *
 *  After a key update the previous read keys are kept for a probe timeout
 *  (`recovery.probeTimeout()`), for packets the network reordered, before the
 *  next generation's are derived (RFC 9001 §6.5). And while a new path is
 *  validated, its PATH_CHALLENGE goes again a probe timeout after the last, and
 *  validation gives up max(3 PTO, 6 kInitialRtt) after the move (RFC 9000
 *  §8.2.4, §9.3.2).
 *
 *  Once the connection has closed, by either side, its keys are kept through the
 *  closing or draining period, three probe timeouts (RFC 9000 §10.2), and wiped
 *  at its end; `deadline()` is that end, then -1. A close this side owes starts
 *  the period when `takeDatagram` sends it, not when `close` or `fail` is
 *  called, so that however long the caller waits, the close still goes out.
 *
 * **Key update** (RFC 9001 §6), both ways. A 1-RTT packet whose Key Phase bit
 * differs from the current one is opened with the next generation's read keys,
 * which are derived ahead of time so that a forged bit costs no derivation and
 * shows no timing difference (§6.3); if it opens, the client has updated, and
 * the server's write keys follow before anything is acknowledged (§6.2).
 * `updateKeys()` starts an update from the server once the client has
 * acknowledged a packet of the current phase (§6.1).
 *
 *  The generations take turns in two key slots and two secrets a direction, so
 *  an update keeps nothing in the arena; each still costs two key derivations of
 *  work, so a connection takes at most `QUIC_CONN_MAX_KEY_UPDATES` updates the
 *  client starts and closes on the next with KEY_UPDATE_ERROR (QUIC-4).
 *
 *  The AEAD limits are kept (RFC 9001 §6.6): from three quarters of AES-GCM's
 *  confidentiality limit, 2^23 packets under one write key, the server starts an
 *  update itself, and closes with AEAD_LIMIT_REACHED, sealing nothing more, if
 *  it reaches the limit with none possible; past the integrity limit of packets
 *  that fail to authenticate over the connection, 2^52 for AES-GCM and 2^36 for
 *  ChaCha20-Poly1305, it closes with AEAD_LIMIT_REACHED too.
 *
 * **Sans-IO and deterministic.** No socket, no clock and no random device:
 * every random choice (the TLS server random and ephemeral key, the server's
 * first connection ID, and the seed later IDs are derived from) comes from
 * the `entropy` the constructor and `reset` take, every stateless reset
 * token from the configuration's static key (RFC 9000 §10.3.2), and every
 * ACK says a delay of zero. So a recorded exchange replays byte for byte.
 *
 * **Paths** (RFC 9000 §8.2, §9). `receiveWindowFrom` takes the 18-byte
 * `nish:net` address each datagram came from, and `sendAddress()` says where
 * the connection's datagrams go: the first Initial's address, validated by the
 * handshake, until the client's address changes. Before the handshake is
 * confirmed a datagram from any other address is dropped unread, so no forged
 * source moves a handshake or takes its flight.
 *
 *  After it, a datagram from a new address whose newest non-probing packet
 *  authenticates moves the connection there (§9.3) — a later one from the old
 *  address, with a lower packet number, does not move it back — and a
 *  PATH_CHALLENGE, eight bytes from the ID seed's HMAC, padded to 1,200 bytes,
 *  validates the new path.
 *
 *  Until a PATH_RESPONSE with any of the last three challenges' data arrives, on
 *  any path, the server sends there at most three times what came from it
 *  (§9.3.1); a lost challenge is drawn again, fresh, a probe timeout later; past
 *  max(3 PTO, 6 kInitialRtt) validation has failed and the connection goes back
 *  to the last validated address, where the client — or, for a forged source,
 *  the real client's next packet — finds it.
 *
 *  Validated, a new address starts congestion control and the RTT estimate
 *  again, a port-only change keeps them (§9.4), and ECN is tested again
 *  (§13.4.2). A packet that carries only probing frames moves nothing: its
 *  PATH_CHALLENGE is answered on its own path, alone in a datagram
 *  `takeProbeInto` writes for `probeAddress`, under that path's own 3x limit.
 *  The client's connection ID is kept across a move (§9.5): a NAT rebinding
 *  gives the client no reason to change it, and this server never migrates
 *  itself. Every address, challenge and counter is a field made by the
 *  constructor and cleared by `reset`.
 *
 * **What a peer cannot do.** Nothing it sends makes this module panic. A
 * datagram that does not parse, a packet that does not authenticate, a
 * duplicate packet number, a packet for keys already discarded and a 1-RTT
 * packet before the handshake is done are dropped and counted in `dropped`. A
 * frame that breaks the protocol closes the connection with the transport error
 * RFC 9000 names (`QUIC_ERROR_*` in `nish/net/quic-frame`), a TLS alert closes
 * it with CRYPTO_ERROR (0x100 + the alert), and the CONNECTION_CLOSE is the
 * next datagram out.
 *
 *  Before the client's address is validated — by a Handshake packet, or by a
 *  Retry token `nish/net/quic-listener` checked — the server sends at most three
 *  times what it received (§8.1). Every buffer a peer can fill is fixed: CRYPTO
 *  reassembly by `QUIC_CONN_CRYPTO_WINDOW`, each stream by the credit advertised
 *  (its buffer), the connection by `maxData`, the connection-ID table by the
 *  limit advertised, the received packet numbers by `QUIC_ACK_MAX_RANGES`, and
 *  datagrams by their ring.
 *
 * **Secrets.** The packet keys of each level live in this connection's key
 * slots as long as the level does; so do the 1-RTT secrets the next key
 * generation is derived from, and the next generation's read keys. The traffic
 * secrets and the ephemeral key `TlsServer` holds are `Secret` fields its
 * `wipe()` reaches (TLS-1): `afterTls` takes each level's secrets out of them
 * once, into this connection's plain slots, and zeroes them through
 * `wipeSecret`.
 *
 *  The slots are plain bytes, wiped with stores no optimiser removes
 *  (`secureZero`, and `aesKeyWipe` for an AES schedule): each level's key, IV,
 *  header-protection key and schedules when the level is discarded; each
 *  generation's key, IV, schedule and secret when a key update replaces it; and
 *  the rest — the 1-RTT keys, the key-update secrets, whatever `TlsServer` still
 *  holds and the connection-ID seed — by `release()`, `reset`, the idle timeout,
 *  and the end of the closing or draining period (RFC 9000 §10.2), three probe
 *  timeouts after this side's CONNECTION_CLOSE went out or the client's arrived.
 *  `docs/security/quic.md` records what is wiped where as QUIC-2.
 *
 * Written from RFC 9000, RFC 9001 and RFC 9221, in this module's own
 * structure; nothing here is ported from another implementation. Private
 * names carry the `quicConn` prefix (`docs/wp26-stdlib.md` §3e).
 */
import { timingSafeEqualAt } from "nish/crypto/ct"
import { AesKey, aesKeyWipe } from "nish/crypto/aes"
import { HkdfScratch } from "nish/crypto/hkdf"
import { HmacSha256Scratch, hmacSha256 } from "nish/crypto/hmac"
import {
  QUIC_AEAD_AES_128_GCM,
  QUIC_AEAD_AES_256_GCM,
  QUIC_AEAD_CHACHA20_POLY1305,
  QUIC_AEAD_TAG_SIZE,
  QUIC_ERR_RESERVED_BITS,
  QUIC_MAX_CID_LENGTH,
  QUIC_MAX_VARINT,
  QUIC_PACKET_HANDSHAKE,
  QUIC_PACKET_INITIAL,
  QUIC_PACKET_OK,
  QUIC_PACKET_SHORT,
  QUIC_PACKET_ZERO_RTT,
  QuicHeader,
  QuicKeys,
  QuicKeysSlot,
  QuicPacket,
  quicDecryptPayload,
  quicInitialSecretsInto,
  quicKeyUpdateSecretInto,
  quicKeysInto,
  quicKeysUpdateInto,
  quicPacketNumberLength,
  quicParseHeaderInto,
  quicPutLongHeader,
  quicPutShortHeader,
  quicSealInPlace,
  quicUnprotectHeader,
} from "nish/net/quic-packet"
import {
  QUIC_ERROR_AEAD_LIMIT_REACHED,
  QUIC_ERROR_APPLICATION,
  QUIC_ERROR_CRYPTO,
  QUIC_ERROR_CRYPTO_BUFFER_EXCEEDED,
  QUIC_ERROR_INTERNAL,
  QUIC_ERROR_KEY_UPDATE,
  QUIC_ERROR_NO_ERROR,
  QUIC_ERROR_PROTOCOL_VIOLATION,
  QUIC_ERROR_TRANSPORT_PARAMETER,
  QUIC_FRAME_ACK,
  QUIC_FRAME_ACK_ECN,
  QUIC_FRAME_CONNECTION_CLOSE,
  QUIC_FRAME_CONNECTION_CLOSE_APP,
  QUIC_FRAME_CRYPTO,
  QUIC_FRAME_DATAGRAM,
  QUIC_FRAME_DATAGRAM_LENGTH,
  QUIC_FRAME_HANDSHAKE_DONE,
  QUIC_FRAME_MAX_DATA,
  QUIC_FRAME_MAX_STREAM_DATA,
  QUIC_FRAME_MAX_STREAMS_BIDI,
  QUIC_FRAME_MAX_STREAMS_UNI,
  QUIC_FRAME_NEW_CONNECTION_ID,
  QUIC_FRAME_NEW_TOKEN,
  QUIC_FRAME_PADDING,
  QUIC_FRAME_PATH_CHALLENGE,
  QUIC_FRAME_PATH_RESPONSE,
  QUIC_FRAME_PING,
  QUIC_FRAME_RESET_STREAM,
  QUIC_FRAME_RETIRE_CONNECTION_ID,
  QUIC_FRAME_STOP_SENDING,
  QUIC_FRAME_STREAM,
  QUIC_FRAME_STREAM_DATA_BLOCKED,
  QUIC_PATH_DATA_SIZE,
  QUIC_RESET_TOKEN_SIZE,
  QuicFrame,
  quicCryptoOverhead,
  quicDatagramSize,
  quicFrameAckEliciting,
  quicFrameAllowed,
  quicParseFrame,
  quicPutConnectionClose,
  quicPutCrypto,
  quicPutNewConnectionId,
  quicPutPadding,
  quicPutPathData,
  quicPutTypeOnly,
  quicPutValue,
} from "nish/net/quic-frame"
import {
  QuicTransportParameters,
  quicEncodeTransportParametersInto,
  quicParseTransportParametersInto,
} from "nish/net/quic-conn-params"
import { QuicAckRanges } from "nish/net/quic-conn-ack"
import {
  QUIC_RECOVERY_APPLICATION_CAPACITY,
  QUIC_RECOVERY_CUBIC,
  QUIC_RECOVERY_GRANULARITY,
  QUIC_RECOVERY_HANDSHAKE_CAPACITY,
  QUIC_RECOVERY_NEWRENO,
  QUIC_RECOVERY_TIMEOUT_LOSS,
  QUIC_RECOVERY_TIMEOUT_PTO,
  QuicRecovery,
  QuicSentPackets,
} from "nish/net/quic-recovery"
import { QuicCidEntry, QuicCidTable, quicCidCopy } from "nish/net/quic-conn-cid"
import {
  QUIC_SEND_RESET_SENT,
  QUIC_STREAM_END,
  QUIC_STREAM_ERR_FINISHED,
  QUIC_STREAM_ERR_FLOW,
  QUIC_STREAM_ERR_STATE,
  QUIC_STREAM_ERR_UNKNOWN,
  QUIC_STREAM_OK,
  QuicStream,
  QuicStreams,
  quicStreamBit,
  quicStreamSetBit,
} from "nish/net/quic-stream"
import { QuicDatagramQueue } from "nish/net/quic-datagram"
import {
  TLS_LEVEL_APPLICATION,
  TLS_LEVEL_HANDSHAKE,
  TLS_LEVEL_INITIAL,
  TLS_SECRET_CLIENT_APPLICATION,
  TLS_SECRET_CLIENT_HANDSHAKE,
  TLS_SECRET_SERVER_APPLICATION,
  TLS_SECRET_SERVER_HANDSHAKE,
  TLS_SERVER_EPHEMERAL_SIZE,
  TLS_STATE_CONNECTED,
  TLS_STATE_WAIT_CLIENT_HELLO,
  TLS_STATE_WAIT_SIGNATURE,
  TlsSecretPool,
  TlsServer,
  TlsServerConfig,
  tlsHeldClone,
  tlsHeldCopyIn,
  tlsHeldCopyOver,
  tlsHeldCopyTailOver,
} from "nish/net/tls"
import { TLS_AES_256_GCM_SHA384, TLS_CHACHA20_POLY1305_SHA256 } from "nish/net/tls/schedule"
import { Secret, expose, exposeWith, secret, wipe } from "nish:secret"
import { wrappingAdd } from "nish:unsafe"

// ---- Sizes ----------------------------------------------------------------------

/** The length of every connection ID this server issues; a short header's DCID is read at this length. */
export const QUIC_CONN_CID_LENGTH: i32 = 8
/**
 * The most processes a steered UDP group may have (`QuicServerConfig.workerCount`):
 * the worker index is one byte of the connection ID, read modulo the count.
 */
export const QUIC_WORKER_MAX: i32 = 255
/**
 * The datagram size every QUIC path carries, and the smallest a client's
 * first Initial may arrive in (RFC 9000 §14.1): 1200 bytes. The server sends
 * no larger datagram until path MTU discovery has validated one (`pathMtu`),
 * and falls back to it when a validated path stops carrying larger ones.
 * `takeDatagramInto` needs this much room.
 */
export const QUIC_CONN_DATAGRAM_SIZE: i32 = 1200
/**
 * The largest datagram path MTU discovery searches for: 1452 bytes, what a
 * 1500-byte Ethernet MTU carries under an IPv6 and a UDP header. The search
 * also stops at `pathMtuLimit` and at the client's `max_udp_payload_size`.
 */
export const QUIC_CONN_DATAGRAM_MAX: i32 = 1452
/**
 * How many random bytes the constructor and `reset` take: 32 for the TLS
 * server random, 64 for the TLS server's handshake entropy (its x25519 key,
 * then the ML-KEM-768 randomness an X25519MLKEM768 answer encapsulates
 * with), 8 for the first connection ID and 32 for the seed the later IDs
 * and their reset tokens are derived from.
 */
export const QUIC_CONN_ENTROPY_SIZE: i32 = 136
/**
 * How far ahead of what it has handed TLS the server buffers CRYPTO data.
 * RFC 9000 §7.5 asks for at least 4096 bytes; a frame past this is
 * CRYPTO_BUFFER_EXCEEDED. One buffer of this size serves every level, since
 * the client's Initial flight is complete before its Handshake one starts.
 */
export const QUIC_CONN_CRYPTO_WINDOW: i32 = 16384
/** The most connection IDs the server keeps active for the client to use, its own first one included. */
export const QUIC_CONN_LOCAL_CIDS: i32 = 4
/** The largest per-stream credit a configuration may advertise, which is also each stream's buffer each way. */
export const QUIC_CONN_MAX_STREAM_DATA: i64 = 1048576
/** The most streams of one kind a configuration may let the client open at once, or open itself. */
export const QUIC_CONN_MAX_STREAMS: i64 = 1024
/**
 * The most bytes of stream buffer a configuration may let each connection
 * hold: every stream slot (`maxStreamsBidi + maxStreamsUni + localStreams`)
 * may borrow `maxStreamData` bytes each way, and the pools are sized so all
 * of them can at once, so a configuration past 64 MiB of them is refused
 * rather than allowed to allocate it.
 */
export const QUIC_CONN_MAX_STREAM_BUFFERS: i64 = 67108864
/** The length of the configuration's static keys: the stateless reset key and the Retry token key. */
export const QUIC_CONN_STATIC_KEY_SIZE: i32 = 32
/**
 * The shortest idle timeout the server keeps: three times the probe timeout
 * of a path with no RTT sample yet (RFC 9002 §6.2.2, about a second), and
 * never under three times the current one either. RFC 9000 §10.1 has an
 * endpoint raise a smaller negotiated value to this, so that several probes
 * can be lost before the connection is given up.
 */
export const QUIC_CONN_IDLE_FLOOR: i64 = 3000
/**
 * The most STREAM frames one packet carries, which is how many chunks a
 * packet's record keeps for retransmission; the rest of the streams go in
 * the next packet. A server answering many small requests at once fills a
 * packet with their responses, so this is well over what a packet of large
 * ones needs. Every connection holds a record of this many chunks for each
 * packet it may have in flight, 21 bytes a chunk.
 */
export const QUIC_CONN_PACKET_STREAMS: i32 = 32
/**
 * The most control frames one packet carries — NEW_CONNECTION_ID,
 * RETIRE_CONNECTION_ID and the flow-control, limit and stream-ending frames
 * of `nish/net/quic-stream` — for the same reason: the three new IDs the
 * server announces once the handshake is done fit one packet, and the rest
 * go over the next few.
 */
export const QUIC_CONN_PACKET_CONTROL: i32 = 4
/**
 * How many key updates a connection takes from its client (RFC 9001 §6).
 * Each costs two key derivations of work, though none of their memory, so
 * the cap bounds what a client can make the server derive (QUIC-4); the next one
 * closes the connection with KEY_UPDATE_ERROR. A client also has to wait
 * a probe timeout between two of them.
 */
export const QUIC_CONN_MAX_KEY_UPDATES: i32 = 64
/**
 * AES-GCM's confidentiality limit (RFC 9001 §6.6): how many packets one
 * 1-RTT write key seals. The server starts a key update at three quarters of
 * it, and closes the connection with AEAD_LIMIT_REACHED, sending nothing more
 * under the key, if it reaches it with no update possible. ChaCha20-Poly1305
 * has no such limit.
 */
export const QUIC_CONN_CONFIDENTIALITY_LIMIT: i64 = 8388608
/**
 * The integrity limits (RFC 9001 §6.6): how many packets may fail to
 * authenticate over a connection's life, across every key, before it closes
 * with AEAD_LIMIT_REACHED. AES-GCM's is 2^52, ChaCha20-Poly1305's 2^36.
 */
export const QUIC_CONN_INTEGRITY_LIMIT_GCM: i64 = 4503599627370496
/**
 * ChaCha20-Poly1305's integrity limit (RFC 9001 §6.6), 2^36 packets that fail
 * to authenticate over a connection, across every key, before it closes with
 * AEAD_LIMIT_REACHED. The connection counts failures against the limit of the AEAD it negotiated.
 */
export const QUIC_CONN_INTEGRITY_LIMIT_CHACHA: i64 = 68719476736
/**
 * How many skipped packet numbers the server remembers (RFC 9000 §21.4): an
 * ACK of any of the last this many closes the connection as an optimistic
 * acknowledgement. One is skipped every `QUIC_CONN_SKIP_MIN` to
 * `QUIC_CONN_SKIP_MIN + QUIC_CONN_SKIP_SPREAD - 1` packets, so the ring
 * reaches back at least 7 × 129 = 903 packets.
 */
export const QUIC_CONN_SKIP_RING: i32 = 8
/**
 * The fewest Application Data packets between two skipped packet numbers
 * (RFC 9000 §21.4). Large enough that the gaps cost the client almost
 * nothing in ACK ranges.
 */
export const QUIC_CONN_SKIP_MIN: i64 = 128
/**
 * How many distances past `QUIC_CONN_SKIP_MIN` a skip may fall at: the next
 * skipped number is `QUIC_CONN_SKIP_MIN` plus 0 to 896 past the number after
 * the last skip, so skips fall 129 to 1025 numbers apart.
 */
export const QUIC_CONN_SKIP_SPREAD: i64 = 897
/**
 * The HMAC counter the skip distances are drawn under, past any connection
 * ID's sequence number (`QUIC_CONN_MAX_ISSUED_CIDS`), so the same seed gives
 * both without either telling anything about the other.
 */
const QUIC_CONN_SKIP_SEQUENCE: i64 = QUIC_MAX_VARINT + 1
/**
 * The HMAC counter PATH_CHALLENGE data is drawn under: past every connection
 * ID's sequence and every skip's (`QUIC_CONN_SKIP_SEQUENCE` plus fewer than
 * 2^61 draws), so no challenge repeats an ID or a skip distance.
 */
const QUIC_CONN_CHALLENGE_SEQUENCE: i64 = QUIC_CONN_SKIP_SEQUENCE + QUIC_CONN_SKIP_SEQUENCE / 2
/** A `nish:net` address: sixteen bytes of IPv6 (IPv4 mapped), then the port, big-endian. */
export const QUIC_CONN_ADDRESS_SIZE: i32 = 18
/** PATH_CHALLENGE data kept to match a PATH_RESPONSE against: the latest and the two sent before it. */
const QUIC_CONN_CHALLENGES: i32 = 3
/**
 * The smallest datagram sent on a path being validated: below it, what the
 * path's 3x limit leaves is not worth a packet, and the server waits for the
 * client to send more (RFC 9000 §8.1, §9.3.1).
 */
const QUIC_CONN_PATH_MIN: i64 = 64
/** RFC 9000 §8.2.4's floor on path validation: six times the initial RTT, in milliseconds. */
const QUIC_CONN_VALIDATION_FLOOR: i64 = 1998
/**
 * How many ack-eliciting datagrams a probe timeout sends in the Initial and
 * Handshake spaces (RFC 9002 §6.2.4 allows up to two). The server's first
 * flight is usually one datagram, so with one probe a lossy path loses every
 * copy of it about as often as it loses one datagram per probe timeout; two
 * square that, and stay inside the amplification limit, which a one-datagram
 * flight and two probes fill exactly. The Application Data space sends one.
 */
export const QUIC_CONN_HANDSHAKE_PROBES: i32 = 2
/**
 * How many times a connection resends its handshake data before the probe
 * timeout because the client showed it lacks it (RFC 9002 §6.2.3, "for a
 * limited number of times per connection"): a client Initial carrying
 * CRYPTO data the server already read, or an ack-eliciting Handshake packet,
 * while the server's own CRYPTO data at that level is in flight. Each
 * resend is one datagram, so a client cannot make the server answer more
 * than this many packets that way, whatever it sends.
 */
export const QUIC_CONN_EARLY_RESENDS: i32 = 2
/**
 * How many connection IDs a connection issues in all, its first included.
 * The client retiring one asks for a replacement (§5.1.1, a SHOULD), and
 * each costs two HMACs whose temporaries stay in the arena, so this bounds
 * what a client can make the server derive by retiring IDs over and over;
 * past it, a retired ID is not replaced.
 */
export const QUIC_CONN_MAX_ISSUED_CIDS: i64 = 64
/** How many DATAGRAM payloads each way a connection holds, when it takes any. */
export const QUIC_CONN_DATAGRAM_QUEUE: i32 = 8
/**
 * The largest `maxDatagramFrameSize` a configuration may advertise: 1500
 * bytes, an Ethernet path's whole UDP payload, past which no DATAGRAM frame
 * reaches a server on a real path. Each of the receive ring's entries is
 * sized to what is advertised, so every frame taken is held.
 */
export const QUIC_CONN_MAX_DATAGRAM_FRAME: i64 = 1500

// ---- States ---------------------------------------------------------------------

/** Waiting for the client's first Initial packet. */
export const QUIC_STATE_WAIT_INITIAL: i32 = 0
/** The handshake is under way. */
export const QUIC_STATE_HANDSHAKE: i32 = 1
/** The handshake is complete and confirmed; stream data flows. */
export const QUIC_STATE_CONNECTED: i32 = 2
/** This side closed the connection: one CONNECTION_CLOSE goes out, then nothing. `error` says why. */
export const QUIC_STATE_CLOSING: i32 = 3
/** The client closed the connection: nothing more goes out (RFC 9000 §10.2.2). `error` is its code. */
export const QUIC_STATE_DRAINING: i32 = 4
/**
 * The idle timeout passed (RFC 9000 §10.1): the connection closed silently,
 * its keys wiped, and nothing more goes out. Its state is to be discarded:
 * drop the connection (or `reset` the slot), so that a later packet to its
 * IDs reaches `nish/net/quic-listener`, whose stateless reset tells the client.
 */
export const QUIC_STATE_TIMED_OUT: i32 = 5

// ---- What the datagram calls answer ---------------------------------------------

/** `sendDatagram` queued the payload. */
export const QUIC_DATAGRAM_OK: i32 = 0
/** `readDatagram`: nothing has arrived. */
export const QUIC_DATAGRAM_NONE: i32 = -1
/** `readDatagram`: the next datagram does not fit in the room given; it is kept. */
export const QUIC_DATAGRAM_ERR_ROOM: i32 = -2
/** `sendDatagram`: the client did not offer to take DATAGRAM frames (RFC 9221 §3), or the connection is not connected. */
export const QUIC_DATAGRAM_ERR_DISABLED: i32 = -3
/** `sendDatagram`: the payload is larger than the client takes, or than fits one packet (`maxDatagramPayload`). */
export const QUIC_DATAGRAM_ERR_TOO_BIG: i32 = -4
/** `sendDatagram`: the send ring is full; try again once a datagram has gone. */
export const QUIC_DATAGRAM_ERR_FULL: i32 = -5

/** A typed zero for the offsets below: a bare literal is an `f64` under `--number-mode f64`. */
const QUIC_CONN_FROM: i32 = 0
/** A space's key slots (`QuicConnSpace.keySlot`): the read keys', the write keys', and where Application Data's write keys start. */
const QUIC_CONN_READ_SLOT: i32 = 0
const QUIC_CONN_WRITE_SLOT: i32 = 1
const QUIC_CONN_APP_WRITE_SLOTS: i32 = 2
/** The same for the `i64` arguments of the methods below, where a literal is not given its parameter's type. */
const QUIC_CONN_NONE: i64 = 0
/** TLS's unexpected_message alert, which CRYPTO data at a level TLS is not reading is (RFC 8446 §6). */
const QUIC_CONN_ALERT_UNEXPECTED: i64 = 10

/** A packet's record: the bit that says it carried HANDSHAKE_DONE, and the kinds of control frame of its own. */
const QUIC_CONN_SENT_HANDSHAKE_DONE: i32 = 1
const QUIC_CONN_CONTROL_NEW_CID: i32 = 1
const QUIC_CONN_CONTROL_RETIRE: i32 = 2

/**
 * What a QUIC server is configured with, the same for every connection. The
 * limits are the transport parameters it advertises (RFC 9000 §18.2); the
 * stream limits and `maxStreamData` also size each connection's buffers,
 * which are made once and reused.
 */
export interface QuicServerConfig {
  /** DER certificates, leaf first, as `TlsServerConfig` takes them. */
  certificateChain: u8[][]
  /** The ALPN protocols the server speaks, most preferred first; QUIC requires one to match (RFC 9001 §8.1). */
  alpn: string[]
  /** The signature scheme the caller's key signs with, as `TlsServerConfig` takes it. */
  signatureScheme: i32
  /** Whether `nish/net/quic-listener` answers a client's first Initial with a Retry (§8.1.2). */
  retry: boolean
  /** `initial_max_data`: the connection's receive window, 0 to 2^62 − 1, raised as the application reads. */
  maxData: i64
  /**
   * `initial_max_stream_data_bidi_remote` (and `_uni`, and `_bidi_local`
   * when the server opens streams): each stream's receive window and the
   * size of its buffer each way, 1 to 1 MiB. The send buffer holds what the
   * client has not acknowledged, so it bounds a stream's send-side memory
   * and its bytes in flight: behind one lost packet a stream sends nothing
   * new until the resend is acknowledged, and the connection sends an early
   * ACK-eliciting probe meanwhile so a client's NAT rebinding is still seen.
   */
  maxStreamData: i64
  /** `initial_max_streams_bidi`: how many bidirectional streams the client may have open at once, 0 to 1024. */
  maxStreamsBidi: i64
  /** `initial_max_streams_uni`: how many unidirectional streams the client may have open at once, 0 to 1024. */
  maxStreamsUni: i64
  /** How many streams of its own the server may have open at once, 0 to 1024 (`openStream`). */
  localStreams: i64
  /**
   * RFC 9221's `max_datagram_frame_size`: the largest DATAGRAM frame the
   * server takes, 0 (none, and the parameter is not sent) to 1500. The
   * server sends DATAGRAM frames only when it takes them too.
   */
  maxDatagramFrameSize: i64
  /**
   * `max_idle_timeout` in milliseconds: 0 for none, at most 2^62 − 1. The
   * connection times out after the smaller of this and the client's, and
   * never sooner than `QUIC_CONN_IDLE_FLOOR`.
   */
  maxIdleTimeout: i64
  /** `active_connection_id_limit`: how many of its connection IDs the client may give the server, 2 to 8. */
  activeConnectionIdLimit: i64
  /** How long, in milliseconds, a Retry token is accepted after it was issued: 1 to 60000. */
  retryTokenLifetime: i64
  /**
   * The static key every stateless reset token is derived from
   * (`quicStatelessResetToken`, RFC 9000 §10.3.2), `QUIC_CONN_STATIC_KEY_SIZE`
   * bytes. Keep it across restarts: a server that lost a connection resets it
   * with the token this key gives for the connection ID the client sends to.
   */
  statelessResetKey: u8[]
  /** The key `nish/net/quic-listener` authenticates its Retry tokens with (§8.1.4), `QUIC_CONN_STATIC_KEY_SIZE` bytes. */
  retryTokenKey: u8[]
  /**
   * This process's index k in a prefork group whose UDP sockets are steered
   * by connection ID (`preforkIndex`), or -1 outside one. With a valid pair,
   * every connection ID the server issues carries k in byte 0, so the
   * kernel hands the connection's packets to this process whatever address
   * they come from. Copy it from the supervisor's flags, never compute it.
   */
  workerIndex: i32
  /**
   * How many processes N share the steered UDP port (`preforkUdpCount`), or 0
   * outside a prefork group. Valid with `workerIndex` when 0 <= k < N <= 255,
   * or both unset (-1 and 0); `QuicListener` and `Http3Server` panic on any
   * other pair.
   */
  workerCount: i32
  /**
   * The congestion controller every connection runs: `QUIC_RECOVERY_NEWRENO`
   * (RFC 9002) or `QUIC_RECOVERY_CUBIC` (RFC 9438), from
   * `nish/net/quic-recovery`; `QUIC_RECOVERY_DEFAULT` names the one to pass
   * without a reason to pick. Any other value does not fit, and a connection
   * made with it closes at once.
   */
  congestion: i32
}

/**
 * Why `config`'s worker fields are not a pair a server can run under, or ""
 * when they are both unset (`workerIndex` -1 and `workerCount` 0) or name a
 * worker of a steered group (0 <= k < N <= 255). A caller that ran it and
 * left on a fault has made `quicWorkerCheck`'s check (the fault contract,
 * `src/contracts/fault.ts`).
 *
 * @param config The configuration whose `workerIndex` and `workerCount` are read.
 * @returns "" for a valid pair, else the message naming it.
 */
export const quicWorkerFault = (config: QuicServerConfig): string => {
  const k: i32 = config.workerIndex
  const n: i32 = config.workerCount
  if ((k === -1 && n === 0) || (k >= 0 && k < n && n <= QUIC_WORKER_MAX)) {
    return ""
  }
  return `nish/net/quic: workerIndex ${k} and workerCount ${n}, not 0 <= k < n <= ${QUIC_WORKER_MAX}`
}

/**
 * Panics, with the pair in the message, when `quicWorkerFault` finds one.
 * `QuicListener` calls it when it is built, before it reads a datagram, so
 * an `Http3Server` panics through its listener; a caller that ran
 * `quicWorkerFault` on the same configuration and left on a fault has
 * proved it cannot.
 *
 * @param config The configuration whose `workerIndex` and `workerCount` are checked.
 */
export const quicWorkerCheck = (config: QuicServerConfig): void => {
  const fault: string = quicWorkerFault(config)
  if (fault.length > 0) {
    panic(fault)
  }
}

/**
 * The byte a server writes at the start of every connection ID it issues:
 * `config.workerIndex` when the pair names a worker of a steered group, -1
 * (write nothing) otherwise.
 *
 * @param config The server's configuration.
 * @returns The worker index k, from 0 to 254, or -1 when the IDs carry no worker.
 */
export const quicWorkerByte = (config: QuicServerConfig): i32 =>
  config.workerIndex >= 0 && config.workerIndex < config.workerCount && config.workerCount <= QUIC_WORKER_MAX
    ? config.workerIndex
    : -1

/** One run of stream data the client sent, in order, as `readStream` answers it: `fin` when it ends the stream. */
export class QuicStreamData {
  /** The RFC 9000 stream ID the bytes arrived on. */
  streamId: i64 = 0
  /** The bytes of the run, in stream order. */
  data: u8[]
  /** Whether the run ends the stream: the client sends no bytes after it. */
  fin: boolean = false

  /**
   * A run as `readStream` hands it out.
   *
   * @param streamId The RFC 9000 stream ID the bytes arrived on.
   * @param data The bytes, in stream order; the run owns this array, so the caller may keep it. Empty
   *   for a run that only carries the FIN.
   * @param fin True when the run ends at the stream's FIN, so nothing more follows on `streamId`.
   */
  constructor(streamId: i64, data: u8[], fin: boolean) {
    this.streamId = streamId
    this.data = data
    this.fin = fin
  }
}

/**
 * CRYPTO bytes put back in order: a ring of `capacity` bytes indexed by
 * stream offset, with a bit per byte saying it arrived, so frames may come
 * in any order and overlap. What continues the stream from `delivered` is
 * handed to TLS from the ring itself. One serves the connection: it follows
 * the level the client is sending at, since the Initial flight is complete
 * before the Handshake one starts.
 */
class QuicConnReassembly {
  /** @internal Read in quic.ts outside the class. */
  ring: u8[]
  /**
   * @internal Only its own class reads it; kept public with `ring`, its family, read in quic.ts outside
   *   the class.
   */
  have: u8[]
  /**
   * The level whose bytes the ring holds.
   * @internal Read in quic.ts outside the class.
   */
  level: i32 = 0
  /**
   * How many bytes of the level have been handed to TLS.
   * @internal Read in quic.ts outside the class.
   */
  delivered: i64 = 0

  /**
   * @param capacity The ring's size in bytes, a `u16` so its arrays' lengths cannot be negative.
   */
  constructor(capacity: u16) {
    this.ring = new Array<u8>(capacity)
    this.have = new Array<u8>(toU16((toI32(capacity) + 7) >> 3))
  }

  /**
   * Empties the ring for level `level`.
   * @internal Read in quic.ts outside the class.
   */
  reset(level: i32): void {
    this.level = level
    this.delivered = 0
    this.have.fill(toU8(0))
  }

  /**
   * The ring slot of stream offset `offset`.
   * @internal Read in quic.ts outside the class.
   */
  slot(offset: i64): i32 {
    const capacity: i64 = toI64(this.ring.length)
    return capacity > 0 ? toI32(offset % capacity) : 0
  }

  /** Whether the byte in ring slot `s` arrived and is not yet handed out. */
  private arrived(s: i32): boolean {
    return quicStreamBit(this.have, s)
  }

  /** Marks ring slot `s` as holding a byte, or not. */
  private mark(s: i32, on: boolean): void {
    quicStreamSetBit(this.have, s, on)
  }

  /**
   * Takes `data[from .. from + length)`, which sits at stream offset
   * `offset`. Answers `false`, taking nothing, when it reaches `capacity` or
   * more past what was delivered. Bytes already delivered are skipped.
   * @internal Read in quic.ts outside the class.
   */
  insert(offset: i64, data: u8[], from: i32, length: i32): boolean {
    const ring: u8[] = this.ring
    const capacity: i32 = toI32(ring.length)
    const delivered: i64 = this.delivered
    // A CRYPTO frame's offset is a varint and `delivered` counts bytes that arrived, so neither is
    // negative and `offset - delivered` is exact; a negative length or range start is no frame's.
    if (offset < 0 || delivered < 0 || length < 0 || from < 0) {
      return false
    }
    // offset + length > delivered + capacity, rearranged so no sum can overflow.
    const ahead: i64 = offset - delivered
    if (ahead > toI64(capacity) - toI64(length)) {
      return false
    }
    // The bytes before `delivered` were handed out already: start at the first one that was not.
    let k: i32 = 0
    let s: i32 = this.slot(offset)
    if (ahead < 0) {
      const behind: i64 = delivered - offset
      if (behind >= toI64(length)) {
        return true
      }
      k = toI32(behind)
      s = this.slot(delivered)
    }
    const dataLength: i32 = toI32(data.length)
    while (k < length && s >= 0 && s < capacity) {
      const wide: i64 = toI64(from) + toI64(k)
      const at: i32 = wide < toI64(dataLength) ? toI32(wide) : -1
      if (at >= 0 && at < toI32(data.length)) {
        ring[s] = data[at]
        this.mark(s, true)
      }
      k += 1
      s = s + 1 < capacity ? s + 1 : 0
    }
    return true
  }

  /**
   * How many bytes from `delivered` have arrived without a gap, up to the end of the ring's array.
   * @internal Read in quic.ts outside the class.
   */
  run(): i32 {
    const capacity: i32 = toI32(this.ring.length)
    const start: i32 = this.slot(this.delivered)
    if (start < 0) {
      // Never taken: `delivered` is not negative, so neither is its slot.
      return 0
    }
    let s: i32 = start
    while (s < capacity && this.arrived(s)) {
      s += 1
    }
    return s - start
  }

  /**
   * Hands out the `n` bytes `run` counted: their bits cleared, `delivered` moved past them.
   * @internal Read in quic.ts outside the class.
   */
  consume(n: i32): void {
    const capacity: i32 = toI32(this.ring.length)
    const start: i32 = this.slot(this.delivered)
    if (start < 0 || n < 0) {
      // Never taken: `delivered` is not negative, and `n` is a count `run` gave.
      return
    }
    // `run` counts no further than the ring's end, so `s` reaches `start + n` before `capacity`.
    for (let s: i32 = start; s < capacity && s - start < n; s += 1) {
      this.mark(s, false)
    }
    // `delivered` only moves past bytes that arrived, below 2^62 + the ring, and `n` is at most the
    // ring's size, so the sum is far below 2^63 and `quicConnSum` never holds it at the cap.
    this.delivered = quicConnSum(this.delivered, toI64(n))
  }
}

/**
 * One packet number space's state (RFC 9000 §12.3): its keys, its numbers,
 * its CRYPTO stream, and what each of its packets in flight carried.
 *
 * The record of a packet is a row of the `sent*` arrays, indexed by the slot
 * `nish/net/quic-recovery` gave it, so it is fixed when the connection is
 * made. One row past the last slot, `staging`, is where the packet being
 * built is described; `recordSent` copies it to the packet's slot. Only the
 * Application Data space has rows for STREAM chunks and control frames,
 * since only a 1-RTT packet carries them.
 */
class QuicConnSpace {
  readKeys: QuicKeys | null = null
  writeKeys: QuicKeys | null = null
  /** The next packet number to send. */
  nextPn: i64 = 0
  /** The largest packet number the client acknowledged here, or -1. */
  largestAcked: i64 = -1
  /** @internal Read in quic.ts outside the class. */
  received: QuicAckRanges
  /**
   * Every CRYPTO byte TLS wrote at this level, from stream offset 0, its
   * first `cryptoOutLength` bytes, kept until the level is discarded so that
   * a lost range can be sent again; the array is reused by the next
   * connection in the slot. The bytes from `cryptoOutHead` (offset
   * `cryptoOutOffset`) are not sent yet.
   * @internal Read in quic.ts outside the class.
   */
  cryptoOut: u8[]
  /** @internal Read in quic.ts outside the class. */
  cryptoOutLength: i32 = 0
  /**
   * How many ack-eliciting probe packets this space still owes, which the
   * window does not hold back: what a probe timeout asked for (RFC 9002
   * §6.2.4), or an early resend (§6.2.3).
   */
  probes: i32 = 0
  /** @internal Read in quic.ts outside the class. */
  cryptoOutOffset: i64 = 0
  /**
   * How many CRYPTO bytes the client sent here that were handed to TLS, for a duplicate arriving after the next level started.
   * @internal Read in quic.ts outside the class.
   */
  cryptoInDelivered: i64 = 0
  /**
   * CRYPTO bytes declared lost, to send before new ones: `[cryptoResendLow, cryptoResendHigh)`, or -1.
   * @internal Read in quic.ts outside the class.
   */
  cryptoResendLow: i64 = -1
  /** @internal Read in quic.ts outside the class. */
  cryptoResendHigh: i64 = -1
  /** Each packet's CRYPTO frame (offset, and length 0 for none), and its `QUIC_CONN_SENT_*` bits. */
  private sentCryptoOffset: i64[]
  private sentCryptoLength: i32[]
  private sentFlags: u8[]
  /**
   * Each packet's STREAM chunks, `QUIC_CONN_PACKET_STREAMS` to a row: how many, then each one's stream, offset, length and FIN.
   * @internal Only its own class reads it; kept public with `sentStreamId`, its family, read in quic.ts
   *   outside the class.
   */
  sentStreamCount: i32[]
  /** @internal Read in quic.ts outside the class. */
  sentStreamId: i64[]
  /** @internal Read in quic.ts outside the class. */
  sentStreamOffset: i64[]
  /** @internal Read in quic.ts outside the class. */
  sentStreamLength: i32[]
  /** @internal Read in quic.ts outside the class. */
  sentStreamFin: u8[]
  /**
   * Each packet's control frames, `QUIC_CONN_PACKET_CONTROL` to a row: their kind and value (a sequence number or a stream).
   * @internal Only its own class reads it; kept public with `sentControlKind`, its family, read in quic.ts
   *   outside the class.
   */
  sentControlCount: i32[]
  /** @internal Read in quic.ts outside the class. */
  sentControlKind: u8[]
  /** @internal Read in quic.ts outside the class. */
  sentControlValue: i64[]
  /**
   * Where this space's packet keys live, made once for the slot (QUIC-3):
   * the read keys' and the write keys', and for the Application Data space a
   * second of each, which a key update derives the next generation into.
   */
  keySlots: QuicKeysSlot[]
  /** `keySlots[0]`, held apart so `keySlot` can answer it without an index into the array. */
  private firstKeySlot: QuicKeysSlot
  /**
   * `TLS_LEVEL_INITIAL`, `_HANDSHAKE` or `_APPLICATION`, which is also the space's index.
   * @internal Read in quic.ts outside the class.
   */
  level: i32 = 0
  /** @internal Read in quic.ts outside the class. */
  cryptoOutHead: i32 = 0
  /**
   * The packet `buildDatagram` is putting together here: where it starts in the datagram, or -1 for none, and its payload's end.
   * @internal Read in quic.ts outside the class.
   */
  builtStart: i32 = -1
  /** @internal Read in quic.ts outside the class. */
  builtEnd: i32 = 0
  /**
   * The row the packet being built is described in: one past the last slot.
   * @internal Read in quic.ts outside the class.
   */
  staging: i32 = 0
  /** Whether the keys were discarded (RFC 9001 §4.9): nothing is sent or received here again. */
  discarded: boolean = false
  /**
   * Whether the packet being built elicits an acknowledgement, and so is recorded.
   * @internal Read in quic.ts outside the class.
   */
  stagedEliciting: boolean = false

  constructor(level: i32) {
    this.level = level
    this.received = new QuicAckRanges()
    this.cryptoOut = []
    this.firstKeySlot = new QuicKeysSlot()
    this.keySlots = [this.firstKeySlot]
    const slots: i32 = level === TLS_LEVEL_APPLICATION ? 4 : 2
    for (let k: i32 = 1; k < slots; k += 1) {
      this.keySlots.push(new QuicKeysSlot())
    }
    const application: boolean = level === TLS_LEVEL_APPLICATION
    // The row counts are constants folded into `u16`s, so no length below can be negative.
    const rows: u16 = application
      ? toU16(QUIC_RECOVERY_APPLICATION_CAPACITY + 1)
      : toU16(QUIC_RECOVERY_HANDSHAKE_CAPACITY + 1)
    // Only 1-RTT packets carry STREAM and control frames (RFC 9000 §12.4).
    const streamSlots: u16 = application
      ? toU16((QUIC_RECOVERY_APPLICATION_CAPACITY + 1) * QUIC_CONN_PACKET_STREAMS)
      : toU16(0)
    const controlSlots: u16 = application
      ? toU16((QUIC_RECOVERY_APPLICATION_CAPACITY + 1) * QUIC_CONN_PACKET_CONTROL)
      : toU16(0)
    this.staging = application ? QUIC_RECOVERY_APPLICATION_CAPACITY : QUIC_RECOVERY_HANDSHAKE_CAPACITY
    this.sentCryptoOffset = new Array<i64>(rows)
    this.sentCryptoLength = new Array<i32>(rows)
    this.sentFlags = new Array<u8>(rows)
    this.sentStreamCount = new Array<i32>(rows)
    this.sentStreamId = new Array<i64>(streamSlots)
    this.sentStreamOffset = new Array<i64>(streamSlots)
    this.sentStreamLength = new Array<i32>(streamSlots)
    this.sentStreamFin = new Array<u8>(streamSlots)
    this.sentControlCount = new Array<i32>(rows)
    this.sentControlKind = new Array<u8>(controlSlots)
    this.sentControlValue = new Array<i64>(controlSlots)
  }

  /**
   * Puts the space back as a new connection has it, keeping its arrays, for a slot reused for another peer.
   * @internal Read in quic.ts outside the class.
   */
  reset(): void {
    this.readKeys = null
    this.writeKeys = null
    this.nextPn = 0
    this.largestAcked = -1
    this.received.clear()
    this.cryptoOutLength = 0
    this.cryptoOutOffset = 0
    this.cryptoOutHead = 0
    this.cryptoInDelivered = 0
    this.cryptoResendLow = -1
    this.cryptoResendHigh = -1
    this.discarded = false
    this.probes = 0
    this.clearStaged()
  }

  /**
   * Appends `bytes[0 .. length)` to the CRYPTO stream kept, writing into the
   * array's old room before growing it: TLS's output buffer is read in
   * place, so its flight is not copied on the way.
   * @internal Read in quic.ts outside the class.
   */
  appendCrypto(bytes: u8[], length: i32): void {
    for (let k: i32 = 0; k < length && k < toI32(bytes.length); k += 1) {
      const at: i32 = this.cryptoOutLength
      if (at >= 0 && at < toI32(this.cryptoOut.length)) {
        this.cryptoOut[at] = bytes[k]
        this.cryptoOutLength = at + 1
      } else {
        // `cryptoOutLength` never passes the array's length, so here it equals it and the push is byte `at`.
        this.cryptoOut.push(bytes[k])
        this.cryptoOutLength = toI32(this.cryptoOut.length)
      }
    }
  }

  /**
   * Key slot `k` of this space: in the Initial and Handshake spaces 0 holds
   * the read keys and 1 the write keys; in Application Data 0 and 1 hold
   * the read keys' generations and 2 and 3 the write keys'.
   *
   * @param k The slot index, 0 to 1 in the Initial and Handshake spaces and 0 to 3 in Application Data.
   * @returns The slot itself, borrowed from the space and reused across keys; slot 0 for a `k` out of range.
   */
  keySlot(k: i32): QuicKeysSlot {
    const slots: QuicKeysSlot[] = this.keySlots
    if (k >= 0 && k < toI32(slots.length)) {
      return slots[k]
    }
    return this.firstKeySlot
  }

  /**
   * Zeroes every key this space's slots hold, the AES schedules included.
   * @internal Read in quic.ts outside the class.
   */
  wipeKeySlots(): void {
    for (const slot of this.keySlots) {
      slot.wipe()
    }
  }

  /**
   * The number of STREAM chunks row `row` holds, or 0.
   * @internal Read in quic.ts outside the class.
   */
  streamCount(row: i32): i32 {
    return row >= 0 && row < toI32(this.sentStreamCount.length) ? this.sentStreamCount[row] : 0
  }

  /**
   * The number of control frames row `row` holds, or 0.
   * @internal Read in quic.ts outside the class.
   */
  controlCount(row: i32): i32 {
    return row >= 0 && row < toI32(this.sentControlCount.length) ? this.sentControlCount[row] : 0
  }

  /**
   * The CRYPTO frame's length in row `row`, or 0.
   * @internal Read in quic.ts outside the class.
   */
  cryptoLength(row: i32): i32 {
    return row >= 0 && row < toI32(this.sentCryptoLength.length) ? this.sentCryptoLength[row] : 0
  }

  /**
   * The CRYPTO frame's offset in row `row`, or 0.
   * @internal Read in quic.ts outside the class.
   */
  cryptoOffset(row: i32): i64 {
    return row >= 0 && row < toI32(this.sentCryptoOffset.length) ? this.sentCryptoOffset[row] : 0
  }

  /**
   * The `QUIC_CONN_SENT_*` bits of row `row`.
   * @internal Read in quic.ts outside the class.
   */
  flags(row: i32): i32 {
    return row >= 0 && row < toI32(this.sentFlags.length) ? toI32(this.sentFlags[row]) : 0
  }

  /**
   * Empties the staging row, for the next packet.
   * @internal Read in quic.ts outside the class.
   */
  clearStaged(): void {
    this.stagedEliciting = false
    this.setCrypto(this.staging, QUIC_CONN_NONE, QUIC_CONN_FROM)
    this.setFlags(this.staging, QUIC_CONN_FROM)
    this.setCounts(this.staging, QUIC_CONN_FROM, QUIC_CONN_FROM)
  }

  /** Sets row `row`'s CRYPTO frame. */
  private setCrypto(row: i32, offset: i64, length: i32): void {
    if (row >= 0 && row < toI32(this.sentCryptoOffset.length) && row < toI32(this.sentCryptoLength.length)) {
      this.sentCryptoOffset[row] = offset
      this.sentCryptoLength[row] = length
    }
  }

  /**
   * Sets row `row`'s bits.
   * @internal Read in quic.ts outside the class.
   */
  setFlags(row: i32, flags: i32): void {
    if (row >= 0 && row < toI32(this.sentFlags.length)) {
      this.sentFlags[row] = toU8(flags)
    }
  }

  /** Sets how many STREAM chunks and control frames row `row` holds. */
  private setCounts(row: i32, streams: i32, control: i32): void {
    if (row >= 0 && row < toI32(this.sentStreamCount.length) && row < toI32(this.sentControlCount.length)) {
      this.sentStreamCount[row] = streams
      this.sentControlCount[row] = control
    }
  }

  /** Sets STREAM chunk `j` of row `row`. */
  private setChunk(row: i32, j: i32, id: i64, offset: i64, length: i32, fin: boolean): void {
    const at: i32 = quicConnCell(row, j, QUIC_CONN_PACKET_STREAMS, toI32(this.sentStreamId.length))
    if (
      at >= 0 &&
      at < toI32(this.sentStreamId.length) &&
      at < toI32(this.sentStreamOffset.length) &&
      at < toI32(this.sentStreamLength.length) &&
      at < toI32(this.sentStreamFin.length)
    ) {
      this.sentStreamId[at] = id
      this.sentStreamOffset[at] = offset
      this.sentStreamLength[at] = length
      this.sentStreamFin[at] = toU8(fin ? 1 : 0)
    }
  }

  /** Sets control frame `j` of row `row`. */
  private setControl(row: i32, j: i32, kind: i32, value: i64): void {
    const at: i32 = quicConnCell(row, j, QUIC_CONN_PACKET_CONTROL, toI32(this.sentControlKind.length))
    if (at >= 0 && at < toI32(this.sentControlKind.length) && at < toI32(this.sentControlValue.length)) {
      this.sentControlKind[at] = toU8(kind)
      this.sentControlValue[at] = value
    }
  }

  /**
   * Stages a CRYPTO frame at `offset`, `length` bytes, in the packet being built.
   * @internal Read in quic.ts outside the class.
   */
  stageCrypto(offset: i64, length: i32): void {
    this.setCrypto(this.staging, offset, length)
    this.stagedEliciting = true
  }

  /**
   * Stages a STREAM chunk in the packet being built; the caller keeps under `QUIC_CONN_PACKET_STREAMS`.
   * @internal Read in quic.ts outside the class.
   */
  stageChunk(id: i64, offset: i64, length: i32, fin: boolean): void {
    const streams: i32 = this.streamCount(this.staging)
    if (streams < 0 || streams >= QUIC_CONN_PACKET_STREAMS) {
      // Never taken: the caller keeps under `QUIC_CONN_PACKET_STREAMS`, and a count is never negative.
      return
    }
    this.setChunk(this.staging, streams, id, offset, length, fin)
    this.setCounts(this.staging, streams + 1, this.controlCount(this.staging))
    this.stagedEliciting = true
  }

  /**
   * Stages a control frame in the packet being built; the caller keeps under `QUIC_CONN_PACKET_CONTROL`.
   * @internal Read in quic.ts outside the class.
   */
  stageControl(kind: i32, value: i64): void {
    const control: i32 = this.controlCount(this.staging)
    if (control < 0 || control >= QUIC_CONN_PACKET_CONTROL) {
      // Never taken: the caller keeps under `QUIC_CONN_PACKET_CONTROL`, and a count is never negative.
      return
    }
    this.setControl(this.staging, control, kind, value)
    this.setCounts(this.staging, this.streamCount(this.staging), control + 1)
    this.stagedEliciting = true
  }

  /**
   * Copies the staging row to row `row`, the slot of the packet just sealed.
   * @internal Read in quic.ts outside the class.
   */
  commitStaged(row: i32): void {
    const from: i32 = this.staging
    this.setCrypto(row, this.cryptoOffset(from), this.cryptoLength(from))
    this.setFlags(row, this.flags(from))
    const streams: i32 = this.streamCount(from)
    const control: i32 = this.controlCount(from)
    this.setCounts(row, streams, control)
    for (let j: i32 = 0; j < streams; j += 1) {
      const at: i32 = quicConnCell(from, j, QUIC_CONN_PACKET_STREAMS, toI32(this.sentStreamId.length))
      if (
        at >= 0 &&
        at < toI32(this.sentStreamId.length) &&
        at < toI32(this.sentStreamOffset.length) &&
        at < toI32(this.sentStreamLength.length) &&
        at < toI32(this.sentStreamFin.length)
      ) {
        this.setChunk(
          row,
          j,
          this.sentStreamId[at],
          this.sentStreamOffset[at],
          this.sentStreamLength[at],
          toI32(this.sentStreamFin[at]) !== 0
        )
      }
    }
    for (let j: i32 = 0; j < control; j += 1) {
      const at: i32 = quicConnCell(from, j, QUIC_CONN_PACKET_CONTROL, toI32(this.sentControlKind.length))
      if (at >= 0 && at < toI32(this.sentControlKind.length) && at < toI32(this.sentControlValue.length)) {
        this.setControl(row, j, toI32(this.sentControlKind[at]), this.sentControlValue[at])
      }
    }
  }

  /**
   * Queues CRYPTO bytes `[offset, offset + length)` to be sent again, merged with what is queued already.
   * @internal Read in quic.ts outside the class.
   */
  resendCrypto(offset: i64, length: i32): void {
    if (length <= 0 || this.discarded) {
      return
    }
    if (offset < 0) {
      // Never taken: a CRYPTO offset is a varint.
      return
    }
    // `offset` is a varint, below 2^62, and `length` an `i32`, so the sum is exact.
    const end: i64 = quicConnSum(offset, toI64(length))
    if (this.cryptoResendLow < 0) {
      this.cryptoResendLow = offset
      this.cryptoResendHigh = end
      return
    }
    if (offset < this.cryptoResendLow) {
      this.cryptoResendLow = offset
    }
    if (end > this.cryptoResendHigh) {
      this.cryptoResendHigh = end
    }
  }

  /**
   * How many CRYPTO bytes are waiting to be sent.
   * @internal Read in quic.ts outside the class.
   */
  cryptoUnsent(): i32 {
    const length: i32 = this.cryptoOutLength
    const head: i32 = this.cryptoOutHead
    if (length < 0 || head < 0) {
      // Never taken: both count bytes from the stream's start.
      return 0
    }
    return toI32(toI64(length) - toI64(head))
  }
}

/**
 * Index of entry `j` of row `row` in a table of `per` entries a row and `length` entries in all,
 * or -1 when the entry is not in the table.
 */
const quicConnCell = (row: i32, j: i32, per: i32, length: i32): i32 => {
  if (row < 0 || j < 0 || j >= per || length <= 0) {
    return -1
  }
  const at: i64 = toI64(row) * toI64(per) + toI64(j)
  return at < toI64(length) ? toI32(at) : -1
}

/** The bytes `bytes[from .. from + length)`, copied into an array of exactly that size. */
const quicConnSlice = (bytes: u8[], from: i32, length: u16): u8[] => {
  const out: u8[] = new Array<u8>(length)
  const n: i32 = toI32(out.length)
  for (let k: i32 = 0; k < n; k += 1) {
    const wide: i64 = toI64(from) + toI64(k)
    const at: i32 = wide >= 0 && wide < toI64(bytes.length) ? toI32(wide) : -1
    if (at >= 0 && at < toI32(bytes.length)) {
      out[k] = bytes[at]
    }
  }
  return out
}

/** The packet-protection AEAD that goes with a TLS 1.3 suite (RFC 9001 §5.3). */
const quicConnAead = (suite: i32): i32 => {
  if (suite === TLS_AES_256_GCM_SHA384) {
    return QUIC_AEAD_AES_256_GCM
  }
  if (suite === TLS_CHACHA20_POLY1305_SHA256) {
    return QUIC_AEAD_CHACHA20_POLY1305
  }
  return QUIC_AEAD_AES_128_GCM
}

/** Empties a ring of skipped packet numbers. */
const quicConnForgetSkips = (skipped: i64[]): void => {
  for (let k: i32 = 0; k < toI32(skipped.length); k += 1) {
    skipped[k] = -1
  }
}

/** Wipes a level's key, IV and header-protection key; `QuicKeysSlot.wipe` takes the header-protection schedule. */
const quicConnWipeKeys = (keys: QuicKeys | null): void => {
  quicConnWipePacketKey(keys)
  if (keys !== null) {
    secureZero(keys.hp)
  }
}

/**
 * Wipes a key generation's packet key, IV and the packet key's AES schedule,
 * which a key update replaced. The header-protection key and its schedule are
 * left alone: every generation shares them (RFC 9001 §6), so they go only
 * when the level does.
 */
const quicConnWipePacketKey = (keys: QuicKeys | null): void => {
  if (keys !== null) {
    secureZero(keys.key)
    secureZero(keys.iv)
    const packetAes: AesKey | null = keys.packetAes
    if (packetAes !== null) {
      aesKeyWipe(packetAes)
    }
  }
}

/**
 * The stateless reset token for the connection ID `cid` (RFC 9000 §10.3.2):
 * the first 16 bytes of HMAC-SHA256 under the server's static `key`. A
 * connection hands it to the client with each ID it issues, and
 * `nish/net/quic-listener` derives the same token from a packet's ID alone
 * once the connection is gone, which is what lets a server that lost its
 * state end the connection.
 *
 * @param key The server's static reset key, `QUIC_CONN_STATIC_KEY_SIZE` bytes
 *   (`QuicServerConfig.statelessResetKey`).
 * @param cid The connection ID the token is for, all of its bytes.
 * @returns A fresh 16-byte token (`QUIC_RESET_TOKEN_SIZE`); the full MAC it was cut from is wiped.
 */
export const quicStatelessResetToken = (key: u8[], cid: u8[]): u8[] => {
  const mac: u8[] = hmacSha256(key, cid)
  const token: u8[] = quicConnSlice(mac, 0, toU16(QUIC_RESET_TOKEN_SIZE))
  secureZero(mac)
  return token
}

/**
 * `quicStatelessResetToken` of the ID `cid[at .. at + length)` into
 * `out[outAt ..]`, computed in a connection's own HMAC scratch inside an
 * arena block, so issuing an ID keeps nothing (QUIC-3). The scratch and the
 * full MAC are wiped before it returns.
 *
 * @param mac The connection's HMAC-SHA256 scratch, wiped on return.
 * @param key The server's static reset key, `QUIC_CONN_STATIC_KEY_SIZE` bytes.
 * @param cid The array holding the connection ID.
 * @param at Where the ID starts in `cid`.
 * @param length The ID's length in bytes, at most 20: the caller's to keep, as nothing checks it.
 * @param out Where the 16-byte token goes; bytes that would fall past its end are not written.
 * @param outAt Where in `out` the token starts.
 * @returns `true` once the token is written; `false`, writing nothing, when
 *   `cid[at .. at + length)` lies outside `cid`.
 */
export const quicConnResetTokenInto = (
  mac: HmacSha256Scratch,
  key: u8[],
  cid: u8[],
  at: i32,
  length: i32,
  out: u8[],
  outAt: i32
): boolean => {
  using _scope = arena()
  const tag: u8[] = new Array<u8>(32)
  if (
    !mac.begin(key, QUIC_CONN_FROM, toI32(key.length)) ||
    !mac.update(cid, at, length) ||
    !mac.finishInto(tag, QUIC_CONN_FROM)
  ) {
    mac.wipe()
    return false
  }
  for (let k: i32 = 0; k < QUIC_RESET_TOKEN_SIZE && k < toI32(tag.length); k += 1) {
    const i: i32 = quicConnAt(outAt, k, toI32(out.length))
    if (i < 0 || i >= toI32(out.length)) {
      break
    }
    out[i] = tag[k]
  }
  secureZero(tag)
  mac.wipe()
  return true
}

/** `base + k` when it indexes an array of `length` elements, else -1; the sum is taken in `i64`, so it cannot overflow. */
const quicConnAt = (base: i32, k: i32, length: i32): i32 => {
  const at: i64 = toI64(base) + toI64(k)
  return at >= 0 && at < toI64(length) ? toI32(at) : -1
}

/**
 * A new array of `count` zero bytes: none for a count of 0 or less, or for
 * one past an `i32`, which no array can hold. One allocation, its length
 * proven by the guards.
 */
const quicConnBytes = (count: i64): u8[] => {
  if (count <= 0 || count > 2147483647) {
    return []
  }
  const n: i32 = toI32(count)
  if (n <= 0) {
    return []
  }
  return new Array<u8>(n)
}

/**
 * `a + b`, stopping at the largest or smallest `i64` instead of wrapping. Its
 * callers add a span to a time in milliseconds or a datagram's size to a byte
 * count, which are never near either end, so the sum is exact on every path a
 * connection takes. The add is a `wrappingAdd` because the wrap is how an
 * overflow is seen, as a sign the operands did not have; the answer is then
 * the cap, never the wrapped value.
 */
const quicConnSum = (a: i64, b: i64): i64 => {
  const sum: i64 = wrappingAdd(a, b)
  if (a >= 0 && b >= 0 && sum < 0) {
    return toI64(-1) >>> toI64(1)
  }
  if (a < 0 && b < 0 && sum >= 0) {
    return toI64(toU64(1) << toU64(63))
  }
  return sum
}

/**
 * Where entry `index` of a ring of `entries` entries, each
 * `QUIC_PATH_DATA_SIZE` bytes, starts: `(index % entries) *
 * QUIC_PATH_DATA_SIZE`. A negative index or an empty ring, which no caller
 * passes, answers -1.
 */
const quicConnRingAt = (index: i64, entries: i32): i32 => {
  if (index < 0) {
    return -1
  }
  const n: i64 = toI64(entries)
  if (n <= 0) {
    return -1
  }
  return toI32(toI64(toI32(index % n)) * toI64(QUIC_PATH_DATA_SIZE))
}

/**
 * `received * 3 - sent`, what the anti-amplification limit (RFC 9000 §8.1)
 * leaves a path, each step held at the ends of `i64` by `quicConnSum`. Byte
 * counts are never near those ends, so the answer is exact on every path a
 * connection takes; a `sent` below 0, which no count holds, subtracts nothing.
 */
const quicConnThrice = (received: i64, sent: i64): i64 => {
  const tripled: i64 = quicConnSum(quicConnSum(received, received), received)
  return sent > 0 ? quicConnSum(tripled, 0 - sent) : tripled
}

/** Puts `from[at .. at + length)` in `to`, emptied first, in the room `to` already has. */
const quicConnRefill = (to: u8[], from: u8[], at: i32, length: i32): void => {
  while (to.length > 0) {
    to.pop()
  }
  for (let k: i32 = 0; k < length; k += 1) {
    const i: i32 = quicConnAt(at, k, toI32(from.length))
    if (i < 0 || i >= toI32(from.length)) {
      break
    }
    to.push(from[i])
  }
}

/** Copies `length` bytes from `from[fromAt]` to `to[toAt]`, as far as both arrays reach. */
const quicConnCopyAt = (to: u8[], toAt: i32, from: u8[], fromAt: i32, length: i32): void => {
  for (let k: i32 = 0; k < length; k += 1) {
    const i: i32 = quicConnAt(toAt, k, toI32(to.length))
    const j: i32 = quicConnAt(fromAt, k, toI32(from.length))
    if (i >= 0 && i < toI32(to.length) && j >= 0 && j < toI32(from.length)) {
      to[i] = from[j]
    }
  }
}

/** Sets every byte of `bytes` to 0. */
const quicConnZeroAt = (bytes: u8[]): void => {
  for (let k: i32 = 0; k < toI32(bytes.length); k += 1) {
    bytes[k] = 0
  }
}

/** Whether `a` and `b` hold the same `nish:net` address; `portOnly` compares the sixteen address bytes alone. */
const quicConnSameAddress = (a: u8[], b: u8[], portOnly: boolean): boolean => {
  const n: i32 = portOnly ? QUIC_CONN_ADDRESS_SIZE - 2 : QUIC_CONN_ADDRESS_SIZE
  if (toI32(a.length) < n || toI32(b.length) < n) {
    return false
  }
  let same: boolean = true
  for (let k: i32 = 0; k < n && k < toI32(a.length) && k < toI32(b.length); k += 1) {
    same = same && a[k] === b[k]
  }
  return same
}

/** Whether a frame of `type` is a probing frame (RFC 9000 §9.1), which a packet may carry without moving the connection. */
const quicConnProbing = (type: i32): boolean =>
  type === QUIC_FRAME_PATH_CHALLENGE ||
  type === QUIC_FRAME_PATH_RESPONSE ||
  type === QUIC_FRAME_NEW_CONNECTION_ID ||
  type === QUIC_FRAME_PADDING

/** Zeroes the bytes a `Secret` field holds, for `exposeWith` to run outside the connection's `wipe()`; answers `answer`. */
const quicConnZeroHeld = (held: u8[], answer: i32): i32 => {
  wipe(held)
  return answer
}

/** Copies the TLS server's entropy, `entropy[32 .. 96)` (its x25519 key, then its ML-KEM-768 randomness), into the held bytes, for `exposeWith`; answers 0. */
const quicConnEphemeralIn = (held: u8[], entropy: u8[]): i32 => {
  quicCidCopy(held, entropy, 32, TLS_SERVER_EPHEMERAL_SIZE)
  return 0
}

/** Writes the worker byte (`quicWorkerByte`) into `cid[0]`, when the configuration names a worker. */
const quicWorkerMark = (config: QuicServerConfig, cid: u8[]): void => {
  const k: i32 = quicWorkerByte(config)
  if (k >= 0 && toI32(cid.length) > 0) {
    cid[0] = toU8(k)
  }
}

/**
 * Whether the configuration's limits are ones this module can honour: a
 * `QuicConnection` made under one it cannot closes with INTERNAL_ERROR before
 * it reads anything, and gets no stream or datagram buffers.
 * @param config The server configuration a connection would be made under.
 * @returns Whether a `QuicConnection` under `config` can run.
 */
export const quicConnConfigFits = (config: QuicServerConfig): boolean => {
  const data: i64 = config.maxStreamData
  const bidi: i64 = config.maxStreamsBidi
  const uni: i64 = config.maxStreamsUni
  const local: i64 = config.localStreams
  if (
    data < 1 ||
    data > QUIC_CONN_MAX_STREAM_DATA ||
    bidi < 0 ||
    bidi > QUIC_CONN_MAX_STREAMS ||
    uni < 0 ||
    uni > QUIC_CONN_MAX_STREAMS ||
    local < 0 ||
    local > QUIC_CONN_MAX_STREAMS
  ) {
    return false
  }
  // At most 3 * 1024 streams of 2^20 bytes each, twice over: below 2^33, so nothing here overflows.
  // Taken in `u64` as the prover does not carry the bounds above into the product.
  const buffers: u64 = (toU64(bidi) + toU64(uni) + toU64(local)) * toU64(data) * 2
  if (buffers > toU64(QUIC_CONN_MAX_STREAM_BUFFERS)) {
    return false
  }
  return (
    config.maxDatagramFrameSize >= 0 &&
    config.maxDatagramFrameSize <= QUIC_CONN_MAX_DATAGRAM_FRAME &&
    config.maxData >= 0 &&
    config.maxData <= QUIC_MAX_VARINT &&
    config.maxIdleTimeout >= 0 &&
    config.maxIdleTimeout <= QUIC_MAX_VARINT &&
    config.activeConnectionIdLimit >= 2 &&
    config.activeConnectionIdLimit <= 8 &&
    (config.congestion === QUIC_RECOVERY_NEWRENO || config.congestion === QUIC_RECOVERY_CUBIC) &&
    toI32(config.statelessResetKey.length) === QUIC_CONN_STATIC_KEY_SIZE
  )
}

/**
 * One server connection, which is also a reusable slot. Make one, hand it
 * every datagram the client sends with `receiveWindow` (or `receive`), sign
 * when `signatureInput()` asks, send what `takeDatagramInto()` writes until
 * it answers 0, and use streams and datagrams once `state` is
 * `QUIC_STATE_CONNECTED`. Once it has closed, `reset` makes it a new
 * connection for the next client, with its buffers kept.
 *
 * The fields are readable: `state`, `error` (the transport error or
 * application code the connection closed with), `dropped`, `alpn` and
 * `serverName` once the handshake has read them, `peerParameters`, `streams`
 * (the stream table), and `cids`, the connection-ID table, which a server
 * that runs many connections routes datagrams by (`ownsConnectionId`).
 */
export class QuicConnection {
  private config: QuicServerConfig
  /** The error code the connection closed with: a transport error, `0x100 + alert`, or the application's code. */
  error: i64 = 0
  /** For a transport error: the type of the frame that caused it, or 0. */
  private errorFrameType: i64 = 0
  private serverRandom: u8[]
  /** The TLS server's entropy `begin` takes (the x25519 key, then the ML-KEM-768 randomness), until the handshake hands it to `TlsServer`. */
  readonly ephemeral: Secret<u8[]>
  /** The 32-byte HMAC key, taken from the entropy, that each new local connection ID is derived from; `release` wipes it. */
  cidSeed: u8[]
  /**
   * The DCID of the client's first Initial, which the Initial keys come from: its first `originalDcidLength` bytes.
   * @internal Read by http3-server.ts.
   */
  originalDcid: u8[]
  /** The SCID of the client's first Initial: where long-header packets go, and what its transport parameters must name. */
  private peerScid: u8[]
  /** The server's first connection ID, the SCID of every long-header packet it sends. */
  private localScid: u8[]
  /** The `TlsServer` running this connection's handshake: null until the client's first Initial has opened, and again after `reset`. */
  tls: TlsServer | null = null
  /** The slot's `TlsServer`, made by its first handshake and `restart`ed by every one after (QUIC-3). */
  tlsSlot: TlsServer | null = null
  /** Its configuration, made once: the parameters it carries are `localEncoded`, rewritten for each connection. */
  private tlsConfig: TlsServerConfig
  /** The server's transport parameters, set for each connection, and their encoding. */
  localParameters: QuicTransportParameters
  /** `localParameters` encoded for the TLS extension the server sends. */
  localEncoded: u8[]
  /** The client's transport parameters, parsed into the slot's own object. */
  private parsedParameters: QuicTransportParameters
  /** Where every key derivation and HMAC of the connection runs. */
  private kdf: HkdfScratch
  /** The Initial secrets of RFC 9001 §5.2, the client's and the server's. */
  initialClient: u8[]
  /** The server's Initial secret (RFC 9001 §5.2); see `initialClient`. */
  initialServer: u8[]
  /**
   * The 1-RTT traffic secrets (RFC 9001 §6.1), one set of SHA-256's length
   * and one of SHA-384's, the one the suite's hash picks in use: the
   * current read secret, the next generation's, and the current write
   * secret, which a key update ratchets in place. The write side keeps no
   * next secret, because the server derives its next write keys only when
   * it moves to them.
   */
  readonly readSecret256: Secret<u8[]>
  /** The next generation's 1-RTT read secret under SHA-256, 32 bytes; see `readSecret256`. */
  readonly nextReadSecret256: Secret<u8[]>
  /** The current 1-RTT write secret under SHA-256, 32 bytes; see `readSecret256`. */
  readonly writeSecret256: Secret<u8[]>
  /** The current 1-RTT read secret under SHA-384, 48 bytes; see `readSecret256`. */
  readonly readSecret384: Secret<u8[]>
  /** The next generation's 1-RTT read secret under SHA-384, 48 bytes; see `readSecret256`. */
  readonly nextReadSecret384: Secret<u8[]>
  /** The current 1-RTT write secret under SHA-384, 48 bytes; see `readSecret256`. */
  readonly writeSecret384: Secret<u8[]>
  /** A connection ID being issued and its stateless reset token, before the table copies them. */
  private cidScratch: u8[]
  private tokenScratch: u8[]
  /** The Initial packet number space: its keys, packet numbers and acknowledgements (RFC 9000 §12.3). */
  initial: QuicConnSpace
  /** The Handshake packet number space. */
  handshake: QuicConnSpace
  /** The Application Data packet number space, which holds the 1-RTT keys. */
  application: QuicConnSpace
  /** The connection IDs of both sides and their stateless reset tokens (`nish/net/quic-conn-cid`). */
  cids: QuicCidTable
  /** Loss detection, the RTT estimate, the congestion window and the pacer (RFC 9002). */
  recovery: QuicRecovery
  /** The client's transport parameters, once the handshake has checked them; until then, every default. */
  peerParameters: QuicTransportParameters
  /** The defaults `peerParameters` starts from, made once and set back by `reset`. */
  private defaultParameters: QuicTransportParameters
  /** Bytes received and sent, for the anti-amplification limit (RFC 9000 §8.1). */
  bytesReceived: i64 = 0
  /** Bytes sent, which may not pass three times `bytesReceived` before the address is validated. */
  bytesSent: i64 = 0
  /** The ALPN protocol the handshake chose. */
  alpn: string = ""
  /** The client's `server_name` the handshake read, or empty when it sent none. */
  serverName: string = ""
  /** The streams, both ways (`nish/net/quic-stream`). */
  streams: QuicStreams
  /** DATAGRAM payloads waiting to be sent, and those the client sent waiting to be read. */
  datagramsOut: QuicDatagramQueue
  /** DATAGRAM payloads the client sent, waiting to be read; its `dropped` counts those that found it full. */
  datagramsIn: QuicDatagramQueue
  /** The CRYPTO bytes the client sent, put back in order. */
  private cryptoIn: QuicConnReassembly
  /** PATH_CHALLENGE data to answer: a ring of four, eight bytes each, `pathCount` from `pathHead`. */
  private pathData: u8[]
  /**
   * The client's address (RFC 9000 §9), each in `nish:net`'s 18-byte form,
   * for a carrier that passes one to `receiveWindowFrom`: `pathCurrent` is
   * where this connection's datagrams go now (`sendAddress`), and
   * `pathValidated` the last address the client proved it receives at — the
   * handshake's, or one a PATH_RESPONSE answered. `pathArrival` is the
   * datagram being read's. Made once and overwritten in place.
   */
  private pathCurrent: u8[]
  /**
   * The last address the client proved it receives at, in `nish:net`'s
   * 18-byte form (RFC 9000 §9): the handshake's, or one a PATH_RESPONSE answered.
   */
  pathValidated: u8[]
  private pathArrival: u8[]
  /**
   * A PATH_CHALLENGE that came from another address in a datagram that
   * moved nothing (§9.1): answered there by `takeProbeInto`, from
   * `probeData`, within `probeBudget` bytes, three times what came from
   * `probeAddress` (§8.1). Only the latest such challenge is kept. A
   * response owed on `pathCurrent` when the connection moves goes back
   * the same way (`sendResponsesBack`).
   */
  probeAddress: u8[]
  private probeData: u8[]
  /**
   * The last `QUIC_CONN_CHALLENGES` PATH_CHALLENGE data sent on the path
   * being validated, eight bytes each, `challengeCount` of them, the latest
   * at `(challengesDrawn - 1) % QUIC_CONN_CHALLENGES`: each drawn from the
   * ID seed's HMAC under `QUIC_CONN_CHALLENGE_SEQUENCE`, so unguessable.
   */
  private challengeData: u8[]
  /** Bytes received from and sent to the path being validated, for its own 3x limit (§9.3, §8.1). */
  pathReceived: i64 = 0
  /** Bytes sent to the path being validated, at most three times `pathReceived`. */
  pathSent: i64 = 0
  private probeBudget: i64 = 0
  /** When the PATH_CHALLENGE goes again with fresh data, and when validation gives up (§8.2.4); -1 when not validating. */
  challengeResendAt: i64 = -1
  /** When path validation gives up, in milliseconds, or -1 when not validating. */
  challengeUntil: i64 = -1
  /** How many PATH_CHALLENGE data have been drawn over the connection; see `challengeData`. */
  challengesDrawn: i64 = 0
  /**
   * The Application Data space's largest acknowledged packet number when
   * the last early probe was asked for (`earlyProbeAt`), so one goes per
   * acknowledgment that moves it; -2 before any.
   */
  earlyProbeAcked: i64 = -2
  private frame: QuicFrame
  /** The header and the packet numbers of the packet being read, reused for every one. */
  private header: QuicHeader
  private packet: QuicPacket
  /** For a connection `acceptRetry` set up: the DCID of the client's Initial before the Retry, and the Retry's SCID. */
  private retryOriginalDcid: u8[]
  private retryScid: u8[]
  /** An empty array, which a cleared secret or ID is set to. */
  private none: u8[]
  /** The latest time the caller gave, in milliseconds; time never runs backwards here. */
  now: i64 = 0
  /** When the idle timer last restarted (RFC 9000 §10.1), or -1 before the first packet. */
  private idleSince: i64 = -1
  /**
   * The other read keys of the Application Data space (RFC 9001 §6.3):
   * the next generation's while `otherIsNext`, and for a probe timeout
   * after an update the previous one's, for reordered packets (§6.5).
   */
  otherReadKeys: QuicKeys | null = null
  /** The lowest and highest packet numbers opened with the current read keys, or -1. */
  private readPhaseLowest: i64 = -1
  private readPhaseHighest: i64 = -1
  /** The first packet number sent with the current write keys. */
  private writePhaseFirst: i64 = 0
  /** When the previous read keys go and the next are derived, or -1. */
  private keyRetainUntil: i64 = -1
  /**
   * When a closed connection's closing or draining period ends (RFC 9000
   * §10.2), and `runClocks` wipes every key it kept for it, or -1: before
   * the close, while a close this side owes has not gone out, and once the
   * keys are wiped.
   */
  private closingUntil: i64 = -1
  /** The packet number of a client key update read but not applied yet, or -1. */
  private phasePending: i64 = -1
  /** The largest DATAGRAM frame the client takes (its `max_datagram_frame_size`), 0 for none. */
  private peerMaxDatagramFrame: i64 = 0
  /**
   * The AEAD limits this connection keeps (RFC 9001 §6.6): packets one 1-RTT
   * write key seals, and packets that fail to authenticate over the
   * connection. `afterTls` sets them from the suite when the 1-RTT keys
   * arrive; until then they are AES-GCM's. They are fields so that a test can
   * lower them after the handshake; nothing else should set them.
   */
  confidentialityLimit: i64 = 8388608
  /**
   * Packets that may fail to authenticate before the connection closes (RFC
   * 9001 §6.6). `afterTls` sets it from the suite; a test may lower it after
   * the handshake.
   */
  integrityLimit: i64 = 4503599627370496
  /** Packets sealed under the current 1-RTT write key, and packets that failed to authenticate, against those limits. */
  sealedUnderKey: i64 = 0
  /** Packets that failed to authenticate over the connection, against `integrityLimit`. */
  authFailures: i64 = 0
  /**
   * The next Application Data packet number skipped (RFC 9000 §21.4), or -1
   * before the 1-RTT keys; a test may set it to force one. `skipped` holds
   * the last `QUIC_CONN_SKIP_RING` skipped, -1 where none, `skipHead` where
   * the next goes, and `skipsDrawn` how many distances were drawn.
   */
  nextSkip: i64 = -1
  private skipped: i64[]
  /** How many skip distances have been drawn; see `nextSkip`. */
  skipsDrawn: i64 = 0
  /** How many of `challengeData`'s slots hold a challenge sent on the path being validated. */
  private challengeCount: i32 = 0
  /** @internal Read by http3-server.ts. */
  originalDcidLength: i32 = 0
  private peerScidLength: i32 = 0
  private pathHead: i32 = 0
  /** How many PATH_CHALLENGE payloads wait to be answered, 0 to 4. */
  pathCount: i32 = 0
  /** Where the connection is in its life: one of the `QUIC_STATE_*` constants. */
  state: i32 = 0
  /** Packets dropped without closing the connection: unparseable, unauthenticated, duplicated, or for keys not held. */
  dropped: i32 = 0
  /** Key updates the client started, against `QUIC_CONN_MAX_KEY_UPDATES`. */
  keyUpdates: i32 = 0
  /** Where the next skipped packet number goes in `skipped`. */
  skipHead: i32 = 0
  /** Which of the Application Data space's two read slots, and two write slots, hold the current keys. */
  appReadSlot: i32 = 0
  /** Which of the Application Data space's two write slots holds the current keys, 0 or 1. */
  appWriteSlot: i32 = 0
  /** Handshake data sent again early, against `QUIC_CONN_EARLY_RESENDS` (RFC 9002 §6.2.3). */
  earlyResends: i32 = 0
  /** The level at which the packet just read showed the client lacks the server's handshake data, or -1. */
  private resendLevel: i32 = -1
  /**
   * ECN (RFC 9000 §13.4): `ecnMarking` is the carrier's to set when it sends
   * this connection's datagrams with the ECN bits of `datagramEcn`, which
   * each `takeDatagramInto` sets for the datagram it wrote: ECT(0) while
   * loss recovery's `ecnCodepoint()` asks for it, 0 otherwise and always
   * while `ecnMarking` is false. Every packet of a marked datagram is counted
   * as marked, and an ACK_ECN's counts are validated against them. `reset`
   * keeps `ecnMarking`, which is the carrier's, and clears the rest.
   */
  datagramEcn: i32 = 0
  /** Whether the carrier sends with the ECN bits of `datagramEcn`; the carrier sets it, and `reset` keeps it. */
  ecnMarking: boolean = false
  /**
   * The ECN bits the next datagram handed to `receive`, `receiveWindow` or
   * `receiveWindowFrom` arrived with (the IP header's two low traffic-class
   * bits: 0 Not-ECT, 1 ECT(1), 2 ECT(0), 3 CE), which the carrier sets before
   * the call and keeps for every coalesced packet of that datagram. Each
   * packet that opens and is not a duplicate adds them to its packet number
   * space's counts (RFC 9000 §13.4.1), which the space's ACKs then carry as
   * an ACK_ECN. A carrier that cannot read the bits leaves it 0, and its
   * ACKs stay plain. `reset` clears it.
   */
  arrivalEcn: i32 = 0
  /** Whether `error` is an application code (CONNECTION_CLOSE 0x1d) rather than a transport error. */
  errorIsApplication: boolean = false
  /** Whether the one CONNECTION_CLOSE this side owes has gone out. */
  private closeSent: boolean = false
  /** Whether the client's address is validated: a Handshake packet from it was processed. */
  addressValidated: boolean = false
  /** Whether the handshake is complete, which for a server is also confirmed (RFC 9001 §4.1.2). */
  handshakeComplete: boolean = false
  private handshakeDonePending: boolean = false
  /**
   * Whether `afterTls` has taken the application traffic secrets out of
   * `TlsServer`. It takes them once: `wipeSecret` leaves them known, so a
   * second take would derive the 1-RTT keys from the zeros it left.
   */
  private applicationTaken: boolean = false
  /** Whether the connection was set up by `acceptRetry`. */
  private retried: boolean = false
  /** Whether an ack-eliciting packet went out since the last packet was received. */
  private elicitingSent: boolean = false
  /** Whether `otherReadKeys` are the next generation's rather than the previous one's. */
  otherIsNext: boolean = false
  /** The Key Phase bit of the current read keys, and of the current write keys. */
  readPhase: boolean = false
  /** The Key Phase bit of the current write keys. */
  writePhase: boolean = false
  /** Whether the packet just read brought CRYPTO bytes for TLS, or retired an ID that wants replacing. */
  private cryptoArrived: boolean = false
  private topUpOwed: boolean = false
  /** Whether `pathCurrent` holds the client's address: the carrier passes addresses, and a first Initial gave one. */
  pathKnown: boolean = false
  /** Whether the datagram being read came from an address other than `pathCurrent`. */
  private arrivalOther: boolean = false
  /** Whether `pathCurrent` is not validated yet: a PATH_CHALLENGE is out on it. */
  pathValidating: boolean = false
  /** Whether a PATH_CHALLENGE is due in the next datagram, and whether the one being built carries a PATH_CHALLENGE or PATH_RESPONSE. */
  private challengeOwed: boolean = false
  private pathFrameStaged: boolean = false
  /** Whether a PATH_RESPONSE is owed on `probeAddress`, and whether the datagram being read carried a challenge for it. */
  probeOwed: boolean = false
  private probeStaged: boolean = false
  /** Whether the packet being read carries a non-probing frame (§9.1), and whether a packet of the datagram moves the connection (§9.3). */
  private nonProbing: boolean = false
  private migrateOwed: boolean = false
  /** The packet number of the probe in flight. */
  private pmtuProbePn: i64 = -1
  /**
   * Path MTU discovery (RFC 9000 §14.3, RFC 8899): once the handshake is
   * confirmed and the path validated, the server probes for a datagram
   * larger than 1200 bytes with a PING padded to the size being tried, sent
   * only when nothing else is due, so a probe never holds data back. An
   * acknowledged probe validates its size as `pathMtu`, which every later
   * datagram may then fill; three lost probes of a size end the search below
   * it. A lost probe is no congestion signal (§14.4). Three loss events that
   * each lose a packet larger than 1200 bytes, with none of that size
   * acknowledged between, are taken for a black hole: `pathMtu` falls back
   * to 1200 and the search resumes below the size that stopped getting
   * through. A new address starts again from 1200.
   *
   * `pathMtuLimit` is the carrier's to lower, for an interface whose MTU
   * carries less than `QUIC_CONN_DATAGRAM_MAX`: before the first datagram
   * by setting it, and at any time through `setPathMtuLimit`, which also
   * takes a `pathMtu` above it down to it. The next probe keeps under it,
   * and an acknowledged probe raises `pathMtu` no higher than it. 1200 or
   * less turns discovery off. `reset` keeps it.
   */
  pathMtuLimit: i32 = 1452
  /** The largest datagram validated on the current path: 1200 until a probe is acknowledged. */
  pathMtu: i32 = 1200
  /** Path MTU probes sent. */
  pmtuProbes: i32 = 0
  /** Path MTU probes declared lost. */
  pmtuProbesLost: i32 = 0
  /** Times a black hole sent `pathMtu` back to 1200. */
  pmtuBlackHoles: i32 = 0
  /** The search's validated floor and the largest size not yet ruled out. */
  private pmtuLow: i32 = 0
  private pmtuHigh: i32 = 0
  /** The size the next probe tries, 0 when the search is over, and the size of the probe in flight, 0 for none. */
  private pmtuNext: i32 = 0
  private pmtuProbeSize: i32 = 0
  /** Probes of `pmtuNext` lost so far, and loss events in a row that lost a packet larger than 1200 bytes. */
  private pmtuTries: i32 = 0
  private pmtuSuspect: i32 = 0
  /** Whether the search has its bounds for this path, and whether the packet being sealed is a probe. */
  private pmtuStarted: boolean = false
  private pmtuSealing: boolean = false

  /**
   * A connection under `config`, with `entropy` its `QUIC_CONN_ENTROPY_SIZE`
   * random bytes, which are copied out and then wiped in the caller's array.
   * Every buffer the connection will use is made here, sized by `config`.
   * Entropy of another length, or limits outside what `QuicServerConfig`
   * documents, leave the connection closing with INTERNAL_ERROR before it
   * reads anything; it then sends nothing.
   *
   * @param config The server's limits and keys. The connection keeps a reference and reads it for
   *   its whole life, `reset`s included, so do not change it under a live connection.
   * @param entropy `QUIC_CONN_ENTROPY_SIZE` (136) random bytes for this connection's first peer;
   *   zeroed in place once copied.
   */
  constructor(config: QuicServerConfig, entropy: u8[]) {
    this.config = config
    this.serverRandom = new Array<u8>(32)
    this.ephemeral = secret(new Array<u8>(TLS_SERVER_EPHEMERAL_SIZE))
    this.localScid = new Array<u8>(QUIC_CONN_CID_LENGTH)
    this.cidSeed = new Array<u8>(32)
    this.originalDcid = new Array<u8>(QUIC_MAX_CID_LENGTH)
    this.peerScid = new Array<u8>(QUIC_MAX_CID_LENGTH)
    this.initial = new QuicConnSpace(TLS_LEVEL_INITIAL)
    this.handshake = new QuicConnSpace(TLS_LEVEL_HANDSHAKE)
    this.application = new QuicConnSpace(TLS_LEVEL_APPLICATION)
    this.cids = new QuicCidTable(
      config.activeConnectionIdLimit >= 2 && config.activeConnectionIdLimit <= 8
        ? config.activeConnectionIdLimit
        : 2,
      QUIC_CONN_LOCAL_CIDS
    )
    this.recovery = new QuicRecovery()
    this.recovery.controller =
      config.congestion === QUIC_RECOVERY_CUBIC ? QUIC_RECOVERY_CUBIC : QUIC_RECOVERY_NEWRENO
    this.defaultParameters = new QuicTransportParameters()
    this.peerParameters = this.defaultParameters
    // A configuration that does not fit closes the connection at once (see
    // `begin`), so it gets no stream or datagram buffers at all.
    const fits: boolean = quicConnConfigFits(config)
    const streams: i64 = fits ? config.maxStreamsBidi : QUIC_CONN_NONE
    const uni: i64 = fits ? config.maxStreamsUni : QUIC_CONN_NONE
    const local: i64 = fits ? config.localStreams : QUIC_CONN_NONE
    const buffer: i32 = fits ? toI32(config.maxStreamData) : QUIC_CONN_FROM
    this.streams = new QuicStreams(streams, uni, local, buffer, fits ? config.maxData : QUIC_CONN_NONE)
    // The rings are made only when DATAGRAM frames are offered at all.
    const datagrams: i32 = fits && config.maxDatagramFrameSize > 0 ? QUIC_CONN_DATAGRAM_QUEUE : 0
    this.datagramsOut = new QuicDatagramQueue(datagrams, QUIC_CONN_DATAGRAM_MAX)
    this.datagramsIn = new QuicDatagramQueue(
      datagrams,
      fits ? toI32(config.maxDatagramFrameSize) : QUIC_CONN_FROM
    )
    this.cryptoIn = new QuicConnReassembly(toU16(QUIC_CONN_CRYPTO_WINDOW))
    this.pathData = new Array<u8>(toU16(QUIC_PATH_DATA_SIZE * 4))
    this.pathCurrent = new Array<u8>(QUIC_CONN_ADDRESS_SIZE)
    this.pathValidated = new Array<u8>(QUIC_CONN_ADDRESS_SIZE)
    this.pathArrival = new Array<u8>(QUIC_CONN_ADDRESS_SIZE)
    this.probeAddress = new Array<u8>(QUIC_CONN_ADDRESS_SIZE)
    this.probeData = new Array<u8>(QUIC_PATH_DATA_SIZE)
    this.challengeData = new Array<u8>(toU16(QUIC_PATH_DATA_SIZE * QUIC_CONN_CHALLENGES))
    this.frame = new QuicFrame()
    this.header = new QuicHeader()
    this.packet = new QuicPacket()
    this.none = []
    this.retryOriginalDcid = []
    this.retryScid = []
    this.localParameters = new QuicTransportParameters()
    this.localEncoded = []
    this.parsedParameters = new QuicTransportParameters()
    const extra: u8[] = []
    this.tlsConfig = {
      certificateChain: config.certificateChain,
      alpn: config.alpn,
      quicTransportParameters: this.localEncoded,
      extraExtensions: extra,
      signatureScheme: config.signatureScheme,
      quic: true,
    }
    this.kdf = new HkdfScratch()
    this.initialClient = new Array<u8>(32)
    this.initialServer = new Array<u8>(32)
    this.readSecret256 = secret(new Array<u8>(32))
    this.nextReadSecret256 = secret(new Array<u8>(32))
    this.writeSecret256 = secret(new Array<u8>(32))
    this.readSecret384 = secret(new Array<u8>(48))
    this.nextReadSecret384 = secret(new Array<u8>(48))
    this.writeSecret384 = secret(new Array<u8>(48))
    this.cidScratch = new Array<u8>(QUIC_CONN_CID_LENGTH)
    this.tokenScratch = new Array<u8>(QUIC_RESET_TOKEN_SIZE)
    this.skipped = new Array<i64>(QUIC_CONN_SKIP_RING)
    quicConnForgetSkips(this.skipped)
    this.begin(entropy)
  }

  /**
   * Makes this slot a new connection for the next client, with `entropy`
   * its `QUIC_CONN_ENTROPY_SIZE` fresh random bytes (wiped in the caller's
   * array): every secret of the last connection is wiped first, as
   * `release()` does, and every buffer is kept and emptied. The limits are
   * the constructor's configuration's. A slot reset this way allocates
   * nothing, and neither does the next handshake (QUIC-3 in
   * `docs/security/quic.md`).
   *
   * @param entropy `QUIC_CONN_ENTROPY_SIZE` (136) fresh random bytes for the next peer, never ones
   *   used before; zeroed in place once copied.
   */
  reset(entropy: u8[]): void {
    this.wipeAll()
    this.initial.reset()
    this.handshake.reset()
    this.application.reset()
    this.cids.reset()
    this.recovery.reset()
    this.streams.reset()
    this.datagramsOut.reset()
    this.datagramsIn.reset()
    this.cryptoIn.reset(TLS_LEVEL_INITIAL)
    this.peerParameters = this.defaultParameters
    // The slot keeps its `TlsServer`, wiped by `wipeAll`; the next handshake restarts it.
    this.tls = null
    this.error = 0
    this.errorFrameType = 0
    this.bytesReceived = 0
    this.bytesSent = 0
    this.alpn = ""
    this.serverName = ""
    quicConnRefill(this.retryOriginalDcid, this.none, QUIC_CONN_FROM, QUIC_CONN_FROM)
    quicConnRefill(this.retryScid, this.none, QUIC_CONN_FROM, QUIC_CONN_FROM)
    this.otherReadKeys = null
    this.appReadSlot = 0
    this.appWriteSlot = 0
    this.earlyResends = 0
    this.earlyProbeAcked = -2
    this.resendLevel = -1
    this.now = 0
    this.idleSince = -1
    this.readPhaseLowest = -1
    this.readPhaseHighest = -1
    this.writePhaseFirst = 0
    this.keyRetainUntil = -1
    this.closingUntil = -1
    this.phasePending = -1
    this.peerMaxDatagramFrame = 0
    this.originalDcidLength = 0
    this.peerScidLength = 0
    this.pathHead = 0
    this.pathCount = 0
    this.forgetPath()
    this.state = QUIC_STATE_WAIT_INITIAL
    this.dropped = 0
    this.keyUpdates = 0
    this.confidentialityLimit = QUIC_CONN_CONFIDENTIALITY_LIMIT
    this.integrityLimit = QUIC_CONN_INTEGRITY_LIMIT_GCM
    this.sealedUnderKey = 0
    this.authFailures = 0
    this.datagramEcn = 0
    this.arrivalEcn = 0
    this.nextSkip = -1
    quicConnForgetSkips(this.skipped)
    this.skipsDrawn = 0
    this.skipHead = 0
    this.errorIsApplication = false
    this.closeSent = false
    this.addressValidated = false
    this.handshakeComplete = false
    this.applicationTaken = false
    this.handshakeDonePending = false
    this.retried = false
    this.elicitingSent = false
    this.otherIsNext = false
    this.readPhase = false
    this.writePhase = false
    this.cryptoArrived = false
    this.topUpOwed = false
    this.pmtuProbes = 0
    this.pmtuProbesLost = 0
    this.pmtuBlackHoles = 0
    this.pmtuReset()
    this.begin(entropy)
  }

  /** Takes `entropy` (and wipes it), or closes with INTERNAL_ERROR for entropy or a configuration that does not fit. */
  private begin(entropy: u8[]): void {
    quicCidCopy(this.serverRandom, entropy, 0, 32)
    exposeWith(this.ephemeral, entropy, quicConnEphemeralIn)
    quicCidCopy(this.localScid, entropy, 96, QUIC_CONN_CID_LENGTH)
    quicWorkerMark(this.config, this.localScid)
    quicCidCopy(this.cidSeed, entropy, 104, 32)
    const fits: boolean = toI32(entropy.length) === QUIC_CONN_ENTROPY_SIZE && quicConnConfigFits(this.config)
    secureZero(entropy)
    if (!fits) {
      this.state = QUIC_STATE_CLOSING
      this.error = QUIC_ERROR_INTERNAL
      this.closeSent = true
      this.startClosingPeriod()
    }
  }

  /** Counts a dropped packet; the count stops at the largest `i32` rather than overflow. */
  private drop(): void {
    const n: i32 = this.dropped
    if (n < 2147483647) {
      this.dropped = n + 1
    }
  }

  /**
   * Whether the connection has closed, either way.
   *
   * @returns True once it is closing, draining or timed out; it stays true until `reset`.
   */
  closed(): boolean {
    return (
      this.state === QUIC_STATE_CLOSING ||
      this.state === QUIC_STATE_DRAINING ||
      this.state === QUIC_STATE_TIMED_OUT
    )
  }

  /**
   * Sets up a connection whose client came back with a Retry token that
   * `nish/net/quic-listener` checked (RFC 9000 §8.1.2): `originalDcid` is the
   * DCID of the client's Initial before the Retry, and `retryScid` the
   * Retry's SCID, which the client now sends to. The server's transport
   * parameters then name both (§7.3), and the client's address counts as
   * validated, so the anti-amplification limit does not apply. Call it
   * before the first `receive`; answers whether it took: not once the
   * connection has started, and not for an ID over 20 bytes.
   *
   * @param originalDcid The DCID of the client's first Initial, from the checked Retry token; copied.
   * @param retryScid The SCID the Retry packet carried; copied.
   * @returns True when the connection took the Retry, false (and nothing changed) otherwise.
   */
  acceptRetry(originalDcid: u8[], retryScid: u8[]): boolean {
    if (
      this.state !== QUIC_STATE_WAIT_INITIAL ||
      toI32(originalDcid.length) > QUIC_MAX_CID_LENGTH ||
      toI32(retryScid.length) > QUIC_MAX_CID_LENGTH
    ) {
      return false
    }
    quicConnRefill(this.retryOriginalDcid, originalDcid, QUIC_CONN_FROM, toI32(originalDcid.length))
    quicConnRefill(this.retryScid, retryScid, QUIC_CONN_FROM, toI32(retryScid.length))
    this.retried = true
    return true
  }

  /**
   * Closes the connection with transport error `code`, caused by a frame of `frameType` (0 for none).
   * @internal Read by http3.ts.
   */
  fail(code: i64, frameType: i64): void {
    if (this.closed()) {
      return
    }
    this.state = QUIC_STATE_CLOSING
    this.error = code
    this.errorFrameType = frameType
    this.errorIsApplication = false
  }

  /**
   * Closes the connection from the application, with its own error `code`
   * (CONNECTION_CLOSE 0x1d; RFC 9000 §10.2). The next `takeDatagram` answers
   * the close, and nothing after it. Closing twice, or after the client
   * closed, does nothing.
   *
   * @param code The application's error code, sent in the CONNECTION_CLOSE; keeping it to 0 to 2^62 - 1 is
   *   the caller's, as nothing checks it.
   */
  close(code: i64): void {
    if (this.closed()) {
      return
    }
    this.state = QUIC_STATE_CLOSING
    this.error = code
    this.errorFrameType = 0
    this.errorIsApplication = true
  }

  /**
   * Starts the closing or draining period, three probe timeouts long (RFC
   * 9000 §10.2), once nothing more is owed: when the client's
   * CONNECTION_CLOSE arrives, when `takeCloseInto` sends this side's, or when
   * `begin` closes before anything could be sent. The keys stay through it,
   * as the period's state, and `runClocks` wipes them all at its end, which
   * `deadline()` names, so that a connection nobody `release()`s does not
   * keep them.
   */
  private startClosingPeriod(): void {
    const probe: i64 = this.recovery.probeTimeout()
    this.closingUntil = quicConnSum(this.now, quicConnSum(quicConnSum(probe, probe), probe))
  }

  /** The space of packets of `type`, or `null` for a 0-RTT or Retry packet. */
  private spaceOf(type: i32): QuicConnSpace | null {
    if (type === QUIC_PACKET_INITIAL) {
      return this.initial
    }
    if (type === QUIC_PACKET_HANDSHAKE) {
      return this.handshake
    }
    if (type === QUIC_PACKET_SHORT) {
      return this.application
    }
    return null
  }

  /** The space of TLS level `level`. */
  private spaceAt(level: i32): QuicConnSpace {
    if (level === TLS_LEVEL_INITIAL) {
      return this.initial
    }
    return level === TLS_LEVEL_HANDSHAKE ? this.handshake : this.application
  }

  /**
   * Whether a datagram whose first packet is sent to `dcid` belongs to this
   * connection: one of its active connection IDs, or, until the handshake is
   * done, the DCID of the client's first Initial. A closed connection still
   * answers for its IDs; the caller drops it once it is done with it.
   *
   * @param dcid The destination connection ID of the datagram's first packet, all of its bytes.
   * @returns True when the datagram should be handed to this connection.
   */
  ownsConnectionId(dcid: u8[]): boolean {
    return this.ownsConnectionIdAt(dcid, QUIC_CONN_FROM, toI32(dcid.length))
  }

  /**
   * `ownsConnectionId` of the ID `buf[at .. at + length)`, read in place, so a carrier routes without a copy.
   *
   * @param buf The array holding the ID, usually the received datagram.
   * @param at Where the ID starts in `buf`.
   * @param length The ID's length in bytes.
   * @returns True when the datagram should be handed to this connection.
   */
  ownsConnectionIdAt(buf: u8[], at: i32, length: i32): boolean {
    if (this.cids.ownsLocalAt(buf, at, length)) {
      return true
    }
    return (
      !this.handshakeComplete &&
      this.originalDcidLength > 0 &&
      length === this.originalDcidLength &&
      timingSafeEqualAt(buf, at, this.originalDcid, QUIC_CONN_FROM, length)
    )
  }

  /**
   * `receiveWindow` of a whole datagram.
   *
   * @param datagram The UDP payload, read and never written.
   * @param now The caller's monotonic time in milliseconds.
   * @returns 0, or the transport or application error the connection has closed with.
   */
  receive(datagram: u8[], now: i64): i64 {
    return this.receiveWindow(datagram, QUIC_CONN_FROM, toI32(datagram.length), now)
  }

  /**
   * Takes one datagram from the client, `buf[off .. off + len)`, which
   * arrived at `now` (the caller's monotonic time in milliseconds): every
   * packet in it is opened and its frames acted on, in order. `buf` is read,
   * never written, so a GRO receive buffer is handed over a datagram at a
   * time. Answers 0, or the error the connection closed with — in which case
   * `takeDatagramInto` writes the CONNECTION_CLOSE to send. A packet that
   * cannot be used is dropped and counted (see the module header). Once the
   * connection has closed, or its idle timeout has passed by `now`, every
   * datagram is ignored.
   *
   * @param buf The array holding the datagram; read, never written, and not kept past the call.
   * @param off Where the datagram starts in `buf`.
   * @param len The datagram's length in bytes; a client's first Initial needs at least 1200.
   * @param now The caller's monotonic time in milliseconds.
   * @returns 0, or the error the connection has closed with (also once it was already closed).
   */
  receiveWindow(buf: u8[], off: i32, len: i32, now: i64): i64 {
    return this.receiveWindowFrom(buf, off, len, this.none, now)
  }

  /**
   * `receiveWindow` of a datagram that came from `address`, an 18-byte
   * `nish:net` address: the connection follows the client from one address
   * to another (RFC 9000 §9) — see "Paths" in the module header. An
   * address of any other length is no address, as `receiveWindow` gives.
   *
   * @param buf The array holding the datagram; read, never written, and not kept past the call.
   * @param off Where the datagram starts in `buf`.
   * @param len The datagram's length in bytes; a client's first Initial needs at least 1200.
   * @param address The 18-byte `nish:net` address the datagram came from; copied, not kept.
   * @param now The caller's monotonic time in milliseconds.
   * @returns 0, or the error the connection has closed with (also once it was already closed).
   */
  receiveWindowFrom(buf: u8[], off: i32, len: i32, address: u8[], now: i64): i64 {
    this.runClocks(now)
    if (this.closed()) {
      return this.error
    }
    if (off < 0 || len < 0 || off > toI32(buf.length) - len) {
      this.drop()
      return 0
    }
    // §14.1: a client's first Initial comes in a datagram of at least 1200 bytes.
    if (this.state === QUIC_STATE_WAIT_INITIAL && len < QUIC_CONN_DATAGRAM_SIZE) {
      this.drop()
      return 0
    }
    if (!this.notePath(address)) {
      this.drop()
      return 0
    }
    // The check above leaves `off + len` at most the array's length, so the
    // sum taken in `i64` is exact.
    const end: i32 = toI32(toI64(off) + toI64(len))
    let at: i32 = off
    let counted: boolean = false
    while (at < end) {
      if (quicParseHeaderInto(this.header, buf, at, end, QUIC_CONN_CID_LENGTH) !== QUIC_PACKET_OK) {
        this.drop()
        break
      }
      counted = this.receivePacket(buf, this.header) || counted
      const type: i32 = this.header.type
      const next: i32 = this.header.end
      if (this.closed() || type === QUIC_PACKET_SHORT || next <= at) {
        break
      }
      at = next
    }
    // A datagram counts toward the amplification limit once one of its packets
    // proves it is this connection's (RFC 9000 §8.1).
    if (counted) {
      this.bytesReceived = quicConnSum(this.bytesReceived, toI64(len))
    }
    if (!this.closed()) {
      this.afterPath(counted, len)
    }
    // A challenge staged from another address belongs to this datagram only.
    this.probeStaged = false
    // Loss recovery's timer runs after the datagram, so an acknowledgement
    // it carries settles what it acknowledges before a probe is owed.
    this.runRecoveryTimer()
    this.runEarlyProbe()
    return this.closed() ? this.error : QUIC_ERROR_NO_ERROR
  }

  /**
   * Starts the connection from the client's first Initial, `header`: the
   * original DCID and the client's SCID, and the Initial keys (RFC 9001
   * §5.2). Answers whether it could: the client's DCID must be at least 8
   * bytes (§7.2). The rest of the connection — its first local ID and the
   * `TlsServer` — is made by `establish` once the Initial has opened, so an
   * Initial that does not authenticate costs only its keys.
   */
  private start(buf: u8[], header: QuicHeader): boolean {
    if (
      header.dcidLength < 8 ||
      header.dcidLength > QUIC_MAX_CID_LENGTH ||
      header.scidLength > QUIC_MAX_CID_LENGTH
    ) {
      return false
    }
    const secrets: boolean = quicInitialSecretsInto(
      this.kdf,
      buf,
      header.dcidStart,
      header.dcidLength,
      this.initialClient,
      this.initialServer
    )
    if (!secrets) {
      return false
    }
    this.initial.readKeys = quicKeysInto(
      this.kdf,
      this.initial.keySlot(QUIC_CONN_READ_SLOT),
      QUIC_AEAD_AES_128_GCM,
      this.initialClient
    )
    this.initial.writeKeys = quicKeysInto(
      this.kdf,
      this.initial.keySlot(QUIC_CONN_WRITE_SLOT),
      QUIC_AEAD_AES_128_GCM,
      this.initialServer
    )
    quicCidCopy(this.originalDcid, buf, header.dcidStart, header.dcidLength)
    this.originalDcidLength = header.dcidLength
    quicCidCopy(this.peerScid, buf, header.scidStart, header.scidLength)
    this.peerScidLength = header.scidLength
    this.state = QUIC_STATE_HANDSHAKE
    return true
  }

  /**
   * The rest of `start`, once the first Initial has opened: the first local
   * connection ID, and the slot's `TlsServer` started with transport
   * parameters that name both IDs (RFC 9000 §7.3), the Retry's when
   * `acceptRetry` set one up, and the first ID's stateless reset token
   * (§18.2).
   */
  private establish(): void {
    const none: u8[] = this.none
    const token: u8[] = this.tokenScratch
    quicConnResetTokenInto(
      this.kdf.sha256,
      this.config.statelessResetKey,
      this.localScid,
      QUIC_CONN_FROM,
      QUIC_CONN_CID_LENGTH,
      token,
      QUIC_CONN_FROM
    )
    this.cids.addLocal(this.localScid, token)
    this.cids.addPeerAt(
      QUIC_CONN_NONE,
      QUIC_CONN_NONE,
      this.peerScid,
      QUIC_CONN_FROM,
      this.peerScidLength,
      none,
      QUIC_CONN_FROM,
      false
    )
    // §8.1.2: a Retry token the listener checked has validated the address.
    this.addressValidated = this.retried

    // The parameters, and their encoding, are rewritten in the slot's own
    // arrays, which grow only when a connection needs more than any before.
    const params: QuicTransportParameters = this.localParameters
    if (this.retried) {
      quicConnRefill(
        params.originalDcid,
        this.retryOriginalDcid,
        QUIC_CONN_FROM,
        toI32(this.retryOriginalDcid.length)
      )
    } else {
      quicConnRefill(params.originalDcid, this.originalDcid, QUIC_CONN_FROM, this.originalDcidLength)
    }
    params.hasOriginalDcid = true
    params.initialScid = this.localScid
    params.hasInitialScid = true
    quicConnRefill(params.retryScid, this.retryScid, QUIC_CONN_FROM, toI32(this.retryScid.length))
    params.hasRetryScid = this.retried
    quicConnRefill(params.statelessResetToken, token, QUIC_CONN_FROM, QUIC_RESET_TOKEN_SIZE)
    params.hasStatelessResetToken = true
    secureZero(token)
    params.maxIdleTimeout = this.config.maxIdleTimeout
    params.initialMaxData = this.config.maxData
    params.initialMaxStreamDataBidiRemote = this.config.maxStreamData
    params.initialMaxStreamsBidi = this.config.maxStreamsBidi
    // Each of these is advertised only when the configuration uses it, so a
    // configuration without them sends the parameters it always has.
    params.initialMaxStreamDataBidiLocal = this.config.localStreams > 0 ? this.config.maxStreamData : 0
    params.initialMaxStreamsUni = this.config.maxStreamsUni
    params.initialMaxStreamDataUni = this.config.maxStreamsUni > 0 ? this.config.maxStreamData : 0
    params.maxDatagramFrameSize = this.config.maxDatagramFrameSize
    params.activeConnectionIdLimit = this.config.activeConnectionIdLimit
    // The server never migrates and asks the client not to (§9). A client
    // whose address changes all the same, as a NAT rebinding changes it, is
    // followed with path validation (`migrate`), as §9 allows.
    params.disableActiveMigration = true
    quicEncodeTransportParametersInto(params, this.localEncoded)
    // One `TlsServer` a slot, made by its first handshake (so its flight is
    // sized for these parameters) and restarted, wiped, by each after it.
    // The handshake entropy (the ephemeral key, then the ML-KEM-768
    // randomness) goes from the connection's `Secret` to the server's: a
    // restart takes a plain copy, which it zeroes, made in an arena block;
    // a new server takes zero entropy that ours is copied over.
    // Either way ours is zeroed once it is handed on.
    const tls: TlsServer | null = this.tlsSlot
    if (tls !== null) {
      {
        using _scope = arena()
        tls.restart(this.serverRandom, expose(this.ephemeral, tlsHeldClone))
      }
      this.tls = tls
    } else {
      const made: TlsServer = new TlsServer(
        this.tlsConfig,
        this.serverRandom,
        new Array<u8>(TLS_SERVER_EPHEMERAL_SIZE)
      )
      exposeWith(this.ephemeral, made.ephemeral, tlsHeldCopyOver)
      exposeWith(this.ephemeral, made.mlkemRandom, tlsHeldCopyTailOver)
      this.tlsSlot = made
      this.tls = made
    }
    exposeWith(this.ephemeral, QUIC_CONN_FROM, quicConnZeroHeld)
  }

  /**
   * One packet of a datagram. Answers whether the packet was used: whether it
   * authenticated as this connection's.
   */
  private receivePacket(buf: u8[], header: QuicHeader): boolean {
    const type: i32 = header.type
    const first: boolean = this.state === QUIC_STATE_WAIT_INITIAL
    if (first && (type !== QUIC_PACKET_INITIAL || !this.start(buf, header))) {
      this.drop()
      return false
    }
    const used: boolean = this.openPacket(buf, header, first)
    // A first Initial that does not open leaves nothing behind but its keys:
    // the next datagram is read as a first Initial again.
    if (first && !used) {
      this.unstart()
    }
    return used
  }

  /** Undoes `start`, for a first Initial that turned out not to authenticate. */
  private unstart(): void {
    this.state = QUIC_STATE_WAIT_INITIAL
    this.addressValidated = false
    this.idleSince = -1
    this.initial.reset()
    this.originalDcidLength = 0
    this.peerScidLength = 0
    this.pathKnown = false
  }

  /**
   * Opens one packet of a connection already started, and acts on its frames.
   * The opening and the frames run inside an arena block (`openScoped`), so
   * their temporaries go when it ends; what may grow a buffer of the slot —
   * a first Initial's `TlsServer` and parameters, a key update, TLS reading
   * the CRYPTO bytes and what it answers — runs after it. Answers whether
   * the packet was used.
   */
  private openPacket(buf: u8[], header: QuicHeader, first: boolean): boolean {
    const type: i32 = header.type
    const space: QuicConnSpace | null = this.spaceOf(type)
    if (space === null || !this.addressedHere(buf, header)) {
      this.drop()
      return false
    }
    const keys: QuicKeys | null = space.readKeys
    // RFC 9001 §5.7: no 1-RTT packet is processed before the handshake is complete.
    if (keys === null || space.discarded || (type === QUIC_PACKET_SHORT && !this.handshakeComplete)) {
      this.drop()
      return false
    }
    this.cryptoArrived = false
    this.topUpOwed = false
    this.phasePending = -1
    this.resendLevel = -1
    let used: boolean = false
    // A STREAM frame's first byte borrows a receive buffer, and no pool may
    // take one inside the scope, so the reserve is primed before it with what
    // this packet could want. Only 0-RTT and 1-RTT packets carry STREAM
    // frames (RFC 9000 §12.4); any other still makes a standalone
    // connection's private pools, so the handshake, not the first 1-RTT
    // packet, pays for them.
    if (type === QUIC_PACKET_SHORT || type === QUIC_PACKET_ZERO_RTT) {
      // The parser leaves both in the datagram, the end past the packet number.
      this.streams.prime(toI32(toI64(header.end) - toI64(header.pnOffset)))
    } else {
      this.streams.ownPools()
    }
    {
      using _scope = arena()
      used = this.openScoped(buf, header, space, keys, first)
    }
    if (!used) {
      return false
    }
    if (first) {
      this.establish()
    }
    if (this.phasePending >= 0 && !this.closed()) {
      this.applyPhase(this.phasePending)
    }
    if (this.closed()) {
      return true
    }
    if (type === QUIC_PACKET_HANDSHAKE) {
      // §8.1: a Handshake packet proves the client holds its address; RFC
      // 9001 §4.9.1: the server is then done with the Initial keys.
      this.addressValidated = true
      this.discard(this.initial)
    }
    if (this.cryptoArrived) {
      this.feedTls()
    }
    this.afterTls()
    if (this.topUpOwed) {
      this.topUpConnectionIds()
    }
    if (this.resendLevel >= 0 && !this.closed()) {
      this.resendEarly(this.resendLevel)
    }
    return true
  }

  /**
   * `openPacket`'s half inside the arena block: header protection off, the
   * payload decrypted (with the other key generation's keys when the Key
   * Phase bit says so), and every frame acted on. Nothing it calls stores
   * an allocation, which is what lets the block release the packet's
   * temporaries. Answers whether the packet was used rather than dropped.
   */
  private openScoped(
    buf: u8[],
    header: QuicHeader,
    space: QuicConnSpace,
    keys: QuicKeys,
    first: boolean
  ): boolean {
    const packet: QuicPacket = this.packet
    // Every key generation shares the header-protection key (RFC 9001 §6),
    // so the current keys take it off whatever the Key Phase bit says.
    const clear: u8[] = quicUnprotectHeader(keys, buf, header, space.received.largest, packet)
    const type: i32 = header.type
    const other: boolean = type === QUIC_PACKET_SHORT && packet.keyPhase !== this.readPhase
    const open: QuicKeys | null = other ? this.otherReadKeys : keys
    if (open === null || packet.packetNumber < 0) {
      this.drop()
      return false
    }
    const payload: u8[] | null = quicDecryptPayload(open, buf, header, clear, packet)
    if (payload === null) {
      this.drop()
      // RFC 9001 §6.6: past the integrity limit, the connection closes and
      // reads nothing more. A first Initial that fails is not counted: the
      // connection is not started, and the next one starts afresh.
      if (!first) {
        this.authFailures = quicConnSum(this.authFailures, 1)
        if (this.authFailures > this.integrityLimit) {
          this.fail(QUIC_ERROR_AEAD_LIMIT_REACHED, QUIC_CONN_NONE)
        }
      }
      return false
    }
    // §17.2, §17.3.1: reserved bits set under a valid tag close the connection.
    if (packet.error === QUIC_ERR_RESERVED_BITS) {
      this.fail(QUIC_ERROR_PROTOCOL_VIOLATION, QUIC_CONN_NONE)
      return true
    }
    const pn: i64 = packet.packetNumber
    if (space.received.contains(pn)) {
      this.drop()
      return true
    }
    if (type === QUIC_PACKET_SHORT && !this.notePhase(pn, other)) {
      return true
    }
    const largest: i64 = space.received.largest
    this.nonProbing = false
    const eliciting: boolean = this.receiveFrames(space, type, payload, buf, header)
    if (this.closed()) {
      return true
    }
    // RFC 9000 §9.3: the client's newest non-probing packet, from another
    // address, moves the connection there; an older one, or a probe, does not.
    if (type === QUIC_PACKET_SHORT && this.arrivalOther && this.nonProbing && pn > largest) {
      this.migrateOwed = true
    }
    // RFC 9002 §6.2.3: a client that sends an ack-eliciting Handshake packet
    // while the server's Handshake data is in flight may not have it all.
    if (eliciting && type === QUIC_PACKET_HANDSHAKE) {
      this.resendLevel = TLS_LEVEL_HANDSHAKE
    }
    // §13.4.1: a packet processed, not a duplicate, counts its datagram's ECN bits in its space.
    if (space.received.record(pn, eliciting)) {
      space.received.countEcn(this.arrivalEcn)
    }
    // §10.1: a packet received and processed restarts the idle timer.
    this.idleSince = this.now
    this.elicitingSent = false
    return true
  }

  /**
   * Checks a 1-RTT packet `pn` that opened under the current read keys, or,
   * when `other`, under the other set (RFC 9001 §6.2, §6.4, §6.5). Under the
   * next generation's it is a key update, which `applyPhase` carries out
   * once the packet is read. Under the previous generation's it is a packet
   * the network delayed. Either is KEY_UPDATE_ERROR when it breaks §6.4's
   * order — a higher packet number under older keys than a lower one
   * already had — and an update past `QUIC_CONN_MAX_KEY_UPDATES` is too.
   * Answers whether the connection is still open.
   */
  private notePhase(pn: i64, other: boolean): boolean {
    if (other && !this.otherIsNext) {
      if (this.readPhaseLowest >= 0 && pn > this.readPhaseLowest) {
        this.fail(QUIC_ERROR_KEY_UPDATE, QUIC_CONN_NONE)
        return false
      }
      return true
    }
    if (!other) {
      if (this.readPhaseLowest < 0 || pn < this.readPhaseLowest) {
        this.readPhaseLowest = pn
      }
      if (pn > this.readPhaseHighest) {
        this.readPhaseHighest = pn
      }
      return true
    }
    if (pn < this.readPhaseHighest) {
      this.fail(QUIC_ERROR_KEY_UPDATE, QUIC_CONN_NONE)
      return false
    }
    if (this.writePhase === this.readPhase && this.keyUpdates >= QUIC_CONN_MAX_KEY_UPDATES) {
      this.fail(QUIC_ERROR_KEY_UPDATE, QUIC_CONN_NONE)
      return false
    }
    this.phasePending = pn
    return true
  }

  /**
   * Carries out the client's key update `notePhase` found in packet `pn`
   * (RFC 9001 §6.2): the write keys follow, unless the server started this
   * update, before anything acknowledges the packet; the read keys move on,
   * and the previous ones are kept for a probe timeout.
   */
  private applyPhase(pn: i64): void {
    if (this.writePhase === this.readPhase) {
      // `notePhase` refused the packet at the limit, so this is never taken.
      const updates: i32 = this.keyUpdates
      if (updates >= QUIC_CONN_MAX_KEY_UPDATES) {
        this.fail(QUIC_ERROR_KEY_UPDATE, QUIC_CONN_NONE)
        return
      }
      this.keyUpdates = updates + 1
      if (!this.updateWriteKeys()) {
        this.fail(QUIC_ERROR_INTERNAL, QUIC_CONN_NONE)
        return
      }
    }
    const previous: QuicKeys | null = this.application.readKeys
    this.application.readKeys = this.otherReadKeys
    this.otherReadKeys = previous
    this.otherIsNext = false
    this.appReadSlot = this.appReadSlot === 0 ? 1 : 0
    // The next read secret becomes the current one, over the secret it
    // replaces, and is zeroed where it was. Both widths move: the one the
    // suite does not use holds zeros.
    exposeWith(this.nextReadSecret256, this.readSecret256, tlsHeldCopyOver)
    exposeWith(this.nextReadSecret384, this.readSecret384, tlsHeldCopyOver)
    exposeWith(this.nextReadSecret256, QUIC_CONN_FROM, quicConnZeroHeld)
    exposeWith(this.nextReadSecret384, QUIC_CONN_FROM, quicConnZeroHeld)
    this.readPhase = !this.readPhase
    this.readPhaseLowest = pn
    this.readPhaseHighest = pn
    this.keyRetainUntil = quicConnSum(this.now, this.recovery.probeTimeout())
  }

  /**
   * Moves the write keys to the next generation (RFC 9001 §6.1): the next
   * secret by `quic ku`, its key and IV, the Key Phase bit toggled; the old
   * key, IV and secret wiped. Answers whether it could, which it cannot only
   * for keys `quicKeys` did not make.
   */
  private updateWriteKeys(): boolean {
    const keys: QuicKeys | null = this.application.writeKeys
    if (keys === null) {
      return false
    }
    const slot: QuicKeysSlot = this.application.keySlot(
      this.appWriteSlot === 0 ? QUIC_CONN_APP_WRITE_SLOTS + 1 : QUIC_CONN_APP_WRITE_SLOTS
    )
    const next: QuicKeys | null =
      keys.aead === QUIC_AEAD_AES_256_GCM
        ? this.nextKeys(slot, keys, this.writeSecret384, this.writeSecret384)
        : this.nextKeys(slot, keys, this.writeSecret256, this.writeSecret256)
    if (next === null) {
      return false
    }
    quicConnWipePacketKey(keys)
    this.application.writeKeys = next
    this.appWriteSlot = this.appWriteSlot === 0 ? 1 : 0
    this.writePhase = !this.writePhase
    this.writePhaseFirst = this.application.nextPn
    this.sealedUnderKey = 0
    return true
  }

  /**
   * A level's keys from a held traffic secret, derived into `slot` through
   * the connection's own HKDF scratch, as `quicKeys` derives them: the
   * derivation reads a plain copy made in an arena block, which is zeroed
   * before it ends, so the call keeps nothing in the arena. Answers the
   * slot's keys, or `null` for a secret of the wrong length.
   */
  private keysFrom(slot: QuicKeysSlot, aead: i32, held: Secret<u8[]>): QuicKeys | null {
    let made: boolean = false
    {
      using _scope = arena()
      const plain: u8[] = expose(held, tlsHeldClone)
      made = quicKeysInto(this.kdf, slot, aead, plain) !== null
      secureZero(plain)
    }
    return made ? slot.keys : null
  }

  /**
   * The next generation of `keys` into `slot` (RFC 9001 §6.1): the next
   * traffic secret, `quic ku` of `current`, and its packet key and IV, with
   * the header-protection key and its schedule shared, as every generation
   * shares them. The secret is written into `next`, which may be `current`
   * and then ratchets it. The derivation reads plain copies made in an arena
   * block, which are zeroed before it ends. Answers the slot's keys, or
   * `null`, leaving `next` as it was, for keys `quicKeys` did not make.
   */
  private nextKeys(
    slot: QuicKeysSlot,
    keys: QuicKeys,
    current: Secret<u8[]>,
    next: Secret<u8[]>
  ): QuicKeys | null {
    let made: boolean = false
    {
      using _scope = arena()
      const plain: u8[] = expose(current, tlsHeldClone)
      // A traffic secret is its hash's length, 32 or 48 bytes, so the size
      // check never fails; one that did would make no keys.
      const size: i32 = toI32(plain.length)
      if (size > 0 && size <= 255) {
        const out: u8[] = new Array<u8>(toU8(size))
        made =
          quicKeyUpdateSecretInto(this.kdf, keys.aead, plain, out) &&
          quicKeysUpdateInto(this.kdf, slot, keys, out) !== null
        if (made) {
          exposeWith(next, out, tlsHeldCopyIn)
        }
        secureZero(out)
      }
      secureZero(plain)
    }
    return made ? slot.keys : null
  }

  /**
   * Derives the next generation's read secret and keys from the current
   * ones, into `otherReadKeys`, wiping the previous generation's key and IV
   * that sat there (RFC 9001 §6.3, §6.5). It runs when the 1-RTT keys are
   * installed and a probe timeout after each update, never while a packet is
   * being opened, so what a packet's Key Phase bit says shows in no timing.
   */
  private prepareNextReadKeys(): void {
    const keys: QuicKeys | null = this.application.readKeys
    quicConnWipePacketKey(this.otherReadKeys)
    this.otherReadKeys = null
    this.otherIsNext = false
    this.keyRetainUntil = -1
    if (keys === null) {
      return
    }
    const otherSlot: i32 = this.appReadSlot === 0 ? 1 : 0
    const slot: QuicKeysSlot = this.application.keySlot(otherSlot)
    this.otherReadKeys =
      keys.aead === QUIC_AEAD_AES_256_GCM
        ? this.nextKeys(slot, keys, this.readSecret384, this.nextReadSecret384)
        : this.nextKeys(slot, keys, this.readSecret256, this.nextReadSecret256)
    this.otherIsNext = this.otherReadKeys !== null
  }

  /**
   * Whether `header`'s connection IDs are this connection's: a long header
   * from the client's first SCID to the server's ID (or, for an Initial,
   * the original DCID), a short header to an active local ID. Read in place
   * from `buf`.
   */
  private addressedHere(buf: u8[], header: QuicHeader): boolean {
    if (header.type === QUIC_PACKET_SHORT) {
      return this.cids.ownsLocalAt(buf, header.dcidStart, header.dcidLength)
    }
    if (
      header.scidLength !== this.peerScidLength ||
      !timingSafeEqualAt(buf, header.scidStart, this.peerScid, QUIC_CONN_FROM, this.peerScidLength)
    ) {
      return false
    }
    if (
      header.dcidLength === QUIC_CONN_CID_LENGTH &&
      timingSafeEqualAt(buf, header.dcidStart, this.localScid, QUIC_CONN_FROM, QUIC_CONN_CID_LENGTH)
    ) {
      return true
    }
    return (
      header.type === QUIC_PACKET_INITIAL &&
      header.dcidLength === this.originalDcidLength &&
      timingSafeEqualAt(buf, header.dcidStart, this.originalDcid, QUIC_CONN_FROM, this.originalDcidLength)
    )
  }

  /**
   * Acts on every frame of a packet's payload, in order, and answers whether
   * any asked for an acknowledgement. A payload with no frames, a frame that
   * does not parse and a frame the packet type may not carry close the
   * connection (RFC 9000 §12.4).
   */
  private receiveFrames(
    space: QuicConnSpace,
    packetType: i32,
    payload: u8[],
    buf: u8[],
    header: QuicHeader
  ): boolean {
    const end: i32 = toI32(payload.length)
    if (end === 0) {
      this.fail(QUIC_ERROR_PROTOCOL_VIOLATION, QUIC_CONN_NONE)
      return false
    }
    const frame: QuicFrame = this.frame
    let eliciting: boolean = false
    let at: i32 = 0
    while (at < end) {
      const error: i64 = quicParseFrame(frame, payload, at, end)
      if (error !== QUIC_ERROR_NO_ERROR) {
        this.fail(error, toI64(frame.type))
        return eliciting
      }
      if (!quicFrameAllowed(frame.type, packetType)) {
        this.fail(QUIC_ERROR_PROTOCOL_VIOLATION, toI64(frame.type))
        return eliciting
      }
      eliciting = eliciting || quicFrameAckEliciting(frame.type)
      this.nonProbing = this.nonProbing || !quicConnProbing(frame.type)
      this.receiveFrame(space, frame, payload, at, buf, header)
      if (this.closed() || frame.end <= at) {
        return eliciting
      }
      at = frame.end
    }
    return eliciting
  }

  /** Closes the connection with `error` from a stream frame of `type`, unless it is 0. */
  private failOn(error: i64, type: i64): void {
    if (error !== QUIC_ERROR_NO_ERROR) {
      this.fail(error, type)
    }
  }

  /**
   * One frame, which the packet type is allowed to carry: it starts at
   * `payload[frameStart]`, and the packet's header is `header` in `buf`.
   */
  private receiveFrame(
    space: QuicConnSpace,
    frame: QuicFrame,
    payload: u8[],
    frameStart: i32,
    buf: u8[],
    header: QuicHeader
  ): void {
    const type: i64 = toI64(frame.type)
    const streams: QuicStreams = this.streams
    switch (frame.type) {
      case QUIC_FRAME_ACK:
      case QUIC_FRAME_ACK_ECN:
        this.receiveAck(space, frame)
        break
      case QUIC_FRAME_CRYPTO:
        this.receiveCrypto(space, frame, payload)
        break
      case QUIC_FRAME_STREAM:
        this.failOn(
          streams.onStream(
            frame.streamId,
            frame.offset,
            payload,
            frame.dataStart,
            frame.dataLength,
            frame.fin
          ),
          type
        )
        break
      case QUIC_FRAME_RESET_STREAM:
        this.failOn(streams.onReset(frame.streamId, frame.errorCode, frame.value), type)
        break
      case QUIC_FRAME_STOP_SENDING:
        this.failOn(streams.onStopSending(frame.streamId, frame.errorCode), type)
        break
      case QUIC_FRAME_MAX_STREAM_DATA:
        this.failOn(streams.onMaxStreamData(frame.streamId, frame.value), type)
        break
      case QUIC_FRAME_STREAM_DATA_BLOCKED:
        this.failOn(streams.onStreamDataBlocked(frame.streamId), type)
        break
      case QUIC_FRAME_MAX_DATA:
        streams.onMaxData(frame.value)
        break
      case QUIC_FRAME_MAX_STREAMS_BIDI:
        streams.onMaxStreams(false, frame.value)
        break
      case QUIC_FRAME_MAX_STREAMS_UNI:
        streams.onMaxStreams(true, frame.value)
        break
      case QUIC_FRAME_DATAGRAM:
        this.receiveDatagram(frame, payload, frameStart)
        break
      case QUIC_FRAME_NEW_CONNECTION_ID: {
        // §19.15: a client that chose a zero-length connection ID has none to give.
        const error: i64 =
          this.peerScidLength === 0
            ? QUIC_ERROR_PROTOCOL_VIOLATION
            : this.cids.addPeerAt(
                frame.value,
                frame.retirePriorTo,
                payload,
                frame.connectionIdStart,
                frame.connectionIdLength,
                payload,
                frame.resetTokenStart,
                true
              )
        this.failOn(error, type)
        break
      }
      case QUIC_FRAME_RETIRE_CONNECTION_ID: {
        const error: i64 = this.cids.retireLocal(frame.value, buf, header.dcidStart, header.dcidLength)
        this.failOn(error, type)
        this.topUpOwed = error === QUIC_ERROR_NO_ERROR
        break
      }
      case QUIC_FRAME_PATH_CHALLENGE:
        if (this.arrivalOther) {
          this.stageProbe(frame, payload)
        } else {
          this.receivePathChallenge(frame, payload)
        }
        break
      case QUIC_FRAME_PATH_RESPONSE:
        this.receivePathResponse(frame, payload)
        break
      // NEW_TOKEN and HANDSHAKE_DONE go only to a client (§19.7, §19.20): a
      // PROTOCOL_VIOLATION here.
      case QUIC_FRAME_NEW_TOKEN:
      case QUIC_FRAME_HANDSHAKE_DONE:
        this.fail(QUIC_ERROR_PROTOCOL_VIOLATION, type)
        break
      case QUIC_FRAME_CONNECTION_CLOSE:
        this.drain(frame.errorCode, false)
        break
      case QUIC_FRAME_CONNECTION_CLOSE_APP:
        this.drain(frame.errorCode, true)
        break
      default:
        // PADDING, PING, DATA_BLOCKED and STREAMS_BLOCKED ask nothing: credit
        // and limits follow what the application reads and finishes, not
        // what the client asks for.
        break
    }
  }

  /** The client closed the connection: enter the draining state, sending nothing more (RFC 9000 §10.2.2). */
  private drain(code: i64, application: boolean): void {
    this.state = QUIC_STATE_DRAINING
    this.error = code
    this.errorIsApplication = application
    this.closeSent = true
    this.startClosingPeriod()
  }

  /**
   * An ACK frame: acknowledging a packet number this space never sent is a
   * PROTOCOL_VIOLATION (§13.1). Otherwise loss recovery reads it (RFC 9002
   * §5, §6.1, §7): each packet it newly acknowledges releases what it
   * carried, and each it shows lost has its frames queued again.
   */
  private receiveAck(space: QuicConnSpace, frame: QuicFrame): void {
    if (frame.largest >= space.nextPn || (space.level === TLS_LEVEL_APPLICATION && this.acksSkipped(frame))) {
      this.fail(QUIC_ERROR_PROTOCOL_VIOLATION, toI64(frame.type))
      return
    }
    if (frame.largest > space.largestAcked) {
      space.largestAcked = frame.largest
    }
    const sent: QuicSentPackets | null = this.recovery.space(space.level)
    const delay: i64 = this.ackDelayOf(frame.ackDelay)
    // ACK_ECN's counts (RFC 9002 §7.1), or -1 each for a plain ACK.
    const ecn: boolean = frame.type === QUIC_FRAME_ACK_ECN
    const none: i64 = -1
    const ect0: i64 = ecn ? frame.ect0 : none
    const ect1: i64 = ecn ? frame.ect1 : none
    const ce: i64 = ecn ? frame.ce : none
    if (
      sent === null ||
      this.recovery.onAckEcn(
        space.level,
        frame.ackRanges,
        frame.ackRangeCount,
        delay,
        this.now,
        ect0,
        ect1,
        ce
      ) <= 0
    ) {
      return
    }
    for (let k: i32 = 0; k < sent.ackedCount; k += 1) {
      const slot: i32 = sent.ackedSlot(k)
      this.untrack(space, slot)
      if (space.level === TLS_LEVEL_APPLICATION) {
        this.pmtuAcked(sent, slot)
      }
    }
    this.packetsLost(space, sent)
  }

  /**
   * Whether `frame` acknowledges a packet number the server skipped and
   * still remembers (RFC 9000 §21.4): a client that does is acknowledging
   * what it never received. Every range the frame stored is read; one past
   * `QUIC_FRAME_MAX_ACK_RANGES` is not, and loss recovery does not act on
   * it either.
   */
  private acksSkipped(frame: QuicFrame): boolean {
    const ranges: i64[] = frame.ackRanges
    for (let k: i32 = 0; k < toI32(this.skipped.length); k += 1) {
      const pn: i64 = this.skipped[k]
      for (let r: i32 = 0; pn >= 0 && r < frame.ackRangeCount; r += 1) {
        const lo: i32 = quicConnCell(r, 0, 2, toI32(ranges.length))
        const hi: i32 = quicConnCell(r, 1, 2, toI32(ranges.length))
        if (lo < 0 || hi < 0 || lo >= toI32(ranges.length) || hi >= toI32(ranges.length)) {
          break
        }
        if (pn >= ranges[lo] && pn <= ranges[hi]) {
          return true
        }
      }
    }
    return false
  }

  /**
   * An ACK frame's ACK Delay in milliseconds: the field scaled by the
   * client's `ack_delay_exponent` (RFC 9000 §19.3, §18.2). A value too large
   * to scale is held at 2^40 microseconds first, which is still far past any
   * `max_ack_delay` it is then bounded by (RFC 9002 §5.3).
   */
  private ackDelayOf(field: i64): i64 {
    let exponent: i64 = this.peerParameters.ackDelayExponent
    if (exponent < 0 || exponent > 20) {
      exponent = 3
    }
    const ceiling: i64 = 1099511627776
    const value: i64 = field > ceiling || field < 0 ? ceiling : field
    return (value << exponent) / 1000
  }

  /** Every packet of `space` that loss recovery's last call declared lost: what each carried is queued again. */
  private packetsLost(space: QuicConnSpace, sent: QuicSentPackets): void {
    let large: boolean = false
    for (let k: i32 = 0; k < sent.lostCount; k += 1) {
      const slot: i32 = sent.lostSlot(k)
      this.requeue(space, slot)
      if (space.level !== TLS_LEVEL_APPLICATION) {
        continue
      }
      if (sent.probeAt(slot)) {
        this.pmtuProbeLost(sent.pnAt(slot))
      } else if (sent.sizeAt(slot) > QUIC_CONN_DATAGRAM_SIZE) {
        large = true
      }
    }
    if (large) {
      this.pmtuLargeLost()
    }
  }

  // ---- Path MTU discovery -------------------------------------------------------

  /**
   * The largest datagram the server sends now: `pathMtu`, or 1200 while a
   * new path is being validated.
   *
   * @returns The size in bytes, from 1200 to `QUIC_CONN_DATAGRAM_MAX`.
   */
  datagramSize(): i32 {
    return this.pathValidating ? QUIC_CONN_DATAGRAM_SIZE : this.pathMtu
  }

  /**
   * Sets `pathMtuLimit`, for a carrier whose interface MTU changed. A
   * `pathMtu` above the new limit falls to it, no lower than 1200, and
   * recovery's datagram size with it; the search goes on below it.
   *
   * @param limit The largest datagram the interface carries, in bytes; 1200 or less turns discovery off.
   */
  setPathMtuLimit(limit: i32): void {
    this.pathMtuLimit = limit
    if (this.pathMtu > limit) {
      this.pathMtu = limit > QUIC_CONN_DATAGRAM_SIZE ? limit : QUIC_CONN_DATAGRAM_SIZE
      this.pmtuLow = this.pathMtu
      this.recovery.setDatagramSize(toI64(this.pathMtu))
    }
  }

  /**
   * Forgets what discovery learnt of the path: `pathMtu` is 1200 again, and
   * the search starts afresh. Each caller has just reset loss recovery's
   * path, whose datagram size that puts back to 1200 too.
   */
  private pmtuReset(): void {
    this.pathMtu = QUIC_CONN_DATAGRAM_SIZE
    this.pmtuStarted = false
    this.pmtuLow = QUIC_CONN_DATAGRAM_SIZE
    this.pmtuHigh = QUIC_CONN_DATAGRAM_SIZE
    this.pmtuNext = 0
    this.pmtuProbeSize = 0
    this.pmtuProbePn = -1
    this.pmtuTries = 0
    this.pmtuSuspect = 0
  }

  /**
   * Whether a probe of `pmtuNext` bytes is due in `room` bytes: the
   * handshake confirmed, the path validated, the search not over, no probe
   * in flight, no loss-recovery probe owed, and room in the record and the
   * congestion window. The search's bounds are taken the first time:
   * `pathMtuLimit`, `QUIC_CONN_DATAGRAM_MAX` and the client's
   * `max_udp_payload_size`, whichever is least.
   */
  private pmtuDue(room: i32): boolean {
    if (!this.handshakeComplete || this.state !== QUIC_STATE_CONNECTED || this.pathValidating) {
      return false
    }
    if (!this.pmtuStarted) {
      this.pmtuStarted = true
      let high: i64 = toI64(this.pathMtuLimit)
      if (high > toI64(QUIC_CONN_DATAGRAM_MAX)) {
        high = toI64(QUIC_CONN_DATAGRAM_MAX)
      }
      if (high > this.peerParameters.maxUdpPayloadSize) {
        high = this.peerParameters.maxUdpPayloadSize
      }
      this.pmtuLow = this.pathMtu
      this.pmtuHigh = high > toI64(this.pathMtu) ? toI32(high) : this.pathMtu
      this.pmtuNext = this.pmtuHigh > this.pmtuLow ? this.pmtuHigh : 0
    }
    // A limit the carrier lowered after the search began holds from the next probe.
    if (this.pmtuHigh > this.pathMtuLimit && this.pmtuHigh > this.pmtuLow) {
      this.pmtuHigh = this.pathMtuLimit > this.pmtuLow ? this.pathMtuLimit : this.pmtuLow
      this.pmtuNext = this.pmtuHigh > this.pmtuLow ? this.pmtuHigh : 0
      this.pmtuTries = 0
    }
    const size: i32 = this.pmtuNext
    const sent: QuicSentPackets | null = this.recovery.space(TLS_LEVEL_APPLICATION)
    return (
      size > 0 &&
      size <= room &&
      this.pmtuProbeSize === 0 &&
      this.application.probes === 0 &&
      sent !== null &&
      !sent.full() &&
      quicConnSum(this.recovery.bytesInFlight(), toI64(size)) <= this.recovery.congestionWindow
    )
  }

  /**
   * A path MTU probe of `size` bytes into `out` at `at`: a 1-RTT packet of
   * a PING and PADDING to `size`, sealed and recorded as a probe. Answers
   * its length, or 0 when it could not be sealed.
   */
  private buildPmtuProbe(out: u8[], at: i32, size: i32): i32 {
    const space: QuicConnSpace = this.application
    const overhead: i32 = this.overhead(space)
    if (overhead === 0 || overhead >= size) {
      return 0
    }
    // `pmtuDue` checked the probe fits the room after `at`, so this is never
    // taken; were it, the probe would go unsealed.
    const start: i64 = toI64(at) + toI64(overhead) - toI64(QUIC_AEAD_TAG_SIZE)
    const end: i64 = toI64(at) + toI64(size) - toI64(QUIC_AEAD_TAG_SIZE)
    if (start < 0 || end < start || end > toI64(out.length)) {
      return 0
    }
    if (end < 0) {
      return 0
    }
    space.clearStaged()
    const payloadStart: i32 = toI32(start)
    const payloadEnd: i32 = toI32(end)
    const ping: i32 = quicPutTypeOnly(out, payloadStart, payloadEnd, QUIC_FRAME_PING)
    if (ping < 0) {
      return 0
    }
    space.stagedEliciting = true
    const pn: i64 = space.nextPn
    this.pmtuSealing = true
    const n: i32 = this.sealAt(space, out, at, quicPutPadding(out, ping, toI32(end - toI64(ping))))
    this.pmtuSealing = false
    if (n <= 0) {
      return 0
    }
    this.pmtuProbeSize = n
    this.pmtuProbePn = pn
    const pmtuProbes: i32 = this.pmtuProbes
    if (pmtuProbes < 2147483647) {
      this.pmtuProbes = pmtuProbes + 1
    }
    if (!this.elicitingSent) {
      this.idleSince = this.now
      this.elicitingSent = true
    }
    this.bytesSent = quicConnSum(this.bytesSent, toI64(n))
    this.notePathSent(n)
    return n
  }

  /**
   * An acknowledged 1-RTT packet in `sent`'s slot `slot`: the probe in
   * flight validates its size, no more than `pathMtuLimit` (which may have
   * fallen while it flew), and a packet larger than 1200 bytes shows the
   * path still carries one, which clears the black-hole count.
   */
  private pmtuAcked(sent: QuicSentPackets, slot: i32): void {
    if (sent.probeAt(slot)) {
      if (this.pmtuProbeSize > 0 && sent.pnAt(slot) === this.pmtuProbePn) {
        const probed: i32 = this.pmtuProbeSize
        const size: i32 = probed < this.pathMtuLimit ? probed : this.pathMtuLimit
        this.pmtuProbeSize = 0
        this.pmtuSuspect = 0
        if (size > this.pathMtu) {
          this.pathMtu = size
          this.recovery.setDatagramSize(toI64(size))
        }
        this.pmtuLow = size > this.pmtuLow ? size : this.pmtuLow
        this.pmtuStep()
      }
    } else if (sent.sizeAt(slot) > QUIC_CONN_DATAGRAM_SIZE) {
      this.pmtuSuspect = 0
    }
  }

  /** The probe numbered `pn` was lost: after three of one size, the search goes on below it. */
  private pmtuProbeLost(pn: i64): void {
    const pmtuProbesLost: i32 = this.pmtuProbesLost
    if (pmtuProbesLost < 2147483647) {
      this.pmtuProbesLost = pmtuProbesLost + 1
    }
    const size: i32 = this.pmtuProbeSize
    if (size <= 0 || pn !== this.pmtuProbePn) {
      return
    }
    this.pmtuProbeSize = 0
    // `pmtuStep` sets the count back to 0 when it reaches 3.
    const tries: i32 = this.pmtuTries
    this.pmtuTries = tries < 3 ? tries + 1 : 3
    if (this.pmtuTries >= 3) {
      this.pmtuHigh = size - 1
      this.pmtuStep()
    }
  }

  /**
   * A loss event lost a packet larger than 1200 bytes: the third in a row
   * with none of that size acknowledged takes the path for a black hole
   * (RFC 8899 §4.3), and `pathMtu` falls back to 1200.
   */
  private pmtuLargeLost(): void {
    const suspect: i32 = this.pmtuSuspect
    if (suspect < 2147483647) {
      this.pmtuSuspect = suspect + 1
    }
    const failed: i32 = this.pathMtu
    if (this.pmtuSuspect < 3) {
      return
    }
    if (failed <= QUIC_CONN_DATAGRAM_SIZE) {
      return
    }
    this.pathMtu = QUIC_CONN_DATAGRAM_SIZE
    this.recovery.setDatagramSize(toI64(QUIC_CONN_DATAGRAM_SIZE))
    this.pmtuSuspect = 0
    this.pmtuProbeSize = 0
    this.pmtuLow = QUIC_CONN_DATAGRAM_SIZE
    this.pmtuHigh = toI32(toI64(failed) - 1)
    const pmtuBlackHoles: i32 = this.pmtuBlackHoles
    if (pmtuBlackHoles < 2147483647) {
      this.pmtuBlackHoles = pmtuBlackHoles + 1
    }
    this.pmtuStep()
  }

  /** The next size to try, halfway between the bounds, or 0 when they are within 16 bytes. */
  private pmtuStep(): void {
    this.pmtuTries = 0
    const low: i32 = this.pmtuLow
    const high: i32 = this.pmtuHigh
    // Both bounds are sizes, at least 1200 bytes, so the guard is never
    // taken; were it, the search would stop.
    if (low < 0 || high < 0) {
      this.pmtuNext = 0
      return
    }
    this.pmtuNext = toI64(high) - toI64(low) < 16 ? 0 : toI32((toI64(low) + toI64(high) + 1) / 2)
  }

  /**
   * Queues again what the packet in row `row` of `space` carried (RFC 9000
   * §13.3): its CRYPTO range, its STREAM chunks with their FIN, HANDSHAKE_DONE,
   * the NEW_CONNECTION_ID of an ID still active, the RETIRE_CONNECTION_ID of
   * one not queued already, and each stream control frame that still says
   * something. A DATAGRAM is never in a record, so it never goes again.
   */
  private requeue(space: QuicConnSpace, row: i32): void {
    space.resendCrypto(space.cryptoOffset(row), space.cryptoLength(row))
    if ((space.flags(row) & QUIC_CONN_SENT_HANDSHAKE_DONE) !== 0) {
      this.handshakeDonePending = true
    }
    const streams: i32 = space.streamCount(row)
    for (let j: i32 = 0; j < streams; j += 1) {
      const at: i32 = quicConnCell(row, j, QUIC_CONN_PACKET_STREAMS, toI32(space.sentStreamId.length))
      if (
        at >= 0 &&
        at < toI32(space.sentStreamId.length) &&
        at < toI32(space.sentStreamOffset.length) &&
        at < toI32(space.sentStreamLength.length) &&
        at < toI32(space.sentStreamFin.length)
      ) {
        this.streams.chunkLost(
          space.sentStreamId[at],
          space.sentStreamOffset[at],
          space.sentStreamLength[at],
          toI32(space.sentStreamFin[at]) !== 0
        )
      }
    }
    const control: i32 = space.controlCount(row)
    for (let j: i32 = 0; j < control; j += 1) {
      const at: i32 = quicConnCell(row, j, QUIC_CONN_PACKET_CONTROL, toI32(space.sentControlKind.length))
      if (at >= 0 && at < toI32(space.sentControlKind.length) && at < toI32(space.sentControlValue.length)) {
        this.requeueControl(toI32(space.sentControlKind[at]), space.sentControlValue[at])
      }
    }
  }

  /** A lost control frame of kind `kind` (a sequence number or a stream in `value`), queued again unless it no longer matters. */
  private requeueControl(kind: i32, value: i64): void {
    if (kind === QUIC_CONN_CONTROL_NEW_CID) {
      for (const entry of this.cids.local) {
        if (entry.used && entry.sequence === value) {
          entry.announced = false
        }
      }
      return
    }
    if (kind === QUIC_CONN_CONTROL_RETIRE) {
      this.cids.queueRetire(value)
      return
    }
    this.streams.controlLost(kind, value)
  }

  /**
   * A probe timeout fired (RFC 9002 §6.2.4): in every space with packets in
   * flight, everything they carry is queued again and the next packets are
   * probes, sent whatever the window says, with a PING if nothing is left to
   * carry. During the handshake that resends the Initial and the Handshake
   * flight together, which is what a client that lost both needs, and does
   * it twice (`QUIC_CONN_HANDSHAKE_PROBES`), so that one more lost datagram
   * does not cost another, doubled, probe timeout.
   *
   * A space with nothing in flight probes too while CRYPTO data it lost is
   * still queued: its packets were all declared lost, and the window that
   * holds the resend stays full of the other space's probes, which the
   * client cannot acknowledge without that data. A lost Initial tail after
   * a HelloRetryRequest waited forever that way.
   */
  private probe(): void {
    for (let level: i32 = 0; level < 3; level += 1) {
      const space: QuicConnSpace = this.spaceAt(level)
      const sent: QuicSentPackets | null = this.recovery.space(level)
      if (sent === null || space.discarded) {
        continue
      }
      if (sent.inFlight === 0 && space.cryptoResendLow < 0 && space.cryptoUnsent() <= 0) {
        continue
      }
      for (let k: i32 = 0; k < sent.count; k += 1) {
        const slot: i32 = sent.slot(k)
        if (sent.inFlightAt(slot)) {
          this.requeue(space, slot)
        }
      }
      space.probes = QUIC_CONN_HANDSHAKE_PROBES
      if (level === TLS_LEVEL_APPLICATION) {
        space.probes = 1
      }
    }
  }

  /**
   * Speeds up the handshake (RFC 9002 §6.2.3): the client showed at `level`
   * that it lacks the server's handshake data there — an Initial with CRYPTO
   * data the server already read, or an ack-eliciting Handshake packet —
   * so, while the server's own packets at that level are in flight, the
   * oldest one's CRYPTO data at that level and at Handshake goes again now,
   * as one probe datagram, rather than at the probe timeout. It does so at
   * most `QUIC_CONN_EARLY_RESENDS` times a connection, and not while an
   * earlier probe is still owed, so each packet the client sends asks for
   * one datagram at most. The anti-amplification limit holds it like any
   * datagram (`takeDatagramInto`).
   */
  private resendEarly(level: i32): void {
    const resends: i32 = this.earlyResends
    if (resends >= QUIC_CONN_EARLY_RESENDS) {
      return
    }
    if (this.initial.probes > 0 || this.handshake.probes > 0) {
      return
    }
    const asked: QuicSentPackets | null = this.recovery.space(level)
    if (asked === null || asked.inFlight === 0) {
      return
    }
    let queued: boolean = false
    for (let at: i32 = level; at < TLS_LEVEL_HANDSHAKE + 1; at += 1) {
      const space: QuicConnSpace = this.spaceAt(at)
      const sent: QuicSentPackets | null = this.recovery.space(at)
      if (sent === null || space.discarded || sent.inFlight === 0) {
        continue
      }
      // Compacted, the ring's oldest slot is the oldest packet in flight.
      sent.compact()
      const oldest: i32 = sent.slot(QUIC_CONN_FROM)
      const length: i32 = space.cryptoLength(oldest)
      if (length > 0) {
        space.resendCrypto(space.cryptoOffset(oldest), length)
        space.probes = 1
        queued = true
      }
    }
    if (queued) {
      this.earlyResends = resends + 1
    }
  }

  /**
   * A CRYPTO frame: its data put back in order, for TLS to read once the
   * packet is (`feedTls`). The buffer follows the level the client is
   * sending at; data of a level it has moved past is a duplicate of what
   * TLS already read, or, past that, a message TLS is not reading, which is
   * its alert unexpected_message (RFC 9001 §4.8). A frame too far ahead is
   * CRYPTO_BUFFER_EXCEEDED.
   */
  private receiveCrypto(space: QuicConnSpace, frame: QuicFrame, payload: u8[]): void {
    const reassembly: QuicConnReassembly = this.cryptoIn
    if (space.level < reassembly.level) {
      if (quicConnSum(frame.offset, toI64(frame.dataLength)) > space.cryptoInDelivered) {
        this.fail(QUIC_ERROR_CRYPTO + QUIC_CONN_ALERT_UNEXPECTED, toI64(QUIC_FRAME_CRYPTO))
      }
      return
    }
    if (space.level > reassembly.level) {
      this.spaceAt(reassembly.level).cryptoInDelivered = reassembly.delivered
      reassembly.reset(space.level)
    }
    // RFC 9002 §6.2.3: an Initial with CRYPTO data the server already read
    // says the client did not get the server's Initial flight.
    if (space.level === TLS_LEVEL_INITIAL && frame.offset < reassembly.delivered) {
      this.resendLevel = TLS_LEVEL_INITIAL
    }
    if (!reassembly.insert(frame.offset, payload, frame.dataStart, frame.dataLength)) {
      this.fail(QUIC_ERROR_CRYPTO_BUFFER_EXCEEDED, toI64(QUIC_FRAME_CRYPTO))
      return
    }
    this.cryptoArrived = true
  }

  /** Hands TLS what now continues the CRYPTO stream, from the buffer itself; an alert closes with CRYPTO_ERROR. */
  private feedTls(): void {
    const tls: TlsServer | null = this.tls
    const reassembly: QuicConnReassembly = this.cryptoIn
    if (tls === null) {
      return
    }
    // A run stops at the buffer's end, so a stream that wraps is two runs.
    for (let pass: i32 = 0; pass < 2; pass += 1) {
      const n: i32 = reassembly.run()
      if (n === 0) {
        return
      }
      const alert: i32 = tls.receive(
        reassembly.level,
        reassembly.ring,
        reassembly.slot(reassembly.delivered),
        n
      )
      reassembly.consume(n)
      if (alert !== 0) {
        this.fail(QUIC_ERROR_CRYPTO + toI64(alert), toI64(QUIC_FRAME_CRYPTO))
        return
      }
    }
  }

  /**
   * A DATAGRAM frame (RFC 9221 §4), which starts at `payload[frameStart]`:
   * one the server did not offer to take, or larger than it offered, is a
   * PROTOCOL_VIOLATION (§3); otherwise its payload waits for
   * `readDatagram`, or is dropped when the ring is full.
   */
  private receiveDatagram(frame: QuicFrame, payload: u8[], frameStart: i32): void {
    const size: i64 = toI64(frame.end) - toI64(frameStart)
    if (this.config.maxDatagramFrameSize === 0 || size > this.config.maxDatagramFrameSize) {
      // `fin` is how the frame says it was 0x31, the type with a Length.
      this.fail(
        QUIC_ERROR_PROTOCOL_VIOLATION,
        toI64(frame.fin ? QUIC_FRAME_DATAGRAM_LENGTH : QUIC_FRAME_DATAGRAM)
      )
      return
    }
    this.datagramsIn.push(payload, frame.dataStart, frame.dataLength)
  }

  /**
   * A PATH_CHALLENGE (§8.2.2) on the current path: answered with the same
   * eight bytes. Only the latest four are kept, so a burst of challenges
   * cannot grow anything.
   */
  private receivePathChallenge(frame: QuicFrame, payload: u8[]): void {
    this.queuePathResponse(payload, frame.dataStart)
  }

  /** Queues a PATH_RESPONSE of the eight bytes at `data[from]` on the current path. */
  private queuePathResponse(data: u8[], from: i32): void {
    if (this.pathCount >= 4) {
      this.pathHead = 0
      this.pathCount = 0
    }
    const count: i32 = this.pathCount
    // The ring holds 0 to 3 entries here, so this is never taken.
    if (count < 0 || count >= 4) {
      return
    }
    const base: i32 = quicConnRingAt(toI64(this.pathHead) + toI64(count), 4)
    const ring: u8[] = this.pathData
    for (let k: i32 = 0; base >= 0 && k < QUIC_PATH_DATA_SIZE; k += 1) {
      const to: i32 = quicConnAt(base, k, toI32(ring.length))
      const at: i32 = quicConnAt(from, k, toI32(data.length))
      if (to >= 0 && to < toI32(ring.length) && at >= 0 && at < toI32(data.length)) {
        ring[to] = data[at]
      }
    }
    this.pathCount = count + 1
  }

  /**
   * A PATH_CHALLENGE from another address: kept for `afterPath`, which
   * answers it on the current path when the datagram moved the connection
   * there, and on its own path (`takeProbeInto`) otherwise (§8.2.2, §9.1).
   * Only the latest such challenge is kept, so a response still owed on
   * `probeAddress` is dropped, as a response may be: its data is about to
   * be overwritten.
   */
  private stageProbe(frame: QuicFrame, payload: u8[]): void {
    quicConnCopyAt(this.probeData, 0, payload, frame.dataStart, QUIC_PATH_DATA_SIZE)
    this.probeOwed = false
    this.probeStaged = true
  }

  /**
   * A PATH_RESPONSE (§8.2.3): one matching a PATH_CHALLENGE still out
   * validates the path, whichever path it came on. Once the server has sent
   * a challenge, one matching none — late, or for a path given up — is
   * ignored; before that, none can be expected, and it is a
   * PROTOCOL_VIOLATION (§19.18).
   */
  private receivePathResponse(frame: QuicFrame, payload: u8[]): void {
    if (this.challengesDrawn === 0) {
      this.fail(QUIC_ERROR_PROTOCOL_VIOLATION, toI64(QUIC_FRAME_PATH_RESPONSE))
      return
    }
    if (!this.pathValidating) {
      return
    }
    let matched: boolean = false
    for (let m: i32 = 0; m < this.challengeCount; m += 1) {
      // At most `challengesDrawn` challenges are kept, so the index is never
      // negative; were it, `quicConnRingAt` answers -1 and the slot is skipped.
      const drawn: i64 = this.challengesDrawn
      const last: i64 = drawn >= 1 ? drawn - 1 : -1
      const base: i32 = quicConnRingAt(last >= 0 ? last - toI64(m) : -1, QUIC_CONN_CHALLENGES)
      if (base < 0) {
        continue
      }
      // Not secret once sent, but compared without branching on the bytes all the same.
      matched =
        timingSafeEqualAt(payload, frame.dataStart, this.challengeData, base, QUIC_PATH_DATA_SIZE) || matched
    }
    if (matched) {
      this.pathConfirmed()
    }
  }

  /**
   * Whatever TLS's last step made due: its output moved into each level's
   * CRYPTO stream, the keys of each level it now has secrets for, the
   * client's transport parameters checked once it has read them, and, when
   * the handshake completes, the Handshake keys discarded (RFC 9001 §4.9.2),
   * HANDSHAKE_DONE queued (§4.1.2) and the client given more connection IDs.
   */
  afterTls(): void {
    const tls: TlsServer | null = this.tls
    if (tls === null || this.closed()) {
      return
    }
    if (!this.initial.discarded) {
      this.initial.appendCrypto(tls.outputInitial, tls.outputInitialLength)
      tls.clearOutput(TLS_LEVEL_INITIAL)
    }
    if (!this.handshake.discarded) {
      this.handshake.appendCrypto(tls.outputHandshake, tls.outputHandshakeLength)
      tls.clearOutput(TLS_LEVEL_HANDSHAKE)
    }
    const aead: i32 = quicConnAead(tls.suite)
    if (
      !this.handshake.discarded &&
      this.handshake.writeKeys === null &&
      tls.state !== TLS_STATE_WAIT_CLIENT_HELLO
    ) {
      if (!this.checkPeerParameters(tls)) {
        return
      }
      this.alpn = tls.alpn
      this.serverName = tls.serverName
      if (tls.readKnown(TLS_LEVEL_HANDSHAKE)) {
        this.handshake.readKeys = this.keysFrom(
          this.handshake.keySlot(QUIC_CONN_READ_SLOT),
          aead,
          tls.secrets().clientHandshake
        )
      }
      if (tls.writeKnown(TLS_LEVEL_HANDSHAKE)) {
        this.handshake.writeKeys = this.keysFrom(
          this.handshake.keySlot(QUIC_CONN_WRITE_SLOT),
          aead,
          tls.secrets().serverHandshake
        )
      }
    }
    if (
      !this.applicationTaken &&
      !this.application.discarded &&
      this.application.writeKeys === null &&
      tls.state !== TLS_STATE_WAIT_SIGNATURE
    ) {
      if (tls.writeKnown(TLS_LEVEL_APPLICATION) && tls.readKnown(TLS_LEVEL_APPLICATION)) {
        // The key updates derive from the connection's own `Secret`
        // fields, so the application secrets are copied into those of the
        // suite's width and wiped in `TlsServer`, leaving one copy of each.
        const pool: TlsSecretPool = tls.secrets()
        const writeSlot: QuicKeysSlot = this.application.keySlot(
          this.appWriteSlot === 0 ? QUIC_CONN_APP_WRITE_SLOTS : QUIC_CONN_APP_WRITE_SLOTS + 1
        )
        const readSlot: QuicKeysSlot = this.application.keySlot(this.appReadSlot)
        if (aead === QUIC_AEAD_AES_256_GCM) {
          exposeWith(pool.serverApplication, this.writeSecret384, tlsHeldCopyOver)
          exposeWith(pool.clientApplication, this.readSecret384, tlsHeldCopyOver)
        } else {
          exposeWith(pool.serverApplication, this.writeSecret256, tlsHeldCopyOver)
          exposeWith(pool.clientApplication, this.readSecret256, tlsHeldCopyOver)
        }
        this.applicationTaken = true
        // ChaCha20-Poly1305 has no confidentiality limit, and no packet
        // number, so no count of packets, reaches `QUIC_MAX_VARINT`.
        const chacha: boolean = aead === QUIC_AEAD_CHACHA20_POLY1305
        this.integrityLimit = chacha ? QUIC_CONN_INTEGRITY_LIMIT_CHACHA : QUIC_CONN_INTEGRITY_LIMIT_GCM
        this.confidentialityLimit = chacha ? QUIC_MAX_VARINT : QUIC_CONN_CONFIDENTIALITY_LIMIT
        this.scheduleSkip(this.application.nextPn)
        tls.wipeSecret(TLS_SECRET_SERVER_APPLICATION)
        tls.wipeSecret(TLS_SECRET_CLIENT_APPLICATION)
        if (aead === QUIC_AEAD_AES_256_GCM) {
          this.application.writeKeys = this.keysFrom(writeSlot, aead, this.writeSecret384)
          this.application.readKeys = this.keysFrom(readSlot, aead, this.readSecret384)
        } else {
          this.application.writeKeys = this.keysFrom(writeSlot, aead, this.writeSecret256)
          this.application.readKeys = this.keysFrom(readSlot, aead, this.readSecret256)
        }
        this.prepareNextReadKeys()
      }
    }
    if (tls.state === TLS_STATE_CONNECTED && !this.handshakeComplete) {
      this.handshakeComplete = true
      this.recovery.handshakeConfirmed = true
      this.handshakeDonePending = true
      this.state = QUIC_STATE_CONNECTED
      this.discard(this.handshake)
      // The Handshake level's traffic secrets have nothing left to derive
      // once it is discarded (TLS wipes the handshake secret itself).
      tls.wipeSecret(TLS_SECRET_CLIENT_HANDSHAKE)
      tls.wipeSecret(TLS_SECRET_SERVER_HANDSHAKE)
      this.topUpConnectionIds()
    }
  }

  /**
   * The client's transport parameters (RFC 9000 §7.3, §7.4, §18.2): they must
   * parse, and must name as `initial_source_connection_id` the SCID its first
   * Initial came from. Missing, that is TRANSPORT_PARAMETER_ERROR; wrong, a
   * PROTOCOL_VIOLATION. Answers whether they hold, closing the connection
   * when they do not. The streams take the client's limits from them, and
   * the datagrams its `max_datagram_frame_size`.
   */
  private checkPeerParameters(tls: TlsServer): boolean {
    const p: QuicTransportParameters = quicParseTransportParametersInto(
      this.parsedParameters,
      tls.clientTransportParameters,
      false
    )
    if (p.error !== QUIC_ERROR_NO_ERROR || !p.hasInitialScid) {
      this.fail(QUIC_ERROR_TRANSPORT_PARAMETER, toI64(QUIC_FRAME_CRYPTO))
      return false
    }
    if (
      toI32(p.initialScid.length) !== this.peerScidLength ||
      !timingSafeEqualAt(p.initialScid, 0, this.peerScid, QUIC_CONN_FROM, this.peerScidLength)
    ) {
      this.fail(QUIC_ERROR_PROTOCOL_VIOLATION, toI64(QUIC_FRAME_CRYPTO))
      return false
    }
    this.peerParameters = p
    this.streams.setPeerLimits(
      p.initialMaxData,
      p.initialMaxStreamDataBidiLocal,
      p.initialMaxStreamDataBidiRemote,
      p.initialMaxStreamDataUni,
      p.initialMaxStreamsBidi,
      p.initialMaxStreamsUni
    )
    this.peerMaxDatagramFrame = p.maxDatagramFrameSize
    this.recovery.maxAckDelay = p.maxAckDelay
    return true
  }

  /** Discards a space's keys and CRYPTO state (RFC 9001 §4.9), wiping the keys. */
  private discard(space: QuicConnSpace): void {
    if (space.discarded) {
      return
    }
    space.discarded = true
    // RFC 9002 §6.4: the space's packets leave flight, uncounted.
    this.recovery.discardSpace(space.level)
    space.cryptoResendLow = -1
    space.cryptoResendHigh = -1
    space.probes = 0
    quicConnWipeKeys(space.readKeys)
    quicConnWipeKeys(space.writeKeys)
    space.wipeKeySlots()
    space.readKeys = null
    space.writeKeys = null
    space.cryptoOutLength = 0
    space.cryptoOutHead = 0
  }

  /**
   * The HMAC-SHA256 under the connection's seed of the sequence number
   * `sequence`, whose first 8 bytes are the local connection ID of that
   * number, into `cidScratch`: so the IDs are unlinkable to anyone without
   * the seed and need no more entropy. It runs in the connection's HMAC
   * scratch inside an arena block, and wipes the MAC and the scratch.
   */
  private deriveConnectionId(sequence: i64): void {
    const mac: HmacSha256Scratch = this.kdf.sha256
    using _scope = arena()
    const counter: u8[] = new Array<u8>(8)
    for (let k: i32 = 0; k < 8 && k < toI32(counter.length); k += 1) {
      counter[k] = toU8(toI32((sequence >> (toI64(7 - k) * 8)) & 255))
    }
    const tag: u8[] = new Array<u8>(32)
    // Every window is a whole array (the seed, the 8-byte counter, the
    // 32-byte tag), so none of the three answers `false`.
    mac.begin(this.cidSeed, QUIC_CONN_FROM, toI32(this.cidSeed.length))
    mac.update(counter, QUIC_CONN_FROM, toI32(counter.length))
    mac.finishInto(tag, QUIC_CONN_FROM)
    for (
      let k: i32 = 0;
      k < QUIC_CONN_CID_LENGTH && k < toI32(tag.length) && k < toI32(this.cidScratch.length);
      k += 1
    ) {
      this.cidScratch[k] = tag[k]
    }
    secureZero(tag)
    mac.wipe()
  }

  /**
   * Issues local connection IDs until the client holds as many as it said it
   * would take (its `active_connection_id_limit`), up to
   * `QUIC_CONN_LOCAL_CIDS` at once and `QUIC_CONN_MAX_ISSUED_CIDS` in all;
   * each goes out in a NEW_CONNECTION_ID frame with the stateless reset
   * token the configuration's static key gives it. Each ID and token is made
   * in the slot's scratch and copied into the table, so issuing keeps
   * nothing (QUIC-3).
   */
  private topUpConnectionIds(): void {
    if (!this.handshakeComplete) {
      return
    }
    let want: i64 = this.peerParameters.activeConnectionIdLimit
    if (want > toI64(QUIC_CONN_LOCAL_CIDS)) {
      want = toI64(QUIC_CONN_LOCAL_CIDS)
    }
    while (this.cids.nextLocal < QUIC_CONN_MAX_ISSUED_CIDS && toI64(this.cids.activeLocal()) < want) {
      this.deriveConnectionId(this.cids.nextLocal)
      quicWorkerMark(this.config, this.cidScratch)
      quicConnResetTokenInto(
        this.kdf.sha256,
        this.config.statelessResetKey,
        this.cidScratch,
        QUIC_CONN_FROM,
        QUIC_CONN_CID_LENGTH,
        this.tokenScratch,
        QUIC_CONN_FROM
      )
      const added: i64 = this.cids.addLocal(this.cidScratch, this.tokenScratch)
      secureZero(this.tokenScratch)
      if (added < 0) {
        return
      }
    }
  }

  /**
   * What CertificateVerify must sign while the handshake waits for it, else `null` (see
   * `TlsServer.signatureInput`).
   *
   * @returns The bytes to sign with the certificate's key, or `null` when no signature is owed or the
   *   connection has closed.
   */
  signatureInput(): u8[] | null {
    const tls: TlsServer | null = this.tls
    if (tls === null || this.closed()) {
      return null
    }
    return tls.signatureInput()
  }

  /**
   * Hands the signature over `signatureInput()` to TLS, which writes the
   * rest of the server's flight. Answers 0, or the CRYPTO_ERROR the
   * connection closed with when TLS refused it (a call at the wrong time, or
   * an empty signature: `internal_error`).
   *
   * @param signature The certificate key's signature over `signatureInput()`, in the encoding the
   *   negotiated TLS signature scheme uses.
   * @returns 0 when TLS took the signature, or the error the connection has closed with (also when it
   *   was already closed). It is also 0, with nothing signed, when the connection has no TLS session
   *   and has not failed.
   */
  sign(signature: u8[]): i64 {
    const tls: TlsServer | null = this.tls
    if (tls === null || this.closed()) {
      return this.error
    }
    const alert: i32 = tls.sign(signature)
    if (alert !== 0) {
      this.fail(QUIC_ERROR_CRYPTO + toI64(alert), QUIC_CONN_NONE)
      return this.error
    }
    this.afterTls()
    return QUIC_ERROR_NO_ERROR
  }

  /**
   * The effective idle timeout in milliseconds (RFC 9000 §10.1): the smaller
   * of the two sides' `max_idle_timeout`, or the one that is not 0, raised to
   * `QUIC_CONN_IDLE_FLOOR` and to three probe timeouts; -1 when both are 0,
   * for none. Until the client's transport parameters are read, the server's
   * own alone.
   */
  private idleTimeout(): i64 {
    const local: i64 = this.config.maxIdleTimeout
    const peer: i64 = this.peerParameters.maxIdleTimeout
    let timeout: i64 = local
    if (local === 0 || (peer !== 0 && peer < local)) {
      timeout = peer
    }
    if (timeout === 0) {
      return -1
    }
    const probe: i64 = this.recovery.probeTimeout()
    let floor: i64 = quicConnSum(quicConnSum(probe, probe), probe)
    if (floor < QUIC_CONN_IDLE_FLOOR) {
      floor = QUIC_CONN_IDLE_FLOOR
    }
    return timeout < floor ? floor : timeout
  }

  /**
   * When the idle timeout passes, or -1 when there is none or the timer has not started.
   *
   * @returns The time in the caller's milliseconds, or -1.
   */
  idleDeadline(): i64 {
    const timeout: i64 = this.idleTimeout()
    const since: i64 = this.idleSince
    return timeout >= 0 && since >= 0 ? quicConnSum(since, timeout) : -1
  }

  /**
   * When `handleTimer` is next due, in the caller's milliseconds: the idle
   * timeout, loss recovery's timer (a time-threshold loss or the probe
   * timeout), an early probe while a stream's send buffer is full behind
   * bytes in flight, the end of a key update's probe timeout, or, while a path is
   * validated, its PATH_CHALLENGE's resend or the end of its validation,
   * whichever comes first; once the connection has closed, the end of its closing or
   * draining period, when its keys are wiped. -1 when nothing is timed:
   * before the first packet, while a closed connection's own close has not
   * gone out (`takeDatagram` sends it), once a closed connection's keys are
   * wiped, and with no idle timeout, nothing in flight, no update pending
   * and no path being validated.
   *
   * @returns The time in the caller's milliseconds at which to call `handleTimer`, or -1.
   */
  deadline(): i64 {
    if (this.closed()) {
      return this.closingUntil
    }
    if (this.state === QUIC_STATE_WAIT_INITIAL) {
      return -1
    }
    let due: i64 = this.idleDeadline()
    if (this.keyRetainUntil >= 0 && (due < 0 || this.keyRetainUntil < due)) {
      due = this.keyRetainUntil
    }
    const recovery: i64 = this.recovery.deadline(this.amplificationBlocked())
    if (recovery >= 0 && (due < 0 || recovery < due)) {
      due = recovery
    }
    const early: i64 = this.earlyProbeAt(due >= 0 ? due : 9223372036854775807)
    if (early >= 0 && (due < 0 || early < due)) {
      due = early
    }
    if (this.pathValidating) {
      const path: i64 =
        this.challengeResendAt < this.challengeUntil ? this.challengeResendAt : this.challengeUntil
      if (due < 0 || path < due) {
        due = path
      }
    }
    return due
  }

  /**
   * Whether the anti-amplification limit stops the server sending (RFC 9000
   * §8.1): the client's address is not validated and three times what it
   * sent leaves no room for a whole datagram.
   *
   * @returns True while the address (or a new path being validated) has no budget left for a datagram.
   */
  amplificationBlocked(): boolean {
    return (
      (!this.addressValidated &&
        quicConnThrice(this.bytesReceived, this.bytesSent) < toI64(QUIC_CONN_DATAGRAM_SIZE)) ||
      this.pathBudget() < QUIC_CONN_PATH_MIN
    )
  }

  /**
   * What the path being validated still lets the server send: three times
   * what came from it since the connection moved there, less what went
   * (RFC 9000 §9.3.1, §8.1). Unlimited, as `QUIC_MAX_VARINT`, on a validated path.
   */
  private pathBudget(): i64 {
    return this.pathValidating ? quicConnThrice(this.pathReceived, this.pathSent) : QUIC_MAX_VARINT
  }

  /**
   * Runs whatever is due by `now`, the caller's monotonic time in milliseconds;
   * call it at `deadline()`, or any time. Past the idle timeout the connection
   * closes silently (`QUIC_STATE_TIMED_OUT`, RFC 9000 §10.1): no
   * CONNECTION_CLOSE, every key wiped. Past the closing or draining period of a
   * connection that closed, every key is wiped (§10.2). Past a key update's
   * probe timeout the previous read keys are wiped and the next generation's
   * derived (RFC 9001 §6.5).
   *
   * Past loss recovery's timer, packets lost by the time threshold have their
   * frames queued again, or a probe timeout queues every space's packets in
   * flight and asks for a probe (RFC 9002 §6.1.2, §6.2.4): `takeDatagram` then
   * sends it. Past the early probe's time, while a stream's send buffer is
   * full behind bytes in flight, a probe is asked for the same way, so the
   * client answers from wherever its NAT now sends it.
   * `receive` and `takeDatagram` run it themselves. Time never runs
   * backwards here: an earlier `now` than one already given counts as that one.
   *
   * @param now The caller's monotonic time in milliseconds.
   */
  handleTimer(now: i64): void {
    this.runClocks(now)
    this.runRecoveryTimer()
    this.runEarlyProbe()
  }

  /**
   * `handleTimer`'s idle timeout, key retention and the end of the closing
   * or draining period, which `receive` runs before it reads a datagram.
   */
  private runClocks(now: i64): void {
    if (now > this.now) {
      this.now = now
    }
    if (this.closed()) {
      // RFC 9000 §10.2: past the period, nothing more goes out, so the keys
      // kept for the CONNECTION_CLOSE are wiped (QUIC-2).
      if (this.closingUntil >= 0 && this.now >= this.closingUntil) {
        this.closeSent = true
        this.wipeAll()
      }
      return
    }
    if (this.state === QUIC_STATE_WAIT_INITIAL) {
      return
    }
    const idle: i64 = this.idleDeadline()
    if (idle >= 0 && this.now >= idle) {
      this.state = QUIC_STATE_TIMED_OUT
      this.error = QUIC_ERROR_NO_ERROR
      this.closeSent = true
      this.wipeAll()
      return
    }
    this.runPathClock()
    if (this.keyRetainUntil >= 0 && this.now >= this.keyRetainUntil) {
      this.prepareNextReadKeys()
    }
  }

  /**
   * The path being validated's timers (RFC 9000 §8.2.4, §9.3.2): past
   * `challengeUntil`, max(3 PTO, 6 kInitialRtt) after the move, validation
   * has failed and the connection goes back to the last validated address;
   * past `challengeResendAt`, a probe timeout after the last challenge, a
   * fresh one is drawn and sent. A server's handshake validates the
   * client's address and the handshake confirms the connection before any
   * move, so there is always an address to go back to: the case where
   * there is none, which RFC 9000 §9.3.2 closes silently, cannot arise.
   */
  private runPathClock(): void {
    if (!this.pathValidating) {
      return
    }
    if (this.now >= this.challengeUntil) {
      this.sendResponsesBack()
      quicConnCopyAt(this.pathCurrent, 0, this.pathValidated, 0, QUIC_CONN_ADDRESS_SIZE)
      this.endValidation()
      return
    }
    if (this.now >= this.challengeResendAt) {
      this.drawChallenge()
    }
  }

  /**
   * Notes where the datagram about to be read came from, before any of it
   * is: answers false for one to drop unread. The first Initial's address
   * is the connection's, and validated by the handshake. Until the handshake
   * is confirmed the client may not move (RFC 9000 §9), and a datagram from
   * another address is dropped — so a forged Initial or Handshake packet
   * from elsewhere cannot move the connection, nor take the server's
   * flight. A carrier that passes no address leaves every path rule off.
   */
  private notePath(address: u8[]): boolean {
    this.arrivalOther = false
    this.migrateOwed = false
    this.probeStaged = false
    if (toI32(address.length) !== QUIC_CONN_ADDRESS_SIZE) {
      return true
    }
    if (this.state === QUIC_STATE_WAIT_INITIAL) {
      quicConnCopyAt(this.pathCurrent, 0, address, 0, QUIC_CONN_ADDRESS_SIZE)
      quicConnCopyAt(this.pathValidated, 0, address, 0, QUIC_CONN_ADDRESS_SIZE)
      this.pathKnown = true
      return true
    }
    if (!this.pathKnown || quicConnSameAddress(address, this.pathCurrent, false)) {
      return true
    }
    if (!this.handshakeComplete) {
      return false
    }
    quicConnCopyAt(this.pathArrival, 0, address, 0, QUIC_CONN_ADDRESS_SIZE)
    this.arrivalOther = true
    return true
  }

  /**
   * What a datagram of `len` bytes, now read, does to the paths: one from
   * another address whose newest non-probing packet moved the connection
   * moves it (§9.3), and a challenge it carried is answered on the new
   * path; one that moved nothing has its challenge answered on its own path
   * (`takeProbeInto`). A datagram that authenticated nothing does neither.
   * What came from the path being validated adds to its limit.
   */
  private afterPath(counted: boolean, len: i32): void {
    if (!counted) {
      return
    }
    if (this.arrivalOther) {
      if (!this.migrateOwed) {
        if (this.probeStaged) {
          quicConnCopyAt(this.probeAddress, 0, this.pathArrival, 0, QUIC_CONN_ADDRESS_SIZE)
          this.probeBudget = quicConnThrice(toI64(len), 0)
          this.probeOwed = true
        }
        return
      }
      const swapped: boolean = this.migrate(this.pathArrival)
      if (this.probeStaged && !swapped) {
        this.queuePathResponse(this.probeData, toI32(0))
      }
    }
    if (this.pathValidating) {
      this.pathReceived = quicConnSum(this.pathReceived, toI64(len))
    }
  }

  /**
   * Moves the connection to `address` (RFC 9000 §9.3): its datagrams go
   * there from now. Back to the last validated address, nothing more is
   * needed, and a validation under way stops — which is how a forged
   * source, a copy of the client's packet sent on from elsewhere, loses the
   * connection to the client's next packet (§9.3.3). Anywhere else, the
   * path is validated with a PATH_CHALLENGE, and until it is the server
   * sends there only three times what it received from it (§9.3.1). The
   * peer's connection ID is kept: the client chose not to change it, and a
   * NAT rebinding never does (§9.5). Answers whether the challenge staged
   * in `probeData` is already queued on the new path (`sendResponsesBack`).
   */
  private migrate(address: u8[]): boolean {
    const swapped: boolean = this.sendResponsesBack()
    quicConnCopyAt(this.pathCurrent, 0, address, 0, QUIC_CONN_ADDRESS_SIZE)
    if (quicConnSameAddress(address, this.pathValidated, false)) {
      this.endValidation()
      return swapped
    }
    this.endValidation()
    this.pathValidating = true
    const probe: i64 = this.recovery.probeTimeout()
    const span: i64 = quicConnSum(quicConnSum(probe, probe), probe)
    this.challengeUntil = quicConnSum(
      this.now,
      span > QUIC_CONN_VALIDATION_FLOOR ? span : QUIC_CONN_VALIDATION_FLOOR
    )
    this.drawChallenge()
    return swapped
  }

  /**
   * Before `pathCurrent` changes: a PATH_RESPONSE still owed there answers
   * a challenge that came from there, so it goes there, not to the new
   * address (RFC 9000 §8.2.2) — the latest one, on the probe route
   * (`takeProbeInto`), within what that path may still be sent: no limit
   * once validated, else its own 3x (§8.1). The others are dropped, as a
   * response may be. A challenge staged in `probeData` by the datagram
   * being read swaps into the ring in its place, owed on the new address,
   * and the answer is true; otherwise false. A response still owed on the
   * probe route is never overwritten: the ring's are dropped instead.
   */
  private sendResponsesBack(): boolean {
    if (this.pathCount <= 0) {
      return false
    }
    if (this.probeOwed) {
      this.pathCount = 0
      return false
    }
    const base: i32 = quicConnRingAt(toI64(this.pathHead) + toI64(this.pathCount) - 1, 4)
    // The ring holds an entry here, so its base is never negative.
    if (base < 0) {
      this.pathCount = 0
      return false
    }
    const swapped: boolean = this.probeStaged
    const probe: u8[] = this.probeData
    const ring: u8[] = this.pathData
    for (let k: i32 = 0; k < QUIC_PATH_DATA_SIZE; k += 1) {
      const to: i32 = quicConnAt(base, k, toI32(ring.length))
      if (k < toI32(probe.length) && to >= 0 && to < toI32(ring.length)) {
        const kept: u8 = probe[k]
        probe[k] = ring[to]
        ring[to] = kept
      }
    }
    this.pathHead = base / QUIC_PATH_DATA_SIZE
    this.pathCount = swapped ? 1 : 0
    quicConnCopyAt(this.probeAddress, 0, this.pathCurrent, 0, QUIC_CONN_ADDRESS_SIZE)
    if (!this.pathValidating) {
      this.probeBudget = toI64(QUIC_CONN_DATAGRAM_SIZE)
    } else {
      const left: i64 = quicConnThrice(this.pathReceived, this.pathSent)
      this.probeBudget = left > 0 ? left : 0
    }
    this.probeOwed = true
    return swapped
  }

  /**
   * Draws the next PATH_CHALLENGE's eight bytes from the ID seed's HMAC
   * under `QUIC_CONN_CHALLENGE_SEQUENCE` (§8.2.1: unpredictable), keeps
   * them with the two before, and owes the challenge; its resend is due a
   * probe timeout later.
   */
  private drawChallenge(): void {
    const drawn: i64 = this.challengesDrawn
    this.deriveConnectionId(quicConnSum(QUIC_CONN_CHALLENGE_SEQUENCE, drawn))
    const base: i32 = quicConnRingAt(drawn, QUIC_CONN_CHALLENGES)
    if (base >= 0) {
      quicConnCopyAt(this.challengeData, base, this.cidScratch, 0, QUIC_PATH_DATA_SIZE)
    }
    secureZero(this.cidScratch)
    this.challengesDrawn = quicConnSum(drawn, 1)
    const count: i32 = this.challengeCount
    if (count < QUIC_CONN_CHALLENGES) {
      this.challengeCount = count + 1
    }
    this.challengeOwed = true
    this.challengeResendAt = quicConnSum(this.now, this.recovery.probeTimeout())
  }

  /**
   * The path being validated answered (§8.2.3): it is the validated
   * address now. Congestion control and the RTT estimate start again on a
   * new address, but not when only the port changed, which is the same
   * network path behind a rebinding NAT (§9.4); ECN is tested again either
   * way (§13.4.2).
   */
  private pathConfirmed(): void {
    const portOnly: boolean = quicConnSameAddress(this.pathCurrent, this.pathValidated, true)
    quicConnCopyAt(this.pathValidated, 0, this.pathCurrent, 0, QUIC_CONN_ADDRESS_SIZE)
    this.endValidation()
    if (!portOnly) {
      this.recovery.resetPath()
      this.pmtuReset()
    }
    this.recovery.restartEcn()
  }

  /** Stops validating a path: no challenge is owed, kept or timed. */
  private endValidation(): void {
    this.pathValidating = false
    this.challengeOwed = false
    this.challengeCount = 0
    this.challengeResendAt = -1
    this.challengeUntil = -1
    this.pathReceived = 0
    this.pathSent = 0
  }

  /** Adds `n` bytes sent to the path being validated's count. */
  private notePathSent(n: i32): void {
    if (this.pathValidating) {
      this.pathSent = quicConnSum(this.pathSent, toI64(n))
    }
  }

  /** Clears every path field for a new connection, in the arrays the slot keeps. */
  private forgetPath(): void {
    quicConnZeroAt(this.pathCurrent)
    quicConnZeroAt(this.pathValidated)
    quicConnZeroAt(this.pathArrival)
    quicConnZeroAt(this.probeAddress)
    quicConnZeroAt(this.probeData)
    quicConnZeroAt(this.challengeData)
    this.endValidation()
    this.probeBudget = 0
    this.challengesDrawn = 0
    this.pathKnown = false
    this.arrivalOther = false
    this.pathFrameStaged = false
    this.probeOwed = false
    this.probeStaged = false
    this.nonProbing = false
    this.migrateOwed = false
  }

  /**
   * Where this connection's datagrams go now: the 18-byte `nish:net`
   * address `receiveWindowFrom` last moved it to, or the first Initial's.
   * A carrier sends every datagram of `takeDatagramInto` here; it is empty
   * (all zero) for a connection fed by `receiveWindow` alone.
   *
   * @returns The connection's own address array, borrowed: it changes in place when the connection
   *   moves, so copy it to keep it.
   */
  sendAddress(): u8[] {
    return this.pathCurrent
  }

  /**
   * Writes the PATH_RESPONSE owed on another path (§8.2.2, §9.1) into `out`
   * at `at`, which needs `QUIC_CONN_DATAGRAM_SIZE` bytes of room, and
   * answers its length, or 0 when none is owed: a 1-RTT packet with that
   * frame alone, padded to 1200 bytes or to three times what came from the
   * path (§8.1), whichever is less. The carrier sends it to
   * `probeAddress`, before `takeDatagramInto`'s datagrams. It is answered
   * once and never sent again (§13.3).
   *
   * @param out Where the datagram is written.
   * @param at Where in `out` it starts; `out` needs `QUIC_CONN_DATAGRAM_SIZE` bytes from here.
   * @param now The caller's monotonic time in milliseconds; timers due by then run first.
   * @returns The datagram's length in bytes, or 0 when no PATH_RESPONSE is owed, the connection is closed,
   *   the handshake is not complete, the room is short, or the packet cannot be built within the path's budget (the
   *   owed PATH_RESPONSE is then dropped).
   */
  takeProbeInto(out: u8[], at: i32, now: i64): i32 {
    this.handleTimer(now)
    if (
      !this.probeOwed ||
      this.closed() ||
      !this.handshakeComplete ||
      at < 0 ||
      at > toI32(out.length) - QUIC_CONN_DATAGRAM_SIZE
    ) {
      return 0
    }
    this.probeOwed = false
    const size: i32 =
      this.probeBudget < toI64(QUIC_CONN_DATAGRAM_SIZE) ? toI32(this.probeBudget) : QUIC_CONN_DATAGRAM_SIZE
    this.beforeDatagram()
    this.datagramEcn = 0
    let n: i32 = 0
    {
      using _scope = arena()
      n = this.buildProbe(out, at, size)
    }
    // Both are byte counts far from the ends of `i64`, so the difference is
    // exact; a negative `n`, no bytes built, spends nothing.
    if (n > 0) {
      this.probeBudget = quicConnSum(this.probeBudget, toI64(0 - n))
    }
    return n
  }

  /** `takeProbeInto`'s packet, of `size` bytes at `out[at]`, built and sealed; 0 when it does not fit. */
  private buildProbe(out: u8[], at: i32, size: i32): i32 {
    const space: QuicConnSpace = this.application
    const overhead: i32 = this.overhead(space)
    if (overhead === 0 || toI64(size) < toI64(overhead) + toI64(1 + QUIC_PATH_DATA_SIZE)) {
      return 0
    }
    const start: i64 = toI64(at) + toI64(overhead) - toI64(QUIC_AEAD_TAG_SIZE)
    const end: i64 = toI64(at) + toI64(size) - toI64(QUIC_AEAD_TAG_SIZE)
    // Both lie inside `out`, which the caller sized, so these are never taken.
    if (start < 0 || end > toI64(out.length)) {
      return 0
    }
    if (end < start) {
      return 0
    }
    space.clearStaged()
    const payloadStart: i32 = toI32(start)
    const payloadEnd: i32 = toI32(end)
    const next: i32 = quicPutPathData(
      out,
      payloadStart,
      payloadEnd,
      QUIC_FRAME_PATH_RESPONSE,
      this.probeData,
      0
    )
    if (next < 0) {
      return 0
    }
    return this.sealAt(space, out, at, quicPutPadding(out, next, toI32(toI64(payloadEnd) - toI64(next))))
  }

  /**
   * When a sender blocked by its own stream buffer sends an ack-eliciting
   * probe, or -1 when it need not. A stream whose send buffer is full
   * behind a hole (`QuicStreams.bufferBlocked`) sends nothing new until
   * the hole is acknowledged; once the client has acknowledged everything
   * in flight it has nothing to acknowledge and sends nothing either, so a
   * NAT rebind in that gap is never seen and every later packet, burst and
   * probe timeout alike, goes to the old binding. Half a smoothed RTT after
   * the last ack-eliciting packet, with the Application Data space's
   * largest acknowledged packet moved since the last such probe, one
   * datagram goes regardless of the window (a PING when nothing else is
   * queued), so the client always has one to answer, from wherever it now
   * is (RFC 9000 §9.3). One per acknowledgment that advances the space, so
   * up to two full datagrams a round trip, a buffer-limited transfer that
   * lost nothing included, since the probe carries any other stream's queued
   * data; none while the sent ring is full, where a probe would resend the
   * oldest packet in flight instead. After a validated migration
   * `resetPath` puts the smoothed RTT back to the 333 ms initial RTT, so the
   * probe waits about 166 ms until the new path's first sample. The probe
   * timeout still runs as before. With the NAT beside the client, a rebind after the probe
   * arrives and before the next burst does is still missed: only the client
   * sending can close that half round trip.
   *
   * @param by the latest time of use to the caller: a probe due after it answers -1, without the walk over every stream
   */
  private earlyProbeAt(by: i64): i64 {
    if (this.state !== QUIC_STATE_CONNECTED || this.application.probes > 0) {
      return -1
    }
    const sent: QuicSentPackets | null = this.recovery.space(TLS_LEVEL_APPLICATION)
    if (
      sent === null ||
      sent.inFlight === 0 ||
      sent.lastAckEliciting < 0 ||
      sent.largestAcked <= this.earlyProbeAcked ||
      sent.full()
    ) {
      return -1
    }
    const half: i64 = this.recovery.smoothedRtt / 2
    const at: i64 = quicConnSum(
      sent.lastAckEliciting,
      half > QUIC_RECOVERY_GRANULARITY ? half : QUIC_RECOVERY_GRANULARITY
    )
    // This runs for every datagram built, and the walk visits every stream, so it comes last.
    return at <= by && this.streams.bufferBlocked() ? at : -1
  }

  /** The early probe of `earlyProbeAt`, if it is due. */
  private runEarlyProbe(): void {
    if (this.earlyProbeAt(this.now) < 0) {
      return
    }
    const sent: QuicSentPackets | null = this.recovery.space(TLS_LEVEL_APPLICATION)
    if (sent !== null) {
      this.earlyProbeAcked = sent.largestAcked
      this.application.probes = 1
    }
  }

  /** Loss recovery's timer, if it is due (RFC 9002 §6.2, A.9). */
  private runRecoveryTimer(): void {
    if (this.closed() || this.state === QUIC_STATE_WAIT_INITIAL) {
      return
    }
    const kind: i32 = this.recovery.onTimeout(this.now, this.amplificationBlocked())
    if (kind === QUIC_RECOVERY_TIMEOUT_LOSS) {
      const level: i32 = this.recovery.timeoutSpace
      const sent: QuicSentPackets | null = this.recovery.space(level)
      if (sent !== null) {
        this.packetsLost(this.spaceAt(level), sent)
      }
    } else if (kind === QUIC_RECOVERY_TIMEOUT_PTO) {
      this.probe()
    }
  }

  /**
   * Starts a key update from the server (RFC 9001 §6.1): the write keys move
   * to the next generation and the Key Phase bit of every packet after
   * toggles; the client follows when it reads one. Answers whether it did.
   * It does not while it may not: before the handshake is confirmed, while
   * an update is still in flight (the client has not answered the last one,
   * or answered it less than a probe timeout ago, so the next read keys are
   * not ready), and until the client has acknowledged a packet sent with the
   * current keys.
   *
   * @returns True when the update started, false when it may not yet.
   */
  updateKeys(): boolean {
    if (
      this.state !== QUIC_STATE_CONNECTED ||
      this.writePhase !== this.readPhase ||
      !this.otherIsNext ||
      this.application.largestAcked < this.writePhaseFirst
    ) {
      return false
    }
    return this.updateWriteKeys()
  }

  /**
   * Draws where the next Application Data packet number is skipped (RFC
   * 9000 §21.4): `QUIC_CONN_SKIP_MIN` plus up to `QUIC_CONN_SKIP_SPREAD - 1`
   * packets past `from`, the distance taken from the ID seed's HMAC under
   * `QUIC_CONN_SKIP_SEQUENCE`, so a client that saw where the last gaps fell
   * cannot tell where the next will.
   */
  private scheduleSkip(from: i64): void {
    const drawn: i64 = this.skipsDrawn
    this.deriveConnectionId(quicConnSum(QUIC_CONN_SKIP_SEQUENCE, drawn))
    this.skipsDrawn = quicConnSum(drawn, 1)
    let draw: i64 = 0
    for (let k: i32 = 0; k < 4 && k < toI32(this.cidScratch.length); k += 1) {
      draw = (draw << 8) | toI64(this.cidScratch[k])
    }
    secureZero(this.cidScratch)
    this.nextSkip = quicConnSum(from, quicConnSum(QUIC_CONN_SKIP_MIN, draw % QUIC_CONN_SKIP_SPREAD))
  }

  // ---- Streams ------------------------------------------------------------------

  /**
   * The ID of the next stream with something new for the application — the
   * client opened it, it has bytes or its FIN to read, it was reset or
   * stopped, or it has room to write again after a short write — or -1
   * when there is none. Each stream comes up once however much happened;
   * read and write it until it has nothing more to say.
   *
   * @returns A stream ID, or -1.
   */
  nextStreamEvent(): i64 {
    return this.streams.nextEvent()
  }

  /**
   * Opens a stream of the server's (RFC 9000 §2.1): bidirectional when
   * `bidirectional`, else unidirectional. Answers its ID, or
   * `QUIC_STREAM_ERR_STATE` when not connected, or `QUIC_STREAM_ERR_LIMIT`
   * when the client's MAX_STREAMS is reached (STREAMS_BLOCKED then goes out)
   * or `localStreams` of the server's are open.
   *
   * @param bidirectional True for a stream both sides send on, false for one only the server sends on.
   * @returns The new stream's ID, or a negative `QUIC_STREAM_ERR_*`.
   */
  openStream(bidirectional: boolean): i64 {
    if (this.state !== QUIC_STATE_CONNECTED) {
      return toI64(QUIC_STREAM_ERR_STATE)
    }
    return this.streams.open(bidirectional)
  }

  /**
   * Writes up to `length` bytes of `buf` from `from` to stream `id`, and
   * finishes its sending side when `fin` and every byte fit. Answers how many
   * bytes it took — fewer than `length` when the stream's buffer is full, in
   * which case `nextStreamEvent` names it again once acknowledgements free
   * room — or a `QUIC_STREAM_ERR_*`: not connected, an unknown stream, one
   * only the client sends on, one already finished or reset, or one the
   * client asked to stop (STOP_SENDING, which this side answered with
   * RESET_STREAM).
   *
   * @param id The stream's ID.
   * @param buf The bytes to send; copied into the stream's buffer, so the caller may reuse it.
   * @param from Where the bytes start in `buf`.
   * @param length How many bytes to offer.
   * @param fin True to finish the sending side once all `length` bytes are taken.
   * @returns The number of bytes taken, 0 to `length`, or a negative `QUIC_STREAM_ERR_*`.
   */
  streamWrite(id: i64, buf: u8[], from: i32, length: i32, fin: boolean): i32 {
    if (this.state !== QUIC_STATE_CONNECTED) {
      return QUIC_STREAM_ERR_STATE
    }
    return this.streams.write(id, buf, from, length, fin)
  }

  /**
   * Reads up to `length` bytes of stream `id` into `buf` from `at`. Answers
   * how many it read, 0 when nothing more has arrived yet, `QUIC_STREAM_END`
   * once every byte up to the FIN was read, `QUIC_STREAM_ERR_RESET` once the
   * client reset the stream (its code is the stream's `resetCode`), or
   * another `QUIC_STREAM_ERR_*`. Reading is what gives the client more credit.
   *
   * @param id The stream's ID.
   * @param buf Where the bytes go.
   * @param at Where in `buf` they start.
   * @param length The most bytes to read.
   * @returns The number of bytes read, 0, `QUIC_STREAM_END`, or a negative `QUIC_STREAM_ERR_*`.
   */
  streamRead(id: i64, buf: u8[], at: i32, length: i32): i32 {
    return this.streams.read(id, buf, at, length)
  }

  /**
   * Abandons stream `id`'s sending side with application error `code` (RESET_STREAM). Answers
   * `QUIC_STREAM_OK` or a `QUIC_STREAM_ERR_*`.
   *
   * @param id The stream's ID; it must be one the server sends on.
   * @param code The application's error code, sent to the client in RESET_STREAM.
   * @returns `QUIC_STREAM_OK`, or a negative `QUIC_STREAM_ERR_*` (`QUIC_STREAM_ERR_STATE` when not
   *   connected).
   */
  streamReset(id: i64, code: i64): i32 {
    if (this.state !== QUIC_STATE_CONNECTED) {
      return QUIC_STREAM_ERR_STATE
    }
    return this.streams.resetStream(id, code)
  }

  /**
   * Asks the client to stop sending on stream `id`, with application error `code` (STOP_SENDING).
   * Answers `QUIC_STREAM_OK` or a `QUIC_STREAM_ERR_*`.
   *
   * @param id The stream's ID; it must be one the client sends on.
   * @param code The application's error code, sent to the client in STOP_SENDING.
   * @returns `QUIC_STREAM_OK`, or a negative `QUIC_STREAM_ERR_*` (`QUIC_STREAM_ERR_STATE` when not
   *   connected).
   */
  streamStopSending(id: i64, code: i64): i32 {
    if (this.state !== QUIC_STATE_CONNECTED) {
      return QUIC_STREAM_ERR_STATE
    }
    return this.streams.stopSending(id, code)
  }

  /**
   * The next run of stream data the client sent, or `null` when there is
   * none: the all-at-once form of `nextStreamEvent` and `streamRead`, which
   * allocates the run it answers. `fin` marks the last of its stream; a
   * stream the client reset is passed over.
   *
   * @returns A new run the caller owns, or `null` when no stream has data or a FIN waiting.
   */
  readStream(): QuicStreamData | null {
    let id: i64 = this.streams.nextEvent()
    while (id >= 0) {
      const stream: QuicStream | null = this.streams.find(id)
      const available: i64 = stream !== null ? stream.readable() : 0
      const data: u8[] = quicConnBytes(available)
      const n: i32 = this.streams.read(id, data, QUIC_CONN_FROM, toI32(available))
      // Every byte up to the FIN read: one more read sees the end, which lets the side finish.
      const end: boolean =
        n === QUIC_STREAM_END ||
        (n > 0 && this.streams.read(id, data, QUIC_CONN_FROM, QUIC_CONN_FROM) === QUIC_STREAM_END)
      if (n > 0 || end) {
        return new QuicStreamData(id, data, end)
      }
      // A reset stream answered QUIC_STREAM_ERR_RESET, which saw it and let
      // it finish; there is nothing to hand over.
      id = this.streams.nextEvent()
    }
    return null
  }

  /**
   * Queues all of `data` on stream `id`, finishing its sending side when
   * `fin`: the all-or-nothing form of `streamWrite`. Answers
   * `QUIC_STREAM_OK`, or `QUIC_STREAM_ERR_*`: the connection is not
   * connected, the stream is unknown, its side is already finished (or the
   * client stopped it), or the data would pass the credit the client gave
   * for the stream or the connection, or the room in the stream's buffer.
   *
   * @param id The stream's ID.
   * @param data The bytes to send; copied, so the caller may reuse it.
   * @param fin True to finish the sending side after `data`.
   * @returns `QUIC_STREAM_OK` when every byte was queued, or a negative `QUIC_STREAM_ERR_*` with nothing
   *   queued.
   */
  writeStream(id: i64, data: u8[], fin: boolean): i32 {
    if (this.state !== QUIC_STATE_CONNECTED) {
      return QUIC_STREAM_ERR_STATE
    }
    const stream: QuicStream | null = this.streams.find(id)
    if (stream === null) {
      return QUIC_STREAM_ERR_UNKNOWN
    }
    if (stream.finQueued || stream.stopCode >= 0 || stream.sendState >= QUIC_SEND_RESET_SENT) {
      return QUIC_STREAM_ERR_FINISHED
    }
    const length: i64 = toI64(toI32(data.length))
    if (
      quicConnSum(stream.sendEnd, length) > stream.sendLimit ||
      quicConnSum(this.streams.writtenTotal, length) > this.streams.sendMaxData ||
      length > stream.room()
    ) {
      return QUIC_STREAM_ERR_FLOW
    }
    const n: i32 = this.streams.write(id, data, QUIC_CONN_FROM, toI32(data.length), fin)
    return n < 0 ? n : QUIC_STREAM_OK
  }

  // ---- Datagrams ----------------------------------------------------------------

  /**
   * The largest DATAGRAM payload `sendDatagram` takes now: what fits the
   * client's `max_datagram_frame_size` with the frame's type and Length, and
   * a 1-RTT packet of `datagramSize()` with the longest packet number; 0
   * when the client takes none, or the server sends none. It grows when
   * path MTU discovery validates a larger datagram, and shrinks again on a
   * fall back to 1200, which drops a queued payload that no longer fits.
   *
   * @returns The payload size in bytes, 0 up to a little under `datagramSize()`.
   */
  maxDatagramPayload(): i32 {
    const entry: QuicCidEntry | null = this.cids.currentPeerEntry()
    const cid: i32 = entry !== null ? entry.length : QUIC_CONN_FROM
    let limit: i64 = toI64(this.datagramSize()) - toI64(cid) - toI64(QUIC_AEAD_TAG_SIZE + 1 + 4)
    if (this.peerMaxDatagramFrame < limit) {
      limit = this.peerMaxDatagramFrame
    }
    // A negative limit leaves no payload either way: below, every payload it
    // gives is negative, and so is answered as none.
    if (limit < 0) {
      limit = 0
    }
    // The frame is its type, a Length of 1, 2 or 4 bytes, and the payload.
    let payload: i64 = limit - 2
    if (payload > 63) {
      payload = limit - 3
    }
    if (payload > 16383) {
      payload = limit - 5
    }
    const entrySize: i64 = toI64(this.datagramsOut.entrySize)
    if (payload > entrySize) {
      payload = entrySize
    }
    return payload > 0 && this.datagramsOut.capacity() > 0 ? toI32(payload) : QUIC_CONN_FROM
  }

  /**
   * Queues `buf[from .. from + length)` as a DATAGRAM (RFC 9221) for the next
   * packet the congestion window allows; it is never sent again if lost.
   * Answers `QUIC_DATAGRAM_OK`, `QUIC_DATAGRAM_ERR_DISABLED` when not
   * connected, the client takes none, or the server takes none and so sends
   * none, `QUIC_DATAGRAM_ERR_TOO_BIG` for a frame past the client's limit or
   * a payload past `maxDatagramPayload()`, or `QUIC_DATAGRAM_ERR_FULL` while
   * the ring holds `QUIC_CONN_DATAGRAM_QUEUE` waiting.
   *
   * @param buf The array holding the payload; copied into the ring, so the caller may reuse it.
   * @param from Where the payload starts in `buf`.
   * @param length The payload's length in bytes.
   * @returns `QUIC_DATAGRAM_OK`, or one of the `QUIC_DATAGRAM_ERR_*` codes above with nothing queued.
   */
  sendDatagram(buf: u8[], from: i32, length: i32): i32 {
    if (
      this.state !== QUIC_STATE_CONNECTED ||
      this.peerMaxDatagramFrame === 0 ||
      this.datagramsOut.capacity() === 0
    ) {
      return QUIC_DATAGRAM_ERR_DISABLED
    }
    if (
      length < 0 ||
      toI64(quicDatagramSize(length)) > this.peerMaxDatagramFrame ||
      length > this.maxDatagramPayload()
    ) {
      return QUIC_DATAGRAM_ERR_TOO_BIG
    }
    if (this.datagramsOut.count >= this.datagramsOut.capacity()) {
      return QUIC_DATAGRAM_ERR_FULL
    }
    return this.datagramsOut.push(buf, from, length) ? QUIC_DATAGRAM_OK : QUIC_DATAGRAM_ERR_TOO_BIG
  }

  /**
   * Copies the oldest DATAGRAM payload the client sent into `buf` at `at`,
   * at most `cap` bytes, and forgets it. Answers its length,
   * `QUIC_DATAGRAM_NONE` when none is waiting, or `QUIC_DATAGRAM_ERR_ROOM`,
   * keeping it, when it does not fit.
   *
   * @param buf Where the payload goes.
   * @param at Where in `buf` it starts.
   * @param cap The most bytes `buf` has room for from `at`.
   * @returns The payload's length in bytes, `QUIC_DATAGRAM_NONE`, or `QUIC_DATAGRAM_ERR_ROOM`.
   */
  readDatagram(buf: u8[], at: i32, cap: i32): i32 {
    return this.datagramsIn.pop(buf, at, cap)
  }

  // ---- Sending ------------------------------------------------------------------

  /**
   * The next datagram to send, or `null` when nothing is due: the
   * allocating form of `takeDatagramInto`, which a test or a recording uses.
   * It is held to `QUIC_CONN_DATAGRAM_SIZE` bytes, so it never sends a path
   * MTU probe nor fills a larger validated path.
   *
   * @param now The caller's monotonic time in milliseconds.
   * @returns A new array the caller owns, at most `QUIC_CONN_DATAGRAM_SIZE` bytes, or `null`.
   */
  takeDatagram(now: i64): u8[] | null {
    const out: u8[] = new Array<u8>(QUIC_CONN_DATAGRAM_SIZE)
    const n: i32 = this.takeDatagramInto(out, QUIC_CONN_FROM, now)
    // `n` is a datagram's length, at most `out`'s `QUIC_CONN_DATAGRAM_SIZE` bytes, so it fits a `u16`.
    return n > 0 && n <= QUIC_CONN_DATAGRAM_SIZE ? quicConnSlice(out, 0, toU16(n)) : null
  }

  /**
   * Writes the next datagram to send into `out` at `at`, which needs
   * `QUIC_CONN_DATAGRAM_SIZE` bytes of room and may take up to `datagramSize()`,
   * or a path MTU probe's size (see `takeDatagramWithin`), and answers its length, or 0 when
   * nothing is due (or the room is not there). Call it until it answers 0 after
   * every `receive`, `sign`, write and `close`. It coalesces an Initial, a
   * Handshake and a 1-RTT packet as each has something to carry, pads a
   * datagram with an ack-eliciting Initial to 1200 bytes (RFC 9000 §14.1), and
   * before the client's address is validated sends only while three times what
   * was received allows (§8.1).
   *
   * After a close it writes the CONNECTION_CLOSE once, then nothing. While the
   * handshake waits for a signature it writes nothing, so the server's flight
   * leaves whole. Lost data goes before new data. While the congestion window
   * is full (RFC 9002 §7), or a space's record of packets in flight is, a space
   * sends only an ACK, unless a probe timeout asked it for a probe.
   *
   * `now` is the caller's time in milliseconds: a datagram that elicits an
   * acknowledgement restarts the idle timer when it is the first since the
   * client's last packet (RFC 9000 §10.1), and once the idle timeout has passed
   * nothing goes out. The datagram is built and sealed in place, inside an
   * arena block: nothing it does allocates past the call. This is not paced: a
   * carrier that paces calls `nish/net/quic-listener`'s
   * `quicListenerTakeFlight` instead.
   *
   * Its contract changed with path MTU discovery: it writes up to the
   * room in `out` from `at`, capped at `datagramSize()` (never past
   * `pathMtuLimit` or `QUIC_CONN_DATAGRAM_MAX`), where it once wrote at
   * most 1200 bytes. A carrier that sizes its buffer from
   * `QUIC_CONN_DATAGRAM_SIZE` keeps getting datagrams of at most that size
   * and is never probed past it; one that hands over a larger buffer must
   * send all of what comes back.
   *
   * @param out Where the datagram is written.
   * @param at Where in `out` it starts; `out` needs `QUIC_CONN_DATAGRAM_SIZE` bytes from here.
   * @param now The caller's monotonic time in milliseconds; timers due by then run first.
   * @returns The datagram's length in bytes, at most what `out` holds from `at` and `datagramSize()`, or 0.
   */
  takeDatagramInto(out: u8[], at: i32, now: i64): i32 {
    // A negative `at` is refused there whatever the room.
    const room: i32 = at < 0 ? 0 : toI32(out.length) - at
    return this.takeDatagramWithin(out, at, room, now)
  }

  /**
   * `takeDatagramInto` with the datagram held to `room` bytes: it is at
   * most `room` and `datagramSize()`, whichever is less. When nothing else
   * is due and `room` has space for it, the datagram is a path MTU probe
   * (see `pathMtu`), so a carrier that wants probing gives at least
   * `QUIC_CONN_DATAGRAM_MAX` bytes of room, and one that gives 1200 never
   * probes. A probe never displaces data: a sender that always has
   * something due does not probe until it runs out, and stays at 1200
   * bytes until then.
   *
   * @param out Where the datagram is written.
   * @param at Where in `out` it starts.
   * @param room The most bytes the datagram may take from `at`; under `QUIC_CONN_DATAGRAM_SIZE`, or past the
   *   end of `out`, nothing is written.
   * @param now The caller's monotonic time in milliseconds; timers due by then run first.
   * @returns The datagram's length in bytes, at most `room` and `QUIC_CONN_DATAGRAM_MAX`, or 0.
   */
  takeDatagramWithin(out: u8[], at: i32, room: i32, now: i64): i32 {
    this.handleTimer(now)
    if (
      this.state === QUIC_STATE_WAIT_INITIAL ||
      this.state === QUIC_STATE_DRAINING ||
      this.state === QUIC_STATE_TIMED_OUT ||
      at < 0 ||
      room < QUIC_CONN_DATAGRAM_SIZE ||
      toI64(at) > toI64(toI32(out.length)) - toI64(room)
    ) {
      return 0
    }
    let n: i32 = 0
    this.datagramEcn = 0
    if (this.state === QUIC_STATE_CLOSING) {
      using _scope = arena()
      n = this.takeCloseInto(out, at)
      return n
    }
    const tls: TlsServer | null = this.tls
    if (tls !== null && tls.state === TLS_STATE_WAIT_SIGNATURE) {
      return 0
    }
    // Unvalidated, a datagram goes only when a whole padded one fits the budget.
    if (this.amplificationBlocked()) {
      return 0
    }
    this.beforeDatagram()
    this.datagramEcn = this.ecnMarking ? this.recovery.ecnCodepoint() : 0
    const size: i32 = this.datagramSize()
    {
      using _scope = arena()
      n = this.buildDatagram(out, at, room < size ? room : size)
      if (n === 0 && this.pmtuDue(room)) {
        n = this.buildPmtuProbe(out, at, this.pmtuNext)
      }
    }
    return n
  }

  /**
   * What the next datagram's Application Data packet needs before it is
   * built, outside the arena block because a key update stores the keys it
   * derives. A datagram carries at most one such packet, so this runs once
   * a packet. From three quarters of the confidentiality limit, each tries a
   * key update, which goes when `updateKeys` allows (RFC 9001 §6.6). And
   * the packet number due to be skipped is (RFC 9000 §21.4): remembered,
   * never sealed nor recorded, and the next skip drawn.
   */
  private beforeDatagram(): void {
    const limit: i64 = this.confidentialityLimit
    // The limit is a positive count, so three quarters of it is a proven difference.
    if (limit >= 0 && this.sealedUnderKey >= limit - limit / 4) {
      this.updateKeys()
    }
    const pn: i64 = this.application.nextPn
    if (pn !== this.nextSkip) {
      return
    }
    const head: i32 = this.skipHead
    const ring: i64[] = this.skipped
    if (head >= 0 && head < toI32(ring.length)) {
      ring[head] = pn
    }
    // The head stays in 0 .. QUIC_CONN_SKIP_RING - 1, so this is
    // `(head + 1) % QUIC_CONN_SKIP_RING`.
    this.skipHead = head >= 0 && head < QUIC_CONN_SKIP_RING - 1 ? head + 1 : 0
    const next: i64 = quicConnSum(pn, 1)
    this.application.nextPn = next
    this.scheduleSkip(next)
  }

  /**
   * `takeDatagramInto`'s datagram, built and sealed into `out` at `at`: one
   * packet per space with something to carry, each written in place, the
   * last padded when an Initial elicits, then each sealed where it lies.
   * Answers the datagram's length, or 0 when no space had anything.
   */
  private buildDatagram(out: u8[], at: i32, size: i32): i32 {
    let remaining: i32 = size
    // A path being validated has its own 3x limit (§9.3.1), which the
    // datagram may not pass; `amplificationBlocked` kept it above the floor.
    const budget: i64 = this.pathBudget()
    if (budget < toI64(remaining)) {
      remaining = toI32(budget)
    }
    this.pathFrameStaged = false
    let position: i32 = at
    let paddedInitial: boolean = false
    let eliciting: boolean = false
    const open: boolean = this.recovery.canSend()
    let last: i32 = -1
    for (let level: i32 = 0; level < 3; level += 1) {
      const space: QuicConnSpace = this.spaceAt(level)
      space.builtStart = -1
      const overhead: i32 = this.overhead(space)
      const sent: QuicSentPackets | null = this.recovery.space(level)
      if (sent === null || overhead === 0 || toI64(remaining) <= toI64(overhead) + 8) {
        continue
      }
      if (space.probes > 0 && sent.full()) {
        // A probe has to be recorded: the oldest packet gives up its slot,
        // and what it carried, already queued again by the probe, stays queued.
        const slot: i32 = this.recovery.evictOldest(level)
        if (slot >= 0) {
          this.requeue(space, slot)
        }
      }
      const elicit: boolean = space.probes > 0 || (open && !sent.full())
      // Every position here lies inside `out`, so each sum, taken in `i64`,
      // fits an `i32`.
      const payloadStart: i32 = toI32(toI64(position) + toI64(overhead) - toI64(QUIC_AEAD_TAG_SIZE))
      let payloadEnd: i32 = this.buildPayloadInto(
        space,
        out,
        payloadStart,
        toI32(toI64(payloadStart) + toI64(remaining) - toI64(overhead)),
        elicit,
        !sent.full()
      )
      if (payloadEnd <= payloadStart) {
        continue
      }
      // RFC 9001 §5.4.2: the packet number and payload give header
      // protection at least four bytes to sample from.
      const pnLength: i32 = quicPacketNumberLength(space.nextPn, space.largestAcked)
      const written: i64 = toI64(pnLength) + toI64(payloadEnd) - toI64(payloadStart)
      // The packet number is 1 to 4 bytes and the payload never shorter
      // than nothing, so `written` is never negative.
      if (written >= 0 && written < 4) {
        payloadEnd = quicPutPadding(out, payloadEnd, toI32(4 - written))
      }
      eliciting = eliciting || space.stagedEliciting
      // RFC 9000 §14.1: a datagram with an ack-eliciting Initial is padded.
      if (level === TLS_LEVEL_INITIAL) {
        paddedInitial = space.stagedEliciting
      }
      space.builtStart = position
      space.builtEnd = payloadEnd
      last = level
      remaining = toI32(toI64(remaining) + toI64(position) - toI64(payloadEnd) - toI64(QUIC_AEAD_TAG_SIZE))
      position = toI32(toI64(payloadEnd) + toI64(QUIC_AEAD_TAG_SIZE))
    }
    if (last < 0) {
      return 0
    }
    // RFC 9000 §14.1: a datagram with an ack-eliciting Initial is padded;
    // §8.2.1, §8.2.2: so is one with a PATH_CHALLENGE or PATH_RESPONSE, as
    // far as the path's limit lets it, which shows the path carries 1200.
    if ((paddedInitial || this.pathFrameStaged) && remaining > 0) {
      const padded: QuicConnSpace = this.spaceAt(last)
      padded.builtEnd = quicPutPadding(out, padded.builtEnd, remaining)
    }
    if (eliciting && !this.elicitingSent) {
      this.idleSince = this.now
      this.elicitingSent = true
    }
    // A packet that cannot be sealed, which only keys `quicKeys` did not
    // make cause, leaves the datagram unsendable: none of it goes.
    let total: i32 = 0
    let sealed: boolean = true
    for (let level: i32 = 0; level < 3 && level <= last; level += 1) {
      const space: QuicConnSpace = this.spaceAt(level)
      if (space.builtStart >= 0) {
        const n: i32 = this.sealAt(space, out, space.builtStart, space.builtEnd)
        sealed = sealed && n > 0
        // A datagram's packets together fit `out`, so this fits an `i32`.
        total = toI32(toI64(total) + toI64(n))
      }
    }
    if (!sealed) {
      return 0
    }
    this.bytesSent = quicConnSum(this.bytesSent, toI64(total))
    this.notePathSent(total)
    return total
  }

  /**
   * The bytes a packet of `space` takes beyond its payload: the header with
   * its packet number, and the AEAD tag. 0 when the space cannot send: no
   * keys, discarded, or no packet number length for its next number.
   */
  private overhead(space: QuicConnSpace): i32 {
    if (space.writeKeys === null || space.discarded) {
      return 0
    }
    const pnLength: i32 = quicPacketNumberLength(space.nextPn, space.largestAcked)
    if (pnLength === 0) {
      return 0
    }
    if (space.level === TLS_LEVEL_APPLICATION) {
      const entry: QuicCidEntry | null = this.cids.currentPeerEntry()
      const cid: i32 = entry !== null ? entry.length : QUIC_CONN_FROM
      // An ID is at most 20 bytes and a packet number 4, so this fits an `i32`.
      return toI32(toI64(cid) + toI64(pnLength) + toI64(1 + QUIC_AEAD_TAG_SIZE))
    }
    // First byte, version, both IDs with their lengths, the Length (two
    // bytes, always) and, for an Initial, the empty token's length.
    const token: i32 = space.level === TLS_LEVEL_INITIAL ? 1 : 0
    // Each part is a few bytes, so the sum fits an `i32`.
    const fixed: i64 = toI64(7 + QUIC_CONN_CID_LENGTH + 2 + QUIC_AEAD_TAG_SIZE)
    return toI32(fixed + toI64(this.peerScidLength) + toI64(token) + toI64(pnLength))
  }

  /**
   * The frames of one packet of `space`, written into `out[start .. end)`:
   * an ACK when one is due, and, when `elicit` allows frames that elicit an
   * acknowledgement, CRYPTO data (lost bytes first), at the application
   * level HANDSHAKE_DONE, RETIRE_CONNECTION_ID, NEW_CONNECTION_ID, the path
   * frames, the streams' control frames, DATAGRAMs and stream data, and for
   * a probe with nothing else to carry a PING. Without `elicit`, the path
   * frames still go when `pathFrames` says the packet can be recorded. Answers the offset
   * past the last frame, `start` when nothing is due. What it carries is
   * written to the space's staging row, and `stagedEliciting` says whether
   * anything elicits an acknowledgement.
   */
  private buildPayloadInto(
    space: QuicConnSpace,
    out: u8[],
    start: i32,
    end: i32,
    elicit: boolean,
    pathFrames: boolean
  ): i32 {
    let at: i32 = start
    space.clearStaged()
    if (space.received.ackPending) {
      // One too large for the room is left out and stays due.
      const next: i32 = space.received.putAck(out, at, end, QUIC_CONN_NONE)
      if (next >= 0) {
        at = next
      }
    }
    if (!elicit) {
      if (pathFrames && space.level === TLS_LEVEL_APPLICATION) {
        at = this.buildPathFrames(space, out, at, end)
      }
      return at
    }
    at = this.buildCrypto(space, out, at, end)
    if (space.level === TLS_LEVEL_APPLICATION) {
      at = this.buildApplication(space, out, at, end)
    }
    if (space.probes > 0 && !space.stagedEliciting && at < end) {
      at = quicPutTypeOnly(out, at, end, QUIC_FRAME_PING)
      space.stagedEliciting = true
    }
    return at
  }

  /**
   * One CRYPTO frame into `out[at .. end)`: the bytes lost first, from the
   * level's kept stream, then those not sent yet. The level's CRYPTO stream
   * is kept whole, so a byte's index in `cryptoOut` is its offset.
   */
  private buildCrypto(space: QuicConnSpace, out: u8[], at: i32, end: i32): i32 {
    const low: i64 = space.cryptoResendLow
    if (low >= 0) {
      const high: i64 = space.cryptoResendHigh
      // A resend range is never empty while it is kept, so this is never taken.
      if (high < low || high < 0) {
        return at
      }
      // `high` is at least `low`, which is 0 or more, so the difference is exact.
      const want: i32 = toI32(high - low)
      const left: i32 = toI32(toI64(end) - toI64(at) - toI64(quicCryptoOverhead(low, want)))
      const n: i32 = left < want ? left : want
      if (n <= 0) {
        return at
      }
      const next: i32 = quicPutCrypto(out, at, end, low, space.cryptoOut, toI32(low), n)
      if (next < 0) {
        return at
      }
      space.stageCrypto(low, n)
      space.cryptoResendLow = quicConnSum(low, toI64(n))
      if (space.cryptoResendLow >= space.cryptoResendHigh) {
        space.cryptoResendLow = -1
        space.cryptoResendHigh = -1
      }
      return next
    }
    const unsent: i32 = space.cryptoUnsent()
    if (unsent <= 0) {
      return at
    }
    const left: i32 = toI32(toI64(end) - toI64(at) - toI64(quicCryptoOverhead(space.cryptoOutOffset, unsent)))
    const n: i32 = left < unsent ? left : unsent
    if (n <= 0) {
      return at
    }
    const next: i32 = quicPutCrypto(
      out,
      at,
      end,
      space.cryptoOutOffset,
      space.cryptoOut,
      space.cryptoOutHead,
      n
    )
    if (next < 0) {
      return at
    }
    space.stageCrypto(space.cryptoOutOffset, n)
    // The head moves within `cryptoOut`, so the sum fits an `i32`.
    space.cryptoOutHead = toI32(toI64(space.cryptoOutHead) + toI64(n))
    space.cryptoOutOffset = quicConnSum(space.cryptoOutOffset, toI64(n))
    return next
  }

  /**
   * The path frames of a 1-RTT packet into `out[at .. end)`: every
   * PATH_RESPONSE owed and the PATH_CHALLENGE on a path being validated.
   * They go even when the congestion window holds everything else back
   * (`buildPayloadInto`), so the first packet on a new path validates it
   * (RFC 9000 §9.3); the path's own 3x limit still bounds them, and a
   * challenge is drawn at most once a probe timeout.
   */
  private buildPathFrames(space: QuicConnSpace, out: u8[], start: i32, end: i32): i32 {
    let at: i32 = start
    while (this.pathCount > 0 && toI64(end) - toI64(at) >= 9) {
      const head: i32 = this.pathHead
      const base: i32 = quicConnRingAt(toI64(head), 4)
      // The head stays in 0 .. 3, so this is never taken.
      if (base < 0) {
        break
      }
      const next: i32 = quicPutPathData(out, at, end, QUIC_FRAME_PATH_RESPONSE, this.pathData, base)
      if (next < 0) {
        break
      }
      at = next
      // `(head + 1) % 4`, the head being in 0 .. 3.
      this.pathHead = head < 3 ? head + 1 : 0
      const count: i32 = this.pathCount
      this.pathCount = count > 0 ? count - 1 : 0
      // Ack-eliciting, but never sent again (RFC 9000 §13.3).
      space.stagedEliciting = true
      this.pathFrameStaged = true
    }
    // The PATH_CHALLENGE on a path being validated; one lost is not sent
    // again, but `runPathClock` draws fresh data a probe timeout later.
    const drawn: i64 = this.challengesDrawn
    if (this.challengeOwed && drawn > 0 && toI64(end) - toI64(at) >= 9) {
      const base: i32 = quicConnRingAt(drawn - 1, QUIC_CONN_CHALLENGES)
      // `drawn` is positive, so `base` is never negative.
      const next: i32 =
        base >= 0 ? quicPutPathData(out, at, end, QUIC_FRAME_PATH_CHALLENGE, this.challengeData, base) : -1
      if (next >= 0) {
        at = next
        this.challengeOwed = false
        space.stagedEliciting = true
        this.pathFrameStaged = true
      }
    }
    return at
  }

  /**
   * The 1-RTT frames beyond ACK, as many as fit in `out[at .. end)` and in
   * the packet's record: `QUIC_CONN_PACKET_CONTROL` control frames and
   * `QUIC_CONN_PACKET_STREAMS` STREAM frames, and every DATAGRAM that fits.
   */
  private buildApplication(space: QuicConnSpace, out: u8[], start: i32, end: i32): i32 {
    let at: i32 = start
    if (this.handshakeDonePending && at < end) {
      at = quicPutTypeOnly(out, at, end, QUIC_FRAME_HANDSHAKE_DONE)
      this.handshakeDonePending = false
      space.setFlags(space.staging, QUIC_CONN_SENT_HANDSHAKE_DONE)
      space.stagedEliciting = true
    }
    // RETIRE_CONNECTION_ID is at most 9 bytes, NEW_CONNECTION_ID with an
    // 8-byte ID at most 42.
    while (
      this.cids.retireCount > 0 &&
      toI64(end) - toI64(at) >= 9 &&
      space.controlCount(space.staging) < QUIC_CONN_PACKET_CONTROL
    ) {
      const sequence: i64 = this.cids.takeRetire()
      at = quicPutValue(out, at, end, QUIC_FRAME_RETIRE_CONNECTION_ID, sequence)
      space.stageControl(QUIC_CONN_CONTROL_RETIRE, sequence)
    }
    let entry: QuicCidEntry | null = this.cids.nextUnannounced()
    while (
      entry !== null &&
      toI64(end) - toI64(at) >= 42 &&
      space.controlCount(space.staging) < QUIC_CONN_PACKET_CONTROL
    ) {
      const next: i32 = quicPutNewConnectionId(
        out,
        at,
        end,
        entry.sequence,
        QUIC_CONN_NONE,
        entry.cid,
        entry.length,
        entry.resetToken
      )
      if (next < 0) {
        break
      }
      at = next
      entry.announced = true
      space.stageControl(QUIC_CONN_CONTROL_NEW_CID, entry.sequence)
      entry = this.cids.nextUnannounced()
    }
    at = this.buildPathFrames(space, out, at, end)
    const streams: QuicStreams = this.streams
    while (space.controlCount(space.staging) < QUIC_CONN_PACKET_CONTROL) {
      const next: i32 = streams.putNextControl(out, at, end)
      if (next <= at) {
        break
      }
      at = next
      space.stageControl(streams.lastKind, streams.lastValue)
    }
    // DATAGRAMs ride in any packet the window lets elicit, and are recorded
    // only by size: a lost one is not sent again (RFC 9221 §5.2). One queued
    // for a larger path than the datagram size allows now never fits: it is
    // dropped rather than left to hold the rest back. While a new path is
    // validated it is not dropped but moved behind the others, which go out
    // ahead of it, since a path that keeps `pathMtu` carries it once
    // validated (RFC 9221 §5 promises no order).
    const most: i32 = this.maxDatagramPayload()
    this.datagramsPassOversized(most)
    let datagram: i32 = this.datagramsOut.putFrame(out, at, end)
    while (datagram > at) {
      at = datagram
      space.stagedEliciting = true
      this.datagramsPassOversized(most)
      datagram = this.datagramsOut.putFrame(out, at, end)
    }
    streams.beginPacket()
    while (space.streamCount(space.staging) < QUIC_CONN_PACKET_STREAMS) {
      const next: i32 = streams.putNextChunk(out, at, end)
      if (next <= at) {
        break
      }
      at = next
      space.stageChunk(streams.lastId, streams.lastOffset, streams.lastLength, streams.lastFin)
    }
    return at
  }

  /**
   * Clears the head of the DATAGRAM queue of every payload over `most`
   * bytes: dropped, or while a new path is validated, moved to the back, at
   * most once each so a queue of nothing but large ones ends the pass.
   */
  private datagramsPassOversized(most: i32): void {
    const queue: QuicDatagramQueue = this.datagramsOut
    let passes: i32 = queue.count
    while (passes > 0 && queue.peekLength() > most) {
      if (this.pathValidating) {
        queue.deferOldest()
      } else {
        queue.dropOldest()
      }
      passes = passes - 1
    }
  }

  /**
   * Seals the packet of `space` whose payload `buildDatagram` wrote from
   * `start` plus its header to `payloadEnd`: the header written in front of
   * it, the payload sealed where it lies, and the packet recorded. Answers
   * the packet's length, or 0 when it could not be sealed, which only keys
   * `quicKeys` did not make cause.
   */
  private sealAt(space: QuicConnSpace, out: u8[], start: i32, payloadEnd: i32): i32 {
    // RFC 9001 §6.6: at the confidentiality limit, with no key update made
    // (`beforeDatagram`), the connection closes, and no packet, its
    // CONNECTION_CLOSE included, is sealed under the key again.
    if (space.level === TLS_LEVEL_APPLICATION && this.sealedUnderKey >= this.confidentialityLimit) {
      this.fail(QUIC_ERROR_AEAD_LIMIT_REACHED, QUIC_CONN_NONE)
      return 0
    }
    const keys: QuicKeys | null = space.writeKeys
    const pn: i64 = space.nextPn
    const pnLength: i32 = quicPacketNumberLength(pn, space.largestAcked)
    // Positions inside `out` and a header of a few bytes: each sum, taken
    // in `i64`, fits an `i32`.
    const headerLength: i32 = toI32(toI64(this.overhead(space)) - toI64(QUIC_AEAD_TAG_SIZE))
    const payloadLength: i32 = toI32(toI64(payloadEnd) - toI64(start) - toI64(headerLength))
    const entry: QuicCidEntry | null = this.cids.currentPeerEntry()
    const headerEnd: i32 =
      space.level === TLS_LEVEL_APPLICATION
        ? quicPutShortHeader(
            out,
            start,
            entry !== null ? entry.cid : this.none,
            entry !== null ? entry.length : 0,
            false,
            this.writePhase,
            pn,
            pnLength
          )
        : quicPutLongHeader(
            out,
            start,
            space.level === TLS_LEVEL_INITIAL ? QUIC_PACKET_INITIAL : QUIC_PACKET_HANDSHAKE,
            this.peerScid,
            this.peerScidLength,
            this.localScid,
            QUIC_CONN_CID_LENGTH,
            this.none,
            pn,
            pnLength,
            payloadLength
          )
    if (keys === null || toI64(headerEnd) !== toI64(start) + toI64(headerLength)) {
      return 0
    }
    const end: i32 = quicSealInPlace(keys, out, start, headerLength, payloadLength, pn)
    if (end < 0) {
      return 0
    }
    space.nextPn = quicConnSum(pn, 1)
    if (space.level === TLS_LEVEL_APPLICATION) {
      this.sealedUnderKey = quicConnSum(this.sealedUnderKey, 1)
    }
    const size: i32 = toI32(toI64(end) - toI64(start))
    const slot: i32 = this.recordSent(space, pn, size)
    if (this.pmtuSealing) {
      this.recovery.onProbeSent(space.level, slot)
    }
    if (this.datagramEcn !== 0) {
      this.recovery.onEctSent(space.level, slot)
    }
    return size
  }

  /**
   * Hands an ack-eliciting packet just sealed to loss recovery (RFC 9002
   * §A.5), with what it carried copied from the staging row to its slot. A
   * packet that elicits nothing (an ACK, a CONNECTION_CLOSE) is not
   * recorded. `buildDatagram` builds nothing ack-eliciting into a space
   * whose record is full, so recovery does not refuse one; if it ever did,
   * what the packet carried is queued again at once, as though lost.
   * Answers the slot recovery recorded it in, or -1.
   */
  private recordSent(space: QuicConnSpace, pn: i64, size: i32): i32 {
    if (!space.stagedEliciting) {
      return -1
    }
    const slot: i32 = this.recovery.onPacketSent(space.level, pn, size, this.now)
    if (slot >= 0) {
      space.commitStaged(slot)
      const probes: i32 = space.probes
      if (probes > 0) {
        space.probes = probes - 1
        // §6.2.4: a second probe carries unacknowledged data too. When the
        // first took everything queued, the oldest — what it just carried —
        // goes again.
        if (space.probes > 0 && space.cryptoResendLow < 0) {
          this.requeue(space, slot)
        }
      }
    } else {
      this.requeue(space, space.staging)
    }
    space.clearStaged()
    return slot
  }

  /** An acknowledged packet in row `row`: each stream chunk and stream control frame it carried is settled. */
  private untrack(space: QuicConnSpace, row: i32): void {
    const streams: i32 = space.streamCount(row)
    for (let j: i32 = 0; j < streams; j += 1) {
      const at: i32 = quicConnCell(row, j, QUIC_CONN_PACKET_STREAMS, toI32(space.sentStreamId.length))
      if (
        at >= 0 &&
        at < toI32(space.sentStreamId.length) &&
        at < toI32(space.sentStreamOffset.length) &&
        at < toI32(space.sentStreamLength.length) &&
        at < toI32(space.sentStreamFin.length)
      ) {
        this.streams.chunkAcked(
          space.sentStreamId[at],
          space.sentStreamOffset[at],
          space.sentStreamLength[at],
          toI32(space.sentStreamFin[at]) !== 0
        )
      }
    }
    const control: i32 = space.controlCount(row)
    for (let j: i32 = 0; j < control; j += 1) {
      const at: i32 = quicConnCell(row, j, QUIC_CONN_PACKET_CONTROL, toI32(space.sentControlKind.length))
      if (at >= 0 && at < toI32(space.sentControlKind.length) && at < toI32(space.sentControlValue.length)) {
        this.streams.controlAcked(toI32(space.sentControlKind[at]), space.sentControlValue[at])
      }
    }
  }

  /**
   * The one CONNECTION_CLOSE this side owes, written into `out` at `at`,
   * then nothing (0). It goes in every space the server still has keys for,
   * since the client may not yet have the newest (RFC 9000 §10.2.3); in an
   * Initial or Handshake packet an application's close is sent as the
   * transport close APPLICATION_ERROR, since those packets may not carry
   * 0x1d (§12.4). Before the handshake is complete no 1-RTT packet carries
   * it, because the client cannot yet read one.
   */
  private takeCloseInto(out: u8[], at: i32): i32 {
    if (this.closeSent) {
      return 0
    }
    this.closeSent = true
    this.startClosingPeriod()
    let position: i32 = at
    // `takeDatagramWithin` checked `out` holds a whole datagram from `at`,
    // so every position here lies inside it and each sum, taken in `i64`,
    // fits an `i32`.
    const limit: i32 = toI32(toI64(at) + toI64(QUIC_CONN_DATAGRAM_SIZE))
    for (let level: i32 = 0; level < 3; level += 1) {
      const space: QuicConnSpace = this.spaceAt(level)
      const overhead: i32 = this.overhead(space)
      if (overhead === 0 || (level === TLS_LEVEL_APPLICATION && !this.handshakeComplete)) {
        continue
      }
      space.clearStaged()
      const payloadStart: i32 = toI32(toI64(position) + toI64(overhead) - toI64(QUIC_AEAD_TAG_SIZE))
      const room: i32 = toI32(toI64(limit) - toI64(QUIC_AEAD_TAG_SIZE))
      let payloadEnd: i32 =
        level === TLS_LEVEL_APPLICATION || !this.errorIsApplication
          ? quicPutConnectionClose(
              out,
              payloadStart,
              room,
              this.errorIsApplication,
              this.error,
              this.errorFrameType,
              this.none
            )
          : quicPutConnectionClose(
              out,
              payloadStart,
              room,
              false,
              QUIC_ERROR_APPLICATION,
              QUIC_CONN_NONE,
              this.none
            )
      if (payloadEnd < 0) {
        continue
      }
      const pnLength: i32 = quicPacketNumberLength(space.nextPn, space.largestAcked)
      const written: i64 = toI64(pnLength) + toI64(payloadEnd) - toI64(payloadStart)
      // The packet number is 1 to 4 bytes and the payload never shorter
      // than nothing, so `written` is never negative.
      if (written >= 0 && written < 4) {
        payloadEnd = quicPutPadding(out, payloadEnd, toI32(4 - written))
      }
      position = toI32(toI64(position) + toI64(this.sealAt(space, out, position, payloadEnd)))
    }
    const sent: i32 = toI32(toI64(position) - toI64(at))
    this.bytesSent = quicConnSum(this.bytesSent, toI64(sent))
    this.notePathSent(sent)
    return sent
  }

  /**
   * Wipes everything secret the connection and its `TlsServer` still hold:
   * every level's packet keys, the next generation's read keys, the traffic
   * secrets and expected client Finished, the ephemeral key, the
   * connection-ID seed and the stateless reset tokens (QUIC-2). Call it when
   * the connection is done with (or `reset` the slot, which does the same
   * first); the connection is closed after it and sends nothing more. Every
   * stream buffer it borrowed goes back to its pool, zeroed: nothing is sent
   * again from a closed connection.
   */
  release(): void {
    this.wipeAll()
    this.streams.giveBack()
    if (!this.closed()) {
      this.state = QUIC_STATE_CLOSING
      this.error = QUIC_ERROR_NO_ERROR
    }
    this.closeSent = true
  }

  /**
   * Wipes every key and secret the connection holds and discards every
   * level: `release()`'s work, the idle timeout's, the end of the closing or
   * draining period's and `reset`'s. That takes in both sides' stateless
   * reset tokens and `TlsServer`'s expected client Finished and resumption
   * secret.
   */
  private wipeAll(): void {
    this.discard(this.initial)
    this.discard(this.handshake)
    this.discard(this.application)
    quicConnWipePacketKey(this.otherReadKeys)
    this.otherReadKeys = null
    this.otherIsNext = false
    this.keyRetainUntil = -1
    this.closingUntil = -1
    this.wipe()
    secureZero(this.initialClient)
    secureZero(this.initialServer)
    secureZero(this.cidSeed)
    // The stateless reset tokens of both sides' IDs: either one ends the
    // connection for whoever learns it (RFC 9000 §10.3).
    for (const entry of this.cids.local) {
      secureZero(entry.resetToken)
    }
    for (const entry of this.cids.peer) {
      secureZero(entry.resetToken)
    }
    secureZero(this.peerParameters.statelessResetToken)
    secureZero(this.localParameters.statelessResetToken)
    const tls: TlsServer | null = this.tls
    if (tls !== null) {
      // The server's encoded transport parameters carry its first ID's token.
      secureZero(tls.config.quicTransportParameters)
      tls.wipe()
    }
  }

  /**
   * Wipes the connection's `Secret` fields: the ephemeral key and both
   * widths' 1-RTT read, next read and write secrets. `wipeAll` calls it,
   * and so `release()`, `reset`, the idle timeout and the end of the
   * closing or draining period.
   */
  private wipe(): void {
    wipe(this.ephemeral)
    wipe(this.readSecret256)
    wipe(this.nextReadSecret256)
    wipe(this.writeSecret256)
    wipe(this.readSecret384)
    wipe(this.nextReadSecret384)
    wipe(this.writeSecret384)
  }
}
