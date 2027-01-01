/**
 * `nish/net/tls/record` — the TLS 1.3 record layer (RFC 8446 §5): the
 * framing of a byte stream into records, the protection of one direction of
 * it under a traffic secret, and the next secret a KeyUpdate moves to.
 *
 *     import { TlsRecordProtection, TlsRecordReader } from "nish/net/tls/record";
 *
 *     const write = new TlsRecordProtection();
 *     write.install(TLS_AES_128_GCM_SHA256, serverApplicationSecret);
 *     const n: i32 = write.seal(TLS_CONTENT_APPLICATION_DATA, data, 0, len, 0, out, at);
 *
 * **Framing.** A record is a five-byte header — the content type, a legacy
 * version and a 16-bit length — and that many bytes. `TlsRecordReader` holds
 * the bytes of a stream that are not yet a whole record, in a buffer big
 * enough for the largest record the RFC allows (2^14 + 256 bytes of body),
 * borrowed from a `BufferPool` only while it holds any, and says as soon as
 * a header is in whether the record is one this layer will read: a content
 * type it does not know is `unexpected_message`, and a length past the limit
 * is `record_overflow`, before any of the body is waited for. The legacy
 * version is ignored, as §5.1 says it must be.
 *
 * **Protection.** `TlsRecordProtection` is one direction of a connection:
 * cleartext until `install` gives it a suite and a traffic secret, then
 * TLSCiphertext (§5.2) under the AEAD the suite names. Each record's nonce is
 * the traffic IV XORed with the 64-bit record sequence number (§5.3), and its
 * additional data is the record's own header.
 *
 *  Inside, the content is followed by its real type and by zero padding (§5.4);
 *  `open` finds the type by reading every byte of the decrypted record whatever
 *  the padding is, so how much padding there was is not in its timing, and
 *  refuses a record that is padding and nothing else. Both `seal` and `open`
 *  write into a buffer the caller owns and answer a count, and what they
 *  allocate on the way dies with the call (docs/LANGUAGE.md, "Memory model"), so
 *  a connection that has finished its handshake moves records without moving the
 *  arena.
 *
 * **Refusals are alerts.** Every function that can refuse answers the alert to
 * send, negated, as a negative count: `-TLS_ALERT_BAD_RECORD_MAC` for a record
 * that does not authenticate, `-TLS_ALERT_RECORD_OVERFLOW` for one past the
 * limits, `-TLS_ALERT_UNEXPECTED_MESSAGE` for a type that cannot be here, and
 * `-TLS_ALERT_INTERNAL_ERROR` for a mistake of the caller's — a window outside
 * its array, an output too small, content over 2^14 bytes. Nothing the peer
 * sends can make it panic.
 *
 * **Secrets.** A traffic secret arrives as plain bytes, since that is how
 * `nish/net/tls` hands it over.
 *
 *  The key, the IV and the AES key schedule derived from it are held in the
 *  protection's fields, because a `Secret` may not be one (NL2430), in arrays
 *  the protection reuses for every key it is given, and are zeroed when it is
 *  installed again or cleared — the key and IV with `secureZero`, the schedule
 *  with `aesKeyWipe`, the volatile `wipe` of its round keys (the kernels' powers
 *  of H included) and of H. The key and IV are derived straight into place, in
 *  an HKDF scratch that is wiped after each derivation, and the schedule is
 *  expanded into place by `aesKeyInto` (TLS-2 in `docs/security/tls.md`).
 *
 *  A caller that holds the traffic secret as a `Secret` installs it with
 *  `installHeld` and ratchets it in place with `advanceHeld`, so the secret
 *  itself is never plain outside `exposeWith`.
 *
 * The record layer is sans-IO: `nish/net/tls/record-server` runs it over a
 * stream for `TlsServer`, and `nish/net/tls-tcp` puts that on a socket.
 * Written from RFC 8446 §5, not ported from another implementation.
 */
import { tryCopyBytes } from "nish/bytes"
import { BufferPool } from "nish/net/buffer-pool"
import { AesKey, aesGcmOpenWindow, aesGcmSealInPlace, aesKeyInto, aesKeyWipe } from "nish/crypto/aes"
import { chacha20Poly1305Open, chacha20Poly1305Seal } from "nish/crypto/chacha20poly1305"
import {
  TLS_ALERT_INTERNAL_ERROR,
  TLS_ALERT_UNEXPECTED_MESSAGE,
  TLS_LEGACY_VERSION,
} from "nish/net/tls/codec"
import {
  HkdfHash,
  HkdfScratch,
  tryHkdfExpandLabelInto,
  tryHkdfExpandLabelSha256Held,
  tryHkdfExpandLabelSha384Held,
} from "nish/crypto/hkdf"
import { SHA384_SIZE } from "nish/crypto/sha512"
import {
  TLS_CHACHA20_POLY1305_SHA256,
  TLS_IV_SIZE,
  tlsExpandLabel,
  tlsSuiteHashLength,
  tlsSuiteKeyLength,
  tlsTrafficKeysFromHeld,
  tlsTrafficKeysInto,
} from "nish/net/tls/schedule"
import { Secret, expose } from "nish:secret"

// ---- The wire's constants ------------------------------------------------------

/** `change_cipher_spec`: the compatibility record of RFC 8446 §D.4, one byte of 1. */
export const TLS_CONTENT_CHANGE_CIPHER_SPEC: i32 = 20
/** `alert` (§6): a level and a description. */
export const TLS_CONTENT_ALERT: i32 = 21
/** `handshake` (§4). */
export const TLS_CONTENT_HANDSHAKE: i32 = 22
/** `application_data`, and the outer type of every protected record. */
export const TLS_CONTENT_APPLICATION_DATA: i32 = 23

/** The bytes before a record's body: its type, a legacy version and a 16-bit length. */
export const TLS_RECORD_HEADER_SIZE: i32 = 5
/** The most content one record carries: 2^14 bytes (§5.1). */
export const TLS_MAX_PLAINTEXT: i32 = 16384
/** The longest body a protected record may have: 2^14 + 256 bytes (§5.2). */
export const TLS_MAX_CIPHERTEXT: i32 = 16640
/** The longest whole record, header included. */
export const TLS_MAX_RECORD: i32 = 16645
/** The AEAD tag every protected record ends with; all three suites' is 16 bytes. */
export const TLS_RECORD_TAG_SIZE: i32 = 16
/** The longest a decrypted record may be: the content, its type, and its padding (§5.4). */
const TLS_MAX_INNER_PLAINTEXT: i32 = 16385

