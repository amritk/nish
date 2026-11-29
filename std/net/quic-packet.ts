/**
 * `nish/net/quic-packet` — QUIC version 1's packets, as RFC 9000 §16-§17
 * frames them and RFC 9001 §5 protects them: the variable-length integer,
 * the long and short headers, packet-number encoding and recovery, the
 * Initial secrets, AEAD packet protection, header protection and the Retry
 * integrity tag.
 *
 *     import { QuicHeader, QuicInitialSecrets, QuicKeys, QuicKeysSlot, QuicPacket, quicInitialSecrets,
 *              quicKeys, quicLongHeader, quicOpenPacket, quicParseHeader, quicSealPacket,
 *              QUIC_AEAD_AES_128_GCM, QUIC_PACKET_INITIAL, QUIC_PACKET_OK } from "nish/net/quic-packet"
 *     import { Secret, secret, wipe } from "nish:secret"
 *
 *     const dcid: u8[] = [0x83, 0x94, 0xc8, 0xf0, 0x3e, 0x51, 0x57, 0x08]
 *     const secrets: QuicInitialSecrets | null = quicInitialSecrets(dcid)   // RFC 9001 §5.2
 *     if (secrets !== null) {
 *       const client: u8[] = new Array<u8>(32)                              // public, so a copy
 *       client.set(secrets.client)
 *       const held: Secret<u8[]> = secret(client)
 *       const slot: QuicKeysSlot = new QuicKeysSlot()                       // ours, so ours to wipe
 *       const keys: QuicKeys | null = quicKeys(slot, QUIC_AEAD_AES_128_GCM, held)
 *       wipe(held)
 *       const header: u8[] | null = quicLongHeader(QUIC_PACKET_INITIAL, dcid, [], [], 0, 4, 20)
 *       if (keys !== null && header !== null) {
 *         const datagram: u8[] | null = quicSealPacket(keys, header, 0, new Array<u8>(20))
 *         if (datagram !== null) {
 *           const parsed: QuicHeader = quicParseHeader(datagram, 0, 8)      // 8: our short DCID length
 *           const packet: QuicPacket = quicOpenPacket(keys, datagram, parsed, -1)
 *           if (packet.error === QUIC_PACKET_OK) {
 *             // packet.payload holds the 20 bytes of frames sealed above
 *           }
 *         }
 *       }
 *       slot.wipe()                                                         // once the level is done
 *     }
 *
 * **Sans-IO.** The module takes bytes in and gives bytes out, with no socket and no clock. It
 * frames and protects packets and stops there, so it knows nothing of frames,
 * of a connection's state or of which keys a level is on; that is
 * `nish/net/quic` (WP34 Q2). Only version 1 (`0x00000001`) is spoken. A long
 * header of another version is parsed as far as RFC 8999's invariants go,
 * which is what a server needs to send Version Negotiation, and reported as
 * `QUIC_ERR_VERSION`.
 *
 * **What a parse refuses.** Every read is bounds-checked against the datagram,
 * so nothing a peer sends can make this module panic.
 *
 *  A header that runs past the datagram is `QUIC_ERR_TRUNCATED`; a clear fixed
 *  bit `QUIC_ERR_FIXED_BIT`; a connection ID over 20 bytes in a version 1 header
 *  `QUIC_ERR_CID_LENGTH`; a Length field reaching past the datagram
 *  `QUIC_ERR_LENGTH`; a packet too short to sample for header protection
 *  `QUIC_ERR_SAMPLE`; a payload that does not authenticate `QUIC_ERR_DECRYPT`;
 *  and nonzero reserved bits once both protections are off
 *  `QUIC_ERR_RESERVED_BITS`, which RFC 9000 §17.2 makes a connection error
 *  rather than a drop, so the payload is still handed back with it. The
 *  builders, whose inputs come from this side rather than from a peer, answer
 *  `null` for an argument out of range.
 *
 * **In place.** For a connection that allocates nothing per packet,
 * `quicParseHeaderInto` reads a header as windows into the datagram, the
 * `quicPut*` builders write a header into a caller's buffer, `quicSealInPlace`
 * seals a packet where it lies, and `quicUnprotectHeader` and
 * `quicDecryptPayload` open one storing only numbers into the `QuicPacket`
 * they are given. The AEADs allocate; `quicSealInPlace` releases what they
 * allocated before it answers, and the opening halves answer arrays the
 * caller releases, inside its own arena block.
 *
 * **Coalesced packets** (RFC 9000 §12.2) are split by length: a long header
 * carries its own Length, and `QuicHeader.end` is where the next packet in the
 * datagram starts. A short header has none, so it runs to the datagram's end.
 *
 * **Secrets.** `QuicKeys` holds a packet key, an IV and a header-protection
 * key, pointing into a `QuicKeysSlot`'s arrays. `quicKeys` and `quicKeysUpdate`
 * take a traffic secret as a `Secret` from `nish:secret` and a slot the caller
 * owns, and derive into the slot; a slot the caller owns is the caller's to
 * wipe, and `QuicKeysSlot.wipe` zeroes it with stores no optimiser removes, AES
 * schedules included (QUIC-1). `quicKeyUpdateSecret` answers the next secret as
 * a `Secret`, and every derivation wipes its HKDF intermediates before it
 * returns. `quicKeysWipe` zeroes the arrays one `QuicKeys` points at.
 *
 *  The Initial keys are not secret, because anyone who reads the client's first
 *  DCID can derive them (RFC 9001 §5.2), so `quicInitialSecrets` answers plain
 *  arrays, and `quicKeysInto`, `quicKeysUpdateInto`, `quicKeyUpdateSecretInto`
 *  and `quicInitialSecretsInto` derive from plain secrets over a caller's
 *  `HkdfScratch`; the Handshake and 1-RTT keys are secret. Each derivation's own
 *  temporaries go with its arena block. A slot whose traffic secret is held as a
 *  `Secret` may also derive with `quicKeysHeldInto`, and ratchet the secret in
 *  place with `quicKeyUpdateSecretHeldInto`. Sealing and opening a packet wipe
 *  the nonce, which gives the IV away, and the header-protection mask once each
 *  is used (QUIC-2).
 *
 * **Constant time.** The AEADs and the header-protection masks are
 * `nish/crypto/aes` and `nish/crypto/chacha20poly1305`, with their guarantees.
 * What this module branches on is public: lengths, the packet type, the
 * packet number once header protection is off (it is in the clear to anyone
 * who holds the header-protection key, and RFC 9001 §5.4.1 protects it against
 * observers, not timing), and whether a payload authenticated.
 *
 * **Provenance.** Written from RFC 9000 and RFC 9001, in this module's own structure: nothing
 * here is ported from another implementation. The packet-number decoding
 * follows the arithmetic of RFC 9000 §A.3 and the length choice the rule of
 * §A.2, neither line by line.
 *
 * **Private names.** They carry the `quicPacket` prefix because a `std/` module's
 * private functions share the importing program's flat symbol namespace
 * (`docs/wp26-stdlib.md` §3e).
 */
import { Secret, expose, wipe } from "nish:secret"
import {
  aesGcmOpen,
  aesGcmSeal,
  aesHeaderMask,
  aesKey,
  aesKeyInto,
  aesKeyWipe,
  AesKey,
} from "nish/crypto/aes"
import { chacha20HeaderMask, chacha20Poly1305Open, chacha20Poly1305Seal } from "nish/crypto/chacha20poly1305"
import { timingSafeEqual } from "nish/crypto/ct"
import { tryCopyBytes } from "nish/bytes"
import {
  HkdfHash,
  HkdfScratch,
  hkdfExpandLabelHeldInto,
  hkdfExpandLabelInto,
  hkdfExpandLabelSha256,
  hkdfExpandLabelSha256Held,
  hkdfExpandLabelSha256Secret,
  hkdfExpandLabelSha384,
  hkdfExpandLabelSha384Held,
  hkdfExpandLabelSha384Secret,
  hkdfExtractInto,
  hkdfExtractSha256,
} from "nish/crypto/hkdf"

/** QUIC version 1 (RFC 9000 §15), the only version this module protects. */
export const QUIC_VERSION_1: i64 = 1
/** The longest connection ID version 1 allows (RFC 9000 §17.2). */
export const QUIC_MAX_CID_LENGTH: i32 = 20
/**
 * The largest value a variable-length integer holds, 2^62 - 1 (RFC 9000 §16),
 * and so the largest packet number. Spelled as 2^30 × 2^32 - 1 because an
 * `i64` literal past 2^53 is refused (`docs/LANGUAGE.md`, numeric literals).
 */
export const QUIC_MAX_VARINT: i64 = 1073741824 * 4294967296 - 1
/** Every version 1 AEAD's tag, and so what each protected payload adds, in bytes (RFC 9001 §5.3). */
export const QUIC_AEAD_TAG_SIZE: i32 = 16
/** The bytes of ciphertext header protection samples (RFC 9001 §5.4.2). */
export const QUIC_SAMPLE_SIZE: i32 = 16
/** The Retry integrity tag, in bytes (RFC 9001 §5.8). */
export const QUIC_RETRY_TAG_SIZE: i32 = 16

/** A long-header Initial packet (RFC 9000 §17.2.2). */
export const QUIC_PACKET_INITIAL: i32 = 0
/** A long-header 0-RTT packet (RFC 9000 §17.2.3): parsed, since a server may be sent one; `quicLongHeader` builds one for a client. */
export const QUIC_PACKET_ZERO_RTT: i32 = 1
/** A long-header Handshake packet (RFC 9000 §17.2.4). */
export const QUIC_PACKET_HANDSHAKE: i32 = 2
/** A long-header Retry packet (RFC 9000 §17.2.5). */
export const QUIC_PACKET_RETRY: i32 = 3
/** A short-header, 1-RTT packet (RFC 9000 §17.3.1). */
export const QUIC_PACKET_SHORT: i32 = 4

/** AEAD_AES_128_GCM with SHA-256, the Initial packets' AEAD (TLS_AES_128_GCM_SHA256). */
export const QUIC_AEAD_AES_128_GCM: i32 = 1
/** AEAD_AES_256_GCM with SHA-384 (TLS_AES_256_GCM_SHA384). */
export const QUIC_AEAD_AES_256_GCM: i32 = 2
/** AEAD_CHACHA20_POLY1305 with SHA-256 (TLS_CHACHA20_POLY1305_SHA256). */
export const QUIC_AEAD_CHACHA20_POLY1305: i32 = 3

/** A packet parsed, or opened, with nothing wrong. */
export const QUIC_PACKET_OK: i32 = 0
/** The header runs past the end of the datagram. */
export const QUIC_ERR_TRUNCATED: i32 = 1
/** The fixed bit, 0x40 of the first byte, is clear (RFC 9000 §17.2, §17.3.1). */
export const QUIC_ERR_FIXED_BIT: i32 = 2
/** A long header of a version other than 1; `version`, `dcid` and `scid` are still filled in (RFC 8999 §5.1). */
export const QUIC_ERR_VERSION: i32 = 3
/** A version 1 connection ID longer than 20 bytes (RFC 9000 §17.2). */
export const QUIC_ERR_CID_LENGTH: i32 = 4
/** A long header whose Length field reaches past the end of the datagram (RFC 9000 §17.2). */
export const QUIC_ERR_LENGTH: i32 = 5
/** Too few bytes after the packet number's offset to take the 16-byte sample (RFC 9001 §5.4.2). */
export const QUIC_ERR_SAMPLE: i32 = 6
/** The payload does not authenticate under the keys given (RFC 9001 §5.3). */
export const QUIC_ERR_DECRYPT: i32 = 7
/** The payload authenticated but a reserved bit is set, a PROTOCOL_VIOLATION (RFC 9000 §17.2, §17.3.1). */
export const QUIC_ERR_RESERVED_BITS: i32 = 8
/** The packet carries no protected payload: a Retry (RFC 9000 §17.2.5). */
export const QUIC_ERR_NOT_PROTECTED: i32 = 9
/** Keys `quicKeys` or `quicKeysUpdate` did not make: a caller's own mistake, never a peer's. */
export const QUIC_ERR_KEYS: i32 = 10

/** RFC 9001 §5.2's `initial_salt` for version 1. A function, because a module constant cannot be an array. */
const quicPacketInitialSalt = (): u8[] => [
  0x38, 0x76, 0x2c, 0xf7, 0xf5, 0x59, 0x34, 0xb3, 0x4d, 0x17, 0x9a, 0xe6, 0xa4, 0xc8, 0x0c, 0xad, 0xcc, 0xbb,
  0x7f, 0x0a,
]

/** RFC 9001 §5.8's fixed AES-128-GCM key for version 1's Retry integrity tag. */
const quicPacketRetryKey = (): u8[] => [
  0xbe, 0x0c, 0x69, 0x0b, 0x9f, 0x66, 0x57, 0x5a, 0x1d, 0x76, 0x6b, 0x54, 0xe3, 0x68, 0xc8, 0x4e,
]

/** RFC 9001 §5.8's fixed nonce for version 1's Retry integrity tag. */
const quicPacketRetryNonce = (): u8[] => [
  0x46, 0x15, 0x99, 0xd3, 0x5d, 0x63, 0x2b, 0xf2, 0x23, 0x98, 0x25, 0xbb,
]

/** The largest Length a long header carries, the most a two-byte varint holds. */
const QUIC_MAX_LENGTH: i32 = 16383

/** The AEAD nonce, and so every packet IV, in bytes (RFC 9001 §5.3). */
const QUIC_IV_SIZE: i32 = 12

