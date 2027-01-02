/**
 * `nish/net/qpack` — QPACK, the field compression of HTTP/3, as RFC 9204
 * defines it for an endpoint whose decoder has a dynamic table of capacity 0
 * and whose encoder keeps one field in the peer's: the Appendix A static table,
 * the §4.1.1 prefixed integer up to 62 bits, the §4.1.2 string literal with an
 * N-bit prefix, the §4.5 field-line representations, and what the encoder and
 * decoder streams of §4.2 carry.
 *
 *     import { QpackDecoder, QpackEncoder, QPACK_OK } from "nish/net/qpack";
 *
 *     const name: u8[] = [58, 112, 97, 116, 104];   // ":path"
 *     const value: u8[] = [47];                     // "/"
 *
 *     const enc = new QpackEncoder();                     // one per connection
 *     const section: u8[] = [];
 *     enc.beginSection(section);
 *     enc.encodeField(section, name, 0, toI32(name.length), value, 0, toI32(value.length), false, true);
 *
 *     const dec = new QpackDecoder(16384);                // one per connection, reused
 *     if (dec.decode(section, 0, toI32(section.length)) === QPACK_OK) {
 *       // field i: dec.bytes[dec.nameStart[i], + dec.nameLength[i]), and the value alike
 *     }
 *
 * **The decoder has no dynamic table.** This endpoint advertises
 * SETTINGS_QPACK_MAX_TABLE_CAPACITY 0 (the default, §5), so a peer's encoder
 * may never insert, every field section it sends has a Required Insert Count
 * of 0, and nothing in it may name the dynamic table. That is what lets a stream be
 * decoded the moment its HEADERS frame is whole: there is nothing to block on
 * (§2.1.2) and nothing to acknowledge (§4.4.1).
 *
 * **The encoder inserts the server's `date` and nothing else.** A date is the
 * same 29 bytes on every response of a second, so a client that allows a table
 * (`allowCapacity`) is given each date once (`insertDate`), and a response then
 * names it with one byte in place of about 24. No field a program or a request
 * chose ever enters the table, so its hits and misses tell nobody anything
 * about another field (§7.1). A section names only a date the client has
 * already acknowledged, so no stream can block on it (§2.1.2), and every
 * section with no date from the table begins `00 00`. A client that allows no
 * table, or acknowledges nothing, gets the date as a literal.
 *
 * **What is refused.** `QpackDecoder.decode` answers QPACK_DECOMPRESSION_FAILED
 * for a section that ends inside a representation, an integer past 2^62 - 1 (or
 * padded past the nine continuation bytes such an integer needs), a non-zero
 * Required Insert Count (§4.5.1.1), a negative Base (§4.5.1.2), any reference
 * to the dynamic table, relative or post-Base (§2.2.3), a static index past 98,
 * and Huffman padding that is not EOS's prefix or an EOS inside a string.
 *
 *  `receiveEncoderStream` answers QPACK_ENCODER_STREAM_ERROR for a Set Dynamic
 *  Table Capacity above 0 (§4.3.1), any Insert (§3.2.2: every entry is larger
 *  than the table) and any Duplicate (§2.2.3: there is nothing to duplicate).
 *  The encoder's `receiveDecoderStream` answers QPACK_DECODER_STREAM_ERROR for a
 *  Section Acknowledgment of a stream with no section waiting for one (§4.4.1),
 *  an Insert Count Increment of 0 or past what was inserted (§4.4.3) and an
 *  integer past 2^62 - 1. Each of those is a connection error, so each is sticky: the same answer
 *  comes back from every later call without reading anything, and `reason` says
 *  which rule it was (`QPACK_REASON_*`).
 *
 * **What is accepted.** A Set Dynamic Table Capacity of 0 on the encoder
 * stream, and on the decoder stream any Stream Cancellation and the
 * acknowledgments of what the encoder did send, read a byte at a time so that
 * an instruction may be split across STREAM frames anywhere. The
 * only instruction this endpoint's decoder may want to send is a Stream
 * Cancellation on its own decoder stream, which §4.2 lets a decoder of capacity 0 omit; it is
 * `qpackPushStreamCancellation`. Opening the two streams (types
 * `QPACK_ENCODER_STREAM` and `QPACK_DECODER_STREAM`) and refusing a second one
 * of either are HTTP/3's.
 *
 * A field section larger than the decoder's limit — each field its name, its
 * value and 32 bytes, as SETTINGS_MAX_FIELD_SECTION_SIZE counts it (RFC 9114
 * §4.2.2) — answers `QPACK_SECTION_TOO_LARGE`, which is negative because it is
 * not one of the RFC's codes: no table depends on the section, so decoding
 * stops there, nothing is kept, and the next section decodes normally. HTTP/3
 * answers it with a 431, not by closing the connection.
 *
 * A window outside its buffer, passed to `decode`, `receiveEncoderStream`,
 * `encodeField` or `receiveDecoderStream`, answers `QPACK_BAD_WINDOW`: the
 * caller's mistake rather than the peer's, so nothing is read, nothing is
 * written, and nothing sticks.
 *
 * **Byte windows, and nothing allocated per section.** Names and values go in
 * as windows `(buf, off, len)` and come out as windows into the decoder's own
 * `bytes`, which holds every name and value of the last section back to back.
 * The decoder's arrays are emptied with `pop`, which keeps their storage, so a
 * connection's decoder stops allocating once it has seen its largest section
 * (WP34 N9). A window outside its buffer is the program's mistake and answers
 * `QPACK_BAD_WINDOW`.
 *
 * The Huffman code is RFC 7541 Appendix B's, which §4.1.2 uses unmodified, and
 * comes from `nish/net/hpack` rather than a copy. The integers are this
 * module's own because QPACK needs 62 bits and HPACK's stop at 31.
 *
 * Written from RFC 9204, not ported from another implementation. Private
 * names carry the `qpack` prefix because a `std/` module's private functions
 * share the importing program's flat symbol namespace (`docs/wp26-stdlib.md`
 * §3e).
 */
import {
  HPACK_OK,
  HpackHuffman,
  hpackHuffmanAppend,
  hpackHuffmanDecode,
  hpackHuffmanLength,
} from "nish/net/hpack"

/** A call that met nothing to refuse. */
export const QPACK_OK: i64 = 0

/**
 * A field section past the decoder's size limit. Not one of RFC 9204's codes
 * and not fatal: HTTP/3 answers the request with a 431.
 */
export const QPACK_SECTION_TOO_LARGE: i64 = -1

/**
 * A window outside its buffer: the caller's mistake, not the peer's. Negative because it is not
 * one of the RFC's codes; nothing was read, and it does not stick, so the next call with a good
 * window works.
 */
export const QPACK_BAD_WINDOW: i64 = -2

/** The decoder could not interpret a field section (§6). */
export const QPACK_DECOMPRESSION_FAILED: i64 = 0x0200

/** The decoder could not interpret an instruction on the encoder stream (§6). */
export const QPACK_ENCODER_STREAM_ERROR: i64 = 0x0201

/** The encoder could not interpret an instruction on the decoder stream (§6). */
export const QPACK_DECODER_STREAM_ERROR: i64 = 0x0202

/** The unidirectional stream type of an encoder stream (§4.2). */
export const QPACK_ENCODER_STREAM: i64 = 0x02

/** The unidirectional stream type of a decoder stream (§4.2). */
export const QPACK_DECODER_STREAM: i64 = 0x03

/** SETTINGS_QPACK_MAX_TABLE_CAPACITY's identifier (§5); this module's value is 0. */
export const QPACK_SETTINGS_MAX_TABLE_CAPACITY: i64 = 0x01

/** SETTINGS_QPACK_BLOCKED_STREAMS's identifier (§5); with no table nothing blocks, so 0. */
export const QPACK_SETTINGS_BLOCKED_STREAMS: i64 = 0x07

/** The number of entries in the static table, indexes 0 to 98 (Appendix A). */
export const QPACK_STATIC_LENGTH: i32 = 99

/** What a field costs a field section beyond its name and value (RFC 9114 §4.2.2). */
export const QPACK_FIELD_OVERHEAD: i32 = 32

/** Nothing refused yet. */
export const QPACK_REASON_NONE: i32 = 0

/** The bytes ended inside a representation, an integer or a string. */
export const QPACK_REASON_TRUNCATED: i32 = 1

/** An integer past 2^62 - 1, or padded past nine continuation bytes (§4.1.1). */
export const QPACK_REASON_INTEGER: i32 = 2

/** A field section whose Required Insert Count is not 0 (§4.5.1.1). */
export const QPACK_REASON_INSERT_COUNT: i32 = 3

/** A field section whose Base is negative (§4.5.1.2). */
export const QPACK_REASON_BASE: i32 = 4

/** A field line naming the dynamic table, by relative or post-Base index (§2.2.3). */
export const QPACK_REASON_DYNAMIC: i32 = 5