/** The KeyUpdate handshake message (§4.6.3). */
export const TLS_HANDSHAKE_KEY_UPDATE: i32 = 24

/** `close_notify` (§6.1): the sender writes nothing more. */
export const TLS_ALERT_CLOSE_NOTIFY: i32 = 0
/** `bad_record_mac`: a protected record did not authenticate. */
export const TLS_ALERT_BAD_RECORD_MAC: i32 = 20
/** `record_overflow`: a record longer than the limits allow. */
export const TLS_ALERT_RECORD_OVERFLOW: i32 = 22
/** `user_canceled` (§6.1): a warning that the peer is abandoning the handshake; a close follows. */
export const TLS_ALERT_USER_CANCELED: i32 = 90

/** An alert's level byte for `close_notify` and `user_canceled`. TLS 1.3 reads nothing into it (§6). */
export const TLS_ALERT_LEVEL_WARNING: i32 = 1
/** An alert's level byte for every error alert. */
export const TLS_ALERT_LEVEL_FATAL: i32 = 2

/**
 * How many records one key protects before a writer moves to the next with a
 * KeyUpdate: 2^24. AES-GCM's limit is 2^24.5 full-size records per key (RFC
 * 8446 §5.5), and this is under it with room; ChaCha20-Poly1305's is far past
 * it, and one rule for all three suites keeps the writer simple.
 */
export const TLS_KEY_UPDATE_RECORDS: i64 = 16777216

/**
 * The sequence number no record is sealed or opened at: 2^53 − 1. The counter
 * must never wrap (§5.3), and stopping here, at a number no connection
 * reaches, keeps the `i64` it is held in far from its own overflow.
 */
export const TLS_LAST_SEQUENCE: i64 = 9007199254740991

/**
 * The sequence number after `sequence`, or -1 when no record may use
 * `sequence`: below 0, or at `TLS_LAST_SEQUENCE`, where §5.3's counter would
 * have to wrap. Counted down from `TLS_LAST_SEQUENCE`, so every step is a sum
 * `src/analysis/bounds.ts` proves, never a wrap.
 */
const tlsNextSequence = (sequence: i64): i64 => {
  if (sequence < 0) {
    return -1
  }
  const left: i64 = TLS_LAST_SEQUENCE - sequence
  if (left < 1) {
    return -1
  }
  return TLS_LAST_SEQUENCE - (left - 1)
}

/** A typed zero for the offsets below: a bare literal is an `f64` under `--number-mode f64`. */
const TLS_RECORD_FROM: i32 = 0

/**
 * The traffic secret a KeyUpdate moves one direction to (RFC 8446 §7.2):
 * `HKDF-Expand-Label(secret, "traffic upd", "", Hash.length)` over the hash
 * `hashLength` names, held as a `Secret`. The old secret is the caller's to
 * wipe.
 *
 * @param hashLength The hash length of the connection's suite, 32 or 48, and so how many bytes are derived.
 * @param trafficSecret The direction's current traffic secret. This function does not wipe it.
 * @returns A fresh `Secret` holding the next traffic secret, which the caller owns and wipes, or `null` when `hashLength` is outside 0 to 255, so no `HkdfLabel` holds it, or the secret is shorter than the hash it names (SHA-384 for 48, SHA-256 for any other).
 */
export const tlsNextTrafficSecret = (hashLength: i32, trafficSecret: Secret<u8[]>): Secret<u8[]> | null => {
  const none: u8[] = []
  return tlsExpandLabel(hashLength, trafficSecret, "traffic upd", none, hashLength)
}

/**
 * Whether `[off, off + len)` is a window inside an array of `length` elements: every caller's range check.
 * It is written as `off <= length - len`, not `off + len <= length`, so a large `off` cannot overflow.
 *
 * @param length How many elements the array has.
 * @param off Where the window starts.
 * @param len How many elements the window spans.
 * @returns `true` when `off` and `len` are not negative and the window ends at or before `length`.
 */
export const tlsRecordWindowFits = (length: i32, off: i32, len: i32): boolean =>
  // An array's length is never negative, and with it and `len` both at least 0 the subtraction cannot overflow.
  off >= 0 && len >= 0 && length >= 0 && off <= length - len

/**
 * Where an inner plaintext's content ends and the type that follows it (RFC
 * 8446 §5.4): 256 times the index of the last non-zero byte of
 * `inner[0 .. length)`, plus that byte, or a negative number when every byte
 * is zero.
 *
 * How much of a record is padding is hidden from whoever is watching, so the
 * scan's time and the addresses it reads depend on `length` alone. It reads
 * every byte, eight at a time, and keeps the last word that is not zero, and
 * where it was, by mask; the bytes past the last whole word are each a word of
 * their own. The one word kept is then read byte by byte, all eight always, in
 * place of a count of its leading zeros, which some targets do with a branch.
 */
