/**
 * `nish/net/hpack` — HPACK, the header compression of HTTP/2, as RFC 7541
 * defines it: the §5.1 integer with an N-bit prefix, the §5.2 string literal
 * with Appendix B's Huffman code, the Appendix A static table, the §2.3.2
 * dynamic table with its §4 size accounting and eviction, and the four §6
 * representations.
 *
 * It is sans-IO, like every lane of WP34 §5 below the sockets: a header block
 * goes in as bytes and comes out as fields, and fields go in and come out as
 * bytes. Framing the block (HEADERS and CONTINUATION) is HTTP/2's job, not this
 * module's, so a block handed to `HpackDecoder.decode` is already whole.
 *
 *     import { HpackDecoder, HpackEncoder, HPACK_INDEX_INCREMENTAL, HPACK_OK } from "nish/net/hpack";
 *
 *     const name: u8[] = [58, 112, 97, 116, 104];   // ":path"
 *     const value: u8[] = [47];                     // "/"
 *
 *     const enc = new HpackEncoder(4096);
 *     const block: u8[] = [];
 *     enc.encodeField(block, name, value, HPACK_INDEX_INCREMENTAL, true);
 *
 *     const dec = new HpackDecoder(4096, 65536);
 *     if (dec.decode(block, 0, toI32(block.length)) === HPACK_OK) {
 *       // dec.names[i], dec.values[i], dec.neverIndexed[i], until the next decode
 *     }
 *
 * Names and values are octets (`u8[]`), not strings, because a field value is
 * an octet sequence (RFC 9113 §8.2.1) and HPACK neither knows nor checks what
 * it spells. Checking a name or value is HTTP/2's job, one layer up.
 *
 * **The decoder refuses** a block that would leave its table out of step with
 * the peer's, and it answers a negative `HPACK_ERR_*` code: a block that ends
 * inside a representation, an integer past 2^31 - 1 (or one padded past the
 * five continuation bytes such an integer needs), an index of zero or past the
 * end of the tables, Huffman padding longer than seven bits or not all ones,
 * the EOS symbol inside a string, a table size update above the SETTINGS limit
 * or after the block's first field, and a block that does not begin with the
 * update a lowered limit requires (§4.2).
 *
 *  Each of those is HTTP/2's COMPRESSION_ERROR, which closes the connection, so
 *  the code is sticky: every later `decode` answers it again without reading
 *  anything. So is `HPACK_ERR_COPY_BUDGET`, a block that would make the table
 *  copy more than `HPACK_COPY_FACTOR` times the larger of its size and the
 *  block's length, and more than the decoder's `copyFloor`, which HTTP/2
 *  answers with ENHANCE_YOUR_CALM.
 *
 * A header list larger than the caller's limit is not one of them. The block
 * is still decoded to its end, so that the table stays in step with the
 * encoder's (RFC 9113 §10.5.1 requires it unless the connection closes), but
 * the fields past the limit are dropped and `decode` answers
 * `HPACK_LIST_TOO_LARGE`, which is positive: the next block decodes normally.
 * HTTP/2 answers that one with a 431 or a stream reset, not a GOAWAY.
 *
 * Nor is `HPACK_ERR_WINDOW`, a window outside the caller's buffer: the
 * program's mistake, not the peer's, answered before anything is read, so the
 * decoder is not spent by it. The Huffman functions answer it too.
 *
 * **Nothing here panics.** A prefix, a size or an indexing mode out of range
 * is the program's mistake too: `hpackEncodeInteger`, `resize`,
 * `setMaxTableSize`, `setSettingsLimit` and `encodeField` answer false with
 * nothing changed, and `hpackDecodeInteger` answers `HPACK_ERR_ARGUMENT`. A
 * constructor cannot answer, so one given a negative limit makes a refused
 * codec: its `decode` answers `HPACK_ERR_ARGUMENT`, its `encodeField` false.
 *
 * **The encoder's choices are the caller's.** Huffman or not is a per-field
 * argument, as is the representation: incremental indexing, without
 * indexing, or never indexed. A field the caller marks never indexed is always
 * sent as a literal, even when the table holds it, so that an intermediary
 * re-encoding it keeps it out of every table (§7.1.3). The encoder answers the
 * smallest representation the tables allow otherwise, which is what RFC 7541
 * Appendix C's encoder does: a full match by index, else the name by index,
 * the static table before the dynamic one and the lowest index first.
 *
 * Nothing here is constant time. HPACK's secrets are protected by the
 * never-indexed representation, not by the codec's timing (§7.1).
 *
 * State is a class and dispatch is a `switch`, with no closures. A decoder
 * answers its fields in arrays it owns and reuses, never the table's own
 * octets, so a caller may change one without touching the table, and keeps
 * one past the next `decode` by copying it. Once its arrays have grown to the
 * largest block and header list the peer has sent, decoding allocates
 * nothing, which bounds what a peer can make a connection hold (RFC 9113
 * §10.5.1; `docs/security/http2.md`, H2-1). Private helpers share the
 * importing program's flat symbol namespace (`docs/wp26-stdlib.md` §3e),
 * which is why each one carries the module's name.
 *
 * Written from RFC 7541, not ported from another implementation. The Huffman
 * code is Appendix B's, stored as its 257 code lengths: the code is canonical
 * (shorter codes first, and symbols in order within a length), so the lengths
 * alone determine every code, and `tests/link/net_hpack_huffman` checks each
 * one against the appendix's table.
 */

import { wrappingAdd } from "nish:unsafe"

import { tryCopyBytes } from "nish/bytes"

/** A decode that read the whole block and answered every field. */
export const HPACK_OK: i32 = 0

/**
 * A decode that read the whole block and kept the table in step, but dropped
 * the fields past the caller's header-list limit. Not fatal.
 */
export const HPACK_LIST_TOO_LARGE: i32 = 1

/** The block ended inside a representation, an integer or a string. */
export const HPACK_ERR_TRUNCATED: i32 = -1

/** An integer past 2^31 - 1, or padded past five continuation bytes (§5.1). */
export const HPACK_ERR_INTEGER_OVERFLOW: i32 = -2

/** An index of zero, or one past the end of both tables (§2.3.3, §6.1). */
export const HPACK_ERR_INDEX: i32 = -3

/** Huffman padding longer than seven bits, or not all ones (§5.2). */
export const HPACK_ERR_HUFFMAN_PADDING: i32 = -4

/** The EOS symbol inside a Huffman-coded string (§5.2). */
export const HPACK_ERR_HUFFMAN_EOS: i32 = -5

/** A table size update above the limit the decoder's SETTINGS allow (§6.3). */
export const HPACK_ERR_TABLE_SIZE: i32 = -6

/** A table size update after the block's first field (§4.2). */
export const HPACK_ERR_SIZE_UPDATE_POSITION: i32 = -7

/**
 * A block after the SETTINGS limit was lowered below the table's size that did
 * not begin with an update to at most the smallest limit since (§4.2).
 */
export const HPACK_ERR_SIZE_UPDATE_MISSING: i32 = -8

/**
 * A block that asked the table to take more octets than its copy budget
 * allows: `HPACK_COPY_FACTOR` times the larger of the table's maximum size
 * and the block's own length, or `HpackDecoder.copyFloor` where that is more.
 * Valid HPACK, but no encoder needs it, and HTTP/2 answers it with
 * ENHANCE_YOUR_CALM, not COMPRESSION_ERROR.
 */
export const HPACK_ERR_COPY_BUDGET: i32 = -9

/**
 * A window outside its buffer: the caller's mistake, not the peer's. Nothing
 * was read, and unlike the other negative codes it leaves an `HpackDecoder` as
 * it was, not spent.
 */
export const HPACK_ERR_WINDOW: i32 = -10

/**
 * A number out of range the program chose, not the peer: a prefix outside 1 to
 * 8 bits, or a negative limit an `HpackDecoder` was made with, which every
 * `decode` of that decoder then answers.
 */
export const HPACK_ERR_ARGUMENT: i32 = -11

/** What `hpackHuffmanLength` answers for a coded length that does not fit `i32`, or a code cut short. */
const HPACK_HUFFMAN_TOO_LONG: i32 = 2147483647

/**
 * How many times the larger of the table's maximum size and a block's length
 * the decoder copies into its table for one block, at most
 * (`docs/security/http2.md`, H2-1). An index naming a dynamic entry is one or
 * two octets, and a literal with incremental indexing that names it copies
 * the name out of the table and back in, so without a budget a block of them
 * costs about three times the table's size of work per two octets it holds.
 * Four leaves an encoder room to re-add a full table's worth of fields twice
 * over in one block, which none needs, since every add past the table's size
 * evicts one of its own.
 */
export const HPACK_COPY_FACTOR: i32 = 4

/** Add the field to the dynamic table (§6.2.1). */
export const HPACK_INDEX_INCREMENTAL: i32 = 0

/** Do not add the field, but let an intermediary choose (§6.2.2). */
export const HPACK_INDEX_WITHOUT: i32 = 1

/** Never add the field to any table, here or downstream (§6.2.3). */
export const HPACK_INDEX_NEVER: i32 = 2

/** The number of entries in the static table (Appendix A). */
export const HPACK_STATIC_LENGTH: i32 = 61

/** What an entry costs beyond its name and value (§4.1). */
export const HPACK_ENTRY_OVERHEAD: i32 = 32

/** SETTINGS_HEADER_TABLE_SIZE's initial value (RFC 9113 §6.5.2). */
export const HPACK_DEFAULT_TABLE_SIZE: i32 = 4096

/**
 * Appendix B's code length for each symbol, 0 to 255 and then EOS (256), one
 * letter a symbol: `A` is 5 bits and `Z` is 30, which are the shortest and
 * longest lengths the code has.
 */
const HPACK_HUFFMAN_LENGTHS: string =
  "ISXXXXXXXTZXXZXXXXXXXXZXXXXXXXXXBFFHIBDGFFDGDBBBAAABBBBBBBCDKBHFIBCCCCCCCCCCCCCCCCCCCCCCDCDIOIJBKABABABBBACCBBBABCBAABCCCCCKGJIXPRPPRRRSRSSSSSTSTTRSTSSSSQRSRSSTRQPRRSSQSRRTQRSSQQRQSRSSPRRRSRRSVVPORSRUVVVWWVTUOQVWWVWTQQVVXWWWPTPQRQQSRRUUTTVSVWVVWWWWWXWWWWWVZ"

/** The EOS symbol, which only ever appears as padding (§5.2). */
const HPACK_EOS: i32 = 256

/** The longest code, in bits. */
const HPACK_HUFFMAN_MAX_BITS: i32 = 30

/** The most fields an `HpackRepeat` keeps; the rest of a longer block is encoded each time. */
const HPACK_REPEAT_FIELDS: i32 = 64

/** The most octets of names and values an `HpackRepeat` keeps, which bounds what a connection holds. */
const HPACK_REPEAT_OCTETS: i32 = 1024

/**
 * Appendix A's names, by index. A `switch` rather than a table because a
 * module constant cannot be an array
 * ([LANGUAGE.md](../../docs/LANGUAGE.md#module-constants)); LLVM turns a
 * `switch` whose arms each return a constant into a lookup.
 */
const hpackStaticName = (index: i32): string => {
  switch (index) {
    case 1:
      return ":authority"
    case 2:
      return ":method"
    case 3:
      return ":method"
    case 4:
      return ":path"
    case 5:
      return ":path"
    case 6:
      return ":scheme"
    case 7:
      return ":scheme"
    case 8:
      return ":status"
    case 9:
      return ":status"
    case 10:
      return ":status"
    case 11:
      return ":status"
    case 12:
      return ":status"
    case 13:
      return ":status"
    case 14:
      return ":status"
    case 15:
      return "accept-charset"
    case 16:
      return "accept-encoding"
    case 17:
      return "accept-language"
    case 18:
      return "accept-ranges"
    case 19:
      return "accept"
    case 20:
      return "access-control-allow-origin"
    case 21:
      return "age"
    case 22:
      return "allow"
    case 23:
      return "authorization"
    case 24:
      return "cache-control"
    case 25:
      return "content-disposition"
    case 26:
      return "content-encoding"
    case 27:
      return "content-language"
    case 28:
      return "content-length"
    case 29:
      return "content-location"
    case 30:
      return "content-range"
    case 31:
      return "content-type"
    case 32:
      return "cookie"
    case 33:
      return "date"
    case 34:
      return "etag"
    case 35:
      return "expect"
    case 36:
      return "expires"
    case 37:
      return "from"
    case 38:
      return "host"
    case 39:
      return "if-match"
    case 40:
      return "if-modified-since"
    case 41:
      return "if-none-match"
    case 42:
      return "if-range"
    case 43:
      return "if-unmodified-since"
    case 44:
      return "last-modified"
    case 45:
      return "link"
    case 46:
      return "location"
    case 47:
      return "max-forwards"
    case 48:
      return "proxy-authenticate"
    case 49:
      return "proxy-authorization"
    case 50:
      return "range"
    case 51:
      return "referer"
    case 52:
      return "refresh"
    case 53:
      return "retry-after"
    case 54:
      return "server"
    case 55:
      return "set-cookie"
    case 56:
      return "strict-transport-security"
    case 57:
      return "transfer-encoding"
    case 58:
      return "user-agent"
    case 59:
      return "vary"
    case 60:
      return "via"
    default:
      return "www-authenticate"
  }
}