/**
 * One packet's header as `quicParseHeader` read it from a datagram. The
 * fields after `error` are meaningful as far as the parse got: all of them
 * when `error` is `QUIC_PACKET_OK`, and `version`, `dcid` and `scid` for
 * `QUIC_ERR_VERSION`, which is what Version Negotiation needs.
 *
 * The packet number and the low bits of the first byte are still under
 * header protection here, so the header carries where they are rather than
 * what they hold; `quicOpenPacket` reads them.
 */
export class QuicHeader {
  /** `QUIC_PACKET_OK`, or the `QUIC_ERR_*` that stopped the parse. */
  error: i32 = 0
  /** `QUIC_PACKET_INITIAL`, `_ZERO_RTT`, `_HANDSHAKE`, `_RETRY` or `_SHORT`. */
  type: i32 = 0
  /** The long header's 32-bit version, held in an `i64`; 0 for a short header, which has none. */
  version: i64 = 0
  /** The Destination Connection ID. */
  dcid: u8[]
  /** The Source Connection ID; empty for a short header. */
  scid: u8[]
  /** An Initial's token, or a Retry's; empty for every other type. */
  token: u8[]
  /** A Retry's integrity tag, the datagram's last 16 bytes; empty for every other type. */
  retryTag: u8[]
  /** Where in the datagram the packet starts. */
  start: i32 = 0
  /**
   * Where the protected packet number starts: the header-protection sample
   * starts 4 bytes after it. For a Retry, which has none, where its tag starts.
   */
  pnOffset: i32 = 0
  /** One past the packet's last byte, which is where the next coalesced packet starts. */
  end: i32 = 0
  /**
   * Where `dcid`, `scid` and `token` sit in the datagram, as far as the
   * parse got. `quicParseHeaderInto` fills these and nothing else, so a
   * connection reads a header with no copy; `quicParseHeader` copies the
   * windows out into the arrays above.
   */
  dcidStart: i32 = 0
  /**
   * The Destination Connection ID's length in bytes, 0 to 20; a short header's is the length the
   * reader passed.
   */
  dcidLength: i32 = 0
  /** Where the Source Connection ID starts in the datagram; 0 for a short header. */
  scidStart: i32 = 0
  /** The Source Connection ID's length in bytes, 0 to 20; 0 for a short header. */
  scidLength: i32 = 0
  /** Where an Initial's or a Retry's token starts in the datagram; 0 for every other type. */
  tokenStart: i32 = 0
  /** An Initial's or a Retry's token length in bytes; 0 for every other type. */
  tokenLength: i32 = 0

  /**
   * Makes an empty header, every array empty and every window at 0, for
   * `quicParseHeader` or `quicParseHeaderInto` to fill.
   */
  constructor() {
    this.dcid = []
    this.scid = []
    this.token = []
    this.retryTag = []
  }
}

/**
 * One packet's protection keys (RFC 9001 §5.1): the AEAD's key and IV, and
 * the header-protection key, all derived from one traffic secret by
 * `quicKeys`. For the AES suites the two keys are also kept expanded, so a
 * connection expands them once rather than once a packet.
 */
export class QuicKeys {
  /** `QUIC_AEAD_AES_128_GCM`, `_AES_256_GCM` or `_CHACHA20_POLY1305`. */
  aead: i32 = 0
  /** The packet-protection key: 16 bytes for AES-128-GCM, 32 for the others. */
  key: u8[]
  /** The 12-byte IV the packet number is XORed into. */
  iv: u8[]
  /** The header-protection key, the same length as `key`. */
  hp: u8[]
  /** `key` expanded, for the AES suites; `null` for ChaCha20-Poly1305. */
  packetAes: AesKey | null = null
  /** `hp` expanded, for the AES suites; `null` for ChaCha20-Poly1305. */
  hpAes: AesKey | null = null

  /**
   * Wraps keys already derived; the arrays are kept, not copied, so they stay the owner's to wipe.
   * `packetAes` and `hpAes` start `null`; the `quicKeys*` functions fill them for the AES suites. A
   * `QuicKeys` built by hand for an AES suite stays unusable: opening refuses it with `QUIC_ERR_KEYS`, and
   * sealing answers `null`.
   *
   * @param aead The suite, one of the `QUIC_AEAD_*` constants.
   * @param key The packet-protection key: 16 bytes for AES-128-GCM, 32 for the others.
   * @param iv The 12-byte packet IV.
   * @param hp The header-protection key, the same length as `key`.
   */
  constructor(aead: i32, key: u8[], iv: u8[], hp: u8[]) {
    this.aead = aead
    this.key = key
    this.iv = iv
    this.hp = hp
  }
}

/** The two Initial secrets RFC 9001 §5.2 derives from the client's first Destination Connection ID. */
export class QuicInitialSecrets {
  /** `client_initial_secret`: what protects the client's Initial packets. */
  client: u8[]
  /** `server_initial_secret`: what protects the server's. */
  server: u8[]

  /**
   * Pairs two secrets already derived, keeping the arrays rather than copying them.
   *
   * @param client The 32-byte `client_initial_secret`.
   * @param server The 32-byte `server_initial_secret`.
   */
  constructor(client: u8[], server: u8[]) {
    this.client = client
    this.server = server
  }
}

/**
 * One packet with its protection removed by `quicOpenPacket`, or as far as
 * that got. With `error` at `QUIC_PACKET_OK` or `QUIC_ERR_RESERVED_BITS`
 * every field is filled in; with `QUIC_ERR_DECRYPT` all but `payload`.
 */
export class QuicPacket {
  /** The full packet number, recovered from the truncated one (RFC 9000 §17.1). */
  packetNumber: i64 = 0
  /** The header in the clear, packet number included: the AEAD's associated data. */
  header: u8[]
  /** The decrypted frames. */
  payload: u8[]
  /** `QUIC_PACKET_OK`, or the `QUIC_ERR_*` that stopped the open. */
  error: i32 = 0
  /** The first byte with header protection removed. */
  firstByte: i32 = 0
  /** The packet number's length on the wire, 1 to 4 bytes. */
  pnLength: i32 = 0
  /** A short header's Key Phase bit (RFC 9001 §6); `false` for a long header. */
  keyPhase: boolean = false

  /**
   * Makes an empty packet, its header and payload empty, for `quicOpenPacket`
   * to fill.
   */
  constructor() {
    this.header = []
    this.payload = []
  }
}

/**
 * HKDF-Expand-Label (RFC 8446 §7.1, RFC 9001 §5.1) with an empty context,
 * under the hash `aead` pairs with: SHA-384 for AES-256-GCM, SHA-256 for the
 * others. Answers `null` where the expand does, which no fixed label and
 * length here reaches.
 */
const quicPacketExpandLabel = (aead: i32, secret: u8[], label: string, length: i32): u8[] | null =>
  aead === QUIC_AEAD_AES_256_GCM
    ? hkdfExpandLabelSha384(secret, label, [], length)
    : hkdfExpandLabelSha256(secret, label, [], length)

/**
 * A zeroed array of `size` bytes, `size` at least 0. A size that fits a `u16`,
 * every packet and connection ID, is one allocation whose length needs no
 * check; a larger one is grown a byte at a time.
 */
const quicPacketZeroed = (size: i32): u8[] => {
  if (size >= 0 && size <= 65535) {
    return new Array<u8>(toU16(size))
  }
  const out: u8[] = []
  for (let k: i32 = 0; k < size; k += 1) {
    out.push(toU8(0))
  }
  return out
}

/**
 * Byte `k` of a header-protection mask. Every caller has checked the mask is
 * 5 bytes and `k` at most 4; any other `k` answers 0, which leaves the byte
 * it masks unchanged.
 */
const quicPacketMaskByte = (mask: u8[], k: i32): u8 => (k >= 0 && k < toI32(mask.length) ? mask[k] : toU8(0))

/**
 * The bytes `bytes[from .. to)` as a fresh array of exactly that size, so a
 * packet-sized copy is one allocation rather than a push-grown one. Every
 * caller has checked the window; one that is not inside `bytes` answers an
 * empty array.
 */
const quicPacketSlice = (bytes: u8[], from: i32, to: i32): u8[] => {
  if (from < 0 || to < from || to > toI32(bytes.length)) {
    return []
  }
  // `from` is 0 or more and `to` at least `from`, so the size is 0 to `to`.
  const size: i32 = toI32(toI64(to) - toI64(from))
  const out: u8[] = quicPacketZeroed(size)
  tryCopyBytes(out, 0, bytes, from, size)
  return out
}

/** Appends every byte of `bytes` to `out`. */
const quicPacketAppend = (out: u8[], bytes: u8[]): void => {
  for (const b of bytes) {
    out.push(b)
  }
}

/**
 * The bytes a variable-length integer needs (RFC 9000 §16): 1, 2, 4 or 8, or
 * 0 for a value that has no encoding, below zero or past 2^62 - 1.
 *
 * @param value The integer to encode.
 * @returns The encoded length in bytes, or 0 when `value` has no encoding.
 */
export const quicVarintSize = (value: i64): i32 => {
  if (value < 0 || value > QUIC_MAX_VARINT) {
    return 0
  }
  if (value <= 63) {
    return 1
  }
  if (value <= 16383) {
    return 2
  }
  if (value <= 1073741823) {
    return 4
  }
  return 8
}

/**
 * Writes `value` into `buf[at .. at + size)` as a variable-length integer of
 * exactly `size` bytes, which may be longer than it needs (RFC 9000 §16
 * allows that, and a Length field written before its packet is complete uses
 * it). Answers `at + size`, or -1, writing nothing, when `size` is not 1, 2,
 * 4 or 8, is too short for `value`, or does not fit in `buf` from `at`.
 *
 * @param buf The buffer to write into; it is not grown.
 * @param at The byte offset of the integer's first byte.
 * @param value The integer, 0 to 2^62 - 1.
 * @param size The encoded length in bytes: 1, 2, 4 or 8, at least `quicVarintSize(value)`.
 * @returns The byte offset one past the integer, or -1 when nothing was written.
 */
export const quicVarintPut = (buf: u8[], at: i32, value: i64, size: i32): i32 => {
  const needed: i32 = quicVarintSize(value)
  if (needed === 0 || size < needed || size > 8 || at < 0 || toI64(at) + toI64(size) > toI64(buf.length)) {
    return -1
  }
  // The two-bit prefix is log2 of the size: 0, 1, 2 or 3 for 1, 2, 4 or 8 bytes.
  let prefix: i32 = 0
  if (size === 2) {
    prefix = 1
  } else if (size === 4) {
    prefix = 2
  } else if (size === 8) {
    prefix = 3
  } else if (size !== 1) {
    return -1
  }
  // The first check put `at + size` inside `buf`, so it fits an `i32`, and
  // every `j` below is inside `buf`: the bounds guard never skips a byte.
  const end: i32 = toI32(toI64(at) + toI64(size))
  for (let k: i32 = 0; k < size; k += 1) {
    let b: i32 = toI32((value >> (toI64(size - 1 - k) * 8)) & 255)
    if (k === 0) {
      b = b | (prefix << 6)
    }
    const j: i32 = toI32(toI64(at) + toI64(k))
    if (j >= 0 && j < toI32(buf.length)) {
      buf[j] = toU8(b)
    }
  }
  return end
}

/**
 * Appends `count` zero bytes to `out`, which a writer then fills in place
 * with the `put` form of what it appends: one encoder serves both.
 *
 * @param out The array to lengthen.
 * @param count How many zero bytes to append; 0 or less appends none.
 */
export const quicPacketGrow = (out: u8[], count: i32): void => {
  for (let k: i32 = 0; k < count; k += 1) {
    out.push(toU8(0))
  }
}

/**
 * Appends `value` to `out` as a variable-length integer of exactly `size`
 * bytes, as `quicVarintPut` writes it. Answers `false`, appending nothing,
 * when `size` is not 1, 2, 4 or 8 or is too short for `value`.
 *
 * @param out The array to append to.
 * @param value The integer, 0 to 2^62 - 1.
 * @param size The encoded length in bytes: 1, 2, 4 or 8, at least `quicVarintSize(value)`.
 * @returns True when the integer was appended.
 */
export const quicVarintPushSized = (out: u8[], value: i64, size: i32): boolean => {
  const needed: i32 = quicVarintSize(value)
  if (needed === 0 || size < needed || (size !== 1 && size !== 2 && size !== 4 && size !== 8)) {
    return false
  }
  const at: i32 = toI32(out.length)
  quicPacketGrow(out, size)
  return quicVarintPut(out, at, value, size) >= 0
}

/**
 * Appends `value` to `out` as a variable-length integer in the fewest bytes
 * (RFC 9000 §16). Answers `false`, appending nothing, for a value below zero
 * or past 2^62 - 1.
 *
 * @param out The array to append to.
 * @param value The integer, 0 to 2^62 - 1.
 * @returns True when the integer was appended.
 */
export const quicVarintPush = (out: u8[], value: i64): boolean =>
  quicVarintPushSized(out, value, quicVarintSize(value))

/**
 * The length of the variable-length integer whose first byte is at
 * `bytes[at]`, read from its two-bit prefix: 1, 2, 4 or 8. Answers 0 when
 * `at` is outside `bytes`.
 *
 * @param bytes The bytes holding the integer.
 * @param at The byte offset of the integer's first byte.
 * @returns The integer's length in bytes, which may run past the end of `bytes`; or 0.
 */
export const quicVarintLength = (bytes: u8[], at: i32): i32 => {
  if (at < 0 || at >= toI32(bytes.length)) {
    return 0
  }
  return 1 << toI32(bytes[at] >> 6)
}

/**
 * The variable-length integer at `bytes[at]` (RFC 9000 §16, §A.1), read only
 * from `bytes[at .. end)`. Answers -1, which no varint holds, when it does not
 * fit in that window or the window is not inside `bytes`. Advance past it by
 * `quicVarintLength(bytes, at)`.
 *
 * @param bytes The bytes holding the integer.
 * @param at The byte offset of the integer's first byte.
 * @param end The byte offset the integer must end at or before, at most `bytes.length`.
 * @returns The integer, 0 to 2^62 - 1, or -1 when it cannot be read.
 */