const innerEnd = (inner: readonly u8[], length: i32): i32 => {
  // No inner plaintext is longer: 2^14 bytes of content and its type.
  if (length < 0 || length > 16385) {
    return -1
  }
  let kept: u64 = 0
  let start: u64 = 0
  let k: i32 = 0
  while (k < length - 7 && k < toI32(inner.length) - 7) {
    // Two halves of four bytes: each compiles to one load, where eight bytes ORed into a `u64` do not.
    const low: u32 =
      toU32(inner[k]) | (toU32(inner[k + 1]) << 8) | (toU32(inner[k + 2]) << 16) | (toU32(inner[k + 3]) << 24)
    const high: u32 =
      toU32(inner[k + 4]) |
      (toU32(inner[k + 5]) << 8) |
      (toU32(inner[k + 6]) << 16) |
      (toU32(inner[k + 7]) << 24)
    const word: u64 = toU64(low) | (toU64(high) << 32)
    const zero: u64 = ctEq(word, 0)
    kept = ctSelect(zero, kept, word)
    start = ctSelect(zero, start, toU64(k))
    k += 8
  }
  while (k < length && k < toI32(inner.length)) {
    const word: u64 = toU64(inner[k])
    const zero: u64 = ctEq(word, 0)
    kept = ctSelect(zero, kept, word)
    start = ctSelect(zero, start, toU64(k))
    k++
  }
  // `k` stayed below `length`, so the mask changes nothing; it is the bound the sums below are proven by.
  const base: i32 = toI32(start & 32767)
  let end: i32 = -1
  for (let j: i32 = 0; j < 8; j++) {
    const b: i32 = toI32((kept >> toU64(j * 8)) & 255)
    const keep: i32 = (0 - b) >> 31
    end = (((base + j) * 256 + b) & keep) | (end & ~keep)
  }
  return end
}

/** The five header bytes of a record of `type` and body length `len`, written at `out[at]`. */
const tlsWriteRecordHeader = (out: u8[], at: i32, type: i32, len: i32): void => {
  // Every caller checks the whole header window first (`tlsRecordWindowFits`, or a five-byte `aad` at 0), so
  // this return is never taken; a position past 2^30 - 1 is none any buffer this layer writes reaches.
  if (at < 0 || at > 1073741823 || at + 4 >= toI32(out.length)) {
    return
  }
  out[at] = toU8(type)
  out[at + 1] = toU8(TLS_LEGACY_VERSION >> 8)
  out[at + 2] = toU8(TLS_LEGACY_VERSION & 255)
  out[at + 3] = toU8(len >> 8)
  out[at + 4] = toU8(len & 255)
}

/**
 * The length of the record whose header starts at `buf[off]`, header
 * included, read from the `avail` bytes there: 0 while fewer than five are
 * in, or the alert negated when the header announces a type this layer does
 * not know (`unexpected_message`) or a body past 2^14 + 256 bytes
 * (`record_overflow`, §5.2). The legacy version is not read (§5.1).
 *
 * @param buf The array that holds the bytes received so far.
 * @param off Where in `buf` the record's header starts.
 * @param avail How many bytes, from `off`, have arrived.
 * @returns The whole record's length in bytes, header included; 0 while the header is not all in;
 *     `-TLS_ALERT_UNEXPECTED_MESSAGE` or `-TLS_ALERT_RECORD_OVERFLOW` for a header this layer refuses;
 *     `-TLS_ALERT_INTERNAL_ERROR` when `buf[off .. off + avail)` is not inside `buf`.
 */
export const tlsRecordLength = (buf: u8[], off: i32, avail: i32): i32 => {
  if (!tlsRecordWindowFits(toI32(buf.length), off, avail)) {
    return -TLS_ALERT_INTERNAL_ERROR
  }
  if (avail < TLS_RECORD_HEADER_SIZE) {
    return 0
  }
  // The window fits and holds the five header bytes, so `off + 4` is inside `buf`; a start past 2^30 - 1 is
  // none any buffer this layer reads reaches.
  if (off < 0 || off > 1073741823 || off + 4 >= toI32(buf.length)) {
    return -TLS_ALERT_INTERNAL_ERROR
  }
  const type: i32 = toI32(buf[off])
  if (type < TLS_CONTENT_CHANGE_CIPHER_SPEC || type > TLS_CONTENT_APPLICATION_DATA) {
    return -TLS_ALERT_UNEXPECTED_MESSAGE
  }
  const length: i32 = (toI32(buf[off + 3]) << 8) | toI32(buf[off + 4])
  // 16640 is `TLS_MAX_CIPHERTEXT`, written out so the bound reaches the sum below; two bytes are never negative.
  if (length < 0 || length > 16640) {
    return -TLS_ALERT_RECORD_OVERFLOW
  }
  return TLS_RECORD_HEADER_SIZE + length
}

/**
 * The bytes of a stream that are not yet a whole record. The buffer is
 * `TLS_MAX_RECORD` bytes, borrowed from `pool` by the first `push` that brings
 * a byte, kept between records, and given back, zeroed with `giveSecret`, by
 * `reset`, as its connection ends: a reader that has not been pushed to since
 * holds no buffer at all. `push` takes what fits, and the
 * bytes of a record stay until `consume` lets them go. The caller reads
 * `buffer[start .. start + next())` for the record, while `next()` is above 0.
 *
 * A reader starts with a pool of its own, one buffer deep; `borrowFrom` points
 * it at a pool a server shares between its slots.
 */
export class TlsRecordReader {
  // References, then 32-bit fields: the order the layout packs without padding.
  /** The bytes held, or `empty` while the reader holds none. */
  buffer: u8[]
  /** The zero-length array `buffer` is while no buffer is borrowed. */
  private empty: u8[]
  /** Where `buffer` comes from and goes back to. */
  private pool: BufferPool
  /** The first byte not yet consumed. */
  start: i32 = 0
  /** One past the last byte pushed. */
  end: i32 = 0

  /**
   * Makes an empty reader with a pool of its own, one buffer deep. No buffer is
   * taken until the first `push` brings a byte.
   */
  constructor() {
    this.empty = []
    this.buffer = this.empty
    this.pool = new BufferPool("TlsRecordReader.buffer", TLS_MAX_RECORD, 1)
  }

  /**
   * Borrows from `pool` from now on, giving back first, zeroed, any buffer
   * held from the old one. Every byte held is forgotten, as `reset` does.
   * Answers `false` when the old pool refused that buffer.
   *
   * @internal Read by `net/tls/record-server.ts`.
   */
  borrowFrom(pool: BufferPool): boolean {
    const taken: boolean = this.reset()
    this.pool = pool
    return taken
  }

  /**
   * Forgets every byte, for a connection that starts again in the same slot, and gives the buffer back.
   *
   * @returns `false` when the pool refused the buffer, which is wiped and dropped all the same; `true` otherwise
   */
  reset(): boolean {
    this.start = 0
    this.end = 0
    return this.giveBack()
  }