/** Appendix A's values, by index; every entry past 16 has an empty value. */
const hpackStaticValue = (index: i32): string => {
  switch (index) {
    case 2:
      return "GET"
    case 3:
      return "POST"
    case 4:
      return "/"
    case 5:
      return "/index.html"
    case 6:
      return "http"
    case 7:
      return "https"
    case 8:
      return "200"
    case 9:
      return "204"
    case 10:
      return "206"
    case 11:
      return "304"
    case 12:
      return "400"
    case 13:
      return "404"
    case 14:
      return "500"
    case 16:
      return "gzip, deflate"
    default:
      return ""
  }
}

/** Appends the octets of the ASCII string `text` to `out`. */
const hpackAppendText = (out: u8[], text: string): void => {
  const n: i32 = toI32(text.length)
  for (let i: i32 = 0; i < n; i += 1) {
    out.push(toU8(text.charCodeAt(i)))
  }
}

/** Appends `src[at, at + n)`, a window the caller has checked, to `out`. */
const hpackAppend = (out: u8[], src: u8[], at: i32, n: i32): void => {
  // Widened, so `at + n` cannot wrap; the length test is the caller's check again, there so the
  // prover drops the bounds check.
  const end: i64 = toI64(at) + toI64(n)
  for (let i: i32 = at; toI64(i) < end && i >= 0 && i < toI32(src.length); i += 1) {
    out.push(src[i])
  }
}

/** Empties `bytes`, keeping its storage for the next fill. */
const hpackEmpty = (bytes: u8[]): void => {
  while (toI32(bytes.length) > 0) {
    bytes.pop()
  }
}

/**
 * Makes `bytes` exactly `n` octets long, `n` being a length and so never negative. What it then holds
 * is for the caller to overwrite, every octet of it: the ones it already had are an earlier field's.
 */
const fitOctets = (bytes: u8[], n: i32): void => {
  while (toI32(bytes.length) > 0 && toI32(bytes.length) > n) {
    bytes.pop()
  }
  while (toI32(bytes.length) < n) {
    bytes.push(0)
  }
}

/**
 * Overwrites `out`, which is `n` octets long, with `src[at, at + n)`, in one copy. A window that does
 * not lie in `src`, which only a caller writing a table's public fields makes, leaves `out` empty
 * rather than holding an earlier field's octets.
 */
const overwriteOctets = (out: u8[], src: u8[], at: i32, n: i32): void => {
  const start: i32 = 0
  if (!tryCopyBytes(out, start, src, at, n)) {
    hpackEmpty(out)
  }
}

/** Shortens `bytes` to its first `kept`, zeroing what it drops, since the storage stays. */
const shortenZeroed = (bytes: u8[], kept: i32): void => {
  bytes.fill(0, kept)
  while (toI32(bytes.length) > 0 && toI32(bytes.length) > kept) {
    bytes.pop()
  }
}

/** Whether `bytes` spell the ASCII string `text`. */
const hpackSameAsText = (bytes: u8[], text: string): boolean => {
  const n: i32 = toI32(bytes.length)
  if (n !== toI32(text.length)) {
    return false
  }
  // Bounded by both lengths, which are equal here, so the prover drops both
  // bounds checks rather than trusting the comparison above.
  for (let i: i32 = 0; i < n && i < toI32(text.length); i += 1) {
    if (toI32(bytes[i]) !== toI32(text.charCodeAt(i))) {
      return false
    }
  }
  return true
}

/** The lowest static table index whose entry has `name`, or 0 when none does. */
const staticNamed = (name: u8[]): i32 => {
  for (let k: u32 = 1; k <= toU32(HPACK_STATIC_LENGTH); k += 1) {
    const i: i32 = toI32(k)
    if (hpackSameAsText(name, hpackStaticName(i))) {
      return i
    }
  }
  return 0
}

/** The static entry holding both `name` and `value`, or 0; `first` is `staticNamed(name)`, where the run of its entries starts. */
const staticHolding = (first: i32, name: u8[], value: u8[]): i32 => {
  if (first > 0) {
    for (let i: i32 = first; i <= 61 && hpackSameAsText(name, hpackStaticName(i)); i += 1) {
      if (hpackSameAsText(value, hpackStaticValue(i))) {
        return i
      }
    }
  }
  return 0
}

/** Whether `bytes` hold the same octets as `store[at, at + n)`, a window inside `store`. */
const hpackSameAsWindow = (bytes: u8[], store: u8[], at: i32, n: i32): boolean => {
  if (toI32(bytes.length) !== n) {
    return false
  }
  // `j` walks the window alongside `i`, and steps on only from inside `store`, so it never passes
  // `store.length`; a window that leaves `store` reads as a difference.
  let j: i32 = at
  for (let i: i32 = 0; i < n && i < toI32(bytes.length); i += 1) {
    if (j < 0 || j >= toI32(store.length) || bytes[i] !== store[j]) {
      return false
    }
    j += 1
  }
  return true
}

/**
 * The dynamic table index of the combined index `index`, which must be past the static table's 61 entries,
 * or -1 for one that is not. The literal is `HPACK_STATIC_LENGTH`, spelled out because the bounds prover
 * reads only a literal, and it is what proves the difference cannot overflow.
 */
const hpackDynamicIndex = (index: i32): i32 => {
  let i: i32 = -1
  if (index > 61) {
    i = index - 61
  }
  return i
}

/**
 * `off + len` when `buf[off, off + len)` lies inside `buf`, else -1. The sum is taken in `i64`, where two
 * `i32`s cannot overflow; one no larger than `buf.length` fits an `i32` again.
 */
const hpackWindowEnd = (buf: u8[], off: i32, len: i32): i32 => {
  const end: i64 = toI64(off) + toI64(len)
  if (off < 0 || len < 0 || end > toI64(buf.length)) {
    return -1
  }
  return toI32(end)
}

/**
 * Appendix B's Huffman code, rebuilt from its lengths, with the tables that
 * both directions read. Built once per encoder or decoder rather than once per
 * string; a program may build its own to call `hpackHuffmanEncode` and
 * `hpackHuffmanDecode` directly.
 *
 * Canonical means that the codes of one length are consecutive integers in
 * symbol order, and that the first code of a length is one past the last code
 * of the length before, shifted left by the difference. So the first code of
 * each length and how many codes it has say which `L`-bit integers are codes,
 * and a list of the symbols in code order, with where each length starts in
 * it, turns such a code into its symbol: decoding needs no tree. The codes of
 * eight bits or fewer, which are the ones text is mostly made of, are answered
 * from a table of every octet that can start with one.
 */
export class HpackHuffman {
  /**
   * The code of each symbol, aligned on its least significant bit.
   * @internal Read by `hpackHuffmanEncode`; not for callers.
   */
  codes: i32[]
  /**
   * The length of each symbol's code, in bits.
   * @internal Read by `hpackHuffmanLength` and `hpackHuffmanEncode`; not for callers.
   */
  lengths: i32[]
  /**
   * Two tables in one, so that the second takes no memory of its own. Bits 6 to 14 of entry `i` are the
   * `i`th symbol in code order (nine bits, for EOS is 256). For `i` below 256, the other fields are the code
   * the octet `i` starts with: its length in bits 0 to 5 and its symbol in bits 16 to 23, both 0 when that
   * code is longer than eight bits.
   * @internal Read by `hpackHuffmanDecode`; not for callers.
   */
  symbols: i32[]
  /**
   * The first code of each length, by length (0 to 30).
   * @internal Read by `hpackHuffmanDecode` and by `qpack.ts`'s Huffman decoder; not for callers.
   */
  firstCode: i32[]
  /**
   * How many codes each length has, by length.
   * @internal Read by `hpackHuffmanDecode` and by `qpack.ts`'s Huffman decoder; not for callers.
   */
  countAt: i32[]
  /**
   * Where each length's symbols start in `symbols`, by length.
   * @internal Read by `hpackHuffmanDecode`; not for callers.
   */
  baseRank: u32[]

  /** Rebuilds the code from Appendix B's 257 code lengths. Build one and reuse it: each build allocates. */
  constructor() {
    // Every access below goes through the field, never a local holding its array, which is what lets
    // the layout pass store each array inside the object (`src/analysis/inline-arrays.ts`).
    this.codes = new Array<i32>(257)
    this.lengths = new Array<i32>(257)
    this.symbols = new Array<i32>(257)
    this.firstCode = new Array<i32>(31)
    this.countAt = new Array<i32>(31)
    this.baseRank = new Array<u32>(31)
    // Every bound below is the array's own length, which the constants fix at 257 symbols and 31 code
    // lengths, so no test ever stops a loop early.
    const table: string = HPACK_HUFFMAN_LENGTHS
    for (let sym: i32 = 0; sym < toI32(this.lengths.length) && sym < toI32(table.length); sym += 1) {
      this.lengths[sym] = toI32(table.charCodeAt(sym)) - 60
    }
    // How many symbols each length has, counted in the unsigned `baseRank` rows, which 257 symbols cannot
    // wrap. Appendix B's lengths are 5 to 30, so every one lands in a row.
    for (let sym: i32 = 0; sym < toI32(this.lengths.length); sym += 1) {
      const len: i32 = this.lengths[sym]
      if (len >= 0 && len < toI32(this.baseRank.length)) {
        this.baseRank[len] += 1
      }
    }
    // Canonical order is by length, then by symbol: each length's first code and rank follow from the
    // counts of the shorter ones. Unsigned: the code is below 2^30 and the rank at most 257, so neither
    // can wrap. Each count becomes its length's first rank, the next slot of `symbols` the pass after
    // fills.
    let code: u32 = 0
    let rank: u32 = 0
    for (
      let len: i32 = 5;
      len <= HPACK_HUFFMAN_MAX_BITS &&
      len < toI32(this.firstCode.length) &&
      len < toI32(this.baseRank.length) &&
      len < toI32(this.countAt.length);
      len += 1
    ) {
      const count: u32 = this.baseRank[len]
      this.firstCode[len] = toI32(code)
      this.baseRank[len] = rank
      this.countAt[len] = toI32(rank)
      code = (code + count) << 1
      rank += count
    }
    // Walking the symbols in order hands each length its slots of `symbols` and its codes in symbol
    // order, as the canonical code does, with the count holding the next slot and the first code the next
    // code. Appendix B has 257 symbols and codes below 2^30, so the tests never refuse a symbol; they are
    // what keep the slot in `symbols` and prove the increments cannot overflow.
    for (let sym: i32 = 0; sym < toI32(this.lengths.length) && sym < toI32(this.codes.length); sym += 1) {
      const len: i32 = this.lengths[sym]
      if (len >= 5 && len < toI32(this.countAt.length) && len < toI32(this.firstCode.length)) {
        const at: i32 = this.countAt[len]
        const next: i32 = this.firstCode[len]
        if (at >= 0 && at < toI32(this.symbols.length) && next < 1073741824) {
          this.symbols[at] = sym << 6
          this.codes[sym] = next
          this.countAt[len] = at + 1
          this.firstCode[len] = next + 1
        }
      }
    }
    // The same walk over the lengths as above puts each first code back, and each count, from the slot
    // past its run less the run's first rank. Unsigned, as above.
    code = 0
    rank = 0
    for (
      let len: i32 = 5;
      len <= HPACK_HUFFMAN_MAX_BITS && len < toI32(this.firstCode.length) && len < toI32(this.countAt.length);
      len += 1
    ) {
      const end: u32 = toU32(this.countAt[len])
      const count: u32 = end - rank
      this.firstCode[len] = toI32(code)
      this.countAt[len] = toI32(count)
      code = (code + count) << 1
      rank = end
    }
    // A code of `len` bits starts the `2^(8 - len)` octets from the code itself, moved to the top. Unsigned:
    // the shift is at most three and the run at most eight octets, so neither sum can wrap. The code tells
    // its octets from every other code's, so each entry's two fields are set once.
    for (
      let sym: i32 = 0;
      sym < 256 && sym < toI32(this.lengths.length) && sym < toI32(this.codes.length);
      sym += 1
    ) {
      const len: i32 = this.lengths[sym]
      if (len >= 5 && len <= 8) {
        const spare: u32 = toU32(8 - len)
        const start: u32 = toU32(this.codes[sym]) << spare
        for (let k: u32 = 0; k < toU32(1) << spare; k += 1) {
          const at: u32 = start + k
          if (at < 256 && at < toU32(this.symbols.length)) {
            this.symbols[at] = this.symbols[at] | (sym << 16) | len
          }
        }
      }
    }
  }
}