/** A static index past 98 (§3.1). */
export const QPACK_REASON_STATIC_INDEX: i32 = 6

/** Huffman padding that is not a prefix of EOS, or EOS inside a string (RFC 7541 §5.2). */
export const QPACK_REASON_HUFFMAN: i32 = 7

/** A Set Dynamic Table Capacity above 0 (§4.3.1). */
export const QPACK_REASON_CAPACITY: i32 = 8

/** An Insert with Name Reference or with Literal Name (§3.2.2, §4.3.2, §4.3.3). */
export const QPACK_REASON_INSERT: i32 = 9

/** A Duplicate (§4.3.4). */
export const QPACK_REASON_DUPLICATE: i32 = 10

/** A Section Acknowledgment (§4.4.1). */
export const QPACK_REASON_ACKNOWLEDGMENT: i32 = 11

/** An Insert Count Increment (§4.4.3). */
export const QPACK_REASON_INCREMENT: i32 = 12

/**
 * A `QpackDecoder` made with a negative `maxFieldSectionSize`, a limit no
 * section can be held to: every `decode` refuses with it, before reading.
 */
export const QPACK_REASON_LIMIT: i32 = 13

/**
 * Where the instruction counters stop. A peer may send a legal one-byte
 * instruction as often as it likes, and an `i32` that overflows panics, so a
 * count saturates here instead: it is for a caller's statistics, not a limit.
 */
const QPACK_COUNT_MAX: i32 = 2147483647

/** The static index of `date`, whose name an insert of the server's date refers to (Appendix A). */
const QPACK_STATIC_DATE: i32 = 6

/** How many bytes an HTTP date has in the form `HttpDate` writes, the only value `insertDate` takes. */
const QPACK_DATE_LENGTH: i32 = 29

/** How many dates one connection inserts at most: a new one comes each second, so no connection gets there. */
const QPACK_DATES_MAX: i64 = 1073741824

/** What one date costs the dynamic table: `date`, its value and the overhead of an entry (§3.2.1). */
const QPACK_DATE_ENTRY: i32 = 65

/**
 * The most dates the dynamic table holds at once. A date is dropped once every
 * section that named it is acknowledged, so a second lets this second's date
 * in while the last one's responses are still on their way, and a third covers
 * a client that is a second late with its acknowledgments.
 */
const QPACK_DATE_ROWS: i32 = 3

/**
 * How many sections that name the dynamic table may wait for their
 * acknowledgment, a power of two. A request stream has one place, by its
 * number, so that finding it takes one step whatever the client sends; a
 * response whose place is taken carries its date as a literal.
 */
const QPACK_SECTIONS: i32 = 128

/** A Section Acknowledgment's stream ID is being read (§4.4.1). */
const QPACK_READING_ACKNOWLEDGMENT: i32 = 1

/** A Stream Cancellation's stream ID is being read (§4.4.2). */
const QPACK_READING_CANCELLATION: i32 = 2

/** An Insert Count Increment is being read (§4.4.3). */
const QPACK_READING_INCREMENT: i32 = 3

/**
 * 2^62 - 1, the largest integer §4.1.1 requires. Spelled as a product, which
 * shows its derivation. It is `QUIC_MAX_VARINT`'s value, kept
 * here rather than imported so that QPACK does not pull in QUIC's packet
 * protection for one constant.
 */
const QPACK_MAX_INTEGER: i64 = 1073741824 * 4294967296 - 1

/** What `qpackReadInteger` answers for bytes that end inside the integer. */
const QPACK_INTEGER_TRUNCATED: i64 = -1

/** What `qpackReadInteger` answers for an integer past `QPACK_MAX_INTEGER`. */
const QPACK_INTEGER_OVERFLOW: i64 = -2

/** What `qpackReadString` answers for a string that would take the section past its limit. */
const QPACK_STRING_PAST_LIMIT: i32 = -1

/**
 * Appendix A's names, by index. A `switch` rather than a table because a
 * constant table holds numbers, not strings
 * ([LANGUAGE.md](../../docs/LANGUAGE.md#constant-tables)). Entries that
 * share a name share an arm.
 */
const qpackStaticName = (index: i32): string => {
  switch (index) {
    case 0:
      return ":authority"
    case 1:
      return ":path"
    case 2:
      return "age"
    case 3:
      return "content-disposition"
    case 4:
      return "content-length"
    case 5:
      return "cookie"
    case 6:
      return "date"
    case 7:
      return "etag"
    case 8:
      return "if-modified-since"
    case 9:
      return "if-none-match"
    case 10:
      return "last-modified"
    case 11:
      return "link"
    case 12:
      return "location"
    case 13:
      return "referer"
    case 14:
      return "set-cookie"
    case 15:
    case 16:
    case 17:
    case 18:
    case 19:
    case 20:
    case 21:
      return ":method"
    case 22:
    case 23:
      return ":scheme"
    case 24:
    case 25:
    case 26:
    case 27:
    case 28:
    case 63:
    case 64:
    case 65:
    case 66:
    case 67:
    case 68:
    case 69:
    case 70:
    case 71:
      return ":status"
    case 29:
    case 30:
      return "accept"
    case 31:
      return "accept-encoding"
    case 32:
      return "accept-ranges"
    case 33:
    case 34:
    case 75:
      return "access-control-allow-headers"
    case 35:
      return "access-control-allow-origin"
    case 36:
    case 37:
    case 38:
    case 39:
    case 40:
    case 41:
      return "cache-control"
    case 42:
    case 43:
      return "content-encoding"
    case 44:
    case 45:
    case 46:
    case 47:
    case 48:
    case 49:
    case 50:
    case 51:
    case 52:
    case 53:
    case 54:
      return "content-type"
    case 55:
      return "range"
    case 56:
    case 57:
    case 58:
      return "strict-transport-security"
    case 59:
    case 60:
      return "vary"
    case 61:
      return "x-content-type-options"
    case 62:
      return "x-xss-protection"
    case 72:
      return "accept-language"
    case 73:
    case 74:
      return "access-control-allow-credentials"
    case 76:
    case 77:
    case 78:
      return "access-control-allow-methods"
    case 79:
      return "access-control-expose-headers"
    case 80:
      return "access-control-request-headers"
    case 81:
    case 82:
      return "access-control-request-method"
    case 83:
      return "alt-svc"
    case 84:
      return "authorization"
    case 85:
      return "content-security-policy"
    case 86:
      return "early-data"
    case 87:
      return "expect-ct"
    case 88:
      return "forwarded"
    case 89:
      return "if-range"
    case 90:
      return "origin"
    case 91:
      return "purpose"
    case 92:
      return "server"
    case 93:
      return "timing-allow-origin"
    case 94:
      return "upgrade-insecure-requests"
    case 95:
      return "user-agent"
    case 96:
      return "x-forwarded-for"
    default:
      return "x-frame-options"
  }
}

/** Appendix A's values, by index; the entries with none answer the empty string. */
const qpackStaticValue = (index: i32): string => {
  switch (index) {
    case 1:
      return "/"
    case 2:
      return "0"
    case 4:
      return "0"
    case 15:
      return "CONNECT"
    case 16:
      return "DELETE"
    case 17:
      return "GET"
    case 18:
      return "HEAD"
    case 19:
      return "OPTIONS"
    case 20:
      return "POST"
    case 21:
      return "PUT"
    case 22:
      return "http"
    case 23:
      return "https"
    case 24:
      return "103"
    case 25:
      return "200"
    case 26:
      return "304"
    case 27:
      return "404"
    case 28:
      return "503"
    case 29:
      return "*/*"
    case 30:
      return "application/dns-message"
    case 31:
      return "gzip, deflate, br"
    case 32:
      return "bytes"
    case 33:
      return "cache-control"
    case 34:
      return "content-type"
    case 35:
      return "*"
    case 36:
      return "max-age=0"
    case 37:
      return "max-age=2592000"
    case 38:
      return "max-age=604800"
    case 39:
      return "no-cache"
    case 40:
      return "no-store"
    case 41:
      return "public, max-age=31536000"
    case 42:
      return "br"
    case 43:
      return "gzip"
    case 44:
      return "application/dns-message"
    case 45:
      return "application/javascript"
    case 46:
      return "application/json"
    case 47:
      return "application/x-www-form-urlencoded"
    case 48:
      return "image/gif"
    case 49:
      return "image/jpeg"
    case 50:
      return "image/png"
    case 51:
      return "text/css"
    case 52:
      return "text/html; charset=utf-8"
    case 53:
      return "text/plain"
    case 54:
      return "text/plain;charset=utf-8"
    case 55:
      return "bytes=0-"
    case 56:
      return "max-age=31536000"
    case 57:
      return "max-age=31536000; includesubdomains"
    case 58:
      return "max-age=31536000; includesubdomains; preload"
    case 59:
      return "accept-encoding"
    case 60:
      return "origin"
    case 61:
      return "nosniff"
    case 62:
      return "1; mode=block"
    case 63:
      return "100"
    case 64:
      return "204"
    case 65:
      return "206"
    case 66:
      return "302"
    case 67:
      return "400"
    case 68:
      return "403"
    case 69:
      return "421"
    case 70:
      return "425"
    case 71:
      return "500"
    case 73:
      return "FALSE"
    case 74:
      return "TRUE"
    case 75:
      return "*"
    case 76:
      return "get"
    case 77:
      return "get, post, options"
    case 78:
      return "options"
    case 79:
      return "content-length"
    case 80:
      return "content-type"
    case 81:
      return "get"
    case 82:
      return "post"
    case 83:
      return "clear"
    case 85:
      return "script-src 'none'; object-src 'none'; base-uri 'none'"
    case 86:
      return "1"
    case 91:
      return "prefetch"
    case 93:
      return "*"
    case 94:
      return "1"
    case 97:
      return "deny"
    case 98:
      return "sameorigin"
    default:
      return ""
  }
}