export const quicVarintRead = (bytes: u8[], at: i32, end: i32): i64 => {
  if (at < 0 || at >= toI32(bytes.length) || end > toI32(bytes.length)) {
    return -1
  }
  const size: i32 = 1 << toI32(bytes[at] >> 6)
  if (toI64(at) + toI64(size) > toI64(end)) {
    return -1
  }
  // `at + size` is at most `end`, inside `bytes`.
  const stop: i32 = toI32(toI64(at) + toI64(size))
  let value: i64 = toI64(bytes[at] & 0x3f)
  for (let j: i32 = at + 1; j < stop && j < toI32(bytes.length); j += 1) {
    value = (value << 8) | toI64(bytes[j])
  }
  return value
}

/**
 * How many bytes to send packet number `fullPn` in (RFC 9000 §17.1, §A.2),
 * when `largestAcked` is the largest the peer has acknowledged in its space,
 * or -1 if none: enough that twice the unacknowledged range fits, 1 to 4.
 * Answers 0 when no length will do — `fullPn` not above `largestAcked`, not a
 * packet number, or more than 2^31 packets unacknowledged.
 *
 * @param fullPn The packet number about to be sent, 0 to 2^62 - 1.
 * @param largestAcked The largest packet number the peer has acknowledged in this space, or -1 for none.
 * @returns The packet-number length in bytes, 1 to 4, or 0 when none will do.
 */
export const quicPacketNumberLength = (fullPn: i64, largestAcked: i64): i32 => {
  if (fullPn < 0 || fullPn > QUIC_MAX_VARINT || largestAcked < -1 || fullPn <= largestAcked) {
    return 0
  }
  // `fullPn - largestAcked` packets are in flight with the new one, and the
  // receiver's window is centred on what it expects, so the encoding has to
  // span twice that: `unacked <= 2^(8n - 1)` for n bytes.
  // Both are -1 to 2^62 - 1 and `fullPn` is the larger, so the difference
  // is 1 to 2^62; for -1 the `u64` subtraction wraps to `fullPn + 1`, as wanted.
  const unacked: u64 = toU64(fullPn) - toU64(largestAcked)
  for (let n: i32 = 1; n <= 4; n += 1) {
    const half: u64 = toU64(1) << toU64(n * 8 - 1)
    if (unacked <= half) {
      return n
    }
  }
  return 0
}

/**
 * The full packet number from the `pnLength`-byte `truncatedPn` on the wire,
 * given `largestPn`, the largest packet number this endpoint has processed in
 * that space, or -1 for none (RFC 9000 §17.1, §A.3): the one closest to
 * `largestPn + 1` whose low bytes are `truncatedPn`. Answers -1 when
 * `pnLength` is not 1 to 4 or `truncatedPn` does not fit in it.
 *
 * @param largestPn The largest packet number processed in this space, or -1 for none.
 * @param truncatedPn The packet number's low bytes as the header carried them, below 2^(8 × `pnLength`).
 * @param pnLength The packet number's length on the wire, 1 to 4 bytes.
 * @returns The full packet number, 0 to 2^62 - 1, or -1 for an argument out of range.
 */
export const quicPacketNumberDecode = (largestPn: i64, truncatedPn: i64, pnLength: i32): i64 => {
  if (pnLength < 1 || pnLength > 4 || largestPn < -1 || largestPn > QUIC_MAX_VARINT) {
    return -1
  }
  const window: u64 = toU64(1) << toU64(pnLength * 8)
  if (truncatedPn < 0 || toU64(truncatedPn) >= window) {
    return -1
  }
  // In `u64`, where nothing below can wrap: `largestPn` is -1 to 2^62 - 1,
  // so `expected` is 0 to 2^62, and every sum stays under 2^63.
  const expected: u64 = toU64(largestPn) + toU64(1)
  const halfWindow: u64 = window >> toU64(1)
  const candidate: u64 = (expected & ~(window - toU64(1))) | toU64(truncatedPn)
  const limit: u64 = toU64(QUIC_MAX_VARINT)
  // The candidate shares `expected`'s high bits; one window up or down is
  // nearer when it falls outside (expected - half, expected + half]. The
  // bound checks keep the answer inside [0, 2^62). One case is left that
  // RFC 9000 §A.3's pseudocode does not catch: with `largestPn` at 2^62 - 1,
  // `expected` is 2^62 itself, and a candidate equal to it falls through
  // both tests. Every packet number below 2^62 with these low bytes is a
  // window down, and the nearest of them is the answer.
  if (candidate + halfWindow <= expected && candidate + window <= limit) {
    return toI64(candidate + window)
  }
  if ((candidate > expected + halfWindow || candidate > limit) && candidate >= window) {
    return toI64(candidate - window)
  }
  return toI64(candidate)
}

/** Whether `cid` is a connection ID version 1 allows: 0 to 20 bytes. */
const quicPacketCidFits = (cid: u8[]): boolean => toI32(cid.length) <= QUIC_MAX_CID_LENGTH

/** Whether `length` bytes from the start of `cid` are a connection ID version 1 allows: 0 to 20 bytes, inside `cid`. */
const quicPacketCidWindowFits = (cid: u8[], length: i32): boolean =>
  length >= 0 && length <= QUIC_MAX_CID_LENGTH && length <= toI32(cid.length)

/** A copy of `length` bytes of `bytes` from `from`, or an empty array for a window not inside it. */
const quicPacketTake = (bytes: u8[], from: i32, length: i32): u8[] => {
  if (from < 0 || length < 0 || toI64(from) + toI64(length) > toI64(bytes.length)) {
    return []
  }
  // The window is inside `bytes`, so its end fits an `i32`.
  return quicPacketSlice(bytes, from, toI32(toI64(from) + toI64(length)))
}

/**
 * Writes `bytes[from .. from + length)` into `buf` at `at`, as one slice copy; the caller has checked both windows.
 * A run that is not inside both arrays writes nothing, so a wrong window cannot panic.
 *
 * @param buf The buffer to write into; it is not grown.
 * @param at The byte offset in `buf` of the first byte written.
 * @param bytes The bytes to copy from.
 * @param from The byte offset in `bytes` of the first byte copied.
 * @param length How many bytes to copy.
 */
export const quicPacketCopy = (buf: u8[], at: i32, bytes: u8[], from: i32, length: i32): void => {
  tryCopyBytes(buf, at, bytes, from, length)
}

/** Writes one byte at `at` when it is inside `buf`. */
const quicPacketPutByte = (buf: u8[], at: i32, value: i32): void => {
  if (at >= 0 && at < toI32(buf.length)) {
    buf[at] = toU8(value)
  }
}

/**
 * Writes what every version 1 long header starts with (RFC 9000 §17.2) into
 * `buf` at `at`: the first byte, the version, and each connection ID (the
 * first `dcidLength` and `scidLength` bytes of `dcid` and `scid`) after its
 * length. Answers the offset past it, or -1, writing nothing, for an ID
 * length outside 0 to 20 or a prefix that does not fit in `buf` from `at`.
 */
const quicPacketPutLongPrefix = (
  buf: u8[],
  at: i32,
  first: i32,
  dcid: u8[],
  dcidLength: i32,
  scid: u8[],
  scidLength: i32
): i32 => {
  // 20 is `QUIC_MAX_CID_LENGTH`, written out so the bounds prover narrows on it.
  if (at < 0 || dcidLength < 0 || dcidLength > 20 || scidLength < 0 || scidLength > 20) {
    return -1
  }
  if (toI64(at) + toI64(7 + dcidLength + scidLength) > toI64(buf.length)) {
    return -1
  }
  // The check above put the whole prefix inside `buf`, so each offset in it fits an `i32`.
  const scidAt: i32 = toI32(toI64(at) + toI64(6 + dcidLength))
  const version: i32 = toI32(QUIC_VERSION_1)
  quicPacketPutByte(buf, at, first)
  quicPacketPutByte(buf, toI32(toI64(at) + 1), (version >> 24) & 255)
  quicPacketPutByte(buf, toI32(toI64(at) + 2), (version >> 16) & 255)
  quicPacketPutByte(buf, toI32(toI64(at) + 3), (version >> 8) & 255)
  quicPacketPutByte(buf, toI32(toI64(at) + 4), version & 255)
  quicPacketPutByte(buf, toI32(toI64(at) + 5), dcidLength)
  quicPacketCopy(buf, toI32(toI64(at) + 6), dcid, 0, dcidLength)
  quicPacketPutByte(buf, scidAt, scidLength)
  quicPacketCopy(buf, toI32(toI64(scidAt) + 1), scid, 0, scidLength)
  return toI32(toI64(scidAt) + toI64(1 + scidLength))
}

/**
 * Writes the low `pnLength` bytes of `packetNumber` into `buf` at `at`,
 * big-endian, and answers the offset past them, or -1, writing nothing, for a
 * `pnLength` outside 1 to 4 or bytes that do not fit in `buf` from `at`.
 */
const quicPacketPutNumber = (buf: u8[], at: i32, packetNumber: i64, pnLength: i32): i32 => {
  if (at < 0 || pnLength < 1 || pnLength > 4 || toI64(at) + toI64(pnLength) > toI64(buf.length)) {
    return -1
  }
  for (let k: i32 = 0; k < pnLength; k += 1) {
    // `at` and `k` are 0 or more and the first check put their sum inside
    // `buf`, so it fits an `i32` and the bounds guard never skips a byte.
    const j: i32 = toI32(toI64(at) + toI64(k))
    if (j >= 0 && j < toI32(buf.length)) {
      buf[j] = toU8(toI32((packetNumber >> (toI64(pnLength - 1 - k) * 8)) & 255))
    }
  }
  return toI32(toI64(at) + toI64(pnLength))
}

/**
 * The size of the long header `quicPutLongHeader` writes for these
 * arguments, or 0 when it would refuse them (see `quicLongHeader`).
 *
 * @param type `QUIC_PACKET_INITIAL`, `QUIC_PACKET_ZERO_RTT` or `QUIC_PACKET_HANDSHAKE`.
 * @param dcidLength The Destination Connection ID's length in bytes, 0 to 20.
 * @param scidLength The Source Connection ID's length in bytes, 0 to 20.
 * @param tokenLength The token's length in bytes; 0 for anything but an Initial.
 * @param packetNumber The full packet number, 0 to 2^62 - 1; only range-checked, as the size does not
 *   depend on it.
 * @param pnLength The packet number's length on the wire, 1 to 4 bytes.
 * @param payloadLength The plaintext payload's length in bytes, without the AEAD tag.
 * @returns The header's length in bytes, packet number included, or 0 for an argument out of range.
 */
export const quicLongHeaderSize = (
  type: i32,
  dcidLength: i32,
  scidLength: i32,
  tokenLength: i32,
  packetNumber: i64,
  pnLength: i32,
  payloadLength: i32
): i32 => {
  if (
    (type !== QUIC_PACKET_INITIAL && type !== QUIC_PACKET_ZERO_RTT && type !== QUIC_PACKET_HANDSHAKE) ||
    (type !== QUIC_PACKET_INITIAL && tokenLength !== 0) ||
    dcidLength < 0 ||
    dcidLength > QUIC_MAX_CID_LENGTH ||
    scidLength < 0 ||
    scidLength > QUIC_MAX_CID_LENGTH ||
    tokenLength < 0 ||
    pnLength < 1 ||
    pnLength > 4 ||
    packetNumber < 0 ||
    packetNumber > QUIC_MAX_VARINT ||
    payloadLength < 0 ||
    payloadLength > QUIC_MAX_LENGTH - pnLength - QUIC_AEAD_TAG_SIZE
  ) {
    return 0
  }
  // Each term is an `i32` of 0 or more, so the unsigned sum is exact.
  const token: u64 =
    type === QUIC_PACKET_INITIAL ? toU64(quicVarintSize(toI64(tokenLength))) + toU64(tokenLength) : toU64(0)
  const size: u64 = toU64(dcidLength) + toU64(scidLength) + toU64(9 + pnLength) + token
  if (size > toU64(2147483647)) {
    return 0
  }
  return toI32(size)
}

/**
 * Writes into `buf` at `at` the unprotected long header `quicLongHeader`
 * answers, with the connection IDs the first `dcidLength` and `scidLength`
 * bytes of `dcid` and `scid`, and answers the offset past it: where the
 * payload goes. Answers -1, writing nothing, where `quicLongHeader` answers
 * `null`, and for a header that does not fit in `buf` from `at`.
 *
 * @param buf The buffer to write into; it is not grown.
 * @param at The byte offset in `buf` where the packet starts.
 * @param type `QUIC_PACKET_INITIAL`, `QUIC_PACKET_ZERO_RTT` or `QUIC_PACKET_HANDSHAKE`.
 * @param dcid The bytes holding the Destination Connection ID at their start.
 * @param dcidLength How many bytes of `dcid` are the ID, 0 to 20.
 * @param scid The bytes holding the Source Connection ID at their start.
 * @param scidLength How many bytes of `scid` are the ID, 0 to 20.
 * @param token The whole of an Initial's token; empty for the other types.
 * @param packetNumber The full packet number, 0 to 2^62 - 1; its low `pnLength` bytes are written.
 * @param pnLength The packet number's length on the wire, 1 to 4 bytes.
 * @param payloadLength The plaintext payload's length in bytes, without the AEAD tag.
 * @returns The byte offset one past the packet number, where the payload goes, or -1 when nothing was
 *   written.
 */
