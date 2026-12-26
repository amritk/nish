/**
 * `nish/net/tls/record12` — TLS 1.2 record protection for the opt-in client
 * profile (`docs/wp75-tls-client-reach.md`): RFC 5246 §6.2.3.3 AEAD records
 * under AES-GCM (RFC 5288) and ChaCha20-Poly1305 (RFC 7905).
 *
 *     import { Tls12RecordProtection } from "nish/net/tls/record12";
 *
 *     const write = new Tls12RecordProtection();
 *     write.install(TLS12_ECDHE_RSA_AES_128_GCM_SHA256, clientKey, clientIv);
 *     const n: i32 = write.seal(TLS_CONTENT_APPLICATION_DATA, data, 0, len, out, at);
 *
 * Framing is the same in both versions, so a stream is still cut into records
 * by `nish/net/tls/record`'s `TlsRecordReader`. The protection is not:
 *
 *     TLS 1.3: header | AEAD(content | type | padding)   nonce = IV ^ seq, header authenticated
 *     TLS 1.2: header | [8 nonce bytes] | AEAD(content)  seq, header and content length authenticated
 *
 * The outer content type is the real one, there is no padding, and an AES-GCM
 * record carries the 8 bytes of its nonce that the key block does not give.
 * `seal` writes the sequence number there, so no two records it seals after one
 * `install` share a nonce, unless the caller writes `sequence` itself or installs
 * a key a second time; `open` uses the 8 bytes the peer sent, and still authenticates its own
 * count of records, so a record replayed, dropped or moved does not open.
 *
 * **There is no cleartext mode.** A direction refuses to seal or open until
 * `install`, so a lost key cannot put a record on the wire in the clear. The
 * records before ChangeCipherSpec go through `nish/net/tls/record`.
 *
 * **Refusals are alerts**, negated, as in `nish/net/tls/record`:
 * `-TLS_ALERT_INTERNAL_ERROR` is a mistake of the caller's, and nothing the
 * peer sends can make this module panic.
 *
 * **Secrets.** The AES key schedule, the ChaCha20 key and the IV are plain
 * fields, because a `Secret` may not be one (NL2430). `clear` wipes them, the
 * arrays with `secureZero` and the schedules with `aesKeyWipe`, and so does
 * the next `install`. The arrays given
 * to `install` are read, not kept, and stay the caller's to wipe.
 *
 * Written from RFC 5246, RFC 5288 and RFC 7905, not ported from another
 * implementation.
 */
import { AesKey, aesGcmOpen, aesGcmSeal, aesKeyInto, aesKeyWipe } from "nish/crypto/aes"
import { chacha20Poly1305Open, chacha20Poly1305Seal } from "nish/crypto/chacha20poly1305"
import {
  TLS_ALERT_INTERNAL_ERROR,
  TLS_ALERT_PROTOCOL_VERSION,
  TLS_ALERT_UNEXPECTED_MESSAGE,
  TLS_LEGACY_VERSION,
} from "nish/net/tls/codec"
import {
  TLS_ALERT_BAD_RECORD_MAC,
  TLS_ALERT_RECORD_OVERFLOW,
  TLS_CONTENT_ALERT,
  TLS_CONTENT_APPLICATION_DATA,
  TLS_CONTENT_HANDSHAKE,
  TLS_KEY_UPDATE_RECORDS,
  TLS_LAST_SEQUENCE,
  TLS_MAX_PLAINTEXT,
  TLS_RECORD_HEADER_SIZE,
  TLS_RECORD_TAG_SIZE,
  tlsRecordLength,
  tlsRecordWindowFits,
} from "nish/net/tls/record"
import { TLS12_GCM_IV_SIZE, tls12SuiteIvLength, tls12SuiteKeyLength } from "nish/net/tls/prf12"

/** The nonce bytes an AES-GCM record carries ahead of its ciphertext (RFC 5288 §3). */
export const TLS12_EXPLICIT_NONCE_SIZE: i32 = 8