  /** Gives the buffer back, zeroed, if one is held; `false` when the pool refuses it. */
  private giveBack(): boolean {
    // Every byte of it may have held a record: zero all of it.
    const taken: boolean = this.buffer.length === 0 || this.pool.giveSecret(this.buffer, TLS_MAX_RECORD)
    this.buffer = this.empty
    return taken
  }

  /**
   * How many bytes `push` would take now.
   *
   * @returns `TLS_MAX_RECORD` less the bytes held and not yet consumed.
   */
  space(): i32 {
    const start: i32 = this.start
    const end: i32 = this.end
    // Every method keeps `0 <= start <= end <= TLS_MAX_RECORD` (16645); the guard only states it for the
    // subtractions, and a reader outside it, which none is, takes nothing.
    if (start < 0 || start > 16645 || end < 0 || end > 16645 || end < start) {
      return 0
    }
    return TLS_MAX_RECORD - (end - start)
  }

  /**
   * Copies as many of `data[off .. off + len)` as fit and answers how many,
   * after moving what is held to the front. A window outside `data` is
   * `-TLS_ALERT_INTERNAL_ERROR`, and nothing is copied; so is a first byte
   * that finds a shared pool (`borrowFrom`) with every buffer lent.
   *
   * @param data The array that holds the bytes read from the stream.
   * @param off Where in `data` the new bytes start.
   * @param len How many bytes, from `off`, to offer.
   * @returns How many of the bytes were taken, from 0 (the buffer is full) up to `len`; the caller offers the
   *     rest again once a record is consumed. `-TLS_ALERT_INTERNAL_ERROR` for a window outside `data`
   *     or a spent shared pool.
   */
  push(data: u8[], off: i32, len: i32): i32 {
    if (!tlsRecordWindowFits(toI32(data.length), off, len)) {
      return -TLS_ALERT_INTERNAL_ERROR
    }
    if (len === 0) {
      return 0
    }
    if (this.buffer.length === 0) {
      // A shared pool with every buffer lent leaves this reader nothing to read into.
      const taken: u8[] | null = this.pool.tryTake()
      if (taken === null) {
        return -TLS_ALERT_INTERNAL_ERROR
      }
      this.buffer = taken
    }
    const buffer: u8[] = this.buffer
    let start: i32 = this.start
    let end: i32 = this.end
    // Every method keeps `0 <= start <= end <= TLS_MAX_RECORD` (16645), and `off` is inside `data`, so no array
    // reaches 2^30: the guard only states it for the sums below.
    if (start < 0 || start > 16645 || end < 0 || end > 16645 || end < start || off < 0 || off > 1073741823) {
      return -TLS_ALERT_INTERNAL_ERROR
    }
    const held: i32 = end - start
    // The held bytes move to the front only when the new ones would not fit after them.
    if (start > 0 && TLS_MAX_RECORD - end < len) {
      let k: i32 = 0
      for (let j: i32 = start; j < end && j < toI32(buffer.length) && k < toI32(buffer.length); j++) {
        buffer[k] = buffer[j]
        k++
      }
      start = 0
      end = held
      this.start = start
      this.end = end
    }
    // `held` was between 0 and 16645 as `end` was: restated for the arithmetic below.
    if (end < 0 || end > 16645) {
      return -TLS_ALERT_INTERNAL_ERROR
    }
    const room: i32 = TLS_MAX_RECORD - end
    const take: i32 = len < room ? len : room
    // The buffer is `TLS_MAX_RECORD` bytes and the window is inside `data`: neither array bound below binds,
    // so the loop copies all `take` bytes and `k` ends at `end + take`.
    let k: i32 = end
    for (
      let j: i32 = off;
      j - off < take && j < toI32(data.length) && k >= 0 && k < toI32(buffer.length);
      j++
    ) {
      buffer[k] = data[j]
      k++
    }
    this.end = k
    return k - end
  }

  /**
   * The length of the whole record at `start`, header included, once every
   * byte of it is in; 0 before; or the alert negated for a header this layer
   * refuses, as `tlsRecordLength` says.
   *
   * @returns The record's length in bytes, read at `buffer[start]`; 0 while it is not all in; or a negative
   *     `TLS_ALERT_*` value, the alert to send.
   */
  next(): i32 {
    const start: i32 = this.start
    const end: i32 = this.end
    // `0 <= start <= end <= TLS_MAX_RECORD` (16645) always holds; the guard states it for the subtraction.
    if (start < 0 || start > 16645 || end < 0 || end > 16645 || end < start) {
      return -TLS_ALERT_INTERNAL_ERROR
    }
    const avail: i32 = end - start
    const length: i32 = tlsRecordLength(this.buffer, start, avail)
    return length > avail ? 0 : length
  }

  /**
   * Lets the first `n` held bytes go: the record `next` answered, once it is
   * handled. When none are left the next record starts at the front; the
   * buffer stays until `reset`.
   *
   * @param n How many bytes to let go, usually what `next` answered. Clamped to 0 and to the bytes held.
   */
  consume(n: i32): void {
    const start: i32 = this.start
    const end: i32 = this.end
    // `0 <= start <= end <= TLS_MAX_RECORD` (16645) always holds; the guard states it for the arithmetic.
    if (start < 0 || start > 16645 || end < 0 || end > 16645 || end < start) {
      return
    }
    const held: i32 = end - start
    let take: i32 = n < held ? n : held
    if (take < 0 || take > 16645) {
      // Never above: `take` is at most `held`.
      take = 0
    }
    const at: i32 = start + take
    if (at === end) {
      this.start = 0
      this.end = 0
    } else {
      this.start = at
    }
  }
}

/**
 * Seals one record's body where it is sent from: writes TLSInnerPlaintext
 * (§5.2: the content, its real type, the zero padding) at `out[at]`, then
 * encrypts those `inner` bytes there and puts the tag after them. `data` is
 * only read, so a buffer two connections send from is never encrypted. `at`
 * starts a window of `inner` and a tag that the caller has checked. A refusal,
 * which no checked record meets, leaves zeros where the plaintext was written.
 */