/**
 * The length of `src[off, off + len)` once Huffman-coded, in bytes, padding included. A coded length past
 * 2^31 - 1 bytes answers 2^31 - 1, which is never shorter than the raw window, so a caller comparing the
 * two keeps the octets raw; a window outside `src` answers it too.
 * @param h The code to measure with.
 * @param src The octets to measure; only read.
 * @param off Where the window starts, an index into `src`.
 * @param len How many octets from `off` on to measure.
 * @returns The number of bytes `hpackHuffmanEncode` would append for the same window, 0 for an empty one;
 *   2^31 - 1 when that does not fit an `i32`, when `h`'s tables were cut short (only by writing their
 *   internal fields), or when `off` or `len` is negative or the window runs past `src.length`.
 */
export const hpackHuffmanLength = (h: HpackHuffman, src: u8[], off: i32, len: i32): i32 => {
  // A window outside `src` is the caller's mistake, answered rather than read
  // short; spelled inline so the prover keeps `off + len <= src.length`.
  if (off < 0 || len < 0 || off > toI32(src.length) || len > toI32(src.length) - off) {
    return HPACK_HUFFMAN_TOO_LONG
  }
  // Unsigned: at most 30 bits for each of fewer than 2^31 octets, far below 2^64.
  let bits: u64 = 0
  // Widened, so `off + len` cannot wrap. The window check has already proved
  // `0 <= i < src.length` for every `i` below `end`; the loop condition says so
  // again, which is what lets the prover drop the bounds check on each read.
  // The two loops below do the same.
  const end: i64 = toI64(off) + toI64(len)
  for (let i: i32 = off; i >= 0 && toI64(i) < end && i < toI32(src.length); i += 1) {
    const sym: i32 = toI32(src[i])
    if (sym >= toI32(h.lengths.length)) {
      return HPACK_HUFFMAN_TOO_LONG
    }
    bits += toU64(h.lengths[sym] & 31)
  }
  const bytes: u64 = (bits + toU64(7)) >> toU64(3)
  if (bytes > toU64(2147483647)) {
    return HPACK_HUFFMAN_TOO_LONG
  }
  return toI32(bytes)
}

/**
 * Appends `src[off, off + len)` Huffman-coded to `out`, padded to a byte
 * with the most significant bits of EOS, which are all ones (§5.2).
 *
 * The accumulator holds fewer than thirty-two waiting bits between symbols,
 * and a code is at most 30, so it never needs more than 62 bits.
 * A table cut short (only by writing its internal fields) ends the coding at
 * the first octet it has no code for.
 * @param h The code to encode with.
 * @param src The octets to encode; only read.
 * @param off Where the window starts, an index into `src`.
 * @param len How many octets from `off` on to encode.
 * @param out Where the coded bytes go: appended after what it holds, `hpackHuffmanLength` of them.
 * @returns `HPACK_OK`; or `HPACK_ERR_WINDOW`, appending nothing, when `off` or `len` is negative or the
 *   window runs past `src.length`.
 */
export const hpackHuffmanEncode = (h: HpackHuffman, src: u8[], off: i32, len: i32, out: u8[]): i32 => {
  // A window outside `src` is the caller's mistake, answered rather than read
  // short; spelled inline so the prover keeps `off + len <= src.length`.
  if (off < 0 || len < 0 || off > toI32(src.length) || len > toI32(src.length) - off) {
    return HPACK_ERR_WINDOW
  }
  hpackHuffmanAppend(h, src, off, len, out)
  return HPACK_OK
}

/**
 * `hpackHuffmanEncode` with no window check, for a caller that checked the
 * window before it wrote anything and has since pushed to an array the
 * window may share: it codes only the octets of `src[off, off + len)` that
 * lie inside `src`, so it cannot panic, and for a window inside `src` it
 * appends what `hpackHuffmanEncode` does.
 * @param h The code to encode with.
 * @param src The octets to encode; only read.
 * @param off Where the window starts, an index into `src`; a negative one codes nothing.
 * @param len How many octets from `off` on to encode.
 * @param out Where the coded bytes go, appended after what it holds.
 */
export const hpackHuffmanAppend = (h: HpackHuffman, src: u8[], off: i32, len: i32, out: u8[]): void => {
  // Bits already written stay above the waiting ones: every read below masks them off, and the shifts
  // push them out of the top.
  let acc: u64 = 0
  // Unsigned: fewer than thirty-two waiting bits plus one code of at most 31, so it never wraps.
  let bits: u32 = 0
  const end: i64 = toI64(off) + toI64(len)
  for (let i: i32 = off; i >= 0 && toI64(i) < end && i < toI32(src.length); i += 1) {
    const sym: i32 = toI32(src[i])
    if (sym >= toI32(h.lengths.length) || sym >= toI32(h.codes.length)) {
      break
    }
    const n: u32 = toU32(h.lengths[sym] & 31)
    acc = (acc << toU64(n)) | toU64(h.codes[sym])
    bits += n
    if (bits >= 32) {
      bits -= 32
      const four: u64 = acc >> toU64(bits)
      out.push(toU8((four >> toU64(24)) & toU64(255)))
      out.push(toU8((four >> toU64(16)) & toU64(255)))
      out.push(toU8((four >> toU64(8)) & toU64(255)))
      out.push(toU8(four & toU64(255)))
    }
  }
  while (bits >= 8) {
    bits -= 8
    out.push(toU8((acc >> toU64(bits)) & toU64(255)))
  }
  if (bits > 0) {
    const pad: u32 = 8 - bits
    out.push(toU8(((acc << toU64(pad)) | ((toU64(1) << toU64(pad)) - toU64(1))) & toU64(255)))
  }
}

/**
 * Appends the Huffman decoding of `src[off, off + len)` to `out`, and answers
 * `HPACK_OK`, `HPACK_ERR_HUFFMAN_EOS` or `HPACK_ERR_HUFFMAN_PADDING`.
 *
 * It looks up the next eight bits, which hold a whole code for every symbol
 * whose code is that short; for the others it asks of each longer length in
 * turn whether that many bits are a code. Because the code is complete,
 * thirty bits always are. What is left when the input ends is padding, which
 * §5.2 requires to be a prefix of EOS — all ones — and shorter than a byte.
 * `out` keeps what was decoded before an error; a caller discards it.
 * @param h The code to decode with.
 * @param src The coded bytes, the peer's; only read.
 * @param off Where the window starts, an index into `src`.
 * @param len How many bytes from `off` on to decode; every one is read unless an EOS comes first.
 * @param out Where the decoded octets go, appended after what it holds: at most `len * 8 / 5` of them,
 *   since every code is at least five bits long.
 * @returns `HPACK_OK` when the window decoded whole and ended in valid padding; `HPACK_ERR_HUFFMAN_EOS` when
 *   a complete code was the EOS symbol, at the point it was read; `HPACK_ERR_HUFFMAN_PADDING` when the bits
 *   left after the last symbol are more than seven or not all ones, and when thirty bits match no code,
 *   which only a table cut short (by writing its internal fields) allows; `HPACK_ERR_WINDOW`, appending
 *   nothing, when `off` or `len` is negative or the window runs past `src.length`.
 */
export const hpackHuffmanDecode = (h: HpackHuffman, src: u8[], off: i32, len: i32, out: u8[]): i32 => {
  // A window outside `src` is the caller's mistake, answered rather than read
  // short; spelled inline so the prover keeps `off + len <= src.length`.
  if (off < 0 || len < 0 || off > toI32(src.length) || len > toI32(src.length) - off) {
    return HPACK_ERR_WINDOW
  }
  // The bits read and not yet decoded are the top `bits` of `acc`, and every bit below them is 0: the next
  // octet is a shift by a constant, and taking a code is a shift by its length.
  let acc: u64 = 0
  // Unsigned: a refill adds only what fits above 64 - `bits`, so it never passes 64, and a symbol takes no
  // more than it holds.
  let bits: u32 = 0
  const end: i64 = toI64(off) + toI64(len)
  let i: i32 = off
  while (true) {
    // Four bytes at once while the window has them, then what fits one at a time.
    if (bits <= 32 && i >= 0 && toI64(i) + 4 <= end && i <= toI32(src.length) - 4) {
      const four: u32 =
        (toU32(src[i]) << 24) | (toU32(src[i + 1]) << 16) | (toU32(src[i + 2]) << 8) | toU32(src[i + 3])
      acc = acc | (toU64(four) << toU64(32 - bits))
      bits += 32
      i += 4
    }
    while (bits <= 56 && i >= 0 && toI64(i) < end && i < toI32(src.length)) {
      acc = acc | (toU64(src[i]) << toU64(56 - bits))
      bits += 8
      i += 1
    }
    // Every code of eight bits or fewer in turn, until one is longer or is not all there: the zeros below
    // the last bits can look like the rest of a code, which its length against `bits` tells.
    let taken: u32 = 1
    while (taken !== 0) {
      const next: u32 = toU32(acc >> toU64(56))
      const entry: u32 = next < toU32(h.symbols.length) ? toU32(h.symbols[next]) : 0
      taken = entry & 63
      if (taken > bits) {
        taken = 0
      }
      if (taken !== 0) {
        acc = acc << toU64(taken)
        bits -= taken
        out.push(toU8((entry >> 16) & 255))
      }
    }
    // A longer code may not be all there yet.
    if (bits < toU32(HPACK_HUFFMAN_MAX_BITS) && toI64(i) < end) {
      continue
    }
    // Each length past eight is tried in turn.
    let row: u32 = 9
    let sym: i32 = -1
    while (row <= bits) {
      if (
        row > toU32(HPACK_HUFFMAN_MAX_BITS) ||
        row >= toU32(h.firstCode.length) ||
        row >= toU32(h.countAt.length) ||
        row >= toU32(h.baseRank.length)
      ) {
        return HPACK_ERR_HUFFMAN_PADDING
      }
      const code: u32 = toU32(acc >> toU64(64 - row))
      // The difference is taken in `i64`, where it cannot overflow: the code is under 2^30 and every
      // table entry an `i32`. Past the test `at` is in `[0, 2^31)`, which `toU32` keeps whole, and the
      // slot is `u32` like the rank it starts from; a slot outside `symbols` matches no code.
      const at: i64 = toI64(code) - toI64(h.firstCode[row])
      if (at >= 0 && at < toI64(h.countAt[row])) {
        const slot: u32 = h.baseRank[row] + toU32(at)
        if (slot >= toU32(h.symbols.length)) {
          return HPACK_ERR_HUFFMAN_PADDING
        }
        sym = (h.symbols[slot] >> 6) & 511
        break
      }
      row += 1
    }
    if (sym < 0) {
      // Thirty bits always end a symbol, so this is the end of the input: what is left is padding, which
      // with ones below it is an octet of ones.
      if (bits > 7) {
        return HPACK_ERR_HUFFMAN_PADDING
      }
      const ones: u32 = (toU32(1) << (8 - bits)) - 1
      return (toU32(acc >> toU64(56)) | ones) !== 255 ? HPACK_ERR_HUFFMAN_PADDING : HPACK_OK
    }
    if (sym === HPACK_EOS) {
      return HPACK_ERR_HUFFMAN_EOS
    }
    acc = acc << toU64(row)
    bits -= row
    out.push(toU8(sym))
  }
}