export const quicPutLongHeader = (
  buf: u8[],
  at: i32,
  type: i32,
  dcid: u8[],
  dcidLength: i32,
  scid: u8[],
  scidLength: i32,
  token: u8[],
  packetNumber: i64,
  pnLength: i32,
  payloadLength: i32
): i32 => {
  const tokenLength: i32 = toI32(token.length)
  const size: i32 = quicLongHeaderSize(
    type,
    dcidLength,
    scidLength,
    tokenLength,
    packetNumber,
    pnLength,
    payloadLength
  )
  if (
    size === 0 ||
    !quicPacketCidWindowFits(dcid, dcidLength) ||
    !quicPacketCidWindowFits(scid, scidLength) ||
    pnLength < 1 ||
    pnLength > 4 ||
    at < 0 ||
    toI64(at) + toI64(size) > toI64(buf.length)
  ) {
    return -1
  }
  let cursor: i32 = quicPacketPutLongPrefix(
    buf,
    at,
    (type << 4) | (pnLength - 1) | 0xc0,
    dcid,
    dcidLength,
    scid,
    scidLength
  )
  if (type === QUIC_PACKET_INITIAL && cursor >= 0) {
    cursor = quicVarintPut(buf, cursor, toI64(tokenLength), quicVarintSize(toI64(tokenLength)))
    quicPacketCopy(buf, cursor, token, 0, tokenLength)
    // The size check above put the token inside `buf`, so the sum fits an `i32`.
    cursor = cursor < 0 ? -1 : toI32(toI64(cursor) + toI64(tokenLength))
  }
  if (cursor < 0) {
    return -1
  }
  cursor = quicVarintPut(buf, cursor, toI64(pnLength) + toI64(payloadLength) + toI64(QUIC_AEAD_TAG_SIZE), 2)
  return cursor < 0 ? -1 : quicPacketPutNumber(buf, cursor, packetNumber, pnLength)
}

/**
 * The unprotected long header of an Initial, 0-RTT or Handshake packet
 * (RFC 9000 §17.2), ending with the packet number in `pnLength` bytes, for a
 * payload of `payloadLength` bytes that `quicSealPacket` will protect. The
 * Length field counts the packet number, the payload and the AEAD tag, and is
 * always written in two bytes (RFC 9000 §16 allows the longer form), so the
 * header's size does not move with the payload's and a caller padding a
 * packet to a size knows the header first. `token` goes in an Initial and
 * must be empty otherwise.
 *
 * Answers `null` for another `type`, a connection ID over 20 bytes, a token
 * on a non-Initial packet, a `pnLength` outside 1 to 4, a packet number that
 * is not one, a negative `payloadLength`, or a Length past 16383, the most two
 * bytes hold and far more than a datagram carries.
 *
 * @param type `QUIC_PACKET_INITIAL`, `QUIC_PACKET_ZERO_RTT` or `QUIC_PACKET_HANDSHAKE`.
 * @param dcid The Destination Connection ID, 0 to 20 bytes.
 * @param scid The Source Connection ID, 0 to 20 bytes.
 * @param token An Initial's token, or empty.
 * @param packetNumber The full packet number, 0 to 2^62 - 1; its low `pnLength` bytes are written.
 * @param pnLength The packet number's length on the wire, 1 to 4 bytes.
 * @param payloadLength The plaintext payload's length in bytes, without the AEAD tag.
 * @returns A new array holding the header, or `null` for an argument out of range.
 */
export const quicLongHeader = (
  type: i32,
  dcid: u8[],
  scid: u8[],
  token: u8[],
  packetNumber: i64,
  pnLength: i32,
  payloadLength: i32
): u8[] | null => {
  const dcidLength: i32 = toI32(dcid.length)
  const scidLength: i32 = toI32(scid.length)
  const size: i32 = quicLongHeaderSize(
    type,
    dcidLength,
    scidLength,
    toI32(token.length),
    packetNumber,
    pnLength,
    payloadLength
  )
  if (size === 0) {
    return null
  }
  const out: u8[] = quicPacketZeroed(size)
  if (
    quicPutLongHeader(
      out,
      0,
      type,
      dcid,
      dcidLength,
      scid,
      scidLength,
      token,
      packetNumber,
      pnLength,
      payloadLength
    ) < 0
  ) {
    return null
  }
  return out
}

/**
 * Writes into `buf` at `at` the unprotected short header `quicShortHeader`
 * answers, with the Destination Connection ID the first `dcidLength` bytes of
 * `dcid`, and answers the offset past it. Answers -1, writing nothing, where
 * `quicShortHeader` answers `null`, and for a header that does not fit.
 *
 * @param buf The buffer to write into; it is not grown.
 * @param at The byte offset in `buf` where the packet starts.
 * @param dcid The bytes holding the Destination Connection ID at their start.
 * @param dcidLength How many bytes of `dcid` are the ID, 0 to 20.
 * @param spin The latency spin bit (RFC 9000 §17.4).
 * @param keyPhase The Key Phase bit, which says which generation of 1-RTT keys protects the packet
 *   (RFC 9001 §6).
 * @param packetNumber The full packet number, 0 to 2^62 - 1; its low `pnLength` bytes are written.
 * @param pnLength The packet number's length on the wire, 1 to 4 bytes.
 * @returns The byte offset one past the packet number, where the payload goes, or -1 when nothing was
 *   written.
 */
export const quicPutShortHeader = (
  buf: u8[],
  at: i32,
  dcid: u8[],
  dcidLength: i32,
  spin: boolean,
  keyPhase: boolean,
  packetNumber: i64,
  pnLength: i32
): i32 => {
  // 20 is `QUIC_MAX_CID_LENGTH`, written out so the bounds prover narrows on it.
  if (
    dcidLength < 0 ||
    dcidLength > 20 ||
    dcidLength > toI32(dcid.length) ||
    pnLength < 1 ||
    pnLength > 4 ||
    packetNumber < 0 ||
    packetNumber > QUIC_MAX_VARINT ||
    at < 0 ||
    at >= toI32(buf.length)
  ) {
    return -1
  }
  if (toI64(at) + toI64(1 + dcidLength + pnLength) > toI64(buf.length)) {
    return -1
  }
  const spinBit: i32 = spin ? 0x20 : 0
  const keyPhaseBit: i32 = keyPhase ? 0x04 : 0
  buf[at] = toU8((pnLength - 1) | spinBit | keyPhaseBit | 0x40)
  // The check above put the header inside `buf`, so its offsets fit an `i32`.
  quicPacketCopy(buf, toI32(toI64(at) + 1), dcid, 0, dcidLength)
  return quicPacketPutNumber(buf, toI32(toI64(at) + toI64(1 + dcidLength)), packetNumber, pnLength)
}

/**
 * The unprotected short header of a 1-RTT packet (RFC 9000 §17.3.1): the
 * first byte with the spin and key-phase bits, the Destination Connection ID
 * and the packet number in `pnLength` bytes. Answers `null` for a connection
 * ID over 20 bytes, a `pnLength` outside 1 to 4 or a packet number that is
 * not one.
 *
 * @param dcid The Destination Connection ID, 0 to 20 bytes.
 * @param spin The latency spin bit (RFC 9000 §17.4).
 * @param keyPhase The Key Phase bit, which says which generation of 1-RTT keys protects the packet
 *   (RFC 9001 §6).
 * @param packetNumber The full packet number, 0 to 2^62 - 1; its low `pnLength` bytes are written.
 * @param pnLength The packet number's length on the wire, 1 to 4 bytes.
 * @returns A new array holding the header, or `null` for an argument out of range.
 */
export const quicShortHeader = (
  dcid: u8[],
  spin: boolean,
  keyPhase: boolean,
  packetNumber: i64,
  pnLength: i32
): u8[] | null => {
  const dcidLength: i32 = toI32(dcid.length)
  // 20 is `QUIC_MAX_CID_LENGTH`, written out so the bounds prover narrows on it.
  if (dcidLength > 20 || pnLength < 1 || pnLength > 4) {
    return null
  }
  const out: u8[] = new Array<u8>(toU8(1 + dcidLength + pnLength))
  if (quicPutShortHeader(out, 0, dcid, dcidLength, spin, keyPhase, packetNumber, pnLength) < 0) {
    return null
  }
  return out
}

/** A header that stopped at `error`, with what it had read so far; answers the error. */
const quicPacketRefuse = (header: QuicHeader, error: i32): i32 => {
  header.error = error
  return error
}

/**
 * Reads a one-byte connection-ID length at `at` inside `[at, end)`. Answers
 * the length, or -1 when the length byte or the ID after it does not fit.
 */
const quicPacketCidLength = (bytes: u8[], at: i32, end: i32): i32 => {
  if (at < 0 || at >= end || at >= toI32(bytes.length)) {
    return -1
  }
  const length: i32 = toI32(bytes[at])
  return toI64(at) + 1 + toI64(length) > toI64(end) ? -1 : length
}

/**
 * `at + count` when both are 0 or more and the sum is at most `end`, else
 * -1: a parser's step past `count` bytes that must stay inside the packet.
 */
const quicPacketSkip = (at: i32, count: i32, end: i32): i32 => {
  if (at < 0 || count < 0 || toI64(at) + toI64(count) > toI64(end)) {
    return -1
  }
  // The sum is at most `end`, so it fits an `i32`.
  return toI32(toI64(at) + toI64(count))
}

/**
 * Parses the header of the packet starting at `datagram[at]` into `header`,
 * filling only its numbers and the windows of its connection IDs and token
 * (`dcidStart`, `dcidLength` and the rest), so nothing is copied or
 * allocated: the form a connection reads every packet with. Answers
 * `header.error`. Every field is reset first, so one `QuicHeader` serves
 * every packet; its `dcid`, `scid`, `token` and `retryTag` arrays are left
 * as they were. The datagram is `datagram[at .. limit)`, so one buffer can
 * hold several (a GRO receive); a `limit` past the array reads as its length.
 * See `quicParseHeader` for what is read and refused.
 *
 * @param header The header to overwrite; its windows index into `datagram`.
 * @param datagram The received bytes, only read.
 * @param at The byte offset where the packet starts.
 * @param limit The byte offset one past the datagram's end.
 * @param shortDcidLength The length in bytes of the connection IDs this endpoint hands out, 0 to 20.
 * @returns `QUIC_PACKET_OK`, or the `QUIC_ERR_*` that stopped the parse.
 */
export const quicParseHeaderInto = (
  header: QuicHeader,
  datagram: u8[],
  at: i32,
  limit: i32,
  shortDcidLength: i32
): i32 => {
  const end: i32 = limit > toI32(datagram.length) ? toI32(datagram.length) : limit
  header.error = QUIC_PACKET_OK
  header.type = 0
  header.version = 0
  header.start = at
  header.end = end
  header.pnOffset = 0
  header.dcidStart = 0
  header.dcidLength = 0
  header.scidStart = 0
  header.scidLength = 0
  header.tokenStart = 0
  header.tokenLength = 0
  if (at < 0 || at >= end || at >= toI32(datagram.length)) {
    return quicPacketRefuse(header, QUIC_ERR_TRUNCATED)
  }
  const first: i32 = toI32(datagram[at])
  // `at` is below `end`, so the byte after it is at most `end` and fits an `i32`.
  const second: i32 = toI32(toI64(at) + 1)
  if ((first & 0x80) === 0) {
    header.type = QUIC_PACKET_SHORT
    if ((first & 0x40) === 0) {
      return quicPacketRefuse(header, QUIC_ERR_FIXED_BIT)
    }
    const pnOffset: i32 = quicPacketSkip(second, shortDcidLength, end)
    if (shortDcidLength > QUIC_MAX_CID_LENGTH || pnOffset < 0) {
      return quicPacketRefuse(header, QUIC_ERR_TRUNCATED)
    }
    header.dcidStart = second
    header.dcidLength = shortDcidLength
    header.pnOffset = pnOffset
    return QUIC_PACKET_OK
  }
  const dcidLengthAt: i32 = quicPacketSkip(at, 5, end)
  if (dcidLengthAt < 0) {
    return quicPacketRefuse(header, QUIC_ERR_TRUNCATED)
  }
  // `quicPacketSkip` put `at + 5` inside the datagram, so the guard below
  // never skips a version byte.
  let version: i64 = 0
  for (let k: i32 = 1; k < 5; k += 1) {
    const j: i32 = toI32(toI64(at) + toI64(k))
    if (j >= 0 && j < toI32(datagram.length)) {
      version = (version << 8) | toI64(datagram[j])
    }
  }
  header.version = version
  const dcidLength: i32 = quicPacketCidLength(datagram, dcidLengthAt, end)
  if (dcidLength < 0) {
    return quicPacketRefuse(header, QUIC_ERR_TRUNCATED)
  }
  // `quicPacketCidLength` put the ID inside `[dcidLengthAt, end)`, so these offsets fit an `i32`.
  header.dcidStart = toI32(toI64(dcidLengthAt) + 1)
  header.dcidLength = dcidLength
  const afterDcid: i32 = toI32(toI64(dcidLengthAt) + 1 + toI64(dcidLength))
  const scidLength: i32 = quicPacketCidLength(datagram, afterDcid, end)
  if (scidLength < 0) {
    return quicPacketRefuse(header, QUIC_ERR_TRUNCATED)
  }
  header.scidStart = toI32(toI64(afterDcid) + 1)
  header.scidLength = scidLength
  let cursor: i32 = toI32(toI64(afterDcid) + 1 + toI64(scidLength))
  if (version !== QUIC_VERSION_1) {
    return quicPacketRefuse(header, QUIC_ERR_VERSION)
  }
  if ((first & 0x40) === 0) {
    return quicPacketRefuse(header, QUIC_ERR_FIXED_BIT)
  }
  if (dcidLength > QUIC_MAX_CID_LENGTH || scidLength > QUIC_MAX_CID_LENGTH) {
    return quicPacketRefuse(header, QUIC_ERR_CID_LENGTH)
  }
  const type: i32 = (first >> 4) & 3
  header.type = type
  if (type === QUIC_PACKET_RETRY) {
    // A Retry has no Length and no packet number: the token runs to the
    // integrity tag, and the tag to the end of the datagram (§17.2.5).
    if (toI64(cursor) + toI64(QUIC_RETRY_TAG_SIZE) > toI64(end)) {
      return quicPacketRefuse(header, QUIC_ERR_TRUNCATED)
    }
    // `cursor` is 0 or more and the tag fits before `end`, so both fit an `i32`.
    header.tokenStart = cursor
    header.tokenLength = toI32(toI64(end) - toI64(QUIC_RETRY_TAG_SIZE) - toI64(cursor))
    header.pnOffset = toI32(toI64(end) - toI64(QUIC_RETRY_TAG_SIZE))
    return QUIC_PACKET_OK
  }
  if (type === QUIC_PACKET_INITIAL) {
    const tokenLength: i64 = quicVarintRead(datagram, cursor, end)
    if (tokenLength < 0) {
      return quicPacketRefuse(header, QUIC_ERR_TRUNCATED)
    }
    cursor = quicPacketSkip(cursor, quicVarintLength(datagram, cursor), end)
    if (cursor < 0 || tokenLength > toI64(end) - toI64(cursor)) {
      return quicPacketRefuse(header, QUIC_ERR_TRUNCATED)
    }
    header.tokenStart = cursor
    // The token fits before `end`, so its length fits an `i32`.
    header.tokenLength = toI32(tokenLength)
    cursor = quicPacketSkip(cursor, toI32(tokenLength), end)
  }
  const length: i64 = quicVarintRead(datagram, cursor, end)
  if (length < 0) {
    return quicPacketRefuse(header, QUIC_ERR_TRUNCATED)
  }
  cursor = quicPacketSkip(cursor, quicVarintLength(datagram, cursor), end)
  if (cursor < 0) {
    return quicPacketRefuse(header, QUIC_ERR_TRUNCATED)
  }
  if (length > toI64(end) - toI64(cursor)) {
    return quicPacketRefuse(header, QUIC_ERR_LENGTH)
  }
  header.pnOffset = cursor
  // The packet fits before `end`, so its length fits an `i32`.
  header.end = quicPacketSkip(cursor, toI32(length), end)
  return QUIC_PACKET_OK
}