const sealAesInPlace = (
  key: AesKey,
  nonce: u8[],
  aad: u8[],
  type: i32,
  data: u8[],
  off: i32,
  len: i32,
  inner: i32,
  out: u8[],
  at: i32
): boolean => {
  if (at < 0 || at > 1073741828 || len < 0 || len >= inner || inner > 16385) {
    return false
  }
  if (!tryCopyBytes(out, at, data, off, len)) {
    return false
  }
  const end: i32 = at + inner
  let k: i32 = at + len
  if (k < toI32(out.length)) {
    out[k] = toU8(type)
  }
  // `out` is a buffer records have been written to before, so the padding is written and not assumed.
  for (k = k + 1; k < end && k < toI32(out.length); k++) {
    out[k] = 0
  }
  if (aesGcmSealInPlace(key, nonce, aad, out, at, inner)) {
    return true
  }
  for (let w: i32 = at; w < end && w < toI32(out.length); w++) {
    out[w] = 0
  }
  return false
}

/** `sealAesInPlace` under ChaCha20-Poly1305, whose seal takes and answers whole arrays. */
const sealChaCha = (
  key: u8[],
  nonce: u8[],
  aad: u8[],
  type: i32,
  data: u8[],
  off: i32,
  len: i32,
  inner: i32,
  out: u8[],
  at: i32
): boolean => {
  // `inner` is at most 2^14 + 1, so it is a u16 as it is.
  const plaintext: u8[] = new Array<u8>(toU16(inner))
  if (len < 0 || len >= toI32(plaintext.length) || !tryCopyBytes(plaintext, 0, data, off, len)) {
    return false
  }
  plaintext[len] = toU8(type)
  const sealed: u8[] | null = chacha20Poly1305Seal(key, nonce, aad, plaintext)
  return sealed !== null && tryCopyBytes(out, at, sealed, 0, toI32(sealed.length))
}

/** The plaintext of `record[off .. off + body)` under ChaCha20-Poly1305, or `null` if its tag fails. */
const openChaCha = (
  key: u8[],
  nonce: u8[],
  aad: u8[],
  record: u8[],
  off: i32,
  body: i32
): u8[] | null => {
  // `body` is at most 2^14 + 256, so it is a u16 as it is.
  const sealed: u8[] = new Array<u8>(toU16(body))
  return tryCopyBytes(sealed, 0, record, off, body) ? chacha20Poly1305Open(key, nonce, aad, sealed) : null
}

/**
 * One direction of a connection's record protection. Cleartext (`suite` 0)
 * until `install`; then every record is sealed or opened under the suite's
 * AEAD with the key and IV of the traffic secret it was given, and its
 * sequence number counts from 0. `contentType` is the type the last `open`
 * found inside a protected record, or the header's type for a cleartext one.
 *
 * Every array it fills is made by the constructor: a key of each length, an
 * AES key schedule of each size, the IV, the next traffic secret of each
 * hash, and the HKDF scratch the keys are derived in. `key` and `aes` point
 * at the ones the installed suite uses, so changing suites allocates nothing.
 */
export class TlsRecordProtection {
  /** The AEAD key (§7.3): the suite's key length, zeroed while the direction is cleartext. */
  key: u8[]
  /** The 12-byte traffic IV (§7.3), zeroed while the direction is cleartext. */
  iv: u8[]
  /** The AES key schedule for the two AES-GCM suites, the one of the installed key's size. */
  aes: AesKey | null = null
  /** The next record's sequence number (§5.3). */
  sequence: i64 = 0
  /**
   * The sequence number at which a writer moves to the next key. Readable and
   * writable, so a test can bring the key update forward; a reader ignores it.
   */
  recordLimit: i64 = 0
  /** The negotiated suite, or 0 while the direction is cleartext. */
  private suite: i32 = 0
  /** The real content type of the last record `open` answered. */
  contentType: i32 = 0
  /** The arrays `key` and `aes` point into: AES-128's and ChaCha20's or AES-256's. */
  key16: u8[]
  /** The 32-byte key array `key` points into for ChaCha20-Poly1305 and AES-256-GCM; `clear` zeroes it. */
  key32: u8[]
  /** The expanded AES-128 key schedule `aes` points to under AES-128-GCM, 10 rounds; `clear` wipes it. */
  aes128: AesKey
  /** The expanded AES-256 key schedule `aes` points to under AES-256-GCM, 14 rounds; `clear` wipes it. */
  aes256: AesKey
  /** Where `advance` derives the next traffic secret: HashLen bytes of it. */
  next: u8[]
  /** Where the keys are derived. */
  private kdf: HkdfScratch

  /**
   * Makes a cleartext direction and every array it will fill, so that no
   * install allocates. The record limit starts at `TLS_KEY_UPDATE_RECORDS`.
   */
  constructor() {
    this.key16 = new Array<u8>(16)
    this.key32 = new Array<u8>(32)
    this.key = this.key16
    this.iv = new Array<u8>(TLS_IV_SIZE)
    this.aes128 = new AesKey(10, new Array<u64>(88))
    this.aes256 = new AesKey(14, new Array<u64>(120))
    this.next = new Array<u8>(SHA384_SIZE)
    this.kdf = new HkdfScratch()
    this.recordLimit = TLS_KEY_UPDATE_RECORDS
  }

  /**
   * Whether records in this direction are protected.
   *
   * @returns `true` once a suite is installed; `false` while the direction is cleartext.
   */
  isProtected(): boolean {
    return this.suite !== 0
  }

  /**
   * Back to cleartext, with the sequence number at 0 and both keys, the IV
   * and both AES key schedules wiped: the keys and IV with `secureZero`, and
   * each schedule with `aesKeyWipe`, its whole `roundKeys` and its H, which
   * the next `install` fills again (TLS-2).
   *
   * @internal Read by `net/tls/record-server.ts` and `net/tls/record-client.ts`.
   */
  clear(): void {
    secureZero(this.key16)
    secureZero(this.key32)
    secureZero(this.iv)
    aesKeyWipe(this.aes128)
    aesKeyWipe(this.aes256)
    this.suite = 0
    this.sequence = 0
    this.contentType = 0
  }