/**
 * A read position in a header block: the bytes, where the next read starts,
 * and where the block ends. The primitives below advance `pos`.
 */
export class HpackCursor {
  /** @internal The block being read; read by this module's decoders, not for callers. */
  buf: u8[]
  /**
   * Where the next read starts, as an index into the cursor's buffer. `hpackDecodeInteger` and
   * `hpackDecodeString` move it past what they read; after a negative answer it is wherever the read
   * stopped, which a caller should not rely on.
   */
  pos: i32
  /**
   * One past the last byte the cursor may read.
   * @internal Read by this module's decoders; not for callers.
   */
  end: i32

  /**
   * A cursor over `buf[off, off + len)`. A window outside `buf` gives a cursor over nothing, whose every
   * read answers `HPACK_ERR_TRUNCATED`.
   * @param buf The block to read; kept by reference, not copied, so it must not change while it is read.
   * @param off Where the first read starts, an index into `buf`.
   * @param len How many bytes from `off` on the cursor may read.
   */
  constructor(buf: u8[], off: i32, len: i32) {
    const end: i32 = hpackWindowEnd(buf, off, len)
    this.buf = buf
    this.pos = end < 0 ? 0 : off
    this.end = end < 0 ? 0 : end
  }

  /**
   * Points the cursor at `buf[off, off + len)` instead; a window outside `buf` points it at nothing.
   * @internal Called by `HpackDecoder.decode` for each block; not for callers.
   * @returns Whether the window lies inside `buf`.
   */
  reset(buf: u8[], off: i32, len: i32): boolean {
    const end: i32 = hpackWindowEnd(buf, off, len)
    this.buf = buf
    this.pos = end < 0 ? 0 : off
    this.end = end < 0 ? 0 : end
    return end >= 0
  }
}

/**
 * Appends `value` as a §5.1 integer with a `prefixBits`-bit prefix, the
 * first byte's high bits being `flags` (the representation's pattern).
 * A negative value, or a prefix outside 1 to 8 bits, appends nothing and
 * answers false: both are the program's choice.
 * @param out Where the integer's bytes go, appended after what it holds: one byte when `value` fits the
 *   prefix, else the prefix byte and one to five continuation bytes.
 * @param flags The first byte's bits above the prefix; it must leave the low `prefixBits` bits clear, since
 *   they are or-ed with it.
 * @param prefixBits How many low bits of the first byte the integer starts in, 1 to 8.
 * @param value The integer, 0 to 2^31 - 1.
 * @returns Whether the integer was appended.
 */
export const hpackEncodeInteger = (out: u8[], flags: i32, prefixBits: i32, value: i32): boolean => {
  if (prefixBits < 1 || prefixBits > 8 || value < 0) {
    return false
  }
  // The prefix is 1 to 8 bits, so the highest value it holds is 1 to 255.
  appendInteger(out, flags, toI32(255) >> (8 - prefixBits), value)
  return true
}

/** `hpackEncodeInteger` for a prefix whose highest value is `max` and a `value` known to be at least 0. */
const appendInteger = (out: u8[], flags: i32, max: i32, value: i32): void => {
  if (value < max) {
    out.push(toU8(flags | value))
    return
  }
  out.push(toU8(flags | max))
  // `value` is at least `max` here and `max` is positive, so the difference is ordered; the test is what
  // proves it.
  let rest: i32 = 0
  if (max >= 0 && value >= max) {
    rest = value - max
  }
  while (rest >= 128) {
    out.push(toU8((rest & 127) | 128))
    rest = rest >> 7
  }
  out.push(toU8(rest))
}

/**
 * Reads a §5.1 integer whose prefix is the low `prefixBits` bits of the byte at
 * the cursor, and answers it, or `HPACK_ERR_TRUNCATED` or
 * `HPACK_ERR_INTEGER_OVERFLOW`, both negative. A prefix outside 1 to 8 bits
 * answers `HPACK_ERR_ARGUMENT`, also negative, and reads nothing.
 *
 * An `i32` needs at most five continuation bytes after a full prefix, so a
 * sixth is refused even when its bits are zero; otherwise a run of `0x80`
 * bytes would be read for as long as the peer cared to send it.
 * @param c Where to read; its position moves past every byte read, also when the answer is an error.
 * @param prefixBits How many low bits of the first byte hold the prefix, 1 to 8; the bits above are not read.
 * @returns The integer, 0 to 2^31 - 1; `HPACK_ERR_TRUNCATED` when the cursor has no byte left before the
 *   integer ends, at the first byte or at a continuation byte; `HPACK_ERR_INTEGER_OVERFLOW` when the value
 *   passes 2^31 - 1, or when the fifth continuation byte still has its continuation bit set;
 *   `HPACK_ERR_ARGUMENT`, the cursor not moved, for a prefix outside 1 to 8 bits.
 */
export const hpackDecodeInteger = (c: HpackCursor, prefixBits: i32): i32 => {
  if (prefixBits < 1 || prefixBits > 8) {
    return HPACK_ERR_ARGUMENT
  }
  // A position outside the buffer is a cursor whose public `pos` a caller moved; it has nothing to read.
  const buf: u8[] = c.buf
  const at: i32 = c.pos
  if (at >= c.end || at < 0 || at >= toI32(buf.length)) {
    return HPACK_ERR_TRUNCATED
  }
  const max: i32 = toI32(255) >> (8 - prefixBits)
  const first: i32 = toI32(buf[at]) & max
  c.pos = at + 1
  if (first < max) {
    return first
  }
  // Unsigned: at most 2^31 - 1 before each step, plus at most 127 * 2^28, far below 2^64.
  let value: u64 = toU64(max)
  for (let shift: i32 = 0; shift <= 28; shift += 7) {
    const next: i32 = c.pos
    if (next >= c.end || next < 0 || next >= toI32(buf.length)) {
      return HPACK_ERR_TRUNCATED
    }
    const b: i32 = toI32(buf[next])
    c.pos = next + 1
    value += toU64(b & 127) << toU64(shift)
    if (value > toU64(2147483647)) {
      return HPACK_ERR_INTEGER_OVERFLOW
    }
    if ((b & 128) === 0) {
      return toI32(value)
    }
  }
  return HPACK_ERR_INTEGER_OVERFLOW
}

/**
 * Appends `data` as a §5.2 string literal: Huffman-coded when `huffman` is
 * true and the coded length fits below 2^31 - 1, else raw. A caller who wants the shorter of the two compares
 * `hpackHuffmanLength` with the raw length.
 * @param h The code to encode with when `huffman` is true.
 * @param out Where the literal goes, appended after what it holds: its length with a 7-bit prefix and the
 *   H bit, then the octets.
 * @param data The octets to write, all of them; only read.
 * @param huffman Whether to Huffman-code them, even when that is longer than raw.
 */
export const hpackEncodeString = (h: HpackHuffman, out: u8[], data: u8[], huffman: boolean): void => {
  const n: i32 = toI32(data.length)
  // 2^31 - 1 from `hpackHuffmanLength` (too long, or the code cut short) sends the octets raw; `[0, n)` is
  // all of `data`, so `hpackHuffmanAppend` writes exactly the length announced.
  const coded: i32 = huffman ? hpackHuffmanLength(h, data, 0, n) : HPACK_HUFFMAN_TOO_LONG
  if (coded < HPACK_HUFFMAN_TOO_LONG) {
    appendInteger(out, 128, 127, coded)
    hpackHuffmanAppend(h, data, 0, n, out)
    return
  }
  appendInteger(out, 0, 127, n)
  for (const b of data) {
    out.push(b)
  }
}

/** Appends what follows a literal's first integer: the name when no index gave it, then the value (§6.2). */
const appendLiteral = (
  h: HpackHuffman,
  out: u8[],
  nameIndex: i32,
  name: u8[],
  value: u8[],
  huffman: boolean
): void => {
  if (nameIndex === 0) {
    hpackEncodeString(h, out, name, huffman)
  }
  hpackEncodeString(h, out, value, huffman)
}

/**
 * Appends one field to a header block by the static table alone: by its index
 * when an entry holds it, else as a literal that enters no table. The bytes
 * are the ones an `HpackEncoder` whose dynamic table is empty writes for
 * `HPACK_INDEX_WITHOUT`, or for `HPACK_INDEX_NEVER` when `never` is true; with
 * no table there is nothing to construct and nothing here can panic.
 *
 * @param h The Huffman code the strings are written with.
 * @param out The block being built; the field is appended to it.
 * @param name The field's name, read and not kept.
 * @param value The field's value, read and not kept.
 * @param never Whether the field is marked never indexed (§7.1.3), so that a proxy keeps it out of its
 *   tables too; it is then a literal even when the static table holds it.
 * @param huffman Whether a literal's strings are Huffman-coded.
 */
export const hpackEncodeStaticField = (
  h: HpackHuffman,
  out: u8[],
  name: u8[],
  value: u8[],
  never: boolean,
  huffman: boolean
): void => {
  const named: i32 = staticNamed(name)
  const full: i32 = never ? 0 : staticHolding(named, name, value)
  if (full > 0) {
    appendInteger(out, 128, 127, full)
    return
  }
  appendInteger(out, never ? 16 : 0, 15, named)
  appendLiteral(h, out, named, name, value, huffman)
}

/**
 * Reads a §5.2 string literal at the cursor and appends its octets to `out`,
 * answering `HPACK_OK` or a negative `HPACK_ERR_*` code. The length is checked
 * against what the block has left before anything is read.
 * @param h The code to decode a Huffman-coded literal with.
 * @param c Where to read; on `HPACK_OK` its position is just past the literal. On an error it is wherever
 *   the read stopped.
 * @param out Where the string's octets go, appended after what it holds; on an error it keeps whatever was
 *   appended before the error, which a caller discards. The literal's length is bounded only by what the
 *   block has left, and a Huffman-coded one decodes to at most 8/5 of its coded length.
 * @returns `HPACK_OK` when the literal was read whole; `HPACK_ERR_TRUNCATED` when the cursor has no byte
 *   left, the length integer ends early, or the length is more than the block has left after it;
 *   `HPACK_ERR_INTEGER_OVERFLOW` when the length passes 2^31 - 1 or is padded past five continuation bytes;
 *   `HPACK_ERR_HUFFMAN_EOS` or `HPACK_ERR_HUFFMAN_PADDING` from `hpackHuffmanDecode` for a Huffman-coded one.
 */
export const hpackDecodeString = (h: HpackHuffman, c: HpackCursor, out: u8[]): i32 => {
  const append: boolean = false
  return readString(h, c, out, append)
}

/**
 * `hpackDecodeString`, or, when `replace` is true, the same read with `out` left holding the string
 * alone, whatever it held before: a raw literal is then one copy over `out`'s own octets. After a
 * negative answer `out` may still hold what it did.
 */
const readString = (h: HpackHuffman, c: HpackCursor, out: u8[], replace: boolean): i32 => {
  // A position or end outside the buffer is a cursor whose public `pos` a caller moved; it has nothing to
  // read.
  const buf: u8[] = c.buf
  const first: i32 = c.pos
  if (first >= c.end || first < 0 || first >= toI32(buf.length)) {
    return HPACK_ERR_TRUNCATED
  }
  const huffman: boolean = (toI32(buf[first]) & 128) !== 0
  const n: i32 = hpackDecodeInteger(c, 7)
  if (n < 0) {
    return n
  }
  const at: i32 = c.pos
  // Widened, so the sum of two `i32`s cannot wrap.
  const stop: i64 = toI64(at) + toI64(n)
  if (at < 0 || stop > toI64(c.end) || stop > toI64(buf.length)) {
    return HPACK_ERR_TRUNCATED
  }
  c.pos = toI32(stop)
  if (huffman) {
    if (replace) {
      hpackEmpty(out)
    }
    return hpackHuffmanDecode(h, buf, at, n, out)
  }
  if (replace) {
    fitOctets(out, n)
    overwriteOctets(out, buf, at, n)
    return HPACK_OK
  }
  for (let i: i32 = at; toI64(i) < stop && i < toI32(buf.length); i += 1) {
    out.push(buf[i])
  }
  return HPACK_OK
}