/**
 * Parses the header of the packet starting at `datagram[at]`, which is how a
 * datagram of coalesced packets is walked: parse at 0, then at the answer's
 * `end`, until `end` is the datagram's length (RFC 9000 §12.2).
 * `shortDcidLength` is the length of the connection IDs this endpoint hands
 * out, which is the only way to know where a short header's DCID ends
 * (RFC 9000 §17.3.1); one outside 0 to 20 reads as `QUIC_ERR_TRUNCATED`.
 * The connection IDs, the token and a Retry's tag are copied out into the
 * answer's arrays; `quicParseHeaderInto` reads the same without a copy.
 *
 * The answer's `error` says what stopped it; nothing a peer sends panics.
 *
 * @param datagram The received bytes, only read; the datagram runs to the array's end.
 * @param at The byte offset where the packet starts.
 * @param shortDcidLength The length in bytes of the connection IDs this endpoint hands out, 0 to 20.
 * @returns A new `QuicHeader`; read its `error` before any other field.
 */
export const quicParseHeader = (datagram: u8[], at: i32, shortDcidLength: i32): QuicHeader => {
  const header: QuicHeader = new QuicHeader()
  quicParseHeaderInto(header, datagram, at, toI32(datagram.length), shortDcidLength)
  header.dcid = quicPacketTake(datagram, header.dcidStart, header.dcidLength)
  header.scid = quicPacketTake(datagram, header.scidStart, header.scidLength)
  header.token = quicPacketTake(datagram, header.tokenStart, header.tokenLength)
  if (header.type === QUIC_PACKET_RETRY && header.error === QUIC_PACKET_OK) {
    // A Retry's `pnOffset` is where its integrity tag starts.
    header.retryTag = quicPacketTake(datagram, header.pnOffset, QUIC_RETRY_TAG_SIZE)
  }
  return header
}

/**
 * The secrets of RFC 9001 §5.2 for the client's first Destination Connection
 * ID, `dcid`: `initial_secret` is HKDF-Extract under version 1's salt, and the
 * client's and the server's are expanded from it with the labels `client in`
 * and `server in`. Answers `null` for a `dcid` over 20 bytes.
 *
 * @param dcid The Destination Connection ID of the client's first Initial, 0 to 20 bytes.
 * @returns The two 32-byte secrets as plain arrays, which are not secret, or `null`.
 */
export const quicInitialSecrets = (dcid: u8[]): QuicInitialSecrets | null => {
  if (!quicPacketCidFits(dcid)) {
    return null
  }
  const initial: u8[] = hkdfExtractSha256(quicPacketInitialSalt(), dcid)
  const client: u8[] | null = quicPacketExpandLabel(QUIC_AEAD_AES_128_GCM, initial, "client in", 32)
  const server: u8[] | null = quicPacketExpandLabel(QUIC_AEAD_AES_128_GCM, initial, "server in", 32)
  if (client === null || server === null) {
    return null
  }
  return new QuicInitialSecrets(client, server)
}

/** The key length of `aead` in bytes, or 0 for no AEAD this module knows. */
const quicPacketKeyLength = (aead: i32): i32 => {
  if (aead === QUIC_AEAD_AES_128_GCM) {
    return 16
  }
  if (aead === QUIC_AEAD_AES_256_GCM || aead === QUIC_AEAD_CHACHA20_POLY1305) {
    return 32
  }
  return 0
}

/** The HKDF hash `aead` pairs with: SHA-384 for AES-256-GCM, SHA-256 for the others. */
const quicPacketHkdfHash = (aead: i32): HkdfHash =>
  aead === QUIC_AEAD_AES_256_GCM ? HkdfHash.Sha384 : HkdfHash.Sha256

/** The length of `aead`'s hash, which is its traffic secret's length: 48 for SHA-384, else 32. */
const quicPacketSecretLength = (aead: i32): i32 => (aead === QUIC_AEAD_AES_256_GCM ? 48 : 32)

/** Whether `secret` is a traffic secret for `aead`: an AEAD this module knows, and its hash's length. */
const quicPacketSecretFits = (aead: i32, secret: u8[]): boolean =>
  quicPacketKeyLength(aead) !== 0 && toI32(secret.length) === quicPacketSecretLength(aead)

/** `quicPacketSecretFits` for a held secret, whose length is public, read through `expose`. */
const quicPacketHeldFits = (aead: i32, trafficSecret: Secret<u8[]>): boolean =>
  quicPacketKeyLength(aead) !== 0 &&
  expose(trafficSecret, quicPacketBytesLength) === quicPacketSecretLength(aead)

/** The length of `bytes`, for `expose` to read off a held secret. */
const quicPacketBytesLength = (bytes: u8[]): i32 => toI32(bytes.length)

/** A plain copy of `bytes`, for `expose` to hand a derived key to the `QuicKeys` that holds it. */
const quicPacketDup = (bytes: u8[]): u8[] => quicPacketSlice(bytes, 0, toI32(bytes.length))

/**
 * `quicPacketExpandLabel` of a held secret, answered held: the
 * `hkdfExpandLabelSha*Secret` form, which wipes its own intermediates, and
 * `null` where it answers `null`.
 */
const quicPacketExpandHeld = (
  aead: i32,
  prk: Secret<u8[]>,
  label: string,
  length: i32
): Secret<u8[]> | null => {
  const none: u8[] = []
  return aead === QUIC_AEAD_AES_256_GCM
    ? hkdfExpandLabelSha384Secret(prk, label, none, length)
    : hkdfExpandLabelSha256Secret(prk, label, none, length)
}

/**
 * Whether `keys` has the shape `quicKeys` gives: a known AEAD, key and
 * header-protection key of its length, a 12-byte IV, and for the AES suites
 * both keys expanded. The constructor is public only because the language
 * has no private one, so keys made by hand are checked here, once, rather
 * than failing deep inside an AEAD as though a peer had forged the packet.
 */
const quicPacketKeysUsable = (keys: QuicKeys): boolean => {
  const keyLength: i32 = quicPacketKeyLength(keys.aead)
  if (
    keyLength === 0 ||
    toI32(keys.key.length) !== keyLength ||
    toI32(keys.hp.length) !== keyLength ||
    toI32(keys.iv.length) !== QUIC_IV_SIZE
  ) {
    return false
  }
  return keys.aead === QUIC_AEAD_CHACHA20_POLY1305 || (keys.packetAes !== null && keys.hpAes !== null)
}

/**
 * The packet-protection keys of RFC 9001 §5.1 from a traffic secret, held as a
 * `Secret` the caller still owns and wipes, derived into `slot`, which the
 * caller owns too: the AEAD key (`quic key`), the IV (`quic iv`) and the
 * header-protection key (`quic hp`), each HKDF-Expand-Label with an empty
 * context under the hash `aead` pairs with, written into the slot's arrays and
 * the AES schedules expanded there.
 *
 * The secret is read through a plain copy inside an arena block, which is
 * zeroed, and the derivation's temporaries go with the block, so the call keeps
 * in the arena only the `HkdfScratch` it makes for the derivation, which wipes
 * itself before the derivation returns. Answers the slot's keys, which the next
 * derivation into it overwrites and `QuicKeysSlot.wipe` zeroes, or `null`,
 * deriving nothing, for an `aead` this module does not know or a secret that is
 * not that hash's length. The Initial secrets are public (RFC 9001 §5.2), so a
 * caller deriving Initial keys wraps a copy of one in `secret`, or uses
 * `quicKeysInto`.
 *
 * @param slot The caller's slot to derive into; its earlier keys are overwritten.
 * @param aead The negotiated suite, one of the `QUIC_AEAD_*` constants.
 * @param trafficSecret The level's traffic secret, 32 bytes (48 for AES-256-GCM); borrowed: it is
 *   not wiped here, and the caller wipes it once no more keys come from it.
 * @returns `slot.keys`, valid until the slot is derived into again or wiped, or `null`.
 */
export const quicKeys = (slot: QuicKeysSlot, aead: i32, trafficSecret: Secret<u8[]>): QuicKeys | null => {
  if (!quicPacketHeldFits(aead, trafficSecret)) {
    return null
  }
  const scratch: HkdfScratch = new HkdfScratch()
  let derived: boolean = false
  {
    using _scope = arena()
    const plain: u8[] = expose(trafficSecret, quicPacketDup)
    derived = quicKeysInto(scratch, slot, aead, plain) !== null
    secureZero(plain)
  }
  return derived ? slot.keys : null
}

/**
 * The next generation's traffic secret for a key update (RFC 9001 §6.1):
 * HKDF-Expand-Label(`trafficSecret`, `quic ku`, "", Hash.length), taken and
 * answered as a `Secret` the caller wipes. The header-protection key does
 * not change with it (§6), so the new keys are `quicKeysUpdate` of the old
 * keys and this. Answers `null` where `quicKeys` would.
 *
 * @param aead The negotiated suite, one of the `QUIC_AEAD_*` constants.
 * @param trafficSecret The current generation's traffic secret; borrowed, and left for the caller to wipe.
 * @returns The next generation's secret, a new `Secret` the caller owns and wipes, or `null`.
 */
export const quicKeyUpdateSecret = (aead: i32, trafficSecret: Secret<u8[]>): Secret<u8[]> | null => {
  if (!quicPacketHeldFits(aead, trafficSecret)) {
    return null
  }
  return quicPacketExpandHeld(aead, trafficSecret, "quic ku", quicPacketSecretLength(aead))
}

/**
 * The next generation's keys in a key update (RFC 9001 §6), derived into
 * `slot`, which the caller owns and which must not be the slot `keys` live in:
 * the packet key and IV from `nextSecret`, which `quicKeyUpdateSecret` made
 * from the current secret and the caller still owns, read through a plain copy
 * inside an arena block that is zeroed, and `keys`' header-protection key kept,
 * since header protection never changes with the phase.
 *
 * The new generation holds its own copy of that key and its own schedule, in
 * the slot, so wiping one generation leaves the other usable. Answers the
 * slot's keys, or `null`, deriving nothing, for keys `quicKeys` did not make,
 * keys that live in `slot`, or a secret of the wrong length.
 *
 * @param slot The caller's slot for the next generation; a different slot from the one `keys` live in.
 * @param keys The current generation's keys, whose header-protection key is copied; left unchanged.
 * @param nextSecret The next generation's traffic secret; borrowed, and left for the caller to wipe.
 * @returns `slot.keys`, valid until the slot is derived into again or wiped, or `null`.
 */
export const quicKeysUpdate = (
  slot: QuicKeysSlot,
  keys: QuicKeys,
  nextSecret: Secret<u8[]>
): QuicKeys | null => {
  if (keys === slot.keys || !quicPacketKeysUsable(keys) || !quicPacketHeldFits(keys.aead, nextSecret)) {
    return null
  }
  quicPacketPoint(slot, keys.aead)
  const next: QuicKeys = slot.keys
  // `quicPacketPoint` sized the slot's key for `keys.aead`, and `quicPacketKeysUsable`
  // fixed `keys.hp` at that size, so this copy never refuses: nothing has been derived.
  if (!tryCopyBytes(next.hp, 0, keys.hp, 0, toI32(keys.hp.length))) {
    return null
  }
  const scratch: HkdfScratch = new HkdfScratch()
  let derived: boolean = false
  {
    using _scope = arena()
    const hpAes: AesKey | null = next.hpAes
    if (hpAes !== null) {
      aesKeyInto(next.hp, hpAes)
    }
    const plain: u8[] = expose(nextSecret, quicPacketDup)
    derived = quicPacketDeriveInto(scratch, next, plain)
    secureZero(plain)
  }
  return derived ? next : null
}