  /**
   * Protects this direction under `secret` from the next record on: the
   * suite's key and IV (§7.3), the sequence number back to 0, and what this
   * replaces zeroed by `clear`. `false`, leaving the direction cleartext, for
   * a suite `nish/net/tls/schedule` does not know or a secret that is not its
   * hash's length.
   *
   * The key, the IV and the AES key schedule are written into the arrays this
   * direction made when it was constructed, so an install allocates nothing
   * that outlives it (TLS-3).
   *
   * @param suite The negotiated cipher suite, such as `TLS_AES_128_GCM_SHA256`.
   * @param secret The direction's traffic secret, plain. It is read, not kept, and stays the caller's to
   *     wipe.
   * @returns `true` when the direction is now protected; `false` when it was left cleartext.
   */
  install(suite: i32, secret: u8[]): boolean {
    this.clear()
    const hashLength: i32 = tlsSuiteHashLength(suite)
    if (hashLength === 0 || toI32(secret.length) !== hashLength) {
      return false
    }
    this.reserve(suite)
    if (!this.derive(suite, secret)) {
      return false
    }
    this.suite = suite
    return true
  }

  /** Points `key`, and for AES `aes`, at the arrays of the size `suite` needs. */
  private reserve(suite: i32): void {
    this.key = tlsSuiteKeyLength(suite) === 16 ? this.key16 : this.key32
    if (suite !== TLS_CHACHA20_POLY1305_SHA256) {
      this.aes = tlsSuiteKeyLength(suite) === 16 ? this.aes128 : this.aes256
    }
  }

  /**
   * Fills the key, the IV and the AES key schedule from `secret`, into the
   * arrays `reserve` chose: the key and IV derived straight into place in the
   * direction's own HKDF scratch, which is wiped after, and the schedule
   * expanded into this direction's `AesKey` by `aesKeyInto`. All of it runs
   * inside an arena block, so a key install leaves the arena where it was.
   * ChaCha20 has no schedule. False, with no schedule expanded, when
   * `tlsTrafficKeysInto` refuses the secret or the arrays; whatever it wrote
   * of the key and IV is zeroed by `clear` before it answers.
   */
  private derive(suite: i32, secret: u8[]): boolean {
    using _scope = arena()
    if (!tlsTrafficKeysInto(this.kdf, suite, secret, this.key, this.iv)) {
      this.clear()
      return false
    }
    const aes: AesKey | null = this.aes
    if (aes !== null && suite !== TLS_CHACHA20_POLY1305_SHA256) {
      aesKeyInto(this.key, aes)
    }
    return true
  }

  /**
   * The AES key schedule when the suite is an AES-GCM one, `null` for
   * ChaCha20: a protection that carried AES keeps its schedule for the next
   * AES key, and must not use it for ChaCha20.
   */
  private aesForSuite(): AesKey | null {
    return this.suite === TLS_CHACHA20_POLY1305_SHA256 ? null : this.aes
  }

  /**
   * Moves this direction to the next traffic secret (§7.2), the KeyUpdate
   * step: `secret`, the current one, is overwritten in place by the next,
   * and the keys are installed from it; the next secret's own copy is wiped.
   * The next secret is derived in place inside an arena block, as `derive`'s
   * keys are. False, as `install` answers, when the keys do not install.
   *
   * @param secret The direction's current traffic secret, plain, which is overwritten with the next one. It
   *     stays the caller's to wipe. One not of the suite's hash length is left as it was, and answers `false`.
   * @returns `true` when the next keys are installed; `false` for a cleartext direction, or when the install
   *     fails and the direction is left cleartext.
   */
  advance(secret: u8[]): boolean {
    const suite: i32 = this.suite
    const hashLength: i32 = tlsSuiteHashLength(suite)
    if (hashLength === 0) {
      return false
    }
    const next: u8[] = this.next
    let stepped: boolean = false
    {
      using _scope = arena()
      const none: u8[] = []
      stepped = tryHkdfExpandLabelInto(
        this.kdf,
        hashLength === SHA384_SIZE ? HkdfHash.Sha384 : HkdfHash.Sha256,
        secret,
        "traffic upd",
        none,
        TLS_RECORD_FROM,
        TLS_RECORD_FROM,
        next,
        TLS_RECORD_FROM,
        hashLength
      )
    }
    for (
      let k: i32 = 0;
      stepped && k < toI32(secret.length) && k < hashLength && k < toI32(next.length);
      k++
    ) {
      secret[k] = next[k]
    }
    secureZero(next)
    if (!stepped) {
      this.clear()
      return false
    }
    return this.install(suite, secret)
  }

  /**
   * `install` from a traffic secret the caller holds as a `Secret`: the key
   * and IV are derived from it straight into this direction's arrays, the
   * plain output of each derivation wiped, and the AES key schedule expanded
   * into place inside an arena block, as `derive`'s is. `false`, leaving the
   * direction cleartext, where `install` answers it.
   *
   * @param suite The negotiated cipher suite, such as `TLS_AES_128_GCM_SHA256`.
   * @param secret The direction's held traffic secret. It is read, not kept, and stays the caller's to wipe.
   * @returns `true` when the direction is now protected; `false` when it was left cleartext.
   */
  installHeld(suite: i32, secret: Secret<u8[]>): boolean {
    this.clear()
    const hashLength: i32 = tlsSuiteHashLength(suite)
    if (hashLength === 0 || expose(secret, (bytes: u8[]): i32 => toI32(bytes.length)) !== hashLength) {
      return false
    }
    this.reserve(suite)
    if (!tlsTrafficKeysFromHeld(suite, secret, this.key, this.iv)) {
      this.clear()
      return false
    }
    const aes: AesKey | null = this.aes
    if (aes !== null && suite !== TLS_CHACHA20_POLY1305_SHA256) {
      using _scope = arena()
      aesKeyInto(this.key, aes)
    }
    this.suite = suite
    return true
  }