/**
 * The lowest index whose name in Appendix A has `n` bytes, by `n`, or -1. With
 * `QPACK_STATIC_NEXT` it lets `encodeLine` compare a name with the entries of
 * its own length only. Both repeat what `qpackStaticName` says, so the
 * `net_qpack` tests encode every entry and fail on one the two do not reach.
 */
const QPACK_STATIC_FIRST: readonly i32[] = [
  -1, -1, -1, 2, 6, 1, 5, 13, 12, 87, 0, -1, 44, 9, 4, 31, 42, 8, -1, 3, -1, -1, 61, 85, -1, 56, -1, 35, 33,
  79, 80, -1, 73,
]

/** The next index after this one whose name is as long, by index, or -1: always a higher index, so a walk ends. */
const QPACK_STATIC_NEXT: readonly i32[] = [
  14, 55, -1, 93, -1, 29, 7, 11, -1, 10, 32, 59, 89, 15, 86, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27,
  28, 63, 30, 90, 72, 36, 34, 75, -1, 37, 38, 39, 40, 41, 84, 43, 62, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54,
  -1, -1, 57, 58, 94, 60, -1, -1, -1, 64, 65, 66, 67, 68, 69, 70, 71, 83, 96, 74, -1, 76, 77, 78, -1, 81, -1,
  82, -1, 91, -1, -1, 95, 88, -1, -1, 92, -1, -1, -1, -1, -1, 97, 98, -1,
]

/** Whether `buf[off, off + len)` lies inside `buf`: anything else answers `QPACK_BAD_WINDOW`. */
const qpackWindowFits = (buf: u8[], off: i32, len: i32): boolean => {
  const size: i32 = toI32(buf.length)
  return off >= 0 && len >= 0 && off <= size && len <= size - off
}

/** Whether `buf[off, off + len)` spells `text`, which is ASCII. */
const qpackSameText = (buf: u8[], off: i32, len: i32, text: string): boolean => {
  if (len !== toI32(text.length)) {
    return false
  }
  // `i` counts the characters compared and `at` walks the buffer beside it, so neither is a sum.
  let i: i32 = 0
  for (let at: i32 = off; at >= 0 && at < toI32(buf.length) && i < len && i < toI32(text.length); at += 1) {
    if (toI32(buf[at]) !== toI32(text.charCodeAt(i))) {
      return false
    }
    i += 1
  }
  return i === len
}

/** Appends the bytes of `text`, which is ASCII. */
const qpackPushText = (out: u8[], text: string): void => {
  const n: i32 = toI32(text.length)
  for (let i: i32 = 0; i < n; i += 1) {
    out.push(toU8(text.charCodeAt(i)))
  }
}

/** Appends `src[off, off + len)` to `out`. */
const qpackPushBytes = (out: u8[], src: u8[], off: i32, len: i32): void => {
  let left: i32 = len
  for (let i: i32 = off; i >= 0 && left > 0 && i < toI32(src.length); i += 1) {
    out.push(src[i])
    left -= 1
  }
}

/**
 * Appends `value` as a §4.1.1 integer whose prefix is the low bits of the
 * first byte, `max` being the prefix with every bit set (63 for a 6-bit
 * prefix) and `flags` the bits above it. Every caller passes a literal
 * `max` and a value that is a count, an index or a checked stream ID, so
 * the integer is one §4.1.1 can carry; a `u64` cannot be negative.
 */
const qpackPushInteger = (out: u8[], flags: i32, max: i32, value: u64): void => {
  const prefix: u64 = toU64(max)
  if (value < prefix) {
    out.push(toU8(flags | toI32(value)))
    return
  }
  out.push(toU8(flags | max))
  let rest: u64 = value - prefix
  while (rest >= toU64(128)) {
    out.push(toU8(toI32(rest & toU64(127)) | 128))
    rest = rest >> toU64(7)
  }
  out.push(toU8(toI32(rest)))
}

/**
 * The bytes the string `src[off, off + len)` takes on the wire before its
 * length prefix: its Huffman length when `huffman` is true and that is
 * shorter, else `len`. The caller has checked the window.
 */
const qpackStringLength = (h: HpackHuffman, src: u8[], off: i32, len: i32, huffman: boolean): i32 => {
  // Never taken: `encodeLine` checked the window. Widened, so the sum of two
  // `i32`s cannot wrap.
  const stop: i64 = toI64(off) + toI64(len)
  if (!huffman || off < 0 || len < 0 || stop > toI64(src.length)) {
    return len
  }
  // At most the length, so the `i32` holds it exactly; `[off, end)` is the
  // window, spelled so the bounds prover reads it.
  const end: i32 = toI32(stop)
  if (off > end || end > toI32(src.length)) {
    return len
  }
  const coded: i32 = hpackHuffmanLength(h, src, off, end - off)
  return coded < len ? coded : len
}

/**
 * Appends `src[off, off + len)` as a §4.1.2 string literal: the Huffman
 * flag is the bit `huffmanBit`, the length an integer whose prefix is `max`
 * (every bit below the flag set), and `flags` the bits above.
 * `coded` is what `qpackStringLength` answered for the same window, read
 * before anything was written: the string is Huffman-coded when it is less
 * than `len`, and sent raw otherwise. It checks nothing and cannot panic, so
 * it may follow a push to an array the window shares.
 */
const qpackPushString = (
  h: HpackHuffman,
  out: u8[],
  flags: i32,
  huffmanBit: i32,
  max: i32,
  src: u8[],
  off: i32,
  len: i32,
  coded: i32
): void => {
  if (coded < len) {
    qpackPushInteger(out, flags | huffmanBit, max, toU64(coded))
    hpackHuffmanAppend(h, src, off, len, out)
    return
  }
  qpackPushInteger(out, flags, max, toU64(len))
  qpackPushBytes(out, src, off, len)
}

/**
 * Appends a Stream Cancellation for `streamId` (§4.4.2), the one instruction a
 * decoder of capacity 0 may send on its decoder stream, and may also omit.
 * A stream ID outside 0 to 2^62 - 1 panics.
 * @param out Where the instruction goes, appended after what it holds: one byte for a stream ID under 63,
 *   else one plus its continuation bytes.
 * @param streamId The ID of the request stream whose section the peer's encoder may forget, 0 to 2^62 - 1.
 */
export const qpackPushStreamCancellation = (out: u8[], streamId: i64): void => {
  if (streamId < 0 || streamId > QPACK_MAX_INTEGER) {
    panic(`qpackPushStreamCancellation: a stream ID of ${streamId}, outside 0 to 2^62 - 1`)
  }
  qpackPushInteger(out, 64, 63, toU64(streamId))
}

/** The byte at `d.at` of the section being decoded, or -1 when the section has none left there. */
const qpackPeekByte = (d: QpackDecoder, src: u8[]): i32 => {
  const at: i32 = d.at
  return at >= 0 && at < d.end && at < toI32(src.length) ? toI32(src[at]) : -1
}

/** Like `qpackPeekByte`, and moves `d.at` past the byte it answers. */
const qpackNextByte = (d: QpackDecoder, src: u8[]): i32 => {
  const at: i32 = d.at
  if (at < 0 || at >= d.end || at >= toI32(src.length)) {
    return -1
  }
  d.at = at + 1
  return toI32(src[at])
}

/** The `QPACK_REASON_*` for a negative `qpackReadInteger` answer. */
const qpackIntegerReason = (status: i64): i32 =>
  status === QPACK_INTEGER_TRUNCATED ? QPACK_REASON_TRUNCATED : QPACK_REASON_INTEGER