/**
 * Zeroes every array `keys` holds: the packet key, the IV and the
 * header-protection key with `secureZero`, and each AES schedule with
 * `aesKeyWipe`, whose volatile stores reach the whole of `roundKeys` (the
 * kernels' powers of H included) and H itself. It zeroes the arrays `keys`
 * points at now; a slot's arrays of the other lengths are
 * `QuicKeysSlot.wipe`'s, which zeroes them all.
 *
 * @param keys The keys to zero. Nothing marks them wiped and nothing refuses them afterwards, so derive
 *   into them again before sealing or opening with them.
 */
export const quicKeysWipe = (keys: QuicKeys): void => {
  secureZero(keys.key)
  secureZero(keys.iv)
  secureZero(keys.hp)
  const packetAes: AesKey | null = keys.packetAes
  if (packetAes !== null) {
    aesKeyWipe(packetAes)
  }
  const hpAes: AesKey | null = keys.hpAes
  if (hpAes !== null) {
    aesKeyWipe(hpAes)
  }
}

// ---- Keys in a connection slot ----------------------------------------------

/**
 * The storage one direction of one level's packet keys lives in for a
 * connection slot (QUIC-3): a key and a header-protection key of each
 * length, the IV, and an AES key schedule of each size for each, made once,
 * and the `QuicKeys` that `quicKeysInto` and `quicKeysUpdateInto` point at
 * the ones the negotiated AEAD uses. So installing a level's keys, or a key
 * update's, writes into memory the slot already holds and keeps nothing in
 * the arena. The slot is its owner's to wipe (QUIC-1): `wipe` zeroes all of
 * it.
 */
export class QuicKeysSlot {
  /** The keys, pointing into the arrays below; `aead` is 0 until something is derived. */
  keys: QuicKeys
  /** The 16-byte packet key an AES-128-GCM suite uses. */
  key16: u8[]
  /** The 32-byte packet key an AES-256-GCM or ChaCha20-Poly1305 suite uses. */
  key32: u8[]
  /** The 16-byte header-protection key an AES-128-GCM suite uses. */
  hp16: u8[]
  /** The 32-byte header-protection key an AES-256-GCM or ChaCha20-Poly1305 suite uses. */
  hp32: u8[]
  /** The AES-128 key schedule for packet protection, expanded from `key16`. */
  packet128: AesKey
  /** The AES-256 key schedule for packet protection, expanded from `key32`. */
  packet256: AesKey
  /** The AES-128 key schedule for header protection, expanded from `hp16`. */
  hp128: AesKey
  /** The AES-256 key schedule for header protection, expanded from `hp32`. */
  hp256: AesKey

  /**
   * Makes the slot's arrays and key schedules once, with no keys derived yet
   * (`keys.aead` is 0).
   */
  constructor() {
    this.key16 = new Array<u8>(16)
    this.key32 = new Array<u8>(32)
    this.hp16 = new Array<u8>(16)
    this.hp32 = new Array<u8>(32)
    this.keys = new QuicKeys(0, this.key16, new Array<u8>(QUIC_IV_SIZE), this.hp16)
    this.packet128 = new AesKey(10, new Array<u64>(88))
    this.packet256 = new AesKey(14, new Array<u64>(120))
    this.hp128 = new AesKey(10, new Array<u64>(88))
    this.hp256 = new AesKey(14, new Array<u64>(120))
  }

  /**
   * Zeroes every key the slot holds: the keys and the IV with `secureZero`,
   * and each AES schedule with `aesKeyWipe`, whose volatile stores reach the
   * whole of `roundKeys` (the kernels' powers of H included) and H itself.
   */
  wipe(): void {
    secureZero(this.key16)
    secureZero(this.key32)
    secureZero(this.hp16)
    secureZero(this.hp32)
    secureZero(this.keys.iv)
    aesKeyWipe(this.packet128)
    aesKeyWipe(this.packet256)
    aesKeyWipe(this.hp128)
    aesKeyWipe(this.hp256)
  }
}

/** Points `slot.keys` at the arrays `aead` needs: the packet key and its schedule, and the header-protection ones. */
const quicPacketPoint = (slot: QuicKeysSlot, aead: i32): void => {
  const keys: QuicKeys = slot.keys
  const wide: boolean = quicPacketKeyLength(aead) === 32
  keys.aead = aead
  keys.key = wide ? slot.key32 : slot.key16
  keys.hp = wide ? slot.hp32 : slot.hp16
  keys.packetAes = null
  keys.hpAes = null
  if (aead !== QUIC_AEAD_CHACHA20_POLY1305) {
    keys.packetAes = wide ? slot.packet256 : slot.packet128
    keys.hpAes = wide ? slot.hp256 : slot.hp128
  }
}

/**
 * `quicPacketDerive` in place: the packet key and IV from `secret` into
 * `keys`' own arrays, and for the AES suites the key's schedule expanded
 * into its own `AesKey`. HKDF runs in `kdf`, which wipes its secret-bearing fields, and
 * the expansion's temporaries go with the arena block. Answers whether both
 * expands derived; on `false` the key and IV are zeroed and the schedule is
 * not expanded.
 */
const quicPacketDeriveInto = (kdf: HkdfScratch, keys: QuicKeys, secret: u8[]): boolean => {
  const aead: i32 = keys.aead
  const hash: HkdfHash = quicPacketHkdfHash(aead)
  using _scope = arena()
  const none: u8[] = []
  const derived: boolean =
    hkdfExpandLabelInto(kdf, hash, secret, "quic key", none, 0, 0, keys.key, 0, quicPacketKeyLength(aead)) &&
    hkdfExpandLabelInto(kdf, hash, secret, "quic iv", none, 0, 0, keys.iv, 0, QUIC_IV_SIZE)
  if (!derived) {
    secureZero(keys.key)
    secureZero(keys.iv)
    return false
  }
  const packetAes: AesKey | null = keys.packetAes
  if (packetAes !== null) {
    aesKeyInto(keys.key, packetAes)
  }
  return true
}

/**
 * `quicKeys` into `slot`: the packet key, IV and header-protection key of
 * RFC 9001 §5.1 derived from `secret` straight into the slot's arrays, in
 * `kdf`, with the AES schedules expanded in place. Answers the slot's keys,
 * or `null`, deriving nothing, where `quicKeys` answers `null`. The keys
 * are the slot's: the next derivation into it overwrites them.
 *
 * @param kdf The caller's HKDF scratch, reused across derivations; its secret-bearing fields are wiped
 *   before each returns (its `info` label is not).
 * @param slot The caller's slot to derive into; its earlier keys are overwritten.
 * @param aead The negotiated suite, one of the `QUIC_AEAD_*` constants.
 * @param secret The traffic secret as a plain array, 32 bytes (48 for AES-256-GCM); only read, and not
 *   wiped, so a caller passing a non-Initial secret wipes it.
 * @returns `slot.keys`, valid until the slot is derived into again or wiped, or `null`.
 */
export const quicKeysInto = (
  kdf: HkdfScratch,
  slot: QuicKeysSlot,
  aead: i32,
  secret: u8[]
): QuicKeys | null => {
  if (!quicPacketSecretFits(aead, secret)) {
    return null
  }
  quicPacketPoint(slot, aead)
  const keys: QuicKeys = slot.keys
  if (!quicPacketDeriveInto(kdf, keys, secret)) {
    return null
  }
  {
    using _scope = arena()
    const none: u8[] = []
    if (
      !hkdfExpandLabelInto(
        kdf,
        quicPacketHkdfHash(aead),
        secret,
        "quic hp",
        none,
        0,
        0,
        keys.hp,
        0,
        quicPacketKeyLength(aead)
      )
    ) {
      quicKeysWipe(keys)
      return null
    }
    const hpAes: AesKey | null = keys.hpAes
    if (hpAes !== null) {
      aesKeyInto(keys.hp, hpAes)
    }
  }
  return keys
}

/**
 * `quicKeysUpdate` into `slot`, which must not be the slot `keys` live in:
 * the next generation's packet key and IV from `nextSecret`, and `keys`'
 * header-protection key shared, as every generation shares it (RFC 9001
 * §6). Answers the slot's keys, or `null` where `quicKeysUpdate` does.
 * Unlike `quicKeysUpdate` the header-protection key and its schedule are the
 * same arrays as `keys`', not a copy, so wiping either generation zeroes the
 * header-protection key both use.
 *
 * @param kdf The caller's HKDF scratch, reused across derivations; its secret-bearing fields are wiped
 *   before each returns (its `info` label is not).
 * @param slot The caller's slot for the next generation; a different slot from the one `keys` live in.
 * @param keys The current generation's keys, whose header-protection arrays are shared; left unchanged.
 * @param nextSecret The next generation's traffic secret as a plain array; only read, and not wiped.
 * @returns `slot.keys`, valid until the slot is derived into again or wiped, or `null`.
 */
export const quicKeysUpdateInto = (
  kdf: HkdfScratch,
  slot: QuicKeysSlot,
  keys: QuicKeys,
  nextSecret: u8[]
): QuicKeys | null => {
  if (!quicPacketKeysUsable(keys) || !quicPacketSecretFits(keys.aead, nextSecret)) {
    return null
  }
  quicPacketPoint(slot, keys.aead)
  const next: QuicKeys = slot.keys
  next.hp = keys.hp
  next.hpAes = keys.hpAes
  return quicPacketDeriveInto(kdf, next, nextSecret) ? next : null
}

/**
 * `quicKeyUpdateSecret` into `out`, which must be exactly the secret's
 * length and not `secret` itself. Answers whether it derived, which it does
 * where `quicKeyUpdateSecret` answers a secret.
 *
 * @param kdf The caller's HKDF scratch, reused across derivations; its secret-bearing fields are wiped
 *   before each returns (its `info` label is not).
 * @param aead The negotiated suite, one of the `QUIC_AEAD_*` constants.
 * @param secret The current traffic secret as a plain array; only read, and not wiped.
 * @param out The array the next secret is written over, 32 bytes (48 for AES-256-GCM).
 * @returns True when `out` holds the next secret; false, `out` untouched, for a wrong length or `aead`, or
 *   false, `out` zeroed, where the expand refuses an HMAC step, which a checked length never makes it do.
 */
export const quicKeyUpdateSecretInto = (kdf: HkdfScratch, aead: i32, secret: u8[], out: u8[]): boolean => {
  const length: i32 = quicPacketSecretLength(aead)
  if (!quicPacketSecretFits(aead, secret) || toI32(out.length) !== length) {
    return false
  }
  using _scope = arena()
  const none: u8[] = []
  return hkdfExpandLabelInto(kdf, quicPacketHkdfHash(aead), secret, "quic ku", none, 0, 0, out, 0, length)
}

/**
 * `quicKeysInto` from a traffic secret held as a `Secret`: the packet key, IV
 * and header-protection key derived from it straight into the slot's arrays,
 * the plain output of each derivation wiped, and the AES schedules expanded
 * in place inside an arena block. Answers the slot's keys, or `null`,
 * deriving nothing, where `quicKeys` answers `null`.
 *
 * @param slot The caller's slot to derive into; its earlier keys are overwritten.
 * @param aead The negotiated suite, one of the `QUIC_AEAD_*` constants.
 * @param secret The traffic secret, 32 bytes (48 for AES-256-GCM); borrowed, and left for the caller to wipe.
 * @returns `slot.keys`, valid until the slot is derived into again or wiped, or `null`.
 */
export const quicKeysHeldInto = (slot: QuicKeysSlot, aead: i32, secret: Secret<u8[]>): QuicKeys | null => {
  if (!quicPacketHeldFits(aead, secret)) {
    return null
  }
  quicPacketPoint(slot, aead)
  const keys: QuicKeys = slot.keys
  const hash: HkdfHash = quicPacketHkdfHash(aead)
  const keyLength: i32 = quicPacketKeyLength(aead)
  const none: u8[] = []
  if (
    !hkdfExpandLabelHeldInto(hash, secret, "quic key", none, keys.key, 0, keyLength) ||
    !hkdfExpandLabelHeldInto(hash, secret, "quic iv", none, keys.iv, 0, QUIC_IV_SIZE) ||
    !hkdfExpandLabelHeldInto(hash, secret, "quic hp", none, keys.hp, 0, keyLength)
  ) {
    quicKeysWipe(keys)
    return null
  }
  using _scope = arena()
  const packetAes: AesKey | null = keys.packetAes
  if (packetAes !== null) {
    aesKeyInto(keys.key, packetAes)
  }
  const hpAes: AesKey | null = keys.hpAes
  if (hpAes !== null) {
    aesKeyInto(keys.hp, hpAes)
  }
  return keys
}

/**
 * `quicKeyUpdateSecret` from one held secret into another (RFC 9001 §6.1):
 * HKDF-Expand-Label(`src`, `quic ku`, "", Hash.length) written over `dst`'s
 * bytes in place, under SHA-384 for a 48-byte secret and SHA-256 for a
 * 32-byte one. `dst` may be `src`, which ratchets it. Answers whether it
 * derived: not unless both hold 32 bytes or both 48.
 *
 * @param dst The secret overwritten with the next generation's; the caller's, and the caller wipes it.
 * @param src The current generation's secret; borrowed, and not wiped here unless it is `dst`.
 * @returns True when `dst` holds the next secret; false, both untouched, for mismatched or wrong lengths.
 */