  /**
   * `advance` on a traffic secret the caller holds as a `Secret`: the next
   * traffic secret (§7.2) is written over `secret`'s bytes in place, a
   * ratchet that leaves no copy of either, and the keys are installed from
   * it with `installHeld`. False, as `advance` answers, when the keys do not
   * install; a secret that is not its hash's length is left as it was.
   *
   * @param secret The direction's held traffic secret, overwritten in place with the next one. It stays the
   *     caller's to wipe.
   * @returns `true` when the next keys are installed; `false` for a cleartext direction, or when the install
   *     fails and the direction is left cleartext.
   */
  advanceHeld(secret: Secret<u8[]>): boolean {
    const suite: i32 = this.suite
    const hashLength: i32 = tlsSuiteHashLength(suite)
    if (hashLength === 0) {
      return false
    }
    let stepped: boolean = true
    if (expose(secret, (bytes: u8[]): i32 => toI32(bytes.length)) === hashLength) {
      const none: u8[] = []
      stepped =
        hashLength === SHA384_SIZE
          ? tryHkdfExpandLabelSha384Held(secret, secret, "traffic upd", none)
          : tryHkdfExpandLabelSha256Held(secret, secret, "traffic upd", none)
    }
    if (!stepped) {
      this.clear()
      return false
    }
    return this.installHeld(suite, secret)
  }

  /**
   * The per-record nonce (§5.3): the IV with the sequence number XORed into its last eight bytes,
   * big-endian.
   *
   * @param nonce Where the nonce is written, from index 0: 12 bytes, or as many as fit. It is as secret as
   *     the IV, so the caller wipes it after use, as `seal` and `open` do.
   */
  nonceInto(nonce: u8[]): void {
    for (let k: i32 = 0; k < TLS_IV_SIZE && k < toI32(nonce.length) && k < toI32(this.iv.length); k++) {
      const shift: i32 = (TLS_IV_SIZE - 1 - k) << 3
      const byte: i32 = shift < 64 ? toI32((this.sequence >> toI64(shift)) & toI64(255)) : 0
      nonce[k] = toU8(toI32(this.iv[k]) ^ byte)
    }
  }

  /**
   * Writes one record of content type `type` holding `data[off .. off + len)`
   * at `out[at]` and answers its length, header included. Cleartext, it is a
   * TLSPlaintext, `padding` must be 0 and `type` may not be
   * `application_data`; protected, it is a TLSCiphertext
   * whose inner plaintext carries `type` and then `padding` zero bytes
   * (§5.4), and the sequence number moves on. `-TLS_ALERT_INTERNAL_ERROR`,
   * with nothing written, for content over 2^14 bytes, a padding that would
   * take the inner plaintext past 2^14 + 1, a window outside `data`, too
   * little room at `out[at]`, or a sequence number that would wrap.
   *
   * @param type The content type to send, such as `TLS_CONTENT_HANDSHAKE`.
   * @param data The array that holds the content.
   * @param off Where in `data` the content starts.
   * @param len How many bytes of content, from `off`, to seal: at most 2^14.
   * @param padding How many zero bytes to add inside the protected record; 0 when cleartext.
   * @param out Where the record is written.
   * @param at Where in `out` the record's header starts.
   * @returns The record's length in bytes, header included (and the tag, when protected), or
   *     `-TLS_ALERT_INTERNAL_ERROR`.
   */
  seal(type: i32, data: u8[], off: i32, len: i32, padding: i32, out: u8[], at: i32): i32 {
    if (!tlsRecordWindowFits(toI32(data.length), off, len) || len > TLS_MAX_PLAINTEXT || padding < 0) {
      return -TLS_ALERT_INTERNAL_ERROR
    }
    // The bounds the sums and copies below need, in literals the prover reads: 16384 is `TLS_MAX_PLAINTEXT`,
    // a padding past it is refused below in either direction, and no buffer this layer writes reaches 2^30.
    if (
      off < 0 ||
      off > 1073741823 ||
      len < 0 ||
      len > 16384 ||
      padding > 16384 ||
      at < 0 ||
      at > 1073741823
    ) {
      return -TLS_ALERT_INTERNAL_ERROR
    }
    if (this.suite === 0) {
      // Application data is never sent in the clear, as `open` never reads
      // it so: a cleartext direction asked for some has lost its keys.
      if (
        type === TLS_CONTENT_APPLICATION_DATA ||
        padding !== 0 ||
        !tlsRecordWindowFits(toI32(out.length), at, TLS_RECORD_HEADER_SIZE + len)
      ) {
        return -TLS_ALERT_INTERNAL_ERROR
      }
      tlsWriteRecordHeader(out, at, type, len)
      // Both windows were checked, so neither array bound in the loop binds.
      let j: i32 = off
      for (
        let k: i32 = at + TLS_RECORD_HEADER_SIZE;
        j - off < len && j < toI32(data.length) && k >= 0 && k < toI32(out.length);
        k++
      ) {
        out[k] = data[j]
        j++
      }
      return TLS_RECORD_HEADER_SIZE + len
    }
    // The number never passes `TLS_LAST_SEQUENCE` (2^53 - 1) and starts at 0: the guard is that rule.
    const next: i64 = tlsNextSequence(this.sequence)
    if (padding > TLS_MAX_INNER_PLAINTEXT - 1 - len || next < 0) {
      return -TLS_ALERT_INTERNAL_ERROR
    }
    const inner: i32 = len + 1 + padding
    const body: i32 = inner + TLS_RECORD_TAG_SIZE
    if (!tlsRecordWindowFits(toI32(out.length), at, TLS_RECORD_HEADER_SIZE + body)) {
      return -TLS_ALERT_INTERNAL_ERROR
    }
    const aad: u8[] = new Array<u8>(5)
    tlsWriteRecordHeader(aad, TLS_RECORD_FROM, TLS_CONTENT_APPLICATION_DATA, body)
    const nonce: u8[] = new Array<u8>(12)
    this.nonceInto(nonce)
    const aes: AesKey | null = this.aesForSuite()
    const sealed: boolean =
      aes !== null
        ? sealAesInPlace(aes, nonce, aad, type, data, off, len, inner, out, at + TLS_RECORD_HEADER_SIZE)
        : sealChaCha(this.key, nonce, aad, type, data, off, len, inner, out, at + TLS_RECORD_HEADER_SIZE)
    // The nonce is the IV under a public sequence number: wiped as the IV is.
    secureZero(nonce)
    if (!sealed) {
      return -TLS_ALERT_INTERNAL_ERROR
    }
    tlsWriteRecordHeader(out, at, TLS_CONTENT_APPLICATION_DATA, body)
    this.sequence = next
    return TLS_RECORD_HEADER_SIZE + body
  }