/**
 * The dynamic table (§2.3.2, §4): a FIFO of fields, newest first by index,
 * whose size — every entry's name and value plus 32 — never passes `maxSize`.
 *
 * Every entry's octets live in one store, `bytes`: its name, then its value,
 * oldest entry first. An index says where each entry sits, two numbers to an
 * entry — where it starts in `bytes` and how long its name is; its value runs
 * to where the next one starts — oldest first from entry `first` on, so that
 * adding one is two `push`es and evicting one moves `first`.
 *
 * The evicted prefix of the index, and of `bytes`, is shifted out in place once
 * it is half of either, which keeps both amortised constant time without a
 * ring's index arithmetic. Shifting and popping keep an array's storage, and
 * `bytes` never holds more than three times `maxSize`, so a table the peer
 * fills and empties for as long as it likes stops allocating once its arrays
 * have grown that far (`docs/security/http2.md`, H2-1). Dynamic index 1, the
 * newest entry, is the last.
 */
export class HpackTable {
  /**
   * Every entry's octets, its name then its value, oldest first, after any evicted entries' octets not yet
   * shifted out. Any change to the table may move what it holds.
   */
  bytes: u8[]
  private entries: i32[]
  /**
   * How many evicted entries the table still records before its oldest live one: eviction moves it up,
   * and shifting the evicted ones out returns it to 0.
   */
  first: i32
  /**
   * The table's size as §4.1 counts it, in octets: every entry's name and value plus 32; at most `maxSize`.
   */
  size: i32
  /**
   * The most `size` may be, in octets (§4.2); set by the constructor and `resize`. Negative only in a
   * refused table, one made with a negative maximum and not resized since, which holds no entry.
   */
  maxSize: i32

  /**
   * An empty table.
   * @param maxSize The most its size may be, in octets as §4.1 counts them; a negative one makes a refused
   *   table, whose `add` answers -1 until `resize` gives it a size.
   */
  constructor(maxSize: i32) {
    this.bytes = []
    this.entries = []
    this.first = 0
    this.size = 0
    this.maxSize = maxSize
  }

  /**
   * How many entries the table holds.
   * @returns The live entry count: dynamic indexes 1 to it are in range; 0 when the table is empty.
   */
  count(): i32 {
    // Both are in `[0, 2^30)`, so the difference cannot wrap; a `first` outside them, which only a caller
    // writing the public field makes, leaves no entry reachable.
    const n: i32 = toI32(this.entries.length) >> 1
    const f: i32 = this.first
    return f >= 0 && f <= n ? n - f : 0
  }

  /** Where dynamic entry `i`, 1 being the newest, sits in `entries`; -1 for an `i` outside 1 to `count()`. */
  private slot(i: i32): i32 {
    if (i < 1 || i > this.count()) {
      return -1
    }
    // `n` is in `[0, 2^30)` and `i` at least 1, so the difference cannot wrap.
    const n: i32 = toI32(this.entries.length) >> 1
    return n - i
  }

  /** Where entry `k` of `entries` starts in `bytes`; -1 for a `k` `entries` does not have. */
  private startOf(k: i32): i32 {
    const entries: i32[] = this.entries
    // Unsigned: a `k` of 2^30 or more, or a negative one, wraps to a position the test below refuses.
    const at: i32 = toI32(toU32(k) << 1)
    return k >= 0 && at >= 0 && at < toI32(entries.length) ? entries[at] : -1
  }

  /** Where entry `k` of `entries` ends in `bytes`: where the next starts, or the end of `bytes`. */
  private endOf(k: i32): i32 {
    const entries: i32[] = this.entries
    const at: i32 = toI32((toU32(k) << 1) + 2)
    return k >= 0 && at >= 0 && at < toI32(entries.length) ? entries[at] : toI32(this.bytes.length)
  }

  /** What entry `k` of `entries` costs (§4.1); it fits an `i32` because the table holds it. */
  private costOf(k: i32): i32 {
    // Widened, so the arithmetic on two `i32`s cannot wrap; the result fits as the table holds the entry.
    return toI32(toI64(this.endOf(k)) - toI64(this.startOf(k)) + toI64(HPACK_ENTRY_OVERHEAD))
  }

  /**
   * Where the name of dynamic entry `i` starts in `bytes`.
   * @param i The dynamic index, 1 being the newest, from 1 to `count()`.
   * @returns The offset in `bytes`, valid until the table next changes; -1 for an `i` outside 1 to `count()`.
   */
  nameStart(i: i32): i32 {
    return this.startOf(this.slot(i))
  }

  /**
   * How many octets the name of dynamic entry `i` has; -1 for an `i` outside 1 to `count()`.
   * @internal Read by this module's decoder and encoder; not for callers.
   */
  nameLength(i: i32): i32 {
    const entries: i32[] = this.entries
    const k: i32 = this.slot(i)
    const at: i32 = toI32((toU32(k) << 1) + 1)
    return k >= 0 && at >= 0 && at < toI32(entries.length) ? entries[at] : -1
  }

  /**
   * Where the value of dynamic entry `i` starts in `bytes`, straight after its name; -1 for an `i` outside
   * 1 to `count()`.
   * @internal Read by this module's decoder and encoder; not for callers.
   */
  valueStart(i: i32): i32 {
    const start: i32 = this.nameStart(i)
    const length: i32 = this.nameLength(i)
    // The name lies inside `bytes`, so its end is the window's end, which cannot overflow; a name
    // outside `bytes`, which only a caller writing the public fields makes, has no value.
    return hpackWindowEnd(this.bytes, start, length)
  }

  /**
   * How many octets the value of dynamic entry `i` has; -1 for an `i` outside 1 to `count()`.
   * @internal Read by this module's decoder and encoder; not for callers.
   */
  valueLength(i: i32): i32 {
    const k: i32 = this.slot(i)
    const start: i32 = this.valueStart(i)
    if (k < 0 || start < 0) {
      return -1
    }
    // The value ends at or after it starts, so the difference is ordered; the test is what proves it.
    const end: i32 = this.endOf(k)
    let length: i32 = 0
    if (end > start) {
      length = end - start
    }
    return length
  }

  /**
   * What dynamic entry `i` costs (§4.1); -1 for an `i` outside 1 to `count()`.
   * @internal Read by `HpackDecoder`; not for callers.
   */
  entrySize(i: i32): i32 {
    const k: i32 = this.slot(i)
    return k < 0 ? -1 : this.costOf(k)
  }

  /**
   * A fresh copy of the name of dynamic entry `i`. It allocates; the codec reads the window instead.
   * @param i The dynamic index, 1 being the newest, from 1 to `count()`.
   * @returns A new array, the caller's to keep; empty for an `i` outside 1 to `count()`.
   */
  name(i: i32): u8[] {
    const out: u8[] = []
    hpackAppend(out, this.bytes, this.nameStart(i), this.nameLength(i))
    return out
  }

  /**
   * A fresh copy of the value of dynamic entry `i`, as `name` makes the name.
   * @param i The dynamic index, 1 being the newest, from 1 to `count()`.
   * @returns A new array, the caller's to keep; empty for an `i` outside 1 to `count()`.
   */
  value(i: i32): u8[] {
    const out: u8[] = []
    hpackAppend(out, this.bytes, this.valueStart(i), this.valueLength(i))
    return out
  }

  /**
   * Evicts the oldest entries until the size is at most `limit` (§4.4).
   * @internal Called by `add`, `resize` and `HpackDecoder`; not for callers.
   */
  evictTo(limit: i32): void {
    while (toI64(this.size) > toI64(limit)) {
      // `count()` is positive exactly when `first` is a slot below the slot count, which is what proves
      // the step on cannot overflow.
      const f: i32 = this.first
      if (f < 0 || f >= toI32(this.entries.length) >> 1) {
        break
      }
      // The size counts every live entry's cost, so the difference is ordered; the test is what proves
      // it, and a size short of the cost, which only a caller writing the public fields makes, empties.
      const size: i32 = this.size
      const cost: i32 = this.costOf(f)
      let left: i32 = 0
      if (cost >= 0 && size > cost) {
        left = size - cost
      }
      this.size = left
      this.first = f + 1
    }
    this.compact()
  }

  /** Shifts the evicted prefix out of `entries`, and out of `bytes`, once it is half of either. */
  private compact(): void {
    const entries: i32[] = this.entries
    const bytes: u8[] = this.bytes
    const end: i32 = toI32(bytes.length)
    // A live entry starts inside `bytes`; were one not to, nothing of `bytes` would be shifted out.
    const oldest: i32 = this.count() > 0 ? this.startOf(this.first) : end
    const start: i32 = oldest >= 0 && oldest <= end ? oldest : 0
    const n: i32 = toI32(entries.length) >> 1
    const f: i32 = this.first
    // `n` is under 2^30 and `f` from 1 to it, so neither `n - f` nor the doubling below wraps.
    if (f > 0 && f <= n && f >= n - f) {
      const live: i32 = toI32(toU32(n - f) << 1)
      const from: i32 = toI32(toU32(f) << 1)
      // `at` runs alongside `k` from `from`, and `from + live` is the slot count doubled, at most
      // `entries.length`, so the walk ends where the old index test did.
      let at: i32 = from
      for (let k: i32 = 0; k < live && k < toI32(entries.length); k += 1) {
        if (at < 0 || at >= toI32(entries.length)) {
          break
        }
        entries[k] = entries[at]
        at += 1
      }
      while (toI32(entries.length) > live && toI32(entries.length) > 0) {
        entries.pop()
      }
      this.first = 0
    }
    // `start` is from 1 to `end`, so `end - start` cannot wrap, nor `k - start` for `k` from `start` on.
    if (start > 0 && start >= end - start) {
      for (let k: i32 = start; k < end && k < toI32(bytes.length); k += 1) {
        const at: i32 = k - start
        if (at >= 0 && at < toI32(bytes.length)) {
          bytes[at] = bytes[k]
        }
      }
      const keep: i32 = end - start
      while (toI32(bytes.length) > keep && toI32(bytes.length) > 0) {
        bytes.pop()
      }
      // Every live entry starts at or after `start`, so the difference is ordered; the test is what
      // proves it.
      const slots: i32 = toI32(entries.length) >> 1
      for (let k: i32 = this.first; k >= 0 && k < slots; k += 1) {
        const at: i32 = toI32(toU32(k) << 1)
        if (at >= 0 && at < toI32(entries.length)) {
          const was: i32 = entries[at]
          let moved: i32 = 0
          if (was > start) {
            moved = was - start
          }
          entries[at] = moved
        }
      }
    }
  }

  /**
   * Adds a field as the newest entry, copying its octets in, evicting first
   * to make room. An entry larger than the whole table empties it and is not
   * added (§4.4): that is not an error. Neither array may be `bytes` itself,
   * since eviction may move what it holds. Returns the octets it pushed into
   * `bytes`: none for an entry it did not add.
   * @param name The entry's name; copied in, not kept.
   * @param value The entry's value; copied in, not kept.
   * @returns How many octets it pushed into `bytes`, the name's and the value's together: 0 when the entry
   *   was larger than `maxSize` and the table was emptied instead, and also for an added entry whose name
   *   and value are both empty; -1 for a refused table, one whose `maxSize` is negative.
   */
  add(name: u8[], value: u8[]): i32 {
    // `limit` is `maxSize` less the cost, taken one ordered difference at a time; the entry does not fit
    // exactly when one of them would go below zero, which is the cost passing `maxSize`.
    const nameLength: i32 = toI32(name.length)
    const valueLength: i32 = toI32(value.length)
    const max: i32 = this.maxSize
    let limit: i32 = -1
    if (max >= 32) {
      const afterOverhead: i32 = max - 32
      if (nameLength >= 0 && nameLength <= afterOverhead) {
        const afterName: i32 = afterOverhead - nameLength
        if (valueLength >= 0 && valueLength <= afterName) {
          limit = afterName - valueLength
        }
      }
    }
    if (limit < 0) {
      if (max < 0) {
        return -1
      }
      const nothing: i32 = 0
      this.evictTo(nothing)
      return nothing
    }
    // The size after eviction is at most `limit`, so the entry's cost, `maxSize - limit`, takes it to at
    // most `maxSize`.
    this.evictTo(limit)
    this.entries.push(toI32(this.bytes.length))
    this.entries.push(toI32(name.length))
    let pushed: u32 = 0
    for (const b of name) {
      this.bytes.push(b)
      pushed += 1
    }
    for (const b of value) {
      this.bytes.push(b)
      pushed += 1
    }
    // The new size is `maxSize` less the room eviction left, `limit - size`; both differences are ordered,
    // and a size past `limit`, which only a caller writing the public fields makes, counts no room.
    const size: i32 = this.size
    let room: i32 = 0
    if (size >= 0 && limit > size) {
      room = limit - size
    }
    let grown: i32 = 0
    if (room >= 0 && max > room) {
      grown = max - room
    }
    this.size = grown
    return toI32(pushed)
  }