/**
 * Reads a §4.1.1 integer whose prefix is the low bits of the byte at `d.at`
 * that `max` (2^N - 1 for an N-bit prefix) covers, and answers it, or
 * `QPACK_INTEGER_TRUNCATED` or `QPACK_INTEGER_OVERFLOW`. Nine continuation
 * bytes carry 63 bits, so a tenth is refused even when its bits are zero.
 */
const qpackReadInteger = (d: QpackDecoder, src: u8[], max: i32): i64 => {
  const head: i32 = qpackNextByte(d, src)
  if (head < 0) {
    return QPACK_INTEGER_TRUNCATED
  }
  const first: i32 = head & max
  if (first < max) {
    return toI64(first)
  }
  // The continuation bytes' 7-bit groups never overlap, so they are gathered with `|`, and the
  // prefix's all-ones value, at most 255, is added once at the end; `spare` is what the integer
  // may still grow by before it passes `QPACK_MAX_INTEGER`.
  let rest: i64 = 0
  for (let shift: i32 = 0; shift <= 56; shift += 7) {
    const b: i32 = qpackNextByte(d, src)
    if (b < 0) {
      return QPACK_INTEGER_TRUNCATED
    }
    rest = rest | (toI64(b & 127) << toI64(shift))
    // Never taken: the ninth group, at shift 56, ends at bit 62, so `rest` stays positive, and
    // `spare` below refuses whatever passes the limit. The test tells the prover the sign.
    if (rest < 0) {
      return QPACK_INTEGER_OVERFLOW
    }
    const spare: i64 = QPACK_MAX_INTEGER - toI64(first) - rest
    if (spare < 0) {
      return QPACK_INTEGER_OVERFLOW
    }
    if ((b & 128) === 0) {
      return QPACK_MAX_INTEGER - spare
    }
  }
  return QPACK_INTEGER_OVERFLOW
}

/**
 * Whether the Huffman code in `src[off, off + len)` spells at most `room`
 * symbols, found by walking `h`'s canonical tables the way `hpackHuffmanDecode`
 * does but writing nothing, and stopping at the first symbol past `room`. An
 * EOS inside the string is counted as a symbol, so a string that fits never
 * decodes to more than `room` octets; whether it is well formed is the
 * decode's to say.
 */
const qpackHuffmanFits = (h: HpackHuffman, src: u8[], off: i32, len: i32, room: i64): boolean => {
  let code: i32 = 0
  let bits: i32 = 0
  let left: i64 = room
  const firstCode: i32[] = h.firstCode
  const countAt: i32[] = h.countAt
  let bytes: i32 = len
  for (let i: i32 = off; i >= 0 && bytes > 0 && i < toI32(src.length); i += 1) {
    bytes -= 1
    const byte: i32 = toI32(src[i])
    for (let k: i32 = 7; k >= 0; k -= 1) {
      // A code longer than the tables' longest matches nothing, however many bits follow, so the
      // symbols counted so far are all the string has.
      if (bits < 0 || bits >= toI32(firstCode.length) - 1) {
        return true
      }
      code = (code << 1) | ((byte >> k) & 1)
      bits += 1
      if (bits >= 5 && bits < toI32(firstCode.length) && bits < toI32(countAt.length)) {
        const at: i64 = toI64(code) - toI64(firstCode[bits])
        if (at >= 0 && at < toI64(countAt[bits])) {
          if (left <= 0) {
            return false
          }
          left -= toI64(1)
          code = 0
          bits = 0
        }
      }
    }
  }
  return true
}

/**
 * Reads a §4.1.2 string literal with a `prefixBits`-bit prefix at `d.at` and
 * appends its octets to `d.bytes`, answering a `QPACK_REASON_*`, `NONE` when
 * it read one, or `QPACK_STRING_PAST_LIMIT`. The length is checked against
 * what the section has left, and the octets against `d.room`, before anything
 * is appended: a Huffman string decodes to at most 8/5 of its length, and only
 * one that could pass the room is walked first, so `bytes` never grows past
 * the field-section limit however a peer spells its strings.
 */
const qpackReadString = (d: QpackDecoder, src: u8[], huffmanBit: i32, lengthMax: i32): i32 => {
  const head: i32 = qpackPeekByte(d, src)
  if (head < 0) {
    return QPACK_REASON_TRUNCATED
  }
  const huffman: boolean = (head & huffmanBit) !== 0
  const n: i64 = qpackReadInteger(d, src, lengthMax)
  if (n < 0) {
    return qpackIntegerReason(n)
  }
  const start: i32 = d.at
  if (n > toI64(d.end) - toI64(start)) {
    return QPACK_REASON_TRUNCATED
  }
  // At most `end - start`, so the `i32` holds it exactly.
  const length: i32 = toI32(n)
  // `decode` checked `[at, end)` inside `src`, so a string inside it is too: never taken.
  const stop: i64 = toI64(start) + toI64(length)
  if (start < 0 || length < 0 || stop > toI64(src.length)) {
    return QPACK_REASON_TRUNCATED
  }
  // At most the length, so the `i32` holds it exactly; `[start, end)` is the
  // string, spelled so the bounds prover reads it.
  const end: i32 = toI32(stop)
  if (start > end || end > toI32(src.length)) {
    return QPACK_REASON_TRUNCATED
  }
  d.at = end
  // `room` never passes the limit it starts at; one that did would be refused like a string past it.
  const room: i64 = d.room
  if (room < 0 || room > toI64(d.maxFieldSectionSize)) {
    return QPACK_STRING_PAST_LIMIT
  }
  // At most the `i32` limit, so the `i32` holds it exactly.
  const left: i32 = toI32(room)
  const most: i64 = huffman ? (toI64(length) * toI64(8)) / toI64(5) : toI64(length)
  if (most > toI64(left) && (!huffman || !qpackHuffmanFits(d.huffman, src, start, length, toI64(left)))) {
    return QPACK_STRING_PAST_LIMIT
  }
  const before: i32 = toI32(d.bytes.length)
  if (huffman) {
    // `qpackHuffmanFits` only reads `src`, so it still holds `[start, end)`: never taken.
    if (end > toI32(src.length)) {
      return QPACK_REASON_TRUNCATED
    }
    if (hpackHuffmanDecode(d.huffman, src, start, end - start, d.bytes) !== HPACK_OK) {
      return QPACK_REASON_HUFFMAN
    }
  } else {
    qpackPushBytes(d.bytes, src, start, length)
  }
  d.room = toI64(left) - (toI64(toI32(d.bytes.length)) - toI64(before))
  return QPACK_REASON_NONE
}

/**
 * One HTTP/3 connection's receiving side: the field sections the peer's
 * encoder sends on request streams, and the peer's encoder stream.
 *
 * `decode` answers a section's fields as windows into `bytes`: field `i`'s
 * name is `bytes[nameStart[i], + nameLength[i])`, its value likewise, and
 * `neverIndexed[i]` is its N bit, which an intermediary forwarding it must
 * keep (§4.5.4). All of them are replaced by every `decode`.
 */
export class QpackDecoder {
  /** @internal The Huffman decoder's tables, read by this module's `qpackReadString`; not for callers. */
  huffman: HpackHuffman
  /**
   * The connection error a call met, which every later call answers; `QPACK_OK` until then.
   * @internal Reset by `http3.ts`'s `restart`; callers read the answers `decode` and
   * `receiveEncoderStream` give.
   */
  failed: i64
  /**
   * Every name and value of the last section `decode` answered, back to back; emptied by every
   * `decode` call, including one that refuses, and valid until the next.
   */
  bytes: u8[]
  /** Where field `i`'s name starts in `bytes`, for `i` below `count`. */
  nameStart: i32[]
  /** How many bytes field `i`'s name has in `bytes`. */
  nameLength: i32[]
  /** Where field `i`'s value starts in `bytes`, for `i` below `count`. */
  valueStart: i32[]
  /** How many bytes field `i`'s value has in `bytes`. */
  valueLength: i32[]
  /**
   * Field `i`'s N bit (§4.5.4): true when the peer marked it never to be indexed; always false
   * for an Indexed Field Line, which has no such bit.
   */
  neverIndexed: boolean[]
  /** SETTINGS_MAX_FIELD_SECTION_SIZE as RFC 9114 §4.2.2 counts it. */
  maxFieldSectionSize: i32
  /**
   * Which rule the connection error broke, a `QPACK_REASON_*`; `QPACK_REASON_NONE` until a call
   * answers QPACK_DECOMPRESSION_FAILED or QPACK_ENCODER_STREAM_ERROR. Reset by `http3.ts`'s `restart`.
   */
  reason: i32
  /** How many Set Dynamic Table Capacity 0 instructions the encoder stream carried, saturating at 2^31 - 1. */
  capacityInstructions: i32
  /** How many fields the last `decode` answered. */
  count: i32
  /**
   * What the section being decoded may still add to `bytes` and its fields'
   * overhead before it is past `maxFieldSectionSize`: every append is checked
   * against it first, so a section past the limit never grows `bytes`.
   * @internal Read and lowered by this module's `qpackReadString`, which refuses a string once it
   *   is negative or past `maxFieldSectionSize`; not for callers.
   */
  room: i64
  /**
   * @internal Where the next read of the section being decoded starts; read and advanced by this
   * module's `qpackPeekByte`, `qpackNextByte` and `qpackReadString`.
   */
  at: i32
  /**
   * @internal Where the section being decoded ends; read by this module's `qpackPeekByte`, `qpackNextByte` and
   * `qpackReadString`.
   */
  end: i32