export const quicKeyUpdateSecretHeldInto = (dst: Secret<u8[]>, src: Secret<u8[]>): boolean => {
  const length: i32 = expose(src, quicPacketBytesLength)
  if ((length !== 32 && length !== 48) || expose(dst, quicPacketBytesLength) !== length) {
    return false
  }
  const none: u8[] = []
  return length === 48
    ? hkdfExpandLabelSha384Held(dst, src, "quic ku", none)
    : hkdfExpandLabelSha256Held(dst, src, "quic ku", none)
}

/**
 * `quicInitialSecrets` of the Destination Connection ID `buf[at .. at +
 * length)`, read in place, into `client` and `server`, 32 bytes each.
 * Answers whether it derived: not for an ID over 20 bytes, a window outside
 * `buf`, or an output of another length.
 *
 * @param kdf The caller's HKDF scratch, reused across derivations; its secret-bearing fields are wiped
 *   before each returns (its `info` label is not).
 * @param buf The bytes holding the client's first Destination Connection ID, such as the datagram.
 * @param at The byte offset in `buf` where the ID starts.
 * @param length The ID's length in bytes, 0 to 20.
 * @param client The 32-byte array `client_initial_secret` is written over.
 * @param server The 32-byte array `server_initial_secret` is written over.
 * @returns True when both secrets were written; false, both untouched, for a refused length or window, or false, `client` possibly still written, if a derive refuses (none in range does).
 */
export const quicInitialSecretsInto = (
  kdf: HkdfScratch,
  buf: u8[],
  at: i32,
  length: i32,
  client: u8[],
  server: u8[]
): boolean => {
  if (
    length < 0 ||
    length > QUIC_MAX_CID_LENGTH ||
    at < 0 ||
    at > toI32(buf.length) - length ||
    toI32(client.length) !== 32 ||
    toI32(server.length) !== 32
  ) {
    return false
  }
  using _scope = arena()
  const none: u8[] = []
  const initial: u8[] = new Array<u8>(32)
  const derived: boolean =
    hkdfExtractInto(
      kdf,
      HkdfHash.Sha256,
      quicPacketInitialSalt(),
      quicPacketTake(buf, at, length),
      initial,
      0
    ) &&
    hkdfExpandLabelInto(kdf, HkdfHash.Sha256, initial, "client in", none, 0, 0, client, 0, 32) &&
    hkdfExpandLabelInto(kdf, HkdfHash.Sha256, initial, "server in", none, 0, 0, server, 0, 32)
  secureZero(initial)
  return derived
}

/** The bits of the first byte header protection covers: four in a long header, five in a short one (RFC 9001 §5.4.1). */
const quicPacketProtectedBits = (first: i32): i32 => ((first & 0x80) !== 0 ? 0x0f : 0x1f)

/** The first byte's reserved bits: 0x0c in a long header, 0x18 in a short one (RFC 9000 §17.2, §17.3.1). */
const quicPacketReservedBits = (first: i32): i32 => ((first & 0x80) !== 0 ? 0x0c : 0x18)

/** The AEAD nonce for `packetNumber` (RFC 9001 §5.3): the IV with the number XORed into its low 8 bytes, big-endian. */
const quicPacketNonce = (keys: QuicKeys, packetNumber: i64): u8[] => {
  const nonce: u8[] = new Array<u8>(QUIC_IV_SIZE)
  const nonceLength: i32 = toI32(nonce.length)
  for (let k: i32 = 0; k < nonceLength; k += 1) {
    // Byte `k` of the nonce takes byte `k - 4` of the number's eight. Every
    // caller holds keys `quicPacketKeysUsable` passed, which fixes `keys.iv`
    // at `QUIC_IV_SIZE` bytes, so the `: 0` never runs; without that check a
    // short IV would give a wrong nonce here, not a refusal.
    const pn: i64 = k < 4 ? 0 : (packetNumber >> (toI64(11 - k) * 8)) & 255
    const iv: i32 = k < toI32(keys.iv.length) ? toI32(keys.iv[k]) : 0
    nonce[k] = toU8(iv ^ toI32(pn))
  }
  return nonce
}

/** The five-byte header-protection mask for `sample` under `keys` (RFC 9001 §5.4.3, §5.4.4), or `null`. */
const quicPacketMask = (keys: QuicKeys, sample: u8[]): u8[] | null => {
  if (keys.aead === QUIC_AEAD_CHACHA20_POLY1305) {
    return chacha20HeaderMask(keys.hp, sample)
  }
  const hpAes: AesKey | null = keys.hpAes
  if (hpAes !== null) {
    return aesHeaderMask(hpAes, sample)
  }
  return null
}

/** `keys`' AEAD over `plaintext` with `aad`: the ciphertext and its tag, or `null`. */
const quicPacketSeal = (keys: QuicKeys, nonce: u8[], aad: u8[], plaintext: u8[]): u8[] | null => {
  if (keys.aead === QUIC_AEAD_CHACHA20_POLY1305) {
    return chacha20Poly1305Seal(keys.key, nonce, aad, plaintext)
  }
  const packetAes: AesKey | null = keys.packetAes
  if (packetAes !== null) {
    return aesGcmSeal(packetAes, nonce, aad, plaintext)
  }
  return null
}

/** `keys`' AEAD opening `sealed` with `aad`: the plaintext, or `null` when it does not authenticate. */
const quicPacketOpen = (keys: QuicKeys, nonce: u8[], aad: u8[], sealed: u8[]): u8[] | null => {
  if (keys.aead === QUIC_AEAD_CHACHA20_POLY1305) {
    return chacha20Poly1305Open(keys.key, nonce, aad, sealed)
  }
  const packetAes: AesKey | null = keys.packetAes
  if (packetAes !== null) {
    return aesGcmOpen(packetAes, nonce, aad, sealed)
  }
  return null
}

/**
 * Protects one packet in place (RFC 9001 §5.3, §5.4.1). `buf[start ..
 * start + headerLength)` is a header `quicPutLongHeader` or
 * `quicPutShortHeader` wrote, ending with the packet number, and the
 * `payloadLength` bytes after it are the frames; `packetNumber` is the full
 * number the header's last bytes truncate. The payload is sealed where it
 * lies, its tag written after it, and header protection put on: the answer
 * is the offset past the tag, which is where the packet ends, or -1, with
 * `buf` not to be sent, for anything `quicSealPacket` refuses and for a tag
 * that does not fit in `buf`. The AEAD's temporaries are released before it
 * answers, so sealing allocates nothing that outlives the call.
 *
 * @param keys The level's keys, as `quicKeys` or one of its `Into` forms made them.
 * @param buf The buffer holding the packet; it is not grown, so it needs 16 bytes of room past the payload.
 * @param start The byte offset in `buf` where the packet starts.
 * @param headerLength The header's length in bytes, packet number included.
 * @param payloadLength The plaintext payload's length in bytes; with the packet number, at least 4.
 * @param packetNumber The full packet number the header carries, 0 to 2^62 - 1.
 * @returns The byte offset one past the AEAD tag, or -1 when the packet is not to be sent.
 */
export const quicSealInPlace = (
  keys: QuicKeys,
  buf: u8[],
  start: i32,
  headerLength: i32,
  payloadLength: i32,
  packetNumber: i64
): i32 => {
  if (
    start < 0 ||
    start >= toI32(buf.length) ||
    headerLength < 2 ||
    payloadLength < 0 ||
    toI64(start) + toI64(headerLength) + toI64(payloadLength) + toI64(QUIC_AEAD_TAG_SIZE) > toI64(buf.length)
  ) {
    return -1
  }
  // Every offset below is at most `end`, which the check above put inside
  // `buf`, so each fits an `i32`.
  const end: i32 = toI32(
    toI64(start) + toI64(headerLength) + toI64(payloadLength) + toI64(QUIC_AEAD_TAG_SIZE)
  )
  const first: i32 = toI32(buf[start])
  const pnLength: i32 = (first & 3) + 1
  const pnOffset: i32 = toI32(toI64(start) + toI64(headerLength) - toI64(pnLength))
  if (
    !quicPacketKeysUsable(keys) ||
    toI64(pnOffset) < toI64(start) + 1 ||
    toI64(pnLength) + toI64(payloadLength) < 4 ||
    packetNumber < 0 ||
    packetNumber > QUIC_MAX_VARINT
  ) {
    return -1
  }
  for (let k: i32 = 0; k < pnLength; k += 1) {
    const want: i32 = toI32((packetNumber >> ((toI64(pnLength) - 1 - toI64(k)) * 8)) & 255)
    const j: i32 = toI32(toI64(pnOffset) + toI64(k))
    if (j >= 0 && j < toI32(buf.length) && toI32(buf[j]) !== want) {
      return -1
    }
  }
  // `pnOffset` is past `start`, so 2 before it is -1 or more.
  if (
    (first & 0x80) !== 0 &&
    quicVarintRead(buf, toI32(toI64(pnOffset) - 2), pnOffset) !==
      toI64(pnLength) + toI64(payloadLength) + toI64(QUIC_AEAD_TAG_SIZE)
  ) {
    return -1
  }
  const payloadAt: i32 = toI32(toI64(start) + toI64(headerLength))
  {
    using _scope = arena()
    // The nonce is the IV with a public number XORed in, so it gives the IV
    // away, and the mask is the header-protection key's keystream: both are
    // wiped once used, before the arena block takes them back.
    const nonce: u8[] = quicPacketNonce(keys, packetNumber)
    const sealed: u8[] | null = quicPacketSeal(
      keys,
      nonce,
      quicPacketSlice(buf, start, payloadAt),
      quicPacketTake(buf, payloadAt, payloadLength)
    )
    wipe(nonce)
    if (sealed === null || !tryCopyBytes(buf, payloadAt, sealed, 0, toI32(sealed.length))) {
      return -1
    }
    // The packet number and payload are at least 4 bytes and the tag's 16
    // follow them, so the sample starts before `end` and fits an `i32`.
    const mask: u8[] | null = quicPacketMask(
      keys,
      quicPacketTake(buf, toI32(toI64(pnOffset) + 4), QUIC_SAMPLE_SIZE)
    )
    if (mask === null) {
      return -1
    }
    // `buf` is not grown in between, so `start` is still inside it; the test
    // restates that for the bounds proof, and a packet left unmasked is refused.
    const masked: boolean = toI32(mask.length) >= 5 && start >= 0 && start < toI32(buf.length)
    if (masked && start >= 0 && start < toI32(buf.length)) {
      buf[start] = toU8(first ^ (toI32(quicPacketMaskByte(mask, 0)) & quicPacketProtectedBits(first)))
      for (let k: i32 = 0; k < pnLength; k += 1) {
        const j: i32 = toI32(toI64(pnOffset) + toI64(k))
        if (j >= 0 && j < toI32(buf.length)) {
          buf[j] = buf[j] ^ quicPacketMaskByte(mask, toI32(toI64(k) + 1))
        }
      }
    }
    wipe(mask)
    if (!masked) {
      return -1
    }
  }
  return end
}

/**
 * Protects one packet (RFC 9001 §5.3, §5.4.1): `header` is what
 * `quicLongHeader` or `quicShortHeader` built, ending with the packet number,
 * and `packetNumber` is the full number its last bytes truncate. The answer
 * is the header under header protection followed by the AEAD-sealed payload
 * and its tag, ready to send or to coalesce; `quicSealInPlace` does the same
 * in a caller's buffer.
 *
 * The header and the arguments are held to each other, because a packet that
 * disagrees with its own header is one the peer silently drops: the header's
 * packet-number bytes must be `packetNumber`'s low bytes, and a long header's
 * two-byte Length must count this `payload`. The sample is the 16 bytes from
 * 4 past the packet number's start, so the packet number and payload together
 * must be at least 4 bytes; a shorter payload has to be padded first (RFC 9001
 * §5.4.2). Answers `null` for any of those, for a header too short for its
 * packet-number length, and for keys `quicKeys` did not make.
 *
 * @param keys The level's keys, as `quicKeys` or one of its `Into` forms made them.
 * @param header The unprotected header, only read.
 * @param packetNumber The full packet number the header carries, 0 to 2^62 - 1.
 * @param payload The plaintext frames, only read.
 * @returns A new array holding the protected packet, 16 bytes longer than header and payload, or `null`.
 */
export const quicSealPacket = (
  keys: QuicKeys,
  header: u8[],
  packetNumber: i64,
  payload: u8[]
): u8[] | null => {
  const headerLength: i32 = toI32(header.length)
  const payloadLength: i32 = toI32(payload.length)
  const size: u64 = toU64(headerLength) + toU64(payloadLength) + toU64(QUIC_AEAD_TAG_SIZE)
  if (size > toU64(2147483647)) {
    return null
  }
  const packet: u8[] = quicPacketZeroed(toI32(size))
  if (
    !tryCopyBytes(packet, 0, header, 0, headerLength) ||
    !tryCopyBytes(packet, headerLength, payload, 0, payloadLength) ||
    quicSealInPlace(keys, packet, 0, headerLength, payloadLength, packetNumber) < 0
  ) {
    return null
  }
  return packet
}

/**
 * Removes header protection from the packet `header` describes (RFC 9001
 * §5.4.1) without changing `datagram`: `packet`'s `error`, `firstByte`,
 * `pnLength`, `packetNumber` and `keyPhase` are set, and the answer is the
 * header in the clear, packet number included, which is the AEAD's
 * associated data: empty when `error` is not `QUIC_PACKET_OK`. Only numbers
 * are stored into `packet`, so a connection reuses one for every packet and
 * the answer is its own to let go. See `quicRemoveHeaderProtection`.
 *
 * @param keys The level's keys, as `quicKeys` or one of its `Into` forms made them.
 * @param datagram The received bytes `header` was parsed from, only read.
 * @param header The packet's parsed header.
 * @param largestPn The largest packet number processed in the packet's space, or -1 for none.
 * @param packet The result to overwrite; its `header` and `payload` arrays are not touched.
 * @returns A new array holding the header in the clear, or an empty one when `packet.error` is set.
 */