/** The most `seal` adds to its content: the header, an AES-GCM record's nonce bytes and the tag. */
export const TLS12_RECORD_OVERHEAD: i32 = 29

/** The length of the additional data every record authenticates (RFC 5246 §6.2.3.3). */
const TLS12_AAD_SIZE: i32 = 13

/** Whether a protected record may have content type `type`: ChangeCipherSpec may not, since only a renegotiation sends one under keys. */
const typeAllowed = (type: i32): boolean =>
  type === TLS_CONTENT_ALERT || type === TLS_CONTENT_HANDSHAKE || type === TLS_CONTENT_APPLICATION_DATA

/**
 * The sequence number after `sequence`, or -1 when no record may use
 * `sequence`: below 0, or at `TLS_LAST_SEQUENCE`. Counted down from there, as
 * `std/net/tls/record.ts` does, so that every step is a sum
 * `src/analysis/bounds.ts` proves.
 */
const nextSequence = (sequence: i64): i64 => {
  if (sequence < 0) {
    return -1
  }
  const left: i64 = TLS_LAST_SEQUENCE - sequence
  if (left < 1) {
    return -1
  }
  return TLS_LAST_SEQUENCE - (left - 1)
}

/** Writes `sequence` big-endian over the first 8 bytes of `out`. */
const sequenceInto = (sequence: i64, out: u8[]): void => {
  for (let k: i32 = 0; k < 8 && k < toI32(out.length); k += 1) {
    out[k] = toU8(toI32((sequence >> toI64((7 - k) << 3)) & toI64(255)))
  }
}

/** The additional data of RFC 5246 §6.2.3.3 in a fresh array: sequence number, type, version and the length of the plaintext. */
const additionalData = (sequence: i64, type: i32, length: i32): u8[] => {
  const aad: u8[] = new Array<u8>(13)
  sequenceInto(sequence, aad)
  if (TLS12_AAD_SIZE <= toI32(aad.length)) {
    aad[8] = toU8(type)
    aad[9] = toU8(TLS_LEGACY_VERSION >> 8)
    aad[10] = toU8(TLS_LEGACY_VERSION & 255)
    aad[11] = toU8(length >> 8)
    aad[12] = toU8(length & 255)
  }
  return aad
}

/**
 * One direction of a TLS 1.2 connection after its ChangeCipherSpec.
 *
 * A connection makes one for each direction and may keep them for its next
 * handshake: `install` fills arrays the constructor made, so it allocates
 * nothing that outlives the call, and neither do `seal` and `open`.
 */
export class Tls12RecordProtection {
  /**
   * The next record's sequence number (RFC 5246 §6.1): 0 at `install`.
   * Writable, so that a test can start from any record. Moving it back on a
   * direction that seals repeats a nonce, which breaks the key.
   */
  sequence: i64 = 0
  /**
   * How many records `seal` protects before it refuses. TLS 1.2 has no
   * KeyUpdate, so a connection that reaches it has to end. Writable, so that
   * a test can bring the end forward; `open` does not read it.
   */
  recordLimit: i64 = 0
  /** The content type of the last record `open` answered. */
  contentType: i32 = 0
  /** The installed suite, or 0 while there are no keys. */
  private suite: i32 = 0
  /** The key block's IV, then zeros up to the 12 bytes of a nonce: an AES-GCM salt has 4 bytes. */
  private iv: u8[]
  /** The ChaCha20-Poly1305 key. An AES key is kept only as its schedule. */
  private chacha: u8[]
  /** The AES-128 schedule. */
  private aes128: AesKey
  /** The AES-256 schedule. */
  private aes256: AesKey

  /** Makes a direction with no keys. The record limit starts at `TLS_KEY_UPDATE_RECORDS`, 2^24. */
  constructor() {
    this.iv = new Array<u8>(12)
    this.chacha = new Array<u8>(32)
    this.aes128 = new AesKey(10, new Array<u64>(88))
    this.aes256 = new AesKey(14, new Array<u64>(120))
    this.recordLimit = TLS_KEY_UPDATE_RECORDS
  }