  /**
   * Sets the maximum size, evicting what no longer fits (§4.3).
   * @param maxSize The new maximum, in octets as §4.1 counts them.
   * @returns Whether it was set: false, with nothing changed or evicted, for a negative one.
   */
  resize(maxSize: i32): boolean {
    if (maxSize < 0) {
      return false
    }
    this.maxSize = maxSize
    this.evictTo(maxSize)
    return true
  }
}

/** The four kinds of representation, as the decoder's `switch` reads them. */
const HPACK_REP_INDEXED: i32 = 0
const HPACK_REP_INCREMENTAL: i32 = 1
const HPACK_REP_SIZE_UPDATE: i32 = 2
const HPACK_REP_NEVER: i32 = 3
const HPACK_REP_WITHOUT: i32 = 4

/** Which representation a block's next byte starts (§6, Figures 5–12). */
const hpackRepresentationOf = (b: i32): i32 => {
  if ((b & 128) !== 0) {
    return HPACK_REP_INDEXED
  }
  if ((b & 64) !== 0) {
    return HPACK_REP_INCREMENTAL
  }
  if ((b & 32) !== 0) {
    return HPACK_REP_SIZE_UPDATE
  }
  if ((b & 16) !== 0) {
    return HPACK_REP_NEVER
  }
  return HPACK_REP_WITHOUT
}

/**
 * The size classes of a decoded field's storage: class `j` holds arrays made
 * with room for 2^j octets, up to 2^23, past any header list a connection
 * would accept; a longer field grows the last class's array once.
 */
const HPACK_FIELD_CLASSES: i32 = 24

/**
 * What an `HpackDecoder` decodes a block with: the read position, reset for
 * each block; a literal's name and value as they are read, before they are
 * counted, copied or indexed; and the arrays the fields gave back, by size
 * class, each class made when first needed.
 */
export class HpackWork {
  /** @internal The read position, reset for each block by `HpackDecoder.decode`; not for callers. */
  cursor: HpackCursor
  /** @internal A literal's new name as it is read, by `HpackDecoder`; not for callers. */
  nameScratch: u8[]
  /** @internal A literal's value as it is read, by `HpackDecoder`; not for callers. */
  valueScratch: u8[]
  private pools: u8[][][]

  /** Empty scratch arrays, a cursor over nothing, and no pools until a field needs one. */
  constructor() {
    this.nameScratch = []
    this.valueScratch = []
    const nothing: i32 = 0
    this.cursor = new HpackCursor(this.nameScratch, nothing, nothing)
    this.pools = []
  }

  /**
   * The smallest size class with room for `length` octets: the first `j` with 2^j past it, at most the last.
   * @internal Called by `HpackDecoder` as it gives fields back; not for callers.
   */
  classOf(length: i32): i32 {
    // The bits `length` takes, which is that class; `Math.clz32` reads a negative one as 32 bits.
    const bits: i32 = length > 0 ? 32 - Math.clz32(length) : 0
    return bits < HPACK_FIELD_CLASSES ? bits : HPACK_FIELD_CLASSES - 1
  }

  /**
   * The pool of class `j`, made the first time a field needs it.
   * @internal Called by `HpackDecoder` as it gives fields back; not for callers.
   */
  pool(j: i32): u8[][] {
    const at: i32 = j > 0 ? j : 0
    const pools: u8[][][] = this.pools
    while (toI32(pools.length) <= at) {
      const fresh: u8[][] = []
      pools.push(fresh)
    }
    const n: i32 = toI32(pools.length)
    if (at >= 0 && at < n) {
      return pools[at]
    }
    // Not reached: the loop above grew `pools` past `at`.
    const fresh: u8[][] = []
    pools.push(fresh)
    return fresh
  }

  /**
   * An array of exactly `length` octets for the caller to overwrite: one an earlier block gave back to
   * its class's pool, made that long, or, once the pool is empty, a new one made with the class's room.
   * One given back by a field of the same length, as most are on a connection that repeats its
   * requests, needs no change; any other of its class is under `length` octets away.
   * @internal Called by `HpackDecoder` for each field it answers; not for callers.
   */
  take(length: i32): u8[] {
    const j: i32 = this.classOf(length)
    const pool: u8[][] = this.pool(j)
    const kept: i32 = toI32(pool.length)
    if (kept > 0 && toI32(pool.length) > 0) {
      const out: u8[] = pool[kept - 1]
      pool.pop()
      fitOctets(out, length)
      return out
    }
    // `classOf` answers below `HPACK_FIELD_CLASSES`, so the room is at most 2^23 and an unsigned shift holds it.
    const room: u32 = toU32(1) << toU32(j)
    // One allocation of the class's room; the guard proves its length.
    const size: i32 = room < toU32(8388609) ? toI32(room) : 0
    const made: u8[] = size > 0 ? new Array<u8>(size) : []
    fitOctets(made, length)
    return made
  }

  /**
   * Empties each array given back at this block's start that the block did not take again, so a
   * reference a caller kept past its block reads nothing. Those are the last of each pool: the ones
   * under them were emptied by an earlier call, and the first empty one ends the walk. Class 0 holds
   * only empty arrays.
   * @internal Called by `HpackDecoder` as each `decode` ends; not for callers.
   */
  emptyIdle(): void {
    for (const pool of this.pools) {
      for (let i: i32 = toI32(pool.length) - 1; i >= 0 && i < toI32(pool.length); i -= 1) {
        const bytes: u8[] = pool[i]
        if (toI32(bytes.length) <= 0) {
          break
        }
        hpackEmpty(bytes)
      }
    }
  }

  /**
   * A pooled copy of `src[at, at + n)`, a window the caller has checked.
   * @internal Called by `HpackDecoder` for each field it answers; not for callers.
   */
  copyOf(src: u8[], at: i32, n: i32): u8[] {
    const out: u8[] = this.take(n)
    overwriteOctets(out, src, at, n)
    return out
  }

  /**
   * A pooled copy of the octets of the ASCII string `text`.
   * @internal Called by `HpackDecoder` for each static name and value it answers; not for callers.
   */
  textOf(text: string): u8[] {
    const n: i32 = toI32(text.length)
    const out: u8[] = this.take(n)
    for (let i: i32 = 0; i < n && i < toI32(out.length); i += 1) {
      out[i] = toU8(text.charCodeAt(i))
    }
    return out
  }
}

/**
 * One HTTP/2 connection's receiving side: its dynamic table, the SETTINGS
 * limit the table may grow to, and the header-list limit.
 *
 * `decode` answers the block's fields in `names`, `values` and `neverIndexed`,
 * which it empties and refills on every call. Each name and value is an array
 * the decoder owns, taken from its working storage's pools by its length and
 * given back, emptied, at the next block, so **a field is valid until the next
 * `decode`**: a caller that keeps one past it copies it, since the next block
 * may refill the same array with another field.
 *
 * That is what keeps the storage a peer can make a connection hold bounded by
 * the header-list limit, however many blocks it sends and whatever becomes of
 * their streams (`docs/security/http2.md`, H2-1): a class `j` array holds a
 * field of at least 2^(j-1) octets, so no class ever holds more than about
 * twice the limit, and only the classes up to log2 of the limit, plus one, hold
 * any. `settingsLimit` is the SETTINGS_HEADER_TABLE_SIZE this endpoint
 * advertised and the peer acknowledged; the table starts at it.
 * `maxHeaderListSize` counts each field as its name, its value and 32 bytes, as
 * SETTINGS_MAX_HEADER_LIST_SIZE does (RFC 9113 §6.5.2).
 */
export class HpackDecoder {
  /** The dynamic table, as the blocks decoded so far have left it. */
  table: HpackTable
  private huffman: HpackHuffman
  /**
   * The SETTINGS_HEADER_TABLE_SIZE in force, in octets: a size update above it is refused. Set by the
   * constructor and `setSettingsLimit`, and put back to 4096 by `http2.ts`'s `restart`.
   */
  settingsLimit: i32
  /**
   * The header-list limit, in octets counted as RFC 9113 §6.5.2 counts them: the field that takes the
   * block's running total past it, and every one after, is dropped and `decode` answers
   * `HPACK_LIST_TOO_LARGE`.
   */
  maxHeaderListSize: i32
  /**
   * The smallest limit set since the last size update, or -1 when none is owed.
   * @internal Cleared by `http2.ts` when a connection restarts; not for callers.
   */
  owedUpdate: i32
  /**
   * The fatal error a decode met, or `HPACK_ERR_ARGUMENT` from the start for a decoder made with a
   * negative limit; every later decode answers it. 0 until then.
   * @internal Cleared by `http2.ts` when a connection restarts; not for callers.
   */
  failed: i32
  /**
   * The names of the last block's fields, in order: the fields before the list passed its limit, and none
   * after a negative answer. Each array is the decoder's, valid until the next `decode`.
   */
  names: u8[][]
  /** The values of the last block's fields, by the same position as `names`, and valid as long. */
  values: u8[][]
  /** Whether each field of the last block came never indexed (§6.2.3), by the same position as `names`. */
  neverIndexed: boolean[]
  /** The storage a block is decoded with, made by the first `decode`, so an idle connection holds none. */
  private work: HpackWork | null = null
  /**
   * The octets the decoder has moved through its dynamic table, counted where
   * they move: each name or value it copies out of the dynamic table (a static
   * entry's do not count), and each octet `table.add` pushes in. The budget
   * (`HPACK_COPY_FACTOR`) is charged before a literal's copies, from the
   * sizes it will copy; this counts what was copied, so that tests can hold
   * the two equal. It is public so that tests can read it.
   */
  tableCopied: i64 = 0
  /**
   * Octets a block may always have copied, whatever `HPACK_COPY_FACTOR` allows it. 0 by default. A field's
   * copies cost at most twice its size, so at twice the header-list limit no list within it is ever refused
   * for its copies.
   */
  copyFloor: i64 = 0

  /**
   * A decoder with an empty table, holding no working storage until the first `decode`.
   * @param settingsLimit The SETTINGS_HEADER_TABLE_SIZE in force, in octets; the table starts at it.
   *   When it is negative the decoder is refused: every `decode` answers `HPACK_ERR_ARGUMENT`.
   * @param maxHeaderListSize The header-list limit, in octets as RFC 9113 §6.5.2 counts them; a negative one
   *   refuses the decoder as a negative `settingsLimit` does.
   */
  constructor(settingsLimit: i32, maxHeaderListSize: i32) {
    this.table = new HpackTable(settingsLimit)
    this.huffman = new HpackHuffman()
    this.settingsLimit = settingsLimit
    this.maxHeaderListSize = maxHeaderListSize
    this.owedUpdate = -1
    this.failed = maxHeaderListSize < 0 || settingsLimit < 0 ? HPACK_ERR_ARGUMENT : 0
    this.names = []
    this.values = []
    this.neverIndexed = []
  }

  /** The decoder's working storage, made the first time it is asked for. */
  private working(): HpackWork {
    const work: HpackWork | null = this.work
    if (work !== null) {
      return work
    }
    const made: HpackWork = new HpackWork()
    this.work = made
    return made
  }

  /**
   * Takes a new SETTINGS_HEADER_TABLE_SIZE, once the peer has acknowledged it.
   * A limit below the table's current maximum obliges the peer's encoder to
   * begin its next block with an update to at most the smallest limit set
   * since its last one (§4.2); the decoder holds it to that.
   * @param limit The acknowledged limit, in octets. The table's own maximum does not change until the peer's
   *   size update.
   * @returns Whether the limit was taken: false, with nothing changed, for a negative one.
   */
  setSettingsLimit(limit: i32): boolean {
    if (limit < 0) {
      return false
    }
    this.settingsLimit = limit
    if (limit < this.table.maxSize && (this.owedUpdate < 0 || limit < this.owedUpdate)) {
      this.owedUpdate = limit
    }
    return true
  }