  /**
   * Makes a decoder with no fields, no connection error and no capacity instructions counted.
   * @param maxFieldSectionSize The largest field section `decode` accepts, as RFC 9114 §4.2.2
   *   counts it: each field's name and value in bytes plus 32. A negative limit is kept, and every
   *   `decode` answers QPACK_DECOMPRESSION_FAILED for it with `QPACK_REASON_LIMIT`.
   */
  constructor(maxFieldSectionSize: i32) {
    this.huffman = new HpackHuffman()
    this.maxFieldSectionSize = maxFieldSectionSize
    this.failed = QPACK_OK
    this.reason = QPACK_REASON_NONE
    this.capacityInstructions = 0
    this.bytes = []
    this.nameStart = []
    this.nameLength = []
    this.valueStart = []
    this.valueLength = []
    this.neverIndexed = []
    this.count = 0
    this.room = 0
    this.at = 0
    this.end = 0
  }

  /**
   * Decodes one whole field section, `section[off, off + len)`, and answers
   * `QPACK_OK`, `QPACK_SECTION_TOO_LARGE` or QPACK_DECOMPRESSION_FAILED; the
   * module comment lists what each means. A decoder whose encoder stream was
   * refused answers QPACK_ENCODER_STREAM_ERROR again instead, since the
   * connection is closing. Anything but `QPACK_OK` leaves no fields.
   * @param section The buffer holding the section; only read, and its names and values are
   *   copied into `bytes`, so it may be reused once the call returns.
   * @param off Where the section starts in `section`.
   * @param len How many bytes the section has.
   * @returns `QPACK_OK` with `count` fields; `QPACK_SECTION_TOO_LARGE`, which does not stick;
   *   `QPACK_BAD_WINDOW`, reading nothing, with no fields and not sticking, for a window outside `section`;
   *   QPACK_DECOMPRESSION_FAILED, which sticks; or, without reading anything, the
   *   QPACK_DECOMPRESSION_FAILED or QPACK_ENCODER_STREAM_ERROR an earlier call met.
   */
  decode(section: u8[], off: i32, len: i32): i64 {
    this.clear()
    // A window outside `section` is the caller's mistake, answered rather than read
    // short; spelled inline so the prover keeps `off + len <= section.length`.
    if (off < 0 || len < 0 || off > toI32(section.length) || len > toI32(section.length) - off) {
      return QPACK_BAD_WINDOW
    }
    if (this.failed !== QPACK_OK) {
      return this.failed
    }
    this.at = off
    // The window was checked against `section`, so its end is at most `section.length`.
    this.end = toI32(toI64(off) + toI64(len))
    const result: i64 = this.decodeLines(section)
    if (result !== QPACK_OK) {
      this.clear()
    }
    if (result === QPACK_DECOMPRESSION_FAILED) {
      this.failed = result
    }
    return result
  }

  /**
   * Reads the encoder stream's next bytes, `buf[off, off + len)`, and answers
   * `QPACK_OK` or QPACK_ENCODER_STREAM_ERROR (or, once a section was refused,
   * QPACK_DECOMPRESSION_FAILED again). At capacity 0 the one
   * instruction a peer may send is Set Dynamic Table Capacity 0, the single
   * byte `0x20`, so every other first byte is refused on sight: its top bits
   * already say which instruction it begins, and none of them can be valid.
   * @param buf The bytes the encoder stream carried; only read, nothing is kept.
   * @param off Where they start in `buf`.
   * @param len How many there are; zero is accepted, and a window outside `buf` answers
   *   `QPACK_BAD_WINDOW` without reading anything.
   * @returns `QPACK_OK` when every byte was a Set Dynamic Table Capacity 0; QPACK_ENCODER_STREAM_ERROR,
   *   which sticks, at the first byte that is not; or, without reading anything, the
   *   QPACK_DECOMPRESSION_FAILED or QPACK_ENCODER_STREAM_ERROR an earlier call met.
   */
  receiveEncoderStream(buf: u8[], off: i32, len: i32): i64 {
    // A window outside `buf` is the caller's mistake, answered rather than read
    // short; spelled inline so the prover keeps `off + len <= buf.length`.
    if (off < 0 || len < 0 || off > toI32(buf.length) || len > toI32(buf.length) - off) {
      return QPACK_BAD_WINDOW
    }
    if (this.failed !== QPACK_OK) {
      return this.failed
    }
    let left: i32 = len
    for (let i: i32 = off; i >= 0 && left > 0 && i < toI32(buf.length); i += 1) {
      left -= 1
      const b: i32 = toI32(buf[i])
      if (b === 32) {
        const seen: i32 = this.capacityInstructions
        if (seen < QPACK_COUNT_MAX) {
          this.capacityInstructions = seen + 1
        }
      } else {
        if ((b & 192) !== 0) {
          this.reason = QPACK_REASON_INSERT
        } else if ((b & 32) !== 0) {
          this.reason = QPACK_REASON_CAPACITY
        } else {
          this.reason = QPACK_REASON_DUPLICATE
        }
        this.failed = QPACK_ENCODER_STREAM_ERROR
        return this.failed
      }
    }
    return QPACK_OK
  }

  /** Empties the fields, keeping the arrays' storage for the next section. */
  private clear(): void {
    while (this.bytes.length > 0) {
      this.bytes.pop()
    }
    while (this.nameStart.length > 0) {
      this.nameStart.pop()
    }
    while (this.nameLength.length > 0) {
      this.nameLength.pop()
    }
    while (this.valueStart.length > 0) {
      this.valueStart.pop()
    }
    while (this.valueLength.length > 0) {
      this.valueLength.pop()
    }
    while (this.neverIndexed.length > 0) {
      this.neverIndexed.pop()
    }
    this.count = 0
  }

  /**
   * Takes `cost` from what the section has room for and answers true, or
   * answers false and takes nothing when the section would pass its limit.
   */
  private take(cost: i64): boolean {
    const room: i64 = this.room
    if (cost < 0 || room < 0 || cost > room) {
      return false
    }
    this.room = room - cost
    return true
  }

  /** The answer for a string read: `QPACK_OK`, past the limit, or the refusal `status` names. */
  private stringResult(status: i32): i64 {
    if (status === QPACK_STRING_PAST_LIMIT) {
      return QPACK_SECTION_TOO_LARGE
    }
    return status === QPACK_REASON_NONE ? QPACK_OK : this.refuse(status)
  }

  /** Records `reason` and answers QPACK_DECOMPRESSION_FAILED. */
  private refuse(reason: i32): i64 {
    this.reason = reason
    return QPACK_DECOMPRESSION_FAILED
  }

  /** The refusal for a negative `qpackReadInteger` answer. */
  private refuseInteger(status: i64): i64 {
    return this.refuse(qpackIntegerReason(status))
  }

  /** Records a field whose name and value end where `bytes` ends now. */
  private addField(nameStart: i32, valueStart: i32, neverIndexed: boolean): void {
    // Both starts and the end lie in `bytes`, from 0 to its length, so each difference fits an `i32`.
    this.nameStart.push(nameStart)
    this.nameLength.push(toI32(toI64(valueStart) - toI64(nameStart)))
    this.valueStart.push(valueStart)
    this.valueLength.push(toI32(toI64(toI32(this.bytes.length)) - toI64(valueStart)))
    this.neverIndexed.push(neverIndexed)
    this.count = toI32(this.nameStart.length)
  }