  /**
   * Whether this direction has keys.
   *
   * @returns `true` once a suite is installed, until `clear`.
   */
  isProtected(): boolean {
    return this.suite !== 0
  }

  /**
   * Wipes the IV, the ChaCha20 key and both AES schedules, and refuses every
   * record until the next `install`.
   */
  clear(): void {
    secureZero(this.iv)
    secureZero(this.chacha)
    aesKeyWipe(this.aes128)
    aesKeyWipe(this.aes256)
    this.suite = 0
    this.sequence = 0
    this.contentType = 0
  }

  /**
   * Protects this direction from the next record on, with the sequence number
   * at 0 and any earlier keys wiped.
   *
   * @param suite The negotiated suite, such as `TLS12_ECDHE_RSA_AES_128_GCM_SHA256`.
   * @param key The direction's key from `tls12KeysInto`. It is read, not kept, and stays the caller's to wipe.
   * @param iv The direction's IV from `tls12KeysInto`. It is read, not kept, and stays the caller's to wipe.
   * @returns `true` when the direction is protected; `false`, with no keys
   *     installed, for a suite outside the profile or a key or IV of another
   *     length than the suite's.
   */
  install(suite: i32, key: u8[], iv: u8[]): boolean {
    this.clear()
    const keyLength: i32 = tls12SuiteKeyLength(suite)
    const ivLength: i32 = tls12SuiteIvLength(suite)
    if (keyLength === 0 || toI32(key.length) !== keyLength || toI32(iv.length) !== ivLength) {
      return false
    }
    for (let k: i32 = 0; k < toI32(iv.length) && k < toI32(this.iv.length); k += 1) {
      this.iv[k] = iv[k]
    }
    if (ivLength === TLS12_GCM_IV_SIZE) {
      using _scope = arena()
      aesKeyInto(key, keyLength === 16 ? this.aes128 : this.aes256)
    } else {
      for (let k: i32 = 0; k < toI32(key.length) && k < toI32(this.chacha.length); k += 1) {
        this.chacha[k] = key[k]
      }
    }
    this.suite = suite
    return true
  }

  /** The schedule `install` filled for an AES-GCM suite. */
  private aesKey(): AesKey {
    return tls12SuiteKeyLength(this.suite) === 16 ? this.aes128 : this.aes256
  }

  /**
   * The nonce for the 8 bytes `low`, in a fresh array the caller wipes: the
   * IV with them XORed into its last 8. That is RFC 7905 §2 for the sequence
   * number, and since `install` leaves zeros after an AES-GCM salt, it is also
   * RFC 5288 §3's salt followed by the bytes in the record.
   */
  private nonce(low: u8[]): u8[] {
    const out: u8[] = new Array<u8>(12)
    for (let k: i32 = 0; k < toI32(out.length) && k < toI32(this.iv.length); k += 1) {
      out[k] = this.iv[k]
    }
    let to: i32 = 4
    for (let k: i32 = 0; k < toI32(low.length) && to >= 0 && to < toI32(out.length); k += 1) {
      out[to] = toU8(toI32(out[to]) ^ toI32(low[k]))
      to += 1
    }
    return out
  }