  /** Makes `out` the name at static or dynamic index `index`, which must be in range and `length` octets. */
  private readNameAt(index: i32, length: i32, out: u8[]): void {
    if (index <= HPACK_STATIC_LENGTH) {
      hpackEmpty(out)
      hpackAppendText(out, hpackStaticName(index))
      return
    }
    fitOctets(out, length)
    overwriteOctets(out, this.table.bytes, this.table.nameStart(hpackDynamicIndex(index)), length)
    this.countCopied(length)
  }

  /** A pooled copy of the name at static or dynamic index `index`, which must be in range and `length` octets. */
  private nameOf(index: i32, length: i32): u8[] {
    const work: HpackWork = this.working()
    if (index <= HPACK_STATIC_LENGTH) {
      return work.textOf(hpackStaticName(index))
    }
    this.countCopied(length)
    return work.copyOf(this.table.bytes, this.table.nameStart(hpackDynamicIndex(index)), length)
  }

  /**
   * Answers the field at static or dynamic index `index`, which must be in range and cost `size`: pooled
   * copies of its name and its value, which the table holds one after the other.
   */
  private pushIndexed(index: i32, size: i32): void {
    const nameLength: i32 = this.nameLengthAt(index)
    this.names.push(this.nameOf(index, nameLength))
    const work: HpackWork = this.working()
    if (index <= HPACK_STATIC_LENGTH) {
      this.values.push(work.textOf(hpackStaticValue(index)))
      return
    }
    // The size is the overhead, the name and the value, so what is left is the value's length; the tests
    // are what prove both differences, and only an empty value fails the last.
    const octets: i32 = size > HPACK_ENTRY_OVERHEAD ? size - HPACK_ENTRY_OVERHEAD : 0
    const valueLength: i32 = nameLength >= 0 && octets > nameLength ? octets - nameLength : 0
    this.values.push(
      work.copyOf(this.table.bytes, this.table.valueStart(hpackDynamicIndex(index)), valueLength)
    )
    this.countCopied(valueLength)
  }

  /** How many octets the name at `index` has. */
  private nameLengthAt(index: i32): i32 {
    if (index <= HPACK_STATIC_LENGTH) {
      return toI32(hpackStaticName(index).length)
    }
    return this.table.nameLength(hpackDynamicIndex(index))
  }

  /** What the entry at `index` counts towards a header list, without building it. */
  private sizeAt(index: i32): i64 {
    if (index <= HPACK_STATIC_LENGTH) {
      return (
        toI64(toI32(hpackStaticName(index).length)) +
        toI64(toI32(hpackStaticValue(index).length)) +
        toI64(HPACK_ENTRY_OVERHEAD)
      )
    }
    return toI64(this.table.entrySize(hpackDynamicIndex(index)))
  }

  /**
   * Adds `n` octets, when there are any, to `tableCopied`. The count is a statistic that tests read as a
   * difference between two reads, never a length or a decision, so it wraps mod 2^64 rather than panic:
   * the difference stays exact across a wrap, and reaching one takes 2^63 octets.
   */
  private countCopied(n: i32): void {
    if (n > 0) {
      this.tableCopied = wrappingAdd(this.tableCopied, toI64(n))
    }
  }

  /** Whether `index` names an entry of either table. */
  private hasIndex(index: i32): boolean {
    return index >= 1 && toI64(index) <= toI64(HPACK_STATIC_LENGTH) + toI64(this.table.count())
  }

  /**
   * Empties the fields and gives each one's array back to its class's pool, for the next block: last
   * field first and its value before its name, the reverse of the order `take` is asked in, so that a
   * block like the last one gets each field's own array back, already its length.
   */
  private clear(): void {
    const names: u8[][] = this.names
    const values: u8[][] = this.values
    if (toI32(names.length) > 0 || toI32(values.length) > 0) {
      const work: HpackWork = this.working()
      while (toI32(names.length) > 0 || toI32(values.length) > 0) {
        hpackGiveBack(work, values)
        hpackGiveBack(work, names)
      }
    }
    const neverIndexed: boolean[] = this.neverIndexed
    while (toI32(neverIndexed.length) > 0) {
      neverIndexed.pop()
    }
  }

  /**
   * Decodes one whole header block, `block[off, off + len)`, and answers
   * `HPACK_OK`, `HPACK_LIST_TOO_LARGE` or a negative `HPACK_ERR_*` code; the
   * module comment lists what each means. After a negative answer the fields
   * are empty and the decoder is spent.
   * @param block The bytes holding the block; only read during the call, since every field is copied out.
   *   One of this decoder's own fields, which the call gives back, is read as an empty array.
   * @param off Where the block starts in `block`.
   * @param len How many bytes the block has.
   * @returns `HPACK_OK`; `HPACK_LIST_TOO_LARGE` when the list passed `maxHeaderListSize`; or one of
   *   `HPACK_ERR_TRUNCATED`, `HPACK_ERR_INTEGER_OVERFLOW`, `HPACK_ERR_INDEX`, `HPACK_ERR_HUFFMAN_PADDING`,
   *   `HPACK_ERR_HUFFMAN_EOS`, `HPACK_ERR_TABLE_SIZE`, `HPACK_ERR_SIZE_UPDATE_POSITION`,
   *   `HPACK_ERR_SIZE_UPDATE_MISSING` or `HPACK_ERR_COPY_BUDGET`, which every later call answers again;
   *   `HPACK_ERR_ARGUMENT`, reading nothing, from a decoder made with a negative limit; or
   *   `HPACK_ERR_WINDOW`, reading nothing, the fields cleared and the decoder not spent, when `off` or `len`
   *   is negative or the window runs past `block.length`.
   */
  decode(block: u8[], off: i32, len: i32): i32 {
    // A block that is itself one of the last block's fields counts as emptied with them, since a field
    // of this block may overwrite its array: any window of it but the empty one lies outside it.
    const gone: boolean = this.holds(block) && (off !== 0 || len !== 0)
    this.clear()
    // A spent decoder has no array to empty: the decode that failed gave back and emptied them all.
    if (this.failed !== 0) {
      return this.failed
    }
    const result: i32 = gone ? HPACK_ERR_WINDOW : this.decodeWindow(block, off, len)
    this.working().emptyIdle()
    return result
  }

  /** Whether `block` is the array of one of the last block's fields. */
  private holds(block: u8[]): boolean {
    return this.names.includes(block) || this.values.includes(block)
  }

  /** `decode` by a decoder that is not spent, once the last block's fields are given back. */
  private decodeWindow(block: u8[], off: i32, len: i32): i32 {
    const cursor: HpackCursor = this.working().cursor
    // A window outside `block` is the caller's mistake, answered rather than
    // read short, and the decoder is not spent by it.
    if (!cursor.reset(block, off, len)) {
      return HPACK_ERR_WINDOW
    }
    const result: i32 = this.decodeFields(cursor)
    if (result < 0) {
      this.failed = result
      this.clear()
    }
    return result
  }

  /**
   * The body of `decode`: one pass over the representations.
   *
   * A field is counted against the header-list limit before it is copied out,
   * and one past the limit is never copied. That is what keeps a block of
   * one-byte indexes, each naming a large dynamic entry, from copying the
   * entry's size per byte read: past the limit an indexed field costs a
   * lookup and nothing else, and a literal whose name is an index costs its
   * value's octets, which the block holds, and a lookup. The one copy a peer
   * can ask for past the limit is a literal with incremental indexing, which
   * the table must take: its name and value are copied into the table, at
   * most the table's maximum size per field, after its name is copied into
   * the scratch when it is an index, and a block whose copies pass
   * `HPACK_COPY_FACTOR` times the larger of the table's size and its own
   * length, and `copyFloor`, ends the connection (`docs/security/http2.md`, H2-1). A
   * literal's strings are read into the two scratch arrays, which the block's
   * own length and the table's size bound, and a field within the limit is
   * copied into the pools, which the limit bounds; nothing is allocated once
   * those have grown to the largest block and list seen.
   */
  private decodeFields(c: HpackCursor): i32 {
    // Unsigned sums: each field adds at most about 2^32, and a block holds fewer than 2^31 fields.
    let listSize: u64 = 0
    let tooLarge: boolean = false
    let sawField: boolean = false
    // What this block has asked the table to copy, against its budget.
    let copied: u64 = 0
    const length: i64 = toI64(c.end) - toI64(c.pos)
    const buf: u8[] = c.buf
    if (this.owedUpdate >= 0) {
      const at: i32 = c.pos
      if (at >= c.end) {
        return HPACK_ERR_SIZE_UPDATE_MISSING
      }
      if (at < 0 || at >= toI32(buf.length)) {
        return HPACK_ERR_TRUNCATED
      }
      if (hpackRepresentationOf(toI32(buf[at])) !== HPACK_REP_SIZE_UPDATE) {
        return HPACK_ERR_SIZE_UPDATE_MISSING
      }
    }
    while (c.pos < c.end) {
      const at: i32 = c.pos
      if (at < 0 || at >= toI32(buf.length)) {
        return HPACK_ERR_TRUNCATED
      }
      const rep: i32 = hpackRepresentationOf(toI32(buf[at]))
      switch (rep) {
        case HPACK_REP_SIZE_UPDATE: {
          if (sawField) {
            return HPACK_ERR_SIZE_UPDATE_POSITION
          }
          const size: i32 = hpackDecodeInteger(c, 5)
          if (size < 0) {
            return size
          }
          if (size > this.settingsLimit || (this.owedUpdate >= 0 && size > this.owedUpdate)) {
            return HPACK_ERR_TABLE_SIZE
          }
          this.owedUpdate = -1
          this.table.resize(size)
          break
        }
        case HPACK_REP_INDEXED: {
          const index: i32 = hpackDecodeInteger(c, 7)
          if (index < 0) {
            return index
          }
          if (!this.hasIndex(index)) {
            return HPACK_ERR_INDEX
          }
          sawField = true
          const size: i64 = this.sizeAt(index)
          listSize += toU64(size)
          tooLarge = tooLarge || listSize > toU64(this.maxHeaderListSize)
          if (!tooLarge) {
            this.pushIndexed(index, toI32(size))
            this.neverIndexed.push(false)
          }
          break
        }
        default: {
          const index: i32 = hpackDecodeInteger(c, rep === HPACK_REP_INCREMENTAL ? 6 : 4)
          if (index < 0) {
            return index
          }
          if (index !== 0 && !this.hasIndex(index)) {
            return HPACK_ERR_INDEX
          }
          const work: HpackWork = this.working()
          // A new name is read into the scratch; one named by index stays in its table until it is needed.
          const name: u8[] = work.nameScratch
          const replace: boolean = true
          if (index === 0) {
            const status: i32 = readString(this.huffman, c, name, replace)
            if (status < 0) {
              return status
            }
          }
          const value: u8[] = work.valueScratch
          const status: i32 = readString(this.huffman, c, value, replace)
          if (status < 0) {
            return status
          }
          const nameLength: i32 = index === 0 ? toI32(name.length) : this.nameLengthAt(index)
          const size: i64 = toI64(nameLength) + toI64(toI32(value.length)) + toI64(HPACK_ENTRY_OVERHEAD)
          sawField = true
          listSize += toU64(size)
          tooLarge = tooLarge || listSize > toU64(this.maxHeaderListSize)
          const incremental: boolean = rep === HPACK_REP_INCREMENTAL
          const fits: boolean = size <= toI64(this.table.maxSize)
          // The table copies the field in, and an indexed name out first.
          const added: boolean = incremental && fits
          const nameOut: i64 = index !== 0 ? toI64(nameLength) : toI64(0)
          // The size is at least the overhead, so the unsigned difference does not wrap.
          const cost: u64 = added ? toU64(size) - toU64(HPACK_ENTRY_OVERHEAD) + toU64(nameOut) : toU64(0)
          copied += cost
          const maxSize: i64 = toI64(this.table.maxSize)
          const scale: i64 = maxSize > length ? maxSize : length
          if (copied > toU64(HPACK_COPY_FACTOR) * toU64(scale) && copied > toU64(this.copyFloor)) {
            return HPACK_ERR_COPY_BUDGET
          }
          // An indexed name is copied out only when the table takes the field,
          // into the scratch, or the program does, straight into its field; both
          // before the table changes, since adding the field, or emptying the
          // table for one too large, may evict the entry the name came from and
          // move what `bytes` holds (§4.4). A field that is neither costs its
          // value's octets and a lookup.
          if (index !== 0 && added) {
            this.readNameAt(index, nameLength, name)
          }
          if (!tooLarge) {
            const from: i32 = 0
            this.names.push(
              index === 0 || added
                ? work.copyOf(name, from, toI32(name.length))
                : this.nameOf(index, nameLength)
            )
            this.values.push(work.copyOf(value, from, toI32(value.length)))
            this.neverIndexed.push(rep === HPACK_REP_NEVER)
          }
          if (added) {
            this.countCopied(this.table.add(name, value))
          } else if (incremental) {
            const nothing: i32 = 0
            this.table.evictTo(nothing)
          }
        }
      }
    }
    return tooLarge ? HPACK_LIST_TOO_LARGE : HPACK_OK
  }
}