  /**
   * The body of `decode`: the prefix, then one pass over the field lines,
   * each told apart by its first byte's pattern (§4.5.2 to §4.5.6).
   */
  private decodeLines(src: u8[]): i64 {
    if (this.maxFieldSectionSize < 0) {
      return this.refuse(QPACK_REASON_LIMIT)
    }
    const insertCount: i64 = qpackReadInteger(this, src, 255)
    if (insertCount < 0) {
      return this.refuseInteger(insertCount)
    }
    if (insertCount !== toI64(0)) {
      return this.refuse(QPACK_REASON_INSERT_COUNT)
    }
    const sign: i32 = qpackPeekByte(this, src)
    if (sign < 0) {
      return this.refuse(QPACK_REASON_TRUNCATED)
    }
    // With a Required Insert Count of 0, a Sign bit of 1 makes the Base
    // 0 - Delta Base - 1, which is negative whatever Delta Base is. A Base of
    // 0 or more is accepted at any value, since nothing may use it (§4.5.1.2).
    const negative: boolean = (sign & 128) !== 0
    const deltaBase: i64 = qpackReadInteger(this, src, 127)
    if (deltaBase < 0) {
      return this.refuseInteger(deltaBase)
    }
    if (negative) {
      return this.refuse(QPACK_REASON_BASE)
    }
    this.room = toI64(this.maxFieldSectionSize)
    for (let b: i32 = qpackPeekByte(this, src); b >= 0; b = qpackPeekByte(this, src)) {
      let neverIndexed: boolean = false
      const nameStart: i32 = toI32(this.bytes.length)
      // Where the value starts once it is in `bytes`; -1 while it is still to
      // be read as a string literal, which every form but the indexed one has.
      let valueStart: i32 = -1
      if ((b & 128) !== 0) {
        // Indexed Field Line (§4.5.2): `1 T index(6+)`.
        if ((b & 64) === 0) {
          return this.refuse(QPACK_REASON_DYNAMIC)
        }
        const index: i64 = qpackReadInteger(this, src, 63)
        if (index < 0) {
          return this.refuseInteger(index)
        }
        if (index >= toI64(QPACK_STATIC_LENGTH)) {
          return this.refuse(QPACK_REASON_STATIC_INDEX)
        }
        const name: string = qpackStaticName(toI32(index))
        const value: string = qpackStaticValue(toI32(index))
        if (
          !this.take(toI64(QPACK_FIELD_OVERHEAD) + toI64(toI32(name.length)) + toI64(toI32(value.length)))
        ) {
          return QPACK_SECTION_TOO_LARGE
        }
        qpackPushText(this.bytes, name)
        valueStart = toI32(this.bytes.length)
        qpackPushText(this.bytes, value)
      } else if ((b & 64) !== 0) {
        // Literal Field Line with Name Reference (§4.5.4): `01 N T index(4+)`.
        if ((b & 16) === 0) {
          return this.refuse(QPACK_REASON_DYNAMIC)
        }
        neverIndexed = (b & 32) !== 0
        const index: i64 = qpackReadInteger(this, src, 15)
        if (index < 0) {
          return this.refuseInteger(index)
        }
        if (index >= toI64(QPACK_STATIC_LENGTH)) {
          return this.refuse(QPACK_REASON_STATIC_INDEX)
        }
        const name: string = qpackStaticName(toI32(index))
        if (!this.take(toI64(QPACK_FIELD_OVERHEAD) + toI64(toI32(name.length)))) {
          return QPACK_SECTION_TOO_LARGE
        }
        qpackPushText(this.bytes, name)
      } else if ((b & 32) !== 0) {
        // Literal Field Line with Literal Name (§4.5.6): `001 N H length(3+)`.
        neverIndexed = (b & 16) !== 0
        if (!this.take(toI64(QPACK_FIELD_OVERHEAD))) {
          return QPACK_SECTION_TOO_LARGE
        }
        const name: i64 = this.stringResult(qpackReadString(this, src, 8, 7))
        if (name !== QPACK_OK) {
          return name
        }
      } else {
        // `0001` is an Indexed Field Line with Post-Base Index (§4.5.3) and
        // `0000` a Literal Field Line with Post-Base Name Reference (§4.5.5):
        // both name the dynamic table.
        return this.refuse(QPACK_REASON_DYNAMIC)
      }
      if (valueStart < 0) {
        valueStart = toI32(this.bytes.length)
        const value: i64 = this.stringResult(qpackReadString(this, src, 128, 127))
        if (value !== QPACK_OK) {
          return value
        }
      }
      this.addField(nameStart, valueStart, neverIndexed)
    }
    return QPACK_OK
  }
}

/**
 * One HTTP/3 connection's sending side: field sections that reference the
 * static table and, for the server's date, a dynamic table of at most
 * `QPACK_DATE_ROWS` dates; and the peer's decoder stream, which says which of
 * those dates it holds and which sections still need them.
 *
 * The table stays off until `allowCapacity` is told the peer allows one. Its
 * bookkeeping is a fixed size, set when the encoder is made.
 */
export class QpackEncoder {
  private huffman: HpackHuffman
  /**
   * The connection error the decoder stream met, which every later call answers; `QPACK_OK` until then.
   * @internal Callers read the answers `receiveDecoderStream` gives.
   */
  failed: i64
  /**
   * Which rule the decoder stream broke, a `QPACK_REASON_*`; `QPACK_REASON_NONE` until
   * `receiveDecoderStream` answers QPACK_DECODER_STREAM_ERROR.
   */
  reason: i32
  /** How many Stream Cancellations the decoder stream carried, saturating at 2^31 - 1. */
  cancellations: i32
  /** The stream ID the last Stream Cancellation named; -1 until one arrives. */
  lastCancelled: i64
  /** The integer of a decoder stream instruction still being read. */
  private pendingId: i64
  /** The shift of the next byte of that integer; -1 between instructions. */
  private pendingShift: i32
  /** Which instruction it belongs to, a `QPACK_READING_*`. */
  private reading: i32
  /** How many dates the dynamic table holds; 0 while the peer allows no table. */
  private rows: i32
  /** Whether `latest` has a date. */
  private met: boolean
  /** Whether `latest` is the newest entry of the table. */
  private held: boolean
  /** Twice the most entries the peer's table could hold, which §4.5.1.1 wraps an insert count by. */
  private wrap: i64
  /** How many dates were inserted, ever: the Insert Count (§2.1.1). */
  private inserted: i64
  /** How many of them the peer said it holds: the Known Received Count (§2.1.4). */
  private known: i64
  /** The last date `wantsDate` met. */
  private latest: u8[]
  /** For each row of the table, how many sections waiting for their acknowledgment name it. */
  private uses: i32[]
  /** For each place, the stream whose section waits for its acknowledgment; -1 for none. */
  private waiting: i64[]
  /** For each place, the row that section names. */
  private waitingRow: u8[]

  /** Makes an encoder whose decoder stream has carried nothing yet. */
  constructor() {
    this.huffman = new HpackHuffman()
    this.failed = QPACK_OK
    this.reason = QPACK_REASON_NONE
    this.cancellations = 0
    this.lastCancelled = -1
    this.pendingId = 0
    this.pendingShift = -1
    this.reading = QPACK_READING_CANCELLATION
    this.rows = 0
    this.wrap = 0
    this.inserted = 0
    this.known = 0
    this.latest = new Array<u8>(QPACK_DATE_LENGTH)
    this.met = false
    this.held = false
    this.uses = new Array<i32>(QPACK_DATE_ROWS)
    this.waiting = new Array<i64>(QPACK_SECTIONS)
    this.waitingRow = new Array<u8>(QPACK_SECTIONS)
    this.waiting.fill(toI64(-1))
  }

  /**
   * Puts the encoder back as the constructor left it, for a connection's next
   * peer. It allocates nothing.
   */
  reset(): void {
    this.failed = QPACK_OK
    this.reason = QPACK_REASON_NONE
    this.cancellations = 0
    this.lastCancelled = -1
    this.pendingId = 0
    this.pendingShift = -1
    this.rows = 0
    this.wrap = 0
    this.inserted = 0
    this.known = 0
    this.met = false
    this.held = false
    this.uses.fill(toI32(0))
    this.waiting.fill(toI64(-1))
  }

  /**
   * Turns the dynamic table on, as large as the peer's
   * SETTINGS_QPACK_MAX_TABLE_CAPACITY allows up to `QPACK_DATE_ROWS` dates. A
   * capacity too small for one date leaves it off. Call it once, when the
   * peer's SETTINGS arrive.
   * @param capacity The peer's setting, 0 when it sent none.
   */
  allowCapacity(capacity: i64): void {
    // HTTP/3 reads a setting as 0 to 2^62 - 1, so neither bound of `capacity` ever returns.
    if (this.rows > 0 || capacity < 0 || capacity > QPACK_MAX_INTEGER) {
      return
    }
    const entry: i64 = toI64(QPACK_DATE_ENTRY)
    const overhead: i64 = toI64(QPACK_FIELD_OVERHEAD)
    const fits: i64 = capacity / entry
    this.rows = fits < toI64(QPACK_DATE_ROWS) ? toI32(fits) : QPACK_DATE_ROWS
    this.wrap = (capacity / overhead) << toI64(1)
  }