  /**
   * Writes one protected record holding `data[off .. off + len)` at `out[at]`
   * and moves the sequence number on.
   *
   * @param type `TLS_CONTENT_HANDSHAKE`, `TLS_CONTENT_ALERT` or `TLS_CONTENT_APPLICATION_DATA`.
   * @param data The array that holds the content.
   * @param off Where in `data` the content starts.
   * @param len How many bytes to seal: at most 2^14, and at least 1 unless
   *     `type` is `TLS_CONTENT_APPLICATION_DATA` (RFC 5246 §6.2.1).
   * @param out Where the record is written.
   * @param at Where in `out` the record's header starts; the record takes at
   *     most `len + TLS12_RECORD_OVERHEAD` bytes from there.
   * @returns The record's length in bytes, header included, or
   *     `-TLS_ALERT_INTERNAL_ERROR`, with nothing written, when there are no
   *     keys, `recordLimit` records are already sealed, a window does not fit
   *     its array, or `type` or `len` is not one above.
   */
  seal(type: i32, data: u8[], off: i32, len: i32, out: u8[], at: i32): i32 {
    const sequence: i64 = this.sequence
    const next: i64 = nextSequence(sequence)
    if (
      this.suite === 0 ||
      !typeAllowed(type) ||
      (len === 0 && type !== TLS_CONTENT_APPLICATION_DATA) ||
      next < 0 ||
      sequence >= this.recordLimit ||
      !tlsRecordWindowFits(toI32(data.length), off, len)
    ) {
      return -TLS_ALERT_INTERNAL_ERROR
    }
    // The bounds the sums below need, in literals the prover reads: 16384 is
    // `TLS_MAX_PLAINTEXT`, and no buffer a record is written to reaches 2^30.
    if (off < 0 || off > 1073741823 || len < 0 || len > 16384 || at < 0 || at > 1073741823) {
      return -TLS_ALERT_INTERNAL_ERROR
    }
    const explicit: i32 = tls12SuiteIvLength(this.suite) === TLS12_GCM_IV_SIZE ? TLS12_EXPLICIT_NONCE_SIZE : 0
    const body: i32 = explicit + len + TLS_RECORD_TAG_SIZE
    if (!tlsRecordWindowFits(toI32(out.length), at, TLS_RECORD_HEADER_SIZE + body)) {
      return -TLS_ALERT_INTERNAL_ERROR
    }
    using _scope = arena()
    const plaintext: u8[] = new Array<u8>(toU16(len))
    let j: i32 = off
    for (let k: i32 = 0; k < toI32(plaintext.length) && j < toI32(data.length); k += 1) {
      plaintext[k] = data[j]
      j += 1
    }
    const low: u8[] = new Array<u8>(8)
    sequenceInto(sequence, low)
    const aad: u8[] = additionalData(sequence, type, len)
    const nonce: u8[] = this.nonce(low)
    const sealed: u8[] | null =
      explicit === 0
        ? chacha20Poly1305Seal(this.chacha, nonce, aad, plaintext)
        : aesGcmSeal(this.aesKey(), nonce, aad, plaintext)
    secureZero(nonce)
    if (sealed === null || toI32(sealed.length) !== body - explicit) {
      return -TLS_ALERT_INTERNAL_ERROR
    }
    const ciphertext: u8[] = sealed
    if (at + 4 < toI32(out.length)) {
      out[at] = toU8(type)
      out[at + 1] = toU8(TLS_LEGACY_VERSION >> 8)
      out[at + 2] = toU8(TLS_LEGACY_VERSION & 255)
      out[at + 3] = toU8(body >> 8)
      out[at + 4] = toU8(body & 255)
    }
    // The window at `out[at]` was checked for the whole record, so the bound on `out` never binds.
    let to: i32 = at + TLS_RECORD_HEADER_SIZE
    for (let k: i32 = 0; k < explicit && k < toI32(low.length) && to >= 0 && to < toI32(out.length); k += 1) {
      out[to] = low[k]
      to += 1
    }
    for (let k: i32 = 0; k < toI32(ciphertext.length) && to >= 0 && to < toI32(out.length); k += 1) {
      out[to] = ciphertext[k]
      to += 1
    }
    this.sequence = next
    return TLS_RECORD_HEADER_SIZE + body
  }