/**
 * Gives the last field of `list` back to its class's pool in `work`, as long as it is, for this block
 * to overwrite or `HpackWork.emptyIdle` to empty; nothing once `list` is empty.
 */
const hpackGiveBack = (work: HpackWork, list: u8[][]): void => {
  const n: i32 = toI32(list.length)
  if (n > 0 && toI32(list.length) > 0) {
    const bytes: u8[] = list[n - 1]
    list.pop()
    work.pool(work.classOf(toI32(bytes.length))).push(bytes)
  }
}

/**
 * One HTTP/2 connection's sending side: its dynamic table and the size
 * updates it owes the peer.
 *
 * The table starts at `maxSize`, which both ends must already agree on —
 * HTTP/2's 4096 until SETTINGS say otherwise — so no update is sent for it.
 */
export class HpackEncoder {
  /** The dynamic table, which `encodeField` adds to and `setMaxTableSize` resizes. */
  table: HpackTable
  /** @internal Read by `http2.ts` to size a field's strings with `hpackHuffmanLength`; not for callers. */
  huffman: HpackHuffman
  /**
   * The smallest size set since the last block, or -1 when no update is owed. An encoder made with a
   * negative size owes one from the start, so that `encodeField` looks at the table's size only when an
   * update is owed.
   * @internal Cleared by `http2.ts` when a connection restarts; not for callers.
   */
  owedMinimum: i32

  /**
   * An encoder with an empty table, owing no size update.
   * @param maxSize The table's maximum size, in octets, which both ends already agree on. When it is
   *   negative the encoder is refused: `encodeField` answers false until `setMaxTableSize` gives it a size.
   */
  constructor(maxSize: i32) {
    this.table = new HpackTable(maxSize)
    this.huffman = new HpackHuffman()
    this.owedMinimum = maxSize < 0 ? 0 : -1
  }

  /**
   * Sets the table's maximum size, which must not pass the peer's
   * SETTINGS_HEADER_TABLE_SIZE; the encoder cannot know that limit, so it is
   * the caller's to keep. Call it between blocks: the next `encodeField`
   * begins with the update, or with two when the size went down and then up
   * again, the smallest first (§4.2).
   * @param maxSize The new maximum, in octets.
   * @returns Whether it was set: false, with nothing changed and no update owed for it, for a negative one.
   */
  setMaxTableSize(maxSize: i32): boolean {
    if (!this.table.resize(maxSize)) {
      return false
    }
    if (this.owedMinimum < 0 || maxSize < this.owedMinimum) {
      this.owedMinimum = maxSize
    }
    return true
  }

  /**
   * The index of an entry holding both `name` and `value`, or 0 when neither
   * table has one. The static table is searched first, then the dynamic one
   * from the newest entry. `first` is `staticNamed(name)`: Appendix A
   * keeps the entries of one name together, so only that run can match.
   */
  private findField(first: i32, name: u8[], value: u8[]): i32 {
    const fixed: i32 = staticHolding(first, name, value)
    if (fixed > 0) {
      return fixed
    }
    // The dynamic table holds at most `maxSize / 32` entries, under 2^26, so the literal cap never stops
    // the walk; it is what proves neither the counter nor the index can overflow. The 61 is
    // `HPACK_STATIC_LENGTH`, spelled out because the bounds prover reads only a literal.
    const n: i32 = this.table.count()
    for (let i: i32 = 1; i <= n && i < 1073741824; i += 1) {
      const t: HpackTable = this.table
      if (
        hpackSameAsWindow(name, t.bytes, t.nameStart(i), t.nameLength(i)) &&
        hpackSameAsWindow(value, t.bytes, t.valueStart(i), t.valueLength(i))
      ) {
        return 61 + i
      }
    }
    return 0
  }

  /** The lowest index whose dynamic entry has `name`, or 0 when none does. */
  private findDynamicName(name: u8[]): i32 {
    // The literal cap and the 61 are as in `findField`.
    const n: i32 = this.table.count()
    for (let i: i32 = 1; i <= n && i < 1073741824; i += 1) {
      if (hpackSameAsWindow(name, this.table.bytes, this.table.nameStart(i), this.table.nameLength(i))) {
        return 61 + i
      }
    }
    return 0
  }

  /**
   * Appends one field to the block in `out`: by index when a table holds it
   * and `indexing` is not `HPACK_INDEX_NEVER`, else as a literal of the kind
   * `indexing` names, its name by index when a table has it and its strings
   * Huffman-coded when `huffman` is true.
   * @param out The block being built; the field, after any size update owed, is appended to it.
   * @param name The field's name; read, and copied into the table under incremental indexing, not kept.
   * @param value The field's value, treated as `name` is.
   * @param indexing `HPACK_INDEX_INCREMENTAL`, `HPACK_INDEX_WITHOUT` or `HPACK_INDEX_NEVER`.
   * @param huffman Whether a literal's strings are Huffman-coded; a field sent by index ignores it.
   * @returns Whether the field was appended: false, with `out` and the table as they were, for any other
   *   `indexing` and for an encoder made with a negative size.
   */
  encodeField(out: u8[], name: u8[], value: u8[], indexing: i32, huffman: boolean): boolean {
    if (indexing < HPACK_INDEX_INCREMENTAL || indexing > HPACK_INDEX_NEVER) {
      return false
    }
    if (this.owedMinimum >= 0) {
      if (this.table.maxSize < 0) {
        return false
      }
      if (this.owedMinimum < this.table.maxSize) {
        appendInteger(out, 32, 31, this.owedMinimum)
      }
      appendInteger(out, 32, 31, this.table.maxSize)
      this.owedMinimum = -1
    }
    const named: i32 = staticNamed(name)
    if (indexing !== HPACK_INDEX_NEVER) {
      const full: i32 = this.findField(named, name, value)
      if (full > 0) {
        appendInteger(out, 128, 127, full)
        return true
      }
    }
    const nameIndex: i32 = named > 0 ? named : this.findDynamicName(name)
    switch (indexing) {
      case HPACK_INDEX_INCREMENTAL:
        appendInteger(out, 64, 63, nameIndex)
        break
      case HPACK_INDEX_WITHOUT:
        appendInteger(out, 0, 15, nameIndex)
        break
      default:
        appendInteger(out, 16, 15, nameIndex)
    }
    appendLiteral(this.huffman, out, nameIndex, name, value, huffman)
    if (indexing === HPACK_INDEX_INCREMENTAL) {
      this.table.add(name, value)
    }
    return true
  }
}

/**
 * The header block a connection sent last and the fields it came from, so
 * that a block repeating them is not encoded again.
 *
 * It is only for an encoder that never sends `HPACK_INDEX_INCREMENTAL`: its
 * dynamic table stays empty, so a field's bytes depend on nothing but the
 * field. The caller asks `holds` of each field in turn, `cut`s the block to
 * the leading ones that match, then encodes the rest onto `block`, calling
 * `keep` after each. A field with a never-indexed value ends what is kept, by
 * `stop`, so such a value is never compared with what a later response says.
 */
export class HpackRepeat {
  /**
   * The block: the fields kept, then those encoded after `stop` or past the caps.
   * @internal Filled and sent by `nish/net/http2`; not for callers.
   */
  block: u8[]
  /** Each kept field's name and value, end to end. */
  private octets: u8[]
  /** Where each kept field's name ends in `octets`. */
  private nameEnds: i32[]
  /** Where each kept field's value ends in `octets`, which is where the next name starts. */
  private valueEnds: i32[]
  /** Where each kept field's encoding ends in `block`. */
  private blockEnds: i32[]
  /** Whether `keep` still keeps: false once a field was passed over, since only a prefix can repeat. */
  private open: boolean

  /**
   * Holds nothing.
   * @internal Built by `Http2Connection`; not for callers.
   */
  constructor() {
    this.block = []
    this.octets = []
    this.nameEnds = []
    this.valueEnds = []
    this.blockEnds = []
    this.open = true
  }

  /**
   * Whether field `i` of the block kept is `name` with `value`.
   * @internal Called by `Http2Connection`; not for callers.
   * @param i The field's place in the block, from 0.
   * @param name The name to compare; only read.
   * @param value The value to compare; only read.
   * @returns False for a place past the fields kept.
   */
  holds(i: u32, name: u8[], value: u8[]): boolean {
    if (i >= toU32(this.nameEnds.length) || i >= toU32(this.valueEnds.length)) {
      return false
    }
    const before: u32 = i > 0 ? i - 1 : 0
    const start: i32 = i > 0 && before < toU32(this.valueEnds.length) ? this.valueEnds[before] : 0
    const middle: i32 = this.nameEnds[i]
    return (
      toI64(middle) - toI64(start) === toI64(name.length) &&
      toI64(this.valueEnds[i]) - toI64(middle) === toI64(value.length) &&
      hpackSameAsWindow(name, this.octets, start, toI32(name.length)) &&
      hpackSameAsWindow(value, this.octets, middle, toI32(value.length))
    )
  }

  /**
   * Shortens the block to its first `fields` fields, ready for the next to be
   * encoded onto it. What it drops is zeroed.
   * @internal Called by `Http2Connection`; not for callers.
   * @param fields How many leading fields to leave; more than are kept leaves what is kept.
   */
  cut(fields: u32): void {
    this.leave(fields)
    const last: i32 = toI32(this.valueEnds.length) - 1
    const octets: i32 = last >= 0 && last < toI32(this.valueEnds.length) ? this.valueEnds[last] : 0
    shortenZeroed(this.octets, octets)
    const encoded: i32 = last >= 0 && last < toI32(this.blockEnds.length) ? this.blockEnds[last] : 0
    shortenZeroed(this.block, encoded)
    this.open = true
  }

  /**
   * Keeps the field just encoded at the end of `block`, unless the caps are
   * reached: 64 fields, and 1,024 octets of names and values.
   * @internal Called by `Http2Connection`; not for callers.
   * @param name The field's name, copied.
   * @param value The field's value, copied.
   */
  keep(name: u8[], value: u8[]): void {
    const size: i64 =
      toI64(toI32(this.octets.length)) + toI64(toI32(name.length)) + toI64(toI32(value.length))
    if (
      !this.open ||
      size > toI64(HPACK_REPEAT_OCTETS) ||
      toI32(this.nameEnds.length) >= HPACK_REPEAT_FIELDS
    ) {
      this.open = false
      return
    }
    const from: i32 = 0
    hpackAppend(this.octets, name, from, toI32(name.length))
    this.nameEnds.push(toI32(this.octets.length))
    hpackAppend(this.octets, value, from, toI32(value.length))
    this.valueEnds.push(toI32(this.octets.length))
    this.blockEnds.push(toI32(this.block.length))
  }

  /** Drops the ends of every field after the first `fields`. */
  private leave(fields: u32): void {
    while (toI32(this.nameEnds.length) > 0 && toU32(this.nameEnds.length) > fields) {
      this.nameEnds.pop()
    }
    while (toI32(this.valueEnds.length) > 0 && toU32(this.valueEnds.length) > fields) {
      this.valueEnds.pop()
    }
    while (toI32(this.blockEnds.length) > 0 && toU32(this.blockEnds.length) > fields) {
      this.blockEnds.pop()
    }
  }

  /**
   * Keeps no field after the ones kept so far, until the next `cut`.
   * @internal Called by `Http2Connection`; not for callers.
   */
  stop(): void {
    this.open = false
  }

  /**
   * Keeps no field at all, leaving `block` to be sent; the next `cut` empties it.
   * @internal Called by `Http2Connection`; not for callers.
   */
  forget(): void {
    shortenZeroed(this.octets, 0)
    this.leave(toU32(0))
    this.open = false
  }
}