  /**
   * Whether `insertDate` should be called with `date` now: the table is on,
   * lacks it, and has room for it once the entry it would drop is no longer
   * named by any section the peer has yet to acknowledge (§2.1.1).
   *
   * It answers false the first time it meets a date. An insert costs as much
   * as a literal, so it pays only from the second response of a second.
   * @param date The date the next response carries; only read, and copied when it is new.
   * @returns Whether to insert it.
   */
  wantsDate(date: u8[]): boolean {
    const rows: i32 = this.rows
    if (rows <= 0 || toI32(date.length) !== QPACK_DATE_LENGTH) {
      return false
    }
    if (!this.isLatest(date)) {
      const latest: u8[] = this.latest
      for (let i: i32 = 0; i < toI32(date.length) && i < toI32(latest.length); i += 1) {
        latest[i] = date[i]
      }
      this.met = true
      this.held = false
      return false
    }
    if (this.held) {
      return false
    }
    const { inserted, known } = this
    // The peer never knows of more dates than were inserted (`instruct`): never taken.
    if (known < 0 || inserted < known) {
      return false
    }
    const row: i32 = this.rowOf(inserted)
    return inserted - known < toI64(rows) && row >= 0 && row < toI32(this.uses.length) && this.uses[row] === 0
  }

  /**
   * Appends to `out` the encoder stream instructions that put the date
   * `wantsDate` last met into the peer's table: an Insert with Name Reference
   * (§4.3.2), after the Set Dynamic Table Capacity the first one needs
   * (§4.3.1). They are at most 34 bytes and must all reach the encoder stream.
   * Call it only when `wantsDate` answered true.
   * @param out The buffer to append them to.
   */
  insertDate(out: u8[]): void {
    const { inserted, rows } = this
    // `wantsDate` answered true, so the table has rows, and dates come one a second: never taken.
    if (rows <= 0 || rows > QPACK_DATE_ROWS || inserted < 0 || inserted >= QPACK_DATES_MAX) {
      return
    }
    if (inserted === 0) {
      qpackPushInteger(out, 32, 31, toU64(rows * QPACK_DATE_ENTRY))
    }
    const zero: i32 = 0
    const coded: i32 = qpackStringLength(this.huffman, this.latest, zero, QPACK_DATE_LENGTH, true)
    // `1 T index(6+)`, with T set for the static table.
    qpackPushInteger(out, 192, 63, toU64(QPACK_STATIC_DATE))
    qpackPushString(this.huffman, out, 0, 128, 127, this.latest, zero, QPACK_DATE_LENGTH, coded)
    this.inserted = inserted + 1
    this.held = true
  }

  /**
   * Whether the section for `streamId` can name `date` in the table: it is
   * the newest entry, the peer acknowledged it, and the stream's place among
   * the sections waiting for an acknowledgment is free.
   * @param date The date the response carries; only read.
   * @param streamId The request stream the section goes to.
   * @returns Whether to write the section with `beginDatedSection` and `encodeHeldDate`.
   */
  holdsDate(date: u8[], streamId: i64): boolean {
    if (!this.held || this.known !== this.inserted || !this.isLatest(date)) {
      return false
    }
    const place: i32 = this.placeOf(streamId)
    return place >= 0 && place < toI32(this.waiting.length) && this.waiting[place] < 0
  }

  /**
   * Appends the prefix of a section that names the table's newest date
   * (§4.5.1): the Required Insert Count that date needs, and a Base equal to
   * it. Call it, in place of `beginSection`, only when `holdsDate` answered true.
   * @param out The buffer the section is being written to.
   */
  beginDatedSection(out: u8[]): void {
    const { wrap, inserted } = this
    // `holdsDate` answered true, so the table is on and has a date: never taken.
    if (wrap <= 0 || inserted < 0) {
      return
    }
    // `insertDate` keeps `inserted` below `QPACK_DATES_MAX`, and so the count: the `u64` sum is exact.
    qpackPushInteger(out, 0, 255, toU64(inserted % wrap) + toU64(1))
    out.push(0)
  }

  /**
   * Appends the date to a section `beginDatedSection` began: an Indexed Field
   * Line of the dynamic table's newest entry (§4.5.2), one byte.
   * @param out The buffer the section is being written to.
   */
  encodeHeldDate(out: u8[]): void {
    out.push(128)
  }

  /**
   * Records that a section `beginDatedSection` began was sent on `streamId`,
   * which keeps the date it names in the table until the peer acknowledges it.
   * @param streamId The request stream, as `holdsDate` was given it.
   */
  sentDatedSection(streamId: i64): void {
    const place: i32 = this.placeOf(streamId)
    const inserted: i64 = this.inserted
    const row: i32 = inserted > 0 ? this.rowOf(inserted - 1) : -1
    // A place holds one section, so a row's uses never pass `QPACK_SECTIONS`.
    if (
      place >= 0 &&
      place < toI32(this.waiting.length) &&
      place < toI32(this.waitingRow.length) &&
      row >= 0 &&
      row < toI32(this.uses.length)
    ) {
      const uses: i32 = this.uses[row]
      if (uses >= 0 && uses < QPACK_SECTIONS) {
        this.waiting[place] = streamId
        this.waitingRow[place] = toU8(row)
        this.uses[row] = uses + 1
      }
    }
  }

  /** Whether `date` is the last one `wantsDate` met. */
  private isLatest(date: u8[]): boolean {
    const latest: u8[] = this.latest
    if (!this.met || toI32(date.length) !== toI32(latest.length)) {
      return false
    }
    // Backwards: two dates of one connection differ in their seconds first.
    for (
      let i: i32 = toI32(date.length) - 1;
      i >= 0 && i < toI32(latest.length) && i < toI32(date.length);
      i -= 1
    ) {
      if (date[i] !== latest[i]) {
        return false
      }
    }
    return true
  }

  /** The row that holds the date inserted after `count` others; -1 while the table is off. */
  private rowOf(count: i64): i32 {
    const rows: i64 = toI64(this.rows)
    return rows > 0 && count >= 0 ? toI32(count % rows) : -1
  }

  /** Request stream `streamId`'s place among the waiting sections. */
  private placeOf(streamId: i64): i32 {
    const sections: i64 = toI64(QPACK_SECTIONS)
    return streamId >= 0 ? toI32((streamId / 4) % sections) : -1
  }

  /** Frees the section `streamId` waits with, and answers whether it had one. */
  private release(streamId: i64): boolean {
    const place: i32 = this.placeOf(streamId)
    if (
      place < 0 ||
      place >= toI32(this.waiting.length) ||
      place >= toI32(this.waitingRow.length) ||
      this.waiting[place] !== streamId
    ) {
      return false
    }
    this.waiting[place] = -1
    const row: i32 = toI32(this.waitingRow[place])
    if (row < toI32(this.uses.length)) {
      const uses: i32 = this.uses[row]
      if (uses > 0) {
        this.uses[row] = uses - 1
      }
    }
    return true
  }

  /**
   * Appends the prefix of a field section that names the static table alone: a
   * Required Insert Count of 0 and a Base of 0, the bytes `00 00`.
   * @param out The buffer the section is being written to; the two bytes go after what it holds.
   */
  beginSection(out: u8[]): void {
    out.push(0)
    out.push(0)
  }

  /**
   * Appends one field line, `name[nameOff, + nameLen)` and
   * `value[valueOff, + valueLen)`, to the section in `out`. A field the static
   * table holds whole is one Indexed Field Line; otherwise it is a literal,
   * with its name by static index when the table has the name, the lowest
   * index first, and each of its strings Huffman-coded when `huffman` is
   * true and the code is the shorter spelling.
   *
   * A field marked `neverIndexed` is always a literal with the N bit set, even
   * when the static table holds it, so that an intermediary re-encoding it
   * keeps it out of every dynamic table downstream (§4.5.4, §7.1.3).
   *
   * A window outside its buffer answers `QPACK_BAD_WINDOW` and writes nothing.
   * @param out The buffer the section is being written to; the field line goes after what it holds.
   * @param name The buffer holding the name; only read. It matches a static entry only byte for
   *   byte, so it should already be lowercase (RFC 9114 §4.2).
   * @param nameOff Where the name starts in `name`.
   * @param nameLen How many bytes the name has.
   * @param value The buffer holding the value; only read.
   * @param valueOff Where the value starts in `value`.
   * @param valueLen How many bytes the value has.
   * @param neverIndexed Whether to send the field as a literal with the N bit set.
   * @param huffman Whether a string may be Huffman-coded; it is only when that is shorter.
   * @returns `QPACK_OK` once the field line is in `out`, or `QPACK_BAD_WINDOW`, with nothing
   *   written, for a name or value window outside its buffer.
   */
  encodeField(
    out: u8[],
    name: u8[],
    nameOff: i32,
    nameLen: i32,
    value: u8[],
    valueOff: i32,
    valueLen: i32,
    neverIndexed: boolean,
    huffman: boolean
  ): i64 {
    if (!qpackWindowFits(name, nameOff, nameLen) || !qpackWindowFits(value, valueOff, valueLen)) {
      return QPACK_BAD_WINDOW
    }
    this.encodeLine(out, name, nameOff, nameLen, value, valueOff, valueLen, neverIndexed, huffman)
    return QPACK_OK
  }