export const quicUnprotectHeader = (
  keys: QuicKeys,
  datagram: u8[],
  header: QuicHeader,
  largestPn: i64,
  packet: QuicPacket
): u8[] => {
  packet.error = QUIC_PACKET_OK
  packet.firstByte = 0
  packet.pnLength = 0
  packet.packetNumber = 0
  packet.keyPhase = false
  const datagramLength: i32 = toI32(datagram.length)
  if (header.error !== QUIC_PACKET_OK) {
    packet.error = header.error
    return []
  }
  if (header.type === QUIC_PACKET_RETRY) {
    packet.error = QUIC_ERR_NOT_PROTECTED
    return []
  }
  if (!quicPacketKeysUsable(keys)) {
    packet.error = QUIC_ERR_KEYS
    return []
  }
  const pnOffset: i32 = header.pnOffset
  const start: i32 = header.start
  if (
    start < 0 ||
    start >= datagramLength ||
    start >= pnOffset ||
    header.end > datagramLength ||
    toI64(pnOffset) + 4 + toI64(QUIC_SAMPLE_SIZE) > toI64(header.end)
  ) {
    packet.error = QUIC_ERR_SAMPLE
    return []
  }
  const protectedFirst: i32 = toI32(datagram[start])
  // The check above put the sample inside the datagram, so its offset fits an `i32`.
  const mask: u8[] | null = quicPacketMask(
    keys,
    quicPacketTake(datagram, toI32(toI64(pnOffset) + 4), QUIC_SAMPLE_SIZE)
  )
  if (mask === null) {
    packet.error = QUIC_ERR_KEYS
    return []
  }
  const usable: boolean = toI32(mask.length) >= 5
  const long: boolean = (protectedFirst & 0x80) !== 0
  const first: i32 = usable
    ? protectedFirst ^ (toI32(quicPacketMaskByte(mask, 0)) & quicPacketProtectedBits(protectedFirst))
    : protectedFirst
  const pnLength: i32 = (first & 3) + 1
  // The sample check above put 20 bytes after `pnOffset` inside the packet,
  // so the packet number's at most 4 are there too, and every offset below
  // fits an `i32`.
  const clear: u8[] = quicPacketTake(datagram, start, toI32(toI64(pnOffset) + toI64(pnLength) - toI64(start)))
  // The same sample check rules out an empty `clear`, so the guard below
  // always holds and `truncated` is the real packet number.
  let truncated: i64 = 0
  if (toI32(clear.length) > 0) {
    clear[0] = toU8(first)
    for (let k: i32 = 0; k < pnLength; k += 1) {
      const at: i32 = toI32(toI64(pnOffset) - toI64(start) + toI64(k))
      if (at >= 0 && at < toI32(clear.length)) {
        const b: u8 = clear[at] ^ quicPacketMaskByte(mask, toI32(toI64(k) + 1))
        clear[at] = b
        truncated = (truncated << 8) | toI64(b)
      }
    }
  }
  // The mask is the header-protection key's keystream: wiped once used, on
  // the one path every mask takes, so that `-O2` counts this wipe alone.
  wipe(mask)
  if (!usable) {
    packet.error = QUIC_ERR_KEYS
    return []
  }
  packet.firstByte = first
  packet.pnLength = pnLength
  packet.packetNumber = quicPacketNumberDecode(largestPn, truncated, pnLength)
  packet.keyPhase = !long && (first & 0x04) !== 0
  return clear
}

/**
 * Removes header protection from the packet `header` describes (RFC 9001
 * §5.4.1): the answer's `firstByte`, `pnLength`, `packetNumber`, `keyPhase`
 * and `header` are filled in, the packet number recovered against
 * `largestPn`, the largest this endpoint has processed in the packet's space
 * (or -1). The header-protection key never changes with a key update, so a
 * caller holding two generations of keys calls this, reads `keyPhase`, and
 * hands the answer to `quicDecryptPacket` with the generation it names
 * (RFC 9001 §6.3).
 *
 * `error` is the header's own for a header that did not parse,
 * `QUIC_ERR_NOT_PROTECTED` for a Retry, `QUIC_ERR_KEYS` for keys `quicKeys`
 * did not make, and `QUIC_ERR_SAMPLE` for a packet too short to sample.
 *
 * @param keys The level's keys; the whole set must be usable, though only the header-protection key is used.
 * @param datagram The received bytes `header` was parsed from, only read.
 * @param header The packet's parsed header.
 * @param largestPn The largest packet number processed in the packet's space, or -1 for none.
 * @returns A new `QuicPacket` with no payload yet; read its `error` before any other field.
 */
export const quicRemoveHeaderProtection = (
  keys: QuicKeys,
  datagram: u8[],
  header: QuicHeader,
  largestPn: i64
): QuicPacket => {
  const packet: QuicPacket = new QuicPacket()
  packet.header = quicUnprotectHeader(keys, datagram, header, largestPn, packet)
  return packet
}

/**
 * Decrypts the payload of the packet `header` describes, whose header in the
 * clear `quicUnprotectHeader` answered as `clear` (RFC 9001 §5.3), without
 * changing `datagram`. Sets `packet.error` as `quicDecryptPacket` does and
 * answers the plaintext frames, or `null` when they did not authenticate
 * (or `packet` was already in error). Only numbers are stored into `packet`.
 *
 * @param keys The level's keys, as `quicKeys` or one of its `Into` forms made them.
 * @param datagram The received bytes `header` was parsed from, only read.
 * @param header The packet's parsed header.
 * @param clear What `quicUnprotectHeader` answered for this packet: the AEAD's associated data.
 * @param packet The result `quicUnprotectHeader` filled for this packet; only its `error` is changed.
 * @returns A new array holding the frames, also for `QUIC_ERR_RESERVED_BITS`, or `null`.
 */
export const quicDecryptPayload = (
  keys: QuicKeys,
  datagram: u8[],
  header: QuicHeader,
  clear: u8[],
  packet: QuicPacket
): u8[] | null => {
  if (packet.error !== QUIC_PACKET_OK) {
    return null
  }
  if (!quicPacketKeysUsable(keys)) {
    packet.error = QUIC_ERR_KEYS
    return null
  }
  // A start past `header.end` leaves an empty window, which does not open.
  const payloadStart: i32 =
    toI64(header.start) + toI64(clear.length) > toI64(header.end)
      ? header.end
      : toI32(toI64(header.start) + toI64(clear.length))
  // The nonce gives the IV away (see `quicSealInPlace`): wiped once used.
  const nonce: u8[] = quicPacketNonce(keys, packet.packetNumber)
  const plain: u8[] | null = quicPacketOpen(
    keys,
    nonce,
    clear,
    quicPacketSlice(datagram, payloadStart, header.end)
  )
  wipe(nonce)
  if (plain === null) {
    packet.error = QUIC_ERR_DECRYPT
    return null
  }
  if ((packet.firstByte & quicPacketReservedBits(packet.firstByte)) !== 0) {
    packet.error = QUIC_ERR_RESERVED_BITS
  }
  return plain
}

/**
 * Decrypts the payload of a packet whose header protection
 * `quicRemoveHeaderProtection` took off (RFC 9001 §5.3), filling in
 * `packet.payload` and setting `packet.error`: `QUIC_ERR_KEYS` for keys
 * `quicKeys` did not make, `QUIC_ERR_DECRYPT` when it does not authenticate
 * under `keys`, and `QUIC_ERR_RESERVED_BITS` when it
 * does but the header's reserved bits are not zero (RFC 9000 §17.2, §17.3.1),
 * which the caller is to close the connection over. Answers whether the
 * payload authenticated. A packet already in error is left as it is.
 *
 * @param keys The level's keys, as `quicKeys` or one of its `Into` forms made them.
 * @param datagram The received bytes `header` was parsed from, only read.
 * @param header The packet's parsed header.
 * @param packet What `quicRemoveHeaderProtection` answered for this packet.
 * @returns True when the payload authenticated, `QUIC_ERR_RESERVED_BITS` included, so read
 *   `packet.error` too.
 */
export const quicDecryptPacket = (
  keys: QuicKeys,
  datagram: u8[],
  header: QuicHeader,
  packet: QuicPacket
): boolean => {
  const plain: u8[] | null = quicDecryptPayload(keys, datagram, header, packet.header, packet)
  if (plain === null) {
    return false
  }
  packet.payload = plain
  return true
}

/**
 * Opens one packet of a datagram (RFC 9001 §5.3, §5.4): header protection
 * off, the packet number recovered against `largestPn` (or -1), and the
 * payload decrypted. The answer's `error` is `QUIC_PACKET_OK` with `payload`
 * holding the frames, or the `QUIC_ERR_*` of the step that failed — see
 * `quicRemoveHeaderProtection` and `quicDecryptPacket`.
 *
 * @param keys The level's keys, as `quicKeys` or one of its `Into` forms made them.
 * @param datagram The received bytes `header` was parsed from, only read.
 * @param header The packet's parsed header.
 * @param largestPn The largest packet number processed in the packet's space, or -1 for none.
 * @returns A new `QuicPacket`; read its `error` before any other field.
 */
export const quicOpenPacket = (
  keys: QuicKeys,
  datagram: u8[],
  header: QuicHeader,
  largestPn: i64
): QuicPacket => {
  const packet: QuicPacket = quicRemoveHeaderProtection(keys, datagram, header, largestPn)
  quicDecryptPacket(keys, datagram, header, packet)
  return packet
}

/**
 * The Retry integrity tag of RFC 9001 §5.8: AES-128-GCM under version 1's
 * fixed key and nonce over an empty plaintext, with the Retry pseudo-packet —
 * `odcid`'s length and bytes, then the Retry packet up to its tag — as the
 * associated data. `odcid` is the Destination Connection ID of the client's
 * Initial the Retry answers. Answers `null` for an `odcid` over 20 bytes.
 *
 * @param odcid The Destination Connection ID of the client's first Initial, 0 to 20 bytes.
 * @param retryWithoutTag The Retry packet from its first byte to just before the tag, only read.
 * @returns The 16-byte tag as a new array, or `null`.
 */
export const quicRetryIntegrityTag = (odcid: u8[], retryWithoutTag: u8[]): u8[] | null => {
  const key: AesKey | null = aesKey(quicPacketRetryKey())
  if (key === null || !quicPacketCidFits(odcid)) {
    return null
  }
  const pseudo: u8[] = []
  pseudo.push(toU8(toI32(odcid.length)))
  quicPacketAppend(pseudo, odcid)
  quicPacketAppend(pseudo, retryWithoutTag)
  return aesGcmSeal(key, quicPacketRetryNonce(), pseudo, [])
}

/**
 * A whole Retry packet (RFC 9000 §17.2.5, RFC 9001 §5.8): the long header with
 * `unused` in the first byte's low four bits (the server picks them; mask
 * them with randomness), the client's SCID as `dcid`, the server's new SCID,
 * the address-validation `token`, and the integrity tag over `odcid`, the
 * DCID the client's Initial was sent to. Answers `null` for a connection ID
 * over 20 bytes, an empty token (a client discards that Retry, §17.2.5.2) or
 * `unused` outside 0 to 15.
 *
 * @param dcid The client's Source Connection ID, which the Retry is sent to; 0 to 20 bytes.
 * @param scid The server's new Source Connection ID, 0 to 20 bytes.
 * @param token The address-validation token the client is to echo; at least one byte.
 * @param odcid The Destination Connection ID of the client's first Initial, 0 to 20 bytes.
 * @param unused The first byte's four low bits, 0 to 15.
 * @returns A new array holding the whole Retry, tag included, or `null`.
 */
export const quicRetryPacket = (
  dcid: u8[],
  scid: u8[],
  token: u8[],
  odcid: u8[],
  unused: i32
): u8[] | null => {
  const dcidLength: i32 = toI32(dcid.length)
  const scidLength: i32 = toI32(scid.length)
  // 20 is `QUIC_MAX_CID_LENGTH`, written out so the bounds prover narrows on it.
  if (dcidLength > 20 || scidLength > 20 || toI32(token.length) === 0 || unused < 0 || unused > 15) {
    return null
  }
  const out: u8[] = new Array<u8>(toU8(7 + dcidLength + scidLength))
  quicPacketPutLongPrefix(out, 0, unused | 0xf0, dcid, dcidLength, scid, scidLength)
  quicPacketAppend(out, token)
  const tag: u8[] | null = quicRetryIntegrityTag(odcid, out)
  if (tag === null) {
    return null
  }
  quicPacketAppend(out, tag)
  return out
}

/**
 * Whether the Retry `header` describes carries a valid integrity tag for
 * `odcid`, the DCID of the Initial this client sent (RFC 9001 §5.8). The tag
 * is recomputed over the datagram's bytes and compared in constant time.
 * Answers `false` for a header that is not a Retry that parsed.
 *
 * @param odcid The Destination Connection ID of the Initial this client sent.
 * @param datagram The received bytes `header` was parsed from, only read.
 * @param header The Retry's header from `quicParseHeader`, which copies out `retryTag`;
 *   `quicParseHeaderInto` leaves that array as it was.
 * @returns True when the integrity tag is valid for `odcid`: the packet was not altered and answers the
 *   Initial that carried that DCID. It authenticates nothing more (RFC 9001 §5.8).
 */
export const quicRetryVerify = (odcid: u8[], datagram: u8[], header: QuicHeader): boolean => {
  if (header.error !== QUIC_PACKET_OK || header.type !== QUIC_PACKET_RETRY) {
    return false
  }
  const tag: u8[] | null = quicRetryIntegrityTag(
    odcid,
    quicPacketSlice(datagram, header.start, header.pnOffset)
  )
  if (tag === null) {
    return false
  }
  return timingSafeEqual(tag, header.retryTag)
}