  /**
   * Reads the whole record `record[off .. off + len)`, header included, and
   * writes its content at `out[at]`: answers the content's length and sets
   * `contentType`. Cleartext, the content is the body and the type the
   * header's: `application_data` is `unexpected_message`, since it is never
   * sent in the clear, and a body over 2^14 bytes is `record_overflow`.
   *
   * Protected, the header's type must be `application_data`
   * (`unexpected_message` otherwise), the body must authenticate under this
   * record's nonce with the header as additional data (`bad_record_mac`), the
   * decrypted record may be no longer than 2^14 + 1 bytes (`record_overflow`),
   * and its last non-zero byte is the real type — one that is all zeros is
   * `unexpected_message` (§5.4). Every refusal is the alert negated; a window
   * outside `record`, a `len` that is not the header's, or too little room at
   * `out[at]` is `-TLS_ALERT_INTERNAL_ERROR`.
   *
   * A protected record that fails to authenticate leaves the sequence number
   * where it was; one that authenticates spends its number even when its
   * content is then refused.
   *
   * @param record The array that holds the record, usually a reader's buffer.
   * @param off Where in `record` the record's header starts.
   * @param len The whole record's length in bytes, header included, as `tlsRecordLength` answered it.
   * @param out Where the content is written.
   * @param at Where in `out` the content starts.
   * @returns The content's length in bytes, which may be 0, or a negative `TLS_ALERT_*` value, the alert to
   *     send.
   */
  open(record: u8[], off: i32, len: i32, out: u8[], at: i32): i32 {
    if (!tlsRecordWindowFits(toI32(record.length), off, len) || len < TLS_RECORD_HEADER_SIZE) {
      return -TLS_ALERT_INTERNAL_ERROR
    }
    const declared: i32 = tlsRecordLength(record, off, len)
    if (declared < 0) {
      return declared
    }
    if (declared !== len) {
      return -TLS_ALERT_INTERNAL_ERROR
    }
    // `len` is a whole record's, so at most `TLS_MAX_RECORD` (16645) and with its header inside `record`; no
    // buffer this layer reads or writes reaches 2^30. The guard states that for the sums and copies below.
    if (
      off < 0 ||
      off > 1073741823 ||
      len < 5 ||
      len > 16645 ||
      off + 4 >= toI32(record.length) ||
      at < 0 ||
      at > 1073741823
    ) {
      return -TLS_ALERT_INTERNAL_ERROR
    }
    const type: i32 = toI32(record[off])
    const body: i32 = len - TLS_RECORD_HEADER_SIZE
    if (this.suite === 0) {
      if (type === TLS_CONTENT_APPLICATION_DATA) {
        return -TLS_ALERT_UNEXPECTED_MESSAGE
      }
      if (body > TLS_MAX_PLAINTEXT) {
        return -TLS_ALERT_RECORD_OVERFLOW
      }
      if (!tlsRecordWindowFits(toI32(out.length), at, body)) {
        return -TLS_ALERT_INTERNAL_ERROR
      }
      // Both windows were checked, so neither array bound in the loop binds.
      let j: i32 = off + TLS_RECORD_HEADER_SIZE
      for (
        let k: i32 = at;
        k - at < body && k < toI32(out.length) && j >= 0 && j < toI32(record.length);
        k++
      ) {
        out[k] = record[j]
        j++
      }
      this.contentType = type
      return body
    }
    if (type !== TLS_CONTENT_APPLICATION_DATA) {
      return -TLS_ALERT_UNEXPECTED_MESSAGE
    }
    if (body < TLS_RECORD_TAG_SIZE + 1) {
      return -TLS_ALERT_BAD_RECORD_MAC
    }
    // The number never passes `TLS_LAST_SEQUENCE` (2^53 - 1) and starts at 0: the guard is that rule.
    const next: i64 = tlsNextSequence(this.sequence)
    if (next < 0) {
      return -TLS_ALERT_INTERNAL_ERROR
    }
    const aad: u8[] = new Array<u8>(5)
    let j: i32 = off
    for (
      let k: i32 = 0;
      k < TLS_RECORD_HEADER_SIZE && k < toI32(aad.length) && j >= 0 && j < toI32(record.length);
      k++
    ) {
      aad[k] = record[j]
      j++
    }
    const nonce: u8[] = new Array<u8>(12)
    this.nonceInto(nonce)
    const aes: AesKey | null = this.aesForSuite()
    const opened: u8[] | null =
      aes !== null
        ? aesGcmOpenWindow(aes, nonce, aad, record, off + TLS_RECORD_HEADER_SIZE, body)
        : openChaCha(this.key, nonce, aad, record, off + TLS_RECORD_HEADER_SIZE, body)
    secureZero(nonce)
    if (opened === null) {
      return -TLS_ALERT_BAD_RECORD_MAC
    }
    const inner: u8[] = opened
    // The record authenticated, so it is the peer's, and its number is spent
    // whatever its content turns out to be.
    this.sequence = next
    const innerLength: i32 = toI32(inner.length)
    if (innerLength > TLS_MAX_INNER_PLAINTEXT) {
      return -TLS_ALERT_RECORD_OVERFLOW
    }
    // Both halves are the record's true content once it authenticated: the length is what the caller is told,
    // and the type is what it reads next. How the padding was passed over is what must not show.
    const end: i32 = innerEnd(inner, innerLength)
    if (end < 0) {
      return -TLS_ALERT_UNEXPECTED_MESSAGE
    }
    const last: i32 = end >> 8
    // The answer to a window that does not fit; the copy checks its own ranges, and writes all of it or nothing.
    if (!tlsRecordWindowFits(toI32(out.length), at, last) || !tryCopyBytes(out, at, inner, 0, last)) {
      return -TLS_ALERT_INTERNAL_ERROR
    }
    this.contentType = end & 255
    return last
  }
}