  /**
   * `encodeField` for a field whose name and value are each a whole array,
   * which has no window to check and so cannot answer `QPACK_BAD_WINDOW`.
   * @param out The buffer the section is being written to; the field line goes after what it holds.
   * @param name The name, all of it; only read, and lowercase to match a static entry.
   * @param value The value, all of it; only read.
   * @param neverIndexed Whether to send the field as a literal with the N bit set.
   * @param huffman Whether a string may be Huffman-coded; it is only when that is shorter.
   */
  encodeWholeField(out: u8[], name: u8[], value: u8[], neverIndexed: boolean, huffman: boolean): void {
    const zero: i32 = 0
    this.encodeLine(
      out,
      name,
      zero,
      toI32(name.length),
      value,
      zero,
      toI32(value.length),
      neverIndexed,
      huffman
    )
  }

  /** The field line `encodeField` appends, for windows the caller has checked. */
  private encodeLine(
    out: u8[],
    name: u8[],
    nameOff: i32,
    nameLen: i32,
    value: u8[],
    valueOff: i32,
    valueLen: i32,
    neverIndexed: boolean,
    huffman: boolean
  ): void {
    let nameIndex: i32 = -1
    // Rising indexes, and every one whose name could match: what a walk of the whole table finds.
    // 33 is the first table's length, spelled out for the bounds prover.
    let i: i32 = -1
    if (nameLen >= 0 && nameLen < 33) {
      i = QPACK_STATIC_FIRST[nameLen]
    }
    while (i >= 0 && i < QPACK_STATIC_LENGTH) {
      if (qpackSameText(name, nameOff, nameLen, qpackStaticName(i))) {
        if (!neverIndexed && qpackSameText(value, valueOff, valueLen, qpackStaticValue(i))) {
          qpackPushInteger(out, 192, 63, toU64(i))
          return
        }
        if (nameIndex < 0) {
          nameIndex = i
        }
        if (neverIndexed) {
          // A never-indexed field is a literal whatever the table holds, so
          // the lowest index with its name is all there is to find.
          break
        }
      }
      i = QPACK_STATIC_NEXT[i]
    }
    // Never taken: `encodeField` checked both windows and `encodeWholeField`
    // passes whole arrays. Checked here, before the first byte goes out, so
    // a window outside its array writes no part of the field.
    if (!qpackWindowFits(name, nameOff, nameLen) || !qpackWindowFits(value, valueOff, valueLen)) {
      return
    }
    // Both lengths are read now: `out` may be `name` or `value`, and once a
    // byte is pushed the window facts no longer hold for the bounds prover.
    const nameCoded: i32 =
      nameIndex >= 0 ? 0 : qpackStringLength(this.huffman, name, nameOff, nameLen, huffman)
    const valueCoded: i32 = qpackStringLength(this.huffman, value, valueOff, valueLen, huffman)
    // `01 N 1` for a static name reference, `001 N` for a literal name.
    if (nameIndex >= 0) {
      qpackPushInteger(out, neverIndexed ? 112 : 80, 15, toU64(nameIndex))
    } else {
      qpackPushString(this.huffman, out, neverIndexed ? 48 : 32, 8, 7, name, nameOff, nameLen, nameCoded)
    }
    qpackPushString(this.huffman, out, 0, 128, 127, value, valueOff, valueLen, valueCoded)
  }

  /**
   * Reads the decoder stream's next bytes, `buf[off, off + len)`, and answers
   * `QPACK_OK` or QPACK_DECODER_STREAM_ERROR. A Stream Cancellation is
   * accepted and counted; a Section Acknowledgment must name a stream with a
   * section waiting for it, and an Insert Count Increment must count dates that
   * were inserted. An instruction's integer is read across calls when the bytes
   * split it. Until the first insert, the last two are refused on their first
   * byte: there is nothing they could acknowledge.
   * @param buf The bytes the decoder stream carried; only read, nothing is kept.
   * @param off Where they start in `buf`.
   * @param len How many there are; zero is accepted, and a window outside `buf` answers
   *   `QPACK_BAD_WINDOW` without reading anything.
   * @returns `QPACK_OK` when every byte belonged to an instruction accepted above, finished or not;
   *   QPACK_DECODER_STREAM_ERROR, which sticks, for an acknowledgment of nothing sent, an
   *   integer past 2^62 - 1, or one whose encoding runs past ten bytes; or that same error
   *   again, without reading anything, once an earlier call met it.
   */
  receiveDecoderStream(buf: u8[], off: i32, len: i32): i64 {
    // A window outside `buf` is the caller's mistake, answered rather than read
    // short; spelled inline so the prover keeps `off + len <= buf.length`.
    if (off < 0 || len < 0 || off > toI32(buf.length) || len > toI32(buf.length) - off) {
      return QPACK_BAD_WINDOW
    }
    if (this.failed !== QPACK_OK) {
      return this.failed
    }
    let left: i32 = len
    for (let i: i32 = off; i >= 0 && left > 0 && i < toI32(buf.length); i += 1) {
      left -= 1
      const b: i32 = toI32(buf[i])
      if (this.pendingShift < 0) {
        let max: i32 = 63
        if ((b & 128) !== 0) {
          max = 127
          this.reading = QPACK_READING_ACKNOWLEDGMENT
        } else {
          this.reading = (b & 64) !== 0 ? QPACK_READING_CANCELLATION : QPACK_READING_INCREMENT
        }
        if (this.inserted === 0 && this.reading !== QPACK_READING_CANCELLATION) {
          return this.refuse(
            this.reading === QPACK_READING_ACKNOWLEDGMENT
              ? QPACK_REASON_ACKNOWLEDGMENT
              : QPACK_REASON_INCREMENT
          )
        }
        if ((b & max) < max) {
          const status: i64 = this.instruct(toI64(b & max))
          if (status !== QPACK_OK) {
            return status
          }
        } else {
          this.pendingId = toI64(max)
          this.pendingShift = 0
        }
      } else {
        const shift: i32 = this.pendingShift
        const id: i64 = this.pendingId
        // `spare` is how far the ID may still grow before it passes `QPACK_MAX_INTEGER`; the
        // ID read so far never does, so a negative one is refused, and so is a tenth group.
        const spare: i64 = id < 0 ? -1 : QPACK_MAX_INTEGER - id
        if (shift > 56 || spare < 0) {
          return this.refuse(QPACK_REASON_INTEGER)
        }
        // At most shift 56, a group ends at bit 62, so `grown` is never negative; the test
        // tells the prover the sign.
        const grown: i64 = toI64(b & 127) << toI64(shift)
        const room: i64 = grown < 0 ? -1 : spare - grown
        if (room < 0) {
          return this.refuse(QPACK_REASON_INTEGER)
        }
        this.pendingId = QPACK_MAX_INTEGER - room
        if ((b & 128) === 0) {
          this.pendingShift = -1
          const status: i64 = this.instruct(this.pendingId)
          if (status !== QPACK_OK) {
            return status
          }
        } else {
          this.pendingShift = shift + 7
        }
      }
    }
    return QPACK_OK
  }

  /** Acts on the instruction being read, whose integer is `value`: `QPACK_OK`, or the status that refuses it. */
  private instruct(value: i64): i64 {
    if (this.reading === QPACK_READING_ACKNOWLEDGMENT) {
      return this.release(value) ? QPACK_OK : this.refuse(QPACK_REASON_ACKNOWLEDGMENT)
    }
    if (this.reading === QPACK_READING_INCREMENT) {
      const { inserted, known } = this
      // `known` never passes `inserted`, so only the test of `value` refuses here.
      if (value <= 0 || known < 0 || inserted < 0 || inserted < known) {
        return this.refuse(QPACK_REASON_INCREMENT)
      }
      // How many dates the peer still lacks, before this increment and after it.
      const room: i64 = inserted - known
      const left: i64 = room < 0 ? -1 : room - value
      if (left < 0) {
        return this.refuse(QPACK_REASON_INCREMENT)
      }
      this.known = inserted - left
      return QPACK_OK
    }
    this.cancelled(value)
    return QPACK_OK
  }

  /**
   * Counts a Stream Cancellation for `streamId`, whose section the peer will
   * not decode, so the date it names is no longer needed for it (§2.2.2.2).
   */
  private cancelled(streamId: i64): void {
    this.release(streamId)
    const seen: i32 = this.cancellations
    if (seen < QPACK_COUNT_MAX) {
      this.cancellations = seen + 1
    }
    this.lastCancelled = streamId
  }

  /** Records `reason` and answers QPACK_DECODER_STREAM_ERROR, which sticks. */
  private refuse(reason: i32): i64 {
    this.reason = reason
    this.failed = QPACK_DECODER_STREAM_ERROR
    return this.failed
  }
}