  /**
   * Opens the whole protected record `record[off .. off + len)`, header
   * included, writes its content at `out[at]` and sets `contentType`.
   *
   * A record that does not authenticate leaves the sequence number where it
   * was. One that does spends its number, even when its content is refused.
   *
   * @param record The array that holds the record, usually a reader's buffer.
   * @param off Where in `record` the record's header starts.
   * @param len The whole record's length in bytes, header included, as `tlsRecordLength` answered it.
   * @param out Where the content is written.
   * @param at Where in `out` the content starts.
   * @returns The content's length in bytes, which is 0 only for application
   *     data, or the alert to send, negated: `bad_record_mac` for a record
   *     that does not authenticate or is too short to; `record_overflow` for
   *     more than 2^14 bytes of content; `protocol_version` for a header
   *     that is not TLS 1.2's; `unexpected_message` for a ChangeCipherSpec,
   *     or an empty alert or handshake record; what `tlsRecordLength` answers
   *     for a header it refuses; and `internal_error` when there are no keys,
   *     `len` is not the header's, or a window does not fit its array.
   */
  open(record: u8[], off: i32, len: i32, out: u8[], at: i32): i32 {
    const sequence: i64 = this.sequence
    const next: i64 = nextSequence(sequence)
    if (this.suite === 0 || next < 0) {
      return -TLS_ALERT_INTERNAL_ERROR
    }
    // It checks the window too, and answers 0 for less than a header, which the guard below refuses.
    const declared: i32 = tlsRecordLength(record, off, len)
    if (declared < 0) {
      return declared
    }
    // `declared` is at most `TLS_MAX_RECORD` (16645), and no buffer a record
    // is read from reaches 2^30. The guard states both for the sums below.
    if (
      declared !== len ||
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
    if (!typeAllowed(type)) {
      return -TLS_ALERT_UNEXPECTED_MESSAGE
    }
    if (((toI32(record[off + 1]) << 8) | toI32(record[off + 2])) !== TLS_LEGACY_VERSION) {
      return -TLS_ALERT_PROTOCOL_VERSION
    }
    const explicit: i32 = tls12SuiteIvLength(this.suite) === TLS12_GCM_IV_SIZE ? TLS12_EXPLICIT_NONCE_SIZE : 0
    const length: i32 = len - TLS_RECORD_HEADER_SIZE - explicit - TLS_RECORD_TAG_SIZE
    if (length < 0) {
      return -TLS_ALERT_BAD_RECORD_MAC
    }
    if (length > TLS_MAX_PLAINTEXT) {
      return -TLS_ALERT_RECORD_OVERFLOW
    }
    using _scope = arena()
    const low: u8[] = new Array<u8>(8)
    sequenceInto(sequence, low)
    let from: i32 = off + TLS_RECORD_HEADER_SIZE
    for (
      let k: i32 = 0;
      k < explicit && k < toI32(low.length) && from >= 0 && from < toI32(record.length);
      k += 1
    ) {
      low[k] = record[from]
      from += 1
    }
    const sealed: u8[] = new Array<u8>(toU16(length + TLS_RECORD_TAG_SIZE))
    for (let k: i32 = 0; k < toI32(sealed.length) && from >= 0 && from < toI32(record.length); k += 1) {
      sealed[k] = record[from]
      from += 1
    }
    const aad: u8[] = additionalData(sequence, type, length)
    const nonce: u8[] = this.nonce(low)
    const opened: u8[] | null =
      explicit === 0
        ? chacha20Poly1305Open(this.chacha, nonce, aad, sealed)
        : aesGcmOpen(this.aesKey(), nonce, aad, sealed)
    secureZero(nonce)
    if (opened === null) {
      return -TLS_ALERT_BAD_RECORD_MAC
    }
    const content: u8[] = opened
    this.sequence = next
    if (length === 0 && type !== TLS_CONTENT_APPLICATION_DATA) {
      return -TLS_ALERT_UNEXPECTED_MESSAGE
    }
    if (!tlsRecordWindowFits(toI32(out.length), at, length)) {
      return -TLS_ALERT_INTERNAL_ERROR
    }
    let to: i32 = at
    for (let k: i32 = 0; k < toI32(content.length) && to >= 0 && to < toI32(out.length); k += 1) {
      out[to] = content[k]
      to += 1
    }
    this.contentType = type
    return length
  }
}
