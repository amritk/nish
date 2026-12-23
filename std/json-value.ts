/**
 * `nish/json-value` — any JSON document as a tree a program can read, build
 * and write back, with every number kept as the text it was written in.
 *
 * `nish/json-typed` reads JSON into a class the program declares, which is the
 * fast and safe way when the shape is known. This module is for when it is
 * not: a configuration file, a proxy that rewrites one field and passes the
 * rest through, a tool that prints whatever it was given.
 *
 *     import { JsonDocument, JSON_VALUE_NUMBER } from "nish/json-value"
 *     import { JsonLimits } from "nish/json-tokenizer"
 *
 *     const doc = new JsonDocument(new JsonLimits())
 *     const root = doc.parseText('{"id":18446744073709551615,"tags":["a","b"]}')
 *     if (root < 0) {
 *       // a JSON_TOK_ERR_* code, or JSON_VALUE_ERR_DUPLICATE; the byte is doc.errorAt
 *     }
 *     const id = doc.get(root, "id")
 *     doc.kind(id) === JSON_VALUE_NUMBER   // true
 *     doc.isU64(id)                        // true; doc.isI64(id) is false
 *     doc.numberText(id)                   // "18446744073709551615", as written
 *     doc.stringify(root)                  // the same text back, byte for byte
 *
 * **A value is a handle.** `JsonValue` is an `i32` naming one value of the
 * document that made it, and every reader and builder is a method of that
 * document. A handle stays valid until the document parses again or is
 * `clear`ed, which forgets every value at once and keeps the memory: the
 * nodes, the member slots and the bytes of every string and number live in a
 * handful of arrays the document owns and reuses. A server keeps one document
 * and parses each request into it, and once the arrays have grown to the
 * largest request seen, parsing allocates nothing.
 *
 * A handle carries the generation of the document's contents it was made in,
 * which moves on at every `parse` and `clear`, so a handle kept from an earlier
 * request names nothing in the next one, even when the next one has the same
 * shape: it is `JSON_VALUE_NONE` to `kind`, and every reader answers its empty
 * value for it rather than another document's.
 *
 * The generation has 511 values and moves by one at a `clear`, one at a parse
 * and two at a parse that fails, so the check misses only a handle kept across
 * exactly a multiple of 511 of those steps; a program must not keep handles
 * across documents, and this catches the mistake rather than licensing it. A
 * negative handle, or one past the last value, is `JSON_VALUE_NONE` too.
 *
 * **The document's size is bounded.** Each value costs about 46 bytes of the
 * arrays the document keeps for its life, 66 after a `parseRanged`, on top of
 * the decoded text of its
 * strings, keys and numbers, which `JsonLimits.maxTotalBytes` bounds through
 * the input (`docs/security/json.md`, JSON-10). `maxValues` caps the first
 * part by capping how many values one document holds:
 * `JSON_VALUE_DEFAULT_MAX_VALUES` unless the program sets it, at most
 * `JSON_VALUE_MAX_VALUES`. A parse that would make one more is
 * `JSON_VALUE_ERR_VALUES` at the byte of the value that does not fit, and a
 * builder answers the same code.
 *
 * **Numbers are lossless.** A number keeps its source text, and is read as
 * whatever the caller asks for when it asks: `i64` and `u64` when the text is
 * an integer that fits (`isI64`, `isU64`), whether its value is whole at all
 * (`isIntegral`, so `1.0` and `1e2` are), the nearest `f64` (`f64`, correctly
 * rounded, the tokenizer's `numberF64`), or the text itself (`numberText`).
 * Writing it back copies the text. So `18446744073709551616`, wider than any
 * integer type, and `0.1000000000000000055511151231257827`, more digits than an
 * `f64` holds, come back out exactly as they went in, where JavaScript's
 * `JSON.parse` turns both into the nearest double.
 *
 *  A document `nish/yaml-json` loaded with its `nonFinite` option can also hold
 *  YAML's `.inf`, `-.inf` and `.nan`, numbers for which `isFinite` is `false`:
 *  `numberText` is that YAML text, `f64` the infinity or NaN, and `write` writes
 *  `null`, as `JSON.stringify` does. No parse of JSON and no builder makes one.
 *
 * **Source ranges are opt-in.** `parseRanged` and `parseTextRanged` parse as
 * `parse` and `parseText` do, and every value and every member key also keeps
 * the range of bytes it was read from: `start(v)` and `end(v)` bound a value,
 * `keyStart(o, i)` and `keyEnd(o, i)` the key of member `i`, its quotes
 * included. They are offsets into the bytes `parseRanged` was given, or
 * `parseTextRanged`'s string, so a line index over that text (`YamlLineIndex`
 * is one) turns them into a line and a column.
 *
 *  Under Node, where `parseTextRanged` takes one byte per UTF-16 code unit
 *  (below), its offsets count code units, so past the first non-ASCII character
 *  they differ from a native build's, which count UTF-8 bytes. Ranges cost about
 *  20 bytes per value more: two offsets for the value, two for its key and about
 *  one on the parse's stacks, which grow with the nesting and the members
 *  pending. They are entry points of their own rather than a flag `parse` tests,
 *  so that `parse` keeps the loop it had before ranges existed.
 *
 *  A plain `parse` writes nothing for them: ranges carry the generation they
 *  were written in, which `clear` moves anyway, so after a `parse` every reader
 *  answers `-1`, and their arrays are made on first use, so a document that
 *  never keeps ranges allocates none. A loader that builds a document from
 *  another text `clear`s, then gives each value it makes its range with
 *  `setRange` and each key with `setKeyRange`; until then a built value or key
 *  answers `-1`. `set` over an existing key keeps the member's key range and
 *  takes the new value's own.
 *
 *  Under `JSON_VALUE_DUPLICATE_LAST` a repeated key's member keeps its first
 *  key's range and holds the last value, with that value's.
 *
 * **Objects keep insertion order**, the order the members were written in or
 * added. `get` finds a member by its key with a scan, so it is for a handful of
 * lookups per object; a program that looks up many keys of a large object
 * walks it once with `keys` (or `keyAt`) and `at`.
 *
 * **Duplicate keys are refused by default.** `{"a":1,"a":2}` is
 * `JSON_VALUE_ERR_DUPLICATE`, with `errorAt` at the first key that repeats an
 * earlier one, because two readers that pick different members of the same
 * text are a check bypassed (`docs/security/json.md`, JSON-3), and refusing
 * is what `nish/json-typed` does too. A program that has to accept what
 * `JSON.parse` accepts sets `duplicates` to `JSON_VALUE_DUPLICATE_LAST`, and
 * gets `JSON.parse`'s answer: one member, at the place of the first, holding
 * the value of the last. The check sorts each object's keys, so an object of
 * n members costs n log n comparisons whatever the keys are.
 *
 * **Every limit and every parse error is the tokenizer's.** `parse` runs a
 * `JsonTokenizer` with the `JsonLimits` the document was made with, and
 * answers its `JSON_TOK_ERR_*` code and offset unchanged. The depth limit is
 * capped at `JSON_WRITER_MAX_DEPTH`, 64, so that every document a parse
 * accepts can be written back; a deeper one is the tokenizer's
 * `JSON_TOK_ERR_DEPTH`. Nothing an input holds panics, and the parse keeps its
 * own stack of open containers rather than recursing.
 *
 * **Writing goes through `JsonWriter`.** `write(v, w)` writes a value into a
 * writer the caller set up, so its buffer, its reuse and its sticky
 * `JSON_WRITE_*` codes are the writer's own, and `stringify` is a convenience
 * that sizes a buffer and answers a string. Strings come out as `JsonWriter`
 * escapes them, which is `JSON.stringify`'s rule, numbers as their text, and
 * members in order. Only a built tree can be deeper than
 * `JSON_WRITER_MAX_DEPTH`, and writing one is the writer's
 * `JSON_WRITE_TOO_DEEP`.
 *
 * **Building a tree** is a `new*` call per value, then `push` onto an array or
 * `set` on an object, each answering `JSON_VALUE_OK` or a negative code. A
 * value lives in at most one container, so a tree built through `push` and
 * `set` can never contain itself: adding a value that is already in a
 * container, or a container to itself or to anything inside it, is
 * `JSON_VALUE_ERR_ATTACHED`, and writing always ends.
 *
 *  Strings handed to a builder are taken as their bytes, as `JsonWriter` takes
 *  them, and a string read back is made from the stored bytes in one allocation
 *  (`String.fromBytes`). Under Node a string is UTF-16, and `parseText` and the
 *  builders take one byte per code unit, so non-ASCII text is stored differently
 *  there than natively, where a string is its UTF-8 bytes; `parse` over a `u8[]`
 *  reads the same bytes both ways.
 *
 * **Public is not the whole API.** The compiler ignores `private`, so every
 * member is reachable by a program; `private` and `@internal` mark what is
 * not API, and the guarantees above hold only through the members that are
 * not marked so. `append` with indices of the program's choosing, for
 * example, skips the check that keeps a tree finite.
 *
 * Every name here is `json`-prefixed, because a `std/` module is compiled into
 * the program that imports it and the symbol namespace is flat
 * (`std/README.md`). Every offset, count and code is an `i32`, so the module is
 * the same under `--number-mode f64`, and it runs under the Node prelude, where
 * `tests/run.js` holds every method to the native answers.
 */
import { JSON_WRITE_FULL, JSON_WRITE_OK, JSON_WRITER_MAX_DEPTH, JsonWriter } from "nish/json"
import {
  JSON_TOK_ARRAY_BEGIN,
  JSON_TOK_ARRAY_END,
  JSON_TOK_END,
  JSON_TOK_KEY,
  JSON_TOK_NULL,
  JSON_TOK_NUMBER,
  JSON_TOK_OBJECT_BEGIN,
  JSON_TOK_OBJECT_END,
  JSON_TOK_STRING,
  JSON_TOK_TRUE,
  JsonLimits,
  JsonTokenizer,
} from "nish/json-tokenizer"

/** A value in a `JsonDocument`: an index into it, valid until the document parses again or is cleared. */
export type JsonValue = i32

/** What `kind` answers for a handle that names no value. */
export const JSON_VALUE_NONE: i32 = 0
/** The kind of `null`. */
export const JSON_VALUE_NULL: i32 = 1
/** The kind of `true` and `false`, which `boolean` reads. */
export const JSON_VALUE_BOOLEAN: i32 = 2
/** A number, kept as its text: `numberText`, `isI64`, `i64`, `isU64`, `u64` and `f64` read it. */
export const JSON_VALUE_NUMBER: i32 = 3
/** A string, decoded: `string` and `stringEquals` read it. */
export const JSON_VALUE_STRING: i32 = 4
/** An array: `length` and `at` read its elements, in order. */
export const JSON_VALUE_ARRAY: i32 = 5
/** An object: `length`, `keyAt`, `at` and `get` read its members, in order. */
export const JSON_VALUE_OBJECT: i32 = 6

/** What a builder answers when it did what it was asked. */
export const JSON_VALUE_OK: i32 = 0
/** A key an object already has, refused while `duplicates` is `JSON_VALUE_DUPLICATE_REFUSE`. */
export const JSON_VALUE_ERR_DUPLICATE: i32 = -30
/** A handle that names no value, or a value of the wrong kind: `push` onto an object, `set` on an array. */
export const JSON_VALUE_ERR_HANDLE: i32 = -31
/** A value already in a container, or a container added to itself or to a value inside it. */
export const JSON_VALUE_ERR_ATTACHED: i32 = -32
/** Text that is not one JSON number, for `newNumber`, or an `f64` that is NaN or an infinity, for `newF64`. */
export const JSON_VALUE_ERR_NUMBER: i32 = -33
/**
 * One value more than `JsonDocument.maxValues`, by a parse (with `errorAt` at
 * its first byte) or a builder; or, from a builder, text that would take the
 * document's stored bytes past 2^31 - 1.
 */
export const JSON_VALUE_ERR_VALUES: i32 = -34
/** `setRange` or `setKeyRange` with a range that is not `0 <= start <= end`. */
export const JSON_VALUE_ERR_RANGE: i32 = -35

/**
 * The most values one document holds by default: a parse that would make
 * more is `JSON_VALUE_ERR_VALUES`. Each value costs the document about 46
 * bytes of arrays it keeps, about 66 after a `parseRanged` (`docs/security/json.md`,
 * JSON-10), so this caps them near 12 MB, or 17 MB; a program raises `maxValues` up to
 * `JSON_VALUE_MAX_VALUES` for larger documents.
 */
export const JSON_VALUE_DEFAULT_MAX_VALUES: i32 = 262144
/** The most `maxValues` can be: a handle keeps a value's index in its low 22 bits. */
export const JSON_VALUE_MAX_VALUES: i32 = 4194304

/** The default: a repeated key is `JSON_VALUE_ERR_DUPLICATE`. */
export const JSON_VALUE_DUPLICATE_REFUSE: i32 = 0
/** `JSON.parse`'s rule: one member, at the first key's place, with the last key's value. */
export const JSON_VALUE_DUPLICATE_LAST: i32 = 1

/**
 * A handle is `generation << JSON_VALUE_INDEX_BITS | index`. The generation
 * runs from 1 to `JSON_VALUE_LAST_GENERATION` and moves on by one at every
 * `clear` and every parse, two at a parse that fails, so a handle kept from an
 * earlier document names nothing in this one, unless exactly a multiple of
 * 511 of those steps have passed.
 */
const JSON_VALUE_INDEX_BITS: i32 = 22
const JSON_VALUE_INDEX_MASK: i32 = 4194303
const JSON_VALUE_LAST_GENERATION: i32 = 511
/** At most this many members are checked for duplicates pair by pair; a larger object is sorted. */
const JSON_VALUE_PAIRWISE: i32 = 8
/** How many member slots a built container gets when it first grows. */
const JSON_VALUE_FIRST_SLOTS: i32 = 4
/** The largest an `i32` count may be, which every limit of the number reader is set to. */
const JSON_VALUE_I32_MAX: i32 = 2147483647
/** The most slots `reserve` makes room up to, 2^30: `append` keeps its sums under 2^31 with it. */
const JSON_VALUE_RESERVE_LIMIT: i32 = 1073741824
const JSON_VALUE_DIGIT_0: i32 = 48
const JSON_VALUE_DIGIT_9: i32 = 57
/** The words of a value with nothing to point at, and a `true` boolean's first word; spelled `i32` for `--number-mode f64`. */
const JSON_VALUE_NO_WORD: i32 = 0
const JSON_VALUE_TRUE_WORD: i32 = 1
const JSON_VALUE_MINUS: i32 = 45
/** A line feed and a carriage return, which `storeSpan` refuses. */
const JSON_VALUE_LF: i32 = 10
const JSON_VALUE_CR: i32 = 13

/** A `JsonDocument`'s source ranges, made on first use; see `JsonDocument.ranges`. */
class JsonValueRanges {
  /**
   * Per value, its first byte in the parsed bytes and one past its last; per
   * member slot, its key's, quotes included. `-1` where nothing was recorded.
   *
   * @internal Read and written by `JsonDocument` alone; the class is not
   *   exported.
   */
  valueStart: i32[]
  /** @internal Read and written by `JsonDocument` alone; the class is not exported. */
  valueEnd: i32[]
  /** @internal Read and written by `JsonDocument` alone; the class is not exported. */
  slotKeyStart: i32[]
  /** @internal Read and written by `JsonDocument` alone; the class is not exported. */
  slotKeyEnd: i32[]
  /**
   * For `parseRanged`: where each open container's key and each pending
   * member's key end; `openKeySource` and `pendingSource` hold where they
   * start.
   *
   * @internal Read and written by `JsonDocument` alone; the class is not
   *   exported.
   */
  openKeyEnd: i32[]
  /** @internal Read and written by `JsonDocument` alone; the class is not exported. */
  pendingKeyEnd: i32[]

  constructor() {
    this.valueStart = []
    this.valueEnd = []
    this.slotKeyStart = []
    this.slotKeyEnd = []
    this.openKeyEnd = []
    this.pendingKeyEnd = []
  }
}

/**
 * A JSON tree, and the memory every value of it lives in. Make one, then
 * `parse` into it or build with the `new*` methods; the module header has the
 * rules. Its `private` and `@internal` members are reachable, as every
 * member in Nish is, because the compiler ignores `private`; use the others.
 */
export class JsonDocument {
  /** Per value: its `JSON_VALUE_*` kind. */
  private kinds: u8[]
  /** Per value: a string's or a number's first byte in `bytes`, a container's first slot, a boolean's `0` or `1`. */
  private first: i32[]
  /** Per value: a string's or a number's byte count, or a container's member count. */
  private count: i32[]
  /** Per value: how many slots a container has from `first`, its members and room to grow. */
  private room: i32[]
  /** Per value: the container it is in, or `-1`. */
  private parent: i32[]
  /** Per member slot: the member's value, and an object member's key as a window of `bytes`. */
  private slotValue: i32[]
  private slotKeyAt: i32[]
  private slotKeyLength: i32[]
  /** The bytes of every string, key and number, decoded, one after the other. */
  private bytes: u8[]
  /**
   * The source ranges, `null` until the first `parseRanged` or setter, so
   * that a document that never keeps ranges allocates nothing for them.
   * They are current only while `rangeGeneration` is `generation`, and then
   * only for the first `rangeTop` values and `slotRangeTop` slots: past them
   * is an earlier document's, and reads as `-1`, so that a value or member a
   * builder adds writes nothing here. Validity rides on the generation, which
   * `clear` moves anyway, so that a plain `parse` writes nothing for ranges.
   */
  ranges: JsonValueRanges | null = null
  private rangeTop: i32 = 0
  private slotRangeTop: i32 = 0
  /** The generation the ranges were written in; `0`, never a generation, when none were. */
  rangeGeneration: i32 = 0
  /**
   * The parse's own stacks: the open containers, where each one's members
   * start in the pending arrays and the key it is the value of, if any; and
   * the pending arrays, which hold every member read and not yet
   * placed, with its key and the key's source offset. The sort arrays are the
   * duplicate check's. All of them keep their length from one parse to the
   * next, which is what lets a parse allocate nothing.
   */
  private openValue: i32[]
  private openBase: i32[]
  private openKeyAt: i32[]
  private openKeyLength: i32[]
  private openKeySource: i32[]
  private pendingValue: i32[]
  private pendingKeyAt: i32[]
  private pendingKeyLength: i32[]
  private pendingSource: i32[]
  private sortA: i32[]
  private sortB: i32[]
  /** `parseText`'s copy of its string. */
  private textBytes: u8[]
  /**
   * @internal The tokenizer every parse reads through. Read by
   *   std/yaml-json.ts, which builds a document from YAML through it.
   */
  tok: JsonTokenizer
  /** A tokenizer over one stored number at a time, for `isI64`, `i64` and `f64`, limited only by `i32`. */
  private numbers: JsonTokenizer

  /** `JSON_VALUE_DUPLICATE_REFUSE` or `JSON_VALUE_DUPLICATE_LAST`; read by `parse`. */
  duplicates: i32 = 0
  /** The last `parse`'s code: `0`, a `JSON_TOK_ERR_*` code or `JSON_VALUE_ERR_DUPLICATE`. */
  failed: i32 = 0
  /** The byte offset in the parsed array the error was found at, and `-1` until one. */
  errorAt: i32 = -1
  /** How many values are in use: the handles are `0 .. top - 1`. */
  top: i32 = 0
  /** How many member slots are in use, and how many bytes. */
  slotTop: i32 = 0
  /** How many bytes of the decoded-text store are in use. */
  byteTop: i32 = 0
  /** How many members are pending. */
  private pendingTop: i32 = 0
  /** The most values the document holds; more is `JSON_VALUE_ERR_VALUES`. At most `JSON_VALUE_MAX_VALUES`. */
  maxValues: i32 = 0
  /** The generation every handle of the current document carries; see `JSON_VALUE_INDEX_BITS`. */
  generation: i32 = 1
  /** Whether the last `unsigned` read a number that fits a `u64`. */
  private unsignedFits: boolean = false

  /**
   * An empty document whose parses are held to `limits`, with `maxDepth` capped
   * at `JSON_WRITER_MAX_DEPTH` so that every document a parse accepts can be
   * written back. `maxValues` starts at `JSON_VALUE_DEFAULT_MAX_VALUES`.
   *
   * @param limits - the depth and size limits for every parse; the document
   *   copies them.
   */
  constructor(limits: JsonLimits) {
    this.maxValues = JSON_VALUE_DEFAULT_MAX_VALUES
    this.kinds = []
    this.first = []
    this.count = []
    this.room = []
    this.parent = []
    this.slotValue = []
    this.slotKeyAt = []
    this.slotKeyLength = []
    this.bytes = []
    this.openValue = []
    this.openBase = []
    this.openKeyAt = []
    this.openKeyLength = []
    this.openKeySource = []
    this.pendingValue = []
    this.pendingKeyAt = []
    this.pendingKeyLength = []
    this.pendingSource = []
    this.sortA = []
    this.sortB = []
    this.textBytes = []
    // The writer nests 64 deep, so a parsed document is held to that too:
    // every document a parse accepts can be written back.
    const capped = new JsonLimits()
    capped.maxDepth = limits.maxDepth < JSON_WRITER_MAX_DEPTH ? limits.maxDepth : JSON_WRITER_MAX_DEPTH
    capped.maxStringBytes = limits.maxStringBytes
    capped.maxNumberBytes = limits.maxNumberBytes
    capped.maxTotalBytes = limits.maxTotalBytes
    this.tok = new JsonTokenizer(this.bytes, 0, 0, capped)
    const wide = new JsonLimits()
    wide.maxDepth = 0
    wide.maxNumberBytes = JSON_VALUE_I32_MAX
    wide.maxTotalBytes = JSON_VALUE_I32_MAX
    this.numbers = new JsonTokenizer(this.bytes, 0, 0, wide)
  }

  /** Forgets every value, keeping the memory for the next parse or build. Every handle is invalid afterwards. */
  clear(): void {
    const g: i32 = this.generation
    if (g >= JSON_VALUE_LAST_GENERATION) {
      // Every return to a generation already used passes here, so ranges
      // stamped with one are forgotten before it comes round again.
      this.generation = 1
      this.rangeGeneration = 0
    } else {
      this.generation = g + 1
    }
    this.top = 0
    this.slotTop = 0
    this.byteTop = 0
    this.pendingTop = 0
    this.failed = 0
    this.errorAt = -1
  }

  // ---- Parsing ----------------------------------------------------------------

  /**
   * Clears the document and parses `src[off, off + len)` into it. Answers the
   * root value, or a negative code — the tokenizer's `JSON_TOK_ERR_*` or
   * `JSON_VALUE_ERR_DUPLICATE` — which is also in `failed`, with the byte
   * offset in `errorAt`. Nothing is kept from a parse that fails. Keeps no
   * source ranges; `parseRanged` does.
   *
   * Keep in step with `parseRanged`, the same loop plus the ranges.
   *
   * @param src - the bytes to parse, which the document only reads.
   * @param off - the offset in `src` of the first byte of the text.
   * @param len - how many bytes the text is.
   * @returns the root value's handle, or the negative code that is also in
   *   `failed`.
   */
  parse(src: u8[], off: i32, len: i32): JsonValue {
    this.clear()
    const tok: JsonTokenizer = this.tok
    tok.reset(src, off, len)
    let depth: i32 = 0
    let root: i32 = -1
    let keyAt: i32 = 0
    let keyLength: i32 = 0
    let keySource: i32 = 0
    let k: i32 = tok.next()
    while (k > 0) {
      let v: i32 = -1
      if (k === JSON_TOK_KEY) {
        keySource = tok.tokStart
        keyAt = this.byteTop
        keyLength = this.storeString(tok)
        if (keyLength < 0) {
          return this.parseFailed(JSON_VALUE_ERR_VALUES, tok.tokStart)
        }
      } else if (k === JSON_TOK_OBJECT_BEGIN || k === JSON_TOK_ARRAY_BEGIN) {
        const c: i32 = this.newNode(
          k === JSON_TOK_OBJECT_BEGIN ? JSON_VALUE_OBJECT : JSON_VALUE_ARRAY,
          JSON_VALUE_NO_WORD,
          JSON_VALUE_NO_WORD
        )
        if (c < 0) {
          return this.parseFailed(c, tok.tokStart)
        }
        jsonValuePut(this.openValue, depth, c)
        jsonValuePut(this.openBase, depth, this.pendingTop)
        jsonValuePut(this.openKeyAt, depth, keyAt)
        jsonValuePut(this.openKeyLength, depth, keyLength)
        jsonValuePut(this.openKeySource, depth, keySource)
        // The tokenizer counts the containers open after each token, one more than `depth` here.
        depth = tok.depth
      } else if (k === JSON_TOK_OBJECT_END || k === JSON_TOK_ARRAY_END) {
        // One fewer than before: the closer's own container is the one at `depth`.
        depth = tok.depth
        const c: i32 = jsonValueGet(this.openValue, depth)
        const code: i32 = this.close(c, jsonValueGet(this.openBase, depth))
        if (code < 0) {
          return this.parseFailed(code, this.errorAt)
        }
        // The container's own key, read before its members' keys overwrote the three locals.
        keyAt = jsonValueGet(this.openKeyAt, depth)
        keyLength = jsonValueGet(this.openKeyLength, depth)
        keySource = jsonValueGet(this.openKeySource, depth)
        v = c
      } else if (k === JSON_TOK_STRING) {
        const at: i32 = this.byteTop
        const n: i32 = this.storeString(tok)
        v = n < 0 ? JSON_VALUE_ERR_VALUES : this.newNode(JSON_VALUE_STRING, at, n)
      } else if (k === JSON_TOK_NUMBER) {
        const at: i32 = this.byteTop
        const n: i32 = this.storeSource(tok)
        v = n < 0 ? JSON_VALUE_ERR_VALUES : this.newNode(JSON_VALUE_NUMBER, at, n)
      } else if (k === JSON_TOK_NULL) {
        v = this.newNode(JSON_VALUE_NULL, JSON_VALUE_NO_WORD, JSON_VALUE_NO_WORD)
      } else {
        v = this.newNode(
          JSON_VALUE_BOOLEAN,
          k === JSON_TOK_TRUE ? JSON_VALUE_TRUE_WORD : JSON_VALUE_NO_WORD,
          JSON_VALUE_NO_WORD
        )
      }
      // `-1` is a key or an opener, which place no value yet; below it, the value was refused.
      if (v < -1) {
        return this.parseFailed(v, tok.tokStart)
      }
      if (v >= 0) {
        if (depth === 0) {
          root = v
        } else {
          const p: i32 = this.pendingTop
          // Every pending member is a value, and `newNode` holds the values
          // under the cap, so this refusal is never reached.
          if (p >= JSON_VALUE_MAX_VALUES) {
            return this.parseFailed(JSON_VALUE_ERR_VALUES, tok.tokStart)
          }
          jsonValuePut(this.pendingValue, p, v)
          jsonValuePut(this.pendingKeyAt, p, keyAt)
          jsonValuePut(this.pendingKeyLength, p, keyLength)
          jsonValuePut(this.pendingSource, p, keySource)
          this.pendingTop = p + 1
        }
      }
      k = tok.next()
    }
    if (k < 0 || root < 0) {
      return this.parseFailed(k < 0 ? k : JSON_VALUE_ERR_HANDLE, tok.errorAt)
    }
    return this.handle(root)
  }

  /**
   * `parse`, and every value and member key keeps the range of bytes it was
   * read from, for `start`, `end`, `keyStart` and `keyEnd`. The same answer,
   * code and `errorAt` as `parse` on the same bytes.
   *
   * A loop of its own rather than a flag `parse` tests, so that `parse` runs
   * the loop it ran before ranges existed: a dispatch inside `parse` let this
   * loop inline there and cost the plain loop more instructions. A program
   * that links both can still see the plain loop's code laid out differently
   * (`docs/BENCHMARKS.md`). Keep in step with `parse`.
   *
   * @param src - the bytes to parse, which the document only reads.
   * @param off - the offset in `src` of the first byte of the text.
   * @param len - how many bytes the text is.
   * @returns the root value's handle, or the negative code that is also in
   *   `failed`.
   */
  parseRanged(src: u8[], off: i32, len: i32): JsonValue {
    this.clear()
    const r: JsonValueRanges = this.rangeArrays()
    const tok: JsonTokenizer = this.tok
    tok.reset(src, off, len)
    let depth: i32 = 0
    let root: i32 = -1
    let keyAt: i32 = 0
    let keyLength: i32 = 0
    let keySource: i32 = 0
    let keyEnd: i32 = 0
    let k: i32 = tok.next()
    while (k > 0) {
      let v: i32 = -1
      if (k === JSON_TOK_KEY) {
        keySource = tok.tokStart
        keyEnd = tok.tokEnd
        keyAt = this.byteTop
        keyLength = this.storeString(tok)
        if (keyLength < 0) {
          return this.parseFailed(JSON_VALUE_ERR_VALUES, tok.tokStart)
        }
      } else if (k === JSON_TOK_OBJECT_BEGIN || k === JSON_TOK_ARRAY_BEGIN) {
        const c: i32 = this.newNode(
          k === JSON_TOK_OBJECT_BEGIN ? JSON_VALUE_OBJECT : JSON_VALUE_ARRAY,
          JSON_VALUE_NO_WORD,
          JSON_VALUE_NO_WORD
        )
        if (c < 0) {
          return this.parseFailed(c, tok.tokStart)
        }
        jsonValuePut(this.openValue, depth, c)
        jsonValuePut(this.openBase, depth, this.pendingTop)
        jsonValuePut(this.openKeyAt, depth, keyAt)
        jsonValuePut(this.openKeyLength, depth, keyLength)
        jsonValuePut(this.openKeySource, depth, keySource)
        // The end is a placeholder until the closer, so that both arrays grow in step with the values.
        jsonValuePut(r.valueStart, c, tok.tokStart)
        jsonValuePut(r.valueEnd, c, -1)
        jsonValuePut(r.openKeyEnd, depth, keyEnd)
        // The tokenizer counts the containers open after each token, one more than `depth` here.
        depth = tok.depth
      } else if (k === JSON_TOK_OBJECT_END || k === JSON_TOK_ARRAY_END) {
        // One fewer than before: the closer's own container is the one at `depth`.
        depth = tok.depth
        const c: i32 = jsonValueGet(this.openValue, depth)
        const code: i32 = this.closeRanged(c, jsonValueGet(this.openBase, depth))
        if (code < 0) {
          return this.parseFailed(code, this.errorAt)
        }
        // The container's own key, read before its members' keys overwrote the three locals.
        keyAt = jsonValueGet(this.openKeyAt, depth)
        keyLength = jsonValueGet(this.openKeyLength, depth)
        keySource = jsonValueGet(this.openKeySource, depth)
        jsonValuePut(r.valueEnd, c, tok.tokEnd)
        keyEnd = jsonValueGet(r.openKeyEnd, depth)
        v = c
      } else if (k === JSON_TOK_STRING) {
        const at: i32 = this.byteTop
        const n: i32 = this.storeString(tok)
        v = n < 0 ? JSON_VALUE_ERR_VALUES : this.newNode(JSON_VALUE_STRING, at, n)
      } else if (k === JSON_TOK_NUMBER) {
        const at: i32 = this.byteTop
        const n: i32 = this.storeSourceRanged(tok)
        v = n < 0 ? JSON_VALUE_ERR_VALUES : this.newNode(JSON_VALUE_NUMBER, at, n)
      } else if (k === JSON_TOK_NULL) {
        v = this.newNode(JSON_VALUE_NULL, JSON_VALUE_NO_WORD, JSON_VALUE_NO_WORD)
      } else {
        v = this.newNode(
          JSON_VALUE_BOOLEAN,
          k === JSON_TOK_TRUE ? JSON_VALUE_TRUE_WORD : JSON_VALUE_NO_WORD,
          JSON_VALUE_NO_WORD
        )
      }
      // `-1` is a key or an opener, which place no value yet; below it, the value was refused.
      if (v < -1) {
        return this.parseFailed(v, tok.tokStart)
      }
      if (v >= 0) {
        if (k !== JSON_TOK_OBJECT_END && k !== JSON_TOK_ARRAY_END) {
          jsonValuePut(r.valueStart, v, tok.tokStart)
          jsonValuePut(r.valueEnd, v, tok.tokEnd)
        }
        if (depth === 0) {
          root = v
        } else {
          const p: i32 = this.pendingTop
          // Every pending member is a value, and `newNode` holds the values
          // under the cap, so this refusal is never reached.
          if (p >= JSON_VALUE_MAX_VALUES) {
            return this.parseFailed(JSON_VALUE_ERR_VALUES, tok.tokStart)
          }
          jsonValuePut(this.pendingValue, p, v)
          jsonValuePut(this.pendingKeyAt, p, keyAt)
          jsonValuePut(this.pendingKeyLength, p, keyLength)
          jsonValuePut(this.pendingSource, p, keySource)
          jsonValuePut(r.pendingKeyEnd, p, keyEnd)
          this.pendingTop = p + 1
        }
      }
      k = tok.next()
    }
    if (k < 0 || root < 0) {
      return this.parseFailed(k < 0 ? k : JSON_VALUE_ERR_HANDLE, tok.errorAt)
    }
    this.rangeTop = this.top
    this.slotRangeTop = this.slotTop
    this.rangeGeneration = this.generation
    return this.handle(root)
  }

  /**
   * `parse` over the bytes of `s`, copied into an array the document reuses;
   * `errorAt` is a byte offset in `s`. Keep in step with `parseTextRanged`.
   *
   * @param s - the JSON text.
   * @returns the root value's handle, or the negative code that is also in
   *   `failed`.
   */
  parseText(s: string): JsonValue {
    const n: i32 = toI32(s.length)
    const buf: u8[] = jsonValueRoom(this.textBytes, n)
    this.textBytes = buf
    for (let i: i32 = 0; i < n && i < toI32(buf.length); i += 1) {
      buf[i] = toU8(s.charCodeAt(i))
    }
    return this.parse(buf, JSON_VALUE_NO_WORD, n)
  }

  /**
   * `parseRanged` over the bytes of `s`, as `parseText` is `parse`'s; its
   * offsets are byte offsets in `s`. Keep in step with `parseText`.
   *
   * @param s - the JSON text.
   * @returns the root value's handle, or the negative code that is also in
   *   `failed`.
   */
  parseTextRanged(s: string): JsonValue {
    const n: i32 = toI32(s.length)
    const buf: u8[] = jsonValueRoom(this.textBytes, n)
    this.textBytes = buf
    for (let i: i32 = 0; i < n && i < toI32(buf.length); i += 1) {
      buf[i] = toU8(s.charCodeAt(i))
    }
    return this.parseRanged(buf, JSON_VALUE_NO_WORD, n)
  }

  /** Records a failed parse and forgets what it built. */
  private parseFailed(code: i32, at: i32): i32 {
    this.clear()
    this.failed = code
    this.errorAt = at
    return code
  }

  /**
   * Places the members pending from `base` into container `c` as one run of
   * slots, checking an object's keys for duplicates first. Answers `0`, or
   * `JSON_VALUE_ERR_DUPLICATE` with `errorAt` set. Keep in step with
   * `closeRanged`.
   */
  private close(c: i32, base: i32): i32 {
    const end: i32 = this.pendingTop
    // `base` is the pending top when the container opened, and members are
    // only added since, so `end` is never below it.
    const n: i32 = jsonValueSpan(base, end)
    if (n < 0) {
      return JSON_VALUE_ERR_VALUES
    }
    const object: boolean = this.kindAt(c) === JSON_VALUE_OBJECT
    if (object && n > 1) {
      const code: i32 = this.duplicateKeys(base, end, n)
      if (code < 0) {
        return code
      }
    }
    const start: i32 = this.slotTop
    // A parse places each value but the root in one slot, and `newNode` holds
    // the values under the cap, so the run's end is found and the loop places
    // at most `n`, one per pending member: `s < last` never stops it early.
    const last: i32 = jsonValueEnd(start, n)
    if (last < 0) {
      return JSON_VALUE_ERR_VALUES
    }
    let s: i32 = start
    for (let p: i32 = base; p < end && s < last; p += 1) {
      const v: i32 = jsonValueGet(this.pendingValue, p)
      if (v < 0) {
        continue
      }
      jsonValuePut(this.slotValue, s, v)
      jsonValuePut(this.slotKeyAt, s, jsonValueGet(this.pendingKeyAt, p))
      jsonValuePut(this.slotKeyLength, s, jsonValueGet(this.pendingKeyLength, p))
      jsonValuePut(this.parent, v, c)
      s += 1
    }
    // `s` only rose from `start`, so the span is found.
    const kept: i32 = jsonValueSpan(start, s)
    if (kept < 0) {
      return JSON_VALUE_ERR_VALUES
    }
    this.slotTop = s
    jsonValuePut(this.first, c, start)
    jsonValuePut(this.count, c, kept)
    jsonValuePut(this.room, c, kept)
    this.pendingTop = base
    return 0
  }

  /** `close` for `parseRanged`, which also gives each member its key's range. Keep in step with `close`. */
  private closeRanged(c: i32, base: i32): i32 {
    const end: i32 = this.pendingTop
    // `base` is the pending top when the container opened, and members are
    // only added since, so `end` is never below it.
    const n: i32 = jsonValueSpan(base, end)
    if (n < 0) {
      return JSON_VALUE_ERR_VALUES
    }
    const object: boolean = this.kindAt(c) === JSON_VALUE_OBJECT
    if (object && n > 1) {
      const code: i32 = this.duplicateKeysRanged(base, end, n)
      if (code < 0) {
        return code
      }
    }
    const r: JsonValueRanges = this.rangeArrays()
    const start: i32 = this.slotTop
    // A parse places each value but the root in one slot, and `newNode` holds
    // the values under the cap, so the run's end is found and the loop places
    // at most `n`, one per pending member: `s < last` never stops it early.
    const last: i32 = jsonValueEnd(start, n)
    if (last < 0) {
      return JSON_VALUE_ERR_VALUES
    }
    let s: i32 = start
    for (let p: i32 = base; p < end && s < last; p += 1) {
      const v: i32 = jsonValueGet(this.pendingValue, p)
      if (v < 0) {
        continue
      }
      jsonValuePut(this.slotValue, s, v)
      jsonValuePut(this.slotKeyAt, s, jsonValueGet(this.pendingKeyAt, p))
      jsonValuePut(this.slotKeyLength, s, jsonValueGet(this.pendingKeyLength, p))
      jsonValuePut(r.slotKeyStart, s, jsonValueGet(this.pendingSource, p))
      jsonValuePut(r.slotKeyEnd, s, jsonValueGet(r.pendingKeyEnd, p))
      jsonValuePut(this.parent, v, c)
      s += 1
    }
    // `s` only rose from `start`, so the span is found.
    const kept: i32 = jsonValueSpan(start, s)
    if (kept < 0) {
      return JSON_VALUE_ERR_VALUES
    }
    this.slotTop = s
    jsonValuePut(this.first, c, start)
    jsonValuePut(this.count, c, kept)
    jsonValuePut(this.room, c, kept)
    this.pendingTop = base
    return 0
  }

  /**
   * The duplicate check over the `n` members pending from `base` to `end`. Under
   * `JSON_VALUE_DUPLICATE_LAST`, a repeated key's later members are marked
   * gone (their pending value set to `-1`) and the first one takes the last
   * one's value. Small objects compare every pair; larger ones are sorted by
   * key with ties in member order, so a key's repeats are next to each other
   * and the first of them is its first member. Keep in step with
   * `duplicateKeysRanged`.
   */
  private duplicateKeys(base: i32, end: i32, n: i32): i32 {
    let firstRepeat: i32 = -1
    if (n <= JSON_VALUE_PAIRWISE) {
      // From `base` itself, whose inner loop is empty, so that no sum is needed.
      for (let i: i32 = base; i < end; i += 1) {
        for (let j: i32 = base; j < i; j += 1) {
          if (jsonValueGet(this.pendingValue, j) >= 0 && this.samePendingKey(i, j)) {
            firstRepeat = this.repeat(j, i, firstRepeat)
            break
          }
        }
      }
    } else {
      const order: i32[] = this.sortPending(base, end, n)
      let i: i32 = 0
      while (i < n) {
        const head: i32 = jsonValueGet(order, i)
        let j: i32 = i + 1
        while (j < n && this.samePendingKey(head, jsonValueGet(order, j))) {
          firstRepeat = this.repeat(head, jsonValueGet(order, j), firstRepeat)
          j += 1
        }
        i = j
      }
    }
    if (firstRepeat >= 0 && this.duplicates !== JSON_VALUE_DUPLICATE_LAST) {
      this.errorAt = firstRepeat
      return JSON_VALUE_ERR_DUPLICATE
    }
    return 0
  }

  /**
   * `duplicateKeys` for `closeRanged`, the same check. A copy, so that
   * `duplicateKeys` keeps the one caller that lets it inline into `parse`.
   * Keep in step with `duplicateKeys`.
   */
  private duplicateKeysRanged(base: i32, end: i32, n: i32): i32 {
    let firstRepeat: i32 = -1
    if (n <= JSON_VALUE_PAIRWISE) {
      // From `base` itself, whose inner loop is empty, so that no sum is needed.
      for (let i: i32 = base; i < end; i += 1) {
        for (let j: i32 = base; j < i; j += 1) {
          if (jsonValueGet(this.pendingValue, j) >= 0 && this.samePendingKey(i, j)) {
            firstRepeat = this.repeat(j, i, firstRepeat)
            break
          }
        }
      }
    } else {
      const order: i32[] = this.sortPendingRanged(base, end, n)
      let i: i32 = 0
      while (i < n) {
        const head: i32 = jsonValueGet(order, i)
        let j: i32 = i + 1
        while (j < n && this.samePendingKey(head, jsonValueGet(order, j))) {
          firstRepeat = this.repeat(head, jsonValueGet(order, j), firstRepeat)
          j += 1
        }
        i = j
      }
    }
    if (firstRepeat >= 0 && this.duplicates !== JSON_VALUE_DUPLICATE_LAST) {
      this.errorAt = firstRepeat
      return JSON_VALUE_ERR_DUPLICATE
    }
    return 0
  }

  /**
   * Pending member `later` repeats the key of the earlier `head`: under
   * `JSON_VALUE_DUPLICATE_LAST` `head` takes its value and it is marked gone.
   * Answers the smallest source offset of a repeating key seen so far.
   */
  private repeat(head: i32, later: i32, firstRepeat: i32): i32 {
    const source: i32 = jsonValueGet(this.pendingSource, later)
    if (this.duplicates === JSON_VALUE_DUPLICATE_LAST) {
      jsonValuePut(this.pendingValue, head, jsonValueGet(this.pendingValue, later))
      jsonValuePut(this.pendingValue, later, -1)
    }
    return firstRepeat < 0 || source < firstRepeat ? source : firstRepeat
  }

  /** Whether pending members `a` and `b` have the same key bytes. */
  private samePendingKey(a: i32, b: i32): boolean {
    return this.comparePending(a, b) === 0
  }

  /**
   * The `n` pending indices `base .. end - 1` sorted by key, ties in index
   * order: a bottom-up merge sort between the two sort arrays, which answers
   * whichever of them holds the result. Keep in step with
   * `sortPendingRanged`.
   */
  private sortPending(base: i32, end: i32, n: i32): i32[] {
    let from: i32[] = jsonValueRoomI32(this.sortA, n)
    let to: i32[] = jsonValueRoomI32(this.sortB, n)
    this.sortA = from
    this.sortB = to
    let i: i32 = 0
    for (let p: i32 = base; p < end && i < toI32(from.length); p += 1) {
      from[i] = p
      i += 1
    }
    // `lo`, `mid` and `width` all lie in `0..n` with `n` an `i32`, so each
    // sum and double below is under 2^32 and cannot wrap in `u32`; past `n`
    // it is clamped to `n`, as the merge needs.
    let width: i32 = 1
    while (width < n) {
      let lo: i32 = 0
      while (lo < n) {
        const midWide: u32 = toU32(lo) + toU32(width)
        const mid: i32 = midWide < toU32(n) ? toI32(midWide) : n
        const hiWide: u32 = toU32(mid) + toU32(width)
        const hi: i32 = hiWide < toU32(n) ? toI32(hiWide) : n
        let a: i32 = lo
        let b: i32 = mid
        let out: i32 = lo
        while (out < hi) {
          // `a < mid` whenever `b >= hi`, since `out < hi`, so testing it first changes nothing.
          if (
            a < mid &&
            (b >= hi || this.comparePending(jsonValueGet(from, a), jsonValueGet(from, b)) <= 0)
          ) {
            jsonValuePut(to, out, jsonValueGet(from, a))
            a += 1
          } else if (b < hi) {
            // Always true here: `out - lo` members are taken, `(a - lo) +
            // (b - mid)` of them, and `out < hi`, so a run whose left half is
            // spent has a right member left.
            jsonValuePut(to, out, jsonValueGet(from, b))
            b += 1
          }
          out += 1
        }
        lo = hi
      }
      const swap: i32[] = from
      from = to
      to = swap
      const doubled: u32 = toU32(width) * 2
      width = doubled < toU32(n) ? toI32(doubled) : n
    }
    return from
  }

  /**
   * `sortPending` for `duplicateKeysRanged`, the same sort. A copy, so
   * that `sortPending` keeps the one caller that lets it inline into `parse`.
   * Keep in step with `sortPending`.
   */
  private sortPendingRanged(base: i32, end: i32, n: i32): i32[] {
    let from: i32[] = jsonValueRoomI32(this.sortA, n)
    let to: i32[] = jsonValueRoomI32(this.sortB, n)
    this.sortA = from
    this.sortB = to
    let i: i32 = 0
    for (let p: i32 = base; p < end && i < toI32(from.length); p += 1) {
      from[i] = p
      i += 1
    }
    // `lo`, `mid` and `width` all lie in `0..n` with `n` an `i32`, so each
    // sum and double below is under 2^32 and cannot wrap in `u32`; past `n`
    // it is clamped to `n`, as the merge needs.
    let width: i32 = 1
    while (width < n) {
      let lo: i32 = 0
      while (lo < n) {
        const midWide: u32 = toU32(lo) + toU32(width)
        const mid: i32 = midWide < toU32(n) ? toI32(midWide) : n
        const hiWide: u32 = toU32(mid) + toU32(width)
        const hi: i32 = hiWide < toU32(n) ? toI32(hiWide) : n
        let a: i32 = lo
        let b: i32 = mid
        let out: i32 = lo
        while (out < hi) {
          // `a < mid` whenever `b >= hi`, since `out < hi`, so testing it first changes nothing.
          if (
            a < mid &&
            (b >= hi || this.comparePending(jsonValueGet(from, a), jsonValueGet(from, b)) <= 0)
          ) {
            jsonValuePut(to, out, jsonValueGet(from, a))
            a += 1
          } else if (b < hi) {
            // Always true here: `out - lo` members are taken, `(a - lo) +
            // (b - mid)` of them, and `out < hi`, so a run whose left half is
            // spent has a right member left.
            jsonValuePut(to, out, jsonValueGet(from, b))
            b += 1
          }
          out += 1
        }
        lo = hi
      }
      const swap: i32[] = from
      from = to
      to = swap
      const doubled: u32 = toU32(width) * 2
      width = doubled < toU32(n) ? toI32(doubled) : n
    }
    return from
  }

  /** Pending members `a` and `b` ordered by key bytes. */
  private comparePending(a: i32, b: i32): i32 {
    return jsonValueCompareBytes(
      this.bytes,
      jsonValueGet(this.pendingKeyAt, a),
      jsonValueGet(this.pendingKeyLength, a),
      jsonValueGet(this.pendingKeyAt, b),
      jsonValueGet(this.pendingKeyLength, b)
    )
  }

  /**
   * The tokenizer's current string or key, decoded onto the end of `bytes`;
   * answers its length, or `-1`, storing nothing, when the store's end would
   * pass 2^31 - 1. A parse decodes no more bytes than it reads, so that end
   * stays under the text's `i32` length and the `-1` is never seen; the
   * callers still fail with `JSON_VALUE_ERR_VALUES` on it.
   */
  private storeString(tok: JsonTokenizer): i32 {
    const n: i32 = tok.stringLength()
    const at: i32 = this.byteTop
    const end: i32 = jsonValueEnd(at, n)
    if (end < 0) {
      return -1
    }
    const buf: u8[] = jsonValueRoom(this.bytes, end)
    this.bytes = buf
    tok.stringInto(buf, at)
    this.byteTop = end
    return n
  }

  /** The tokenizer's current token as written, a number's text, onto the end of `bytes`; answers its length, or `-1` as `storeString` does. Keep in step with `storeSourceRanged`. */
  private storeSource(tok: JsonTokenizer): i32 {
    const src: u8[] = tok.src
    const start: i32 = tok.tokStart
    const stop: i32 = tok.tokEnd
    // The token lies in the text, `start <= stop`, so its length and the
    // store's end are found; `-1` as `storeString` has it.
    const n: i32 = jsonValueSpan(start, stop)
    const at: i32 = this.byteTop
    const end: i32 = jsonValueEnd(at, n)
    if (end < 0) {
      return -1
    }
    const buf: u8[] = jsonValueRoom(this.bytes, end)
    this.bytes = buf
    let o: i32 = at
    for (
      let i: i32 = start;
      i < stop && i >= 0 && i < toI32(src.length) && o >= 0 && o < toI32(buf.length);
      i += 1
    ) {
      buf[o] = src[i]
      o += 1
    }
    this.byteTop = end
    return n
  }

  /**
   * `storeSource` for `parseRanged`, the same copy. A copy, so that
   * `storeSource` keeps the one caller that lets it inline into `parse`.
   * Keep in step with `storeSource`.
   */
  private storeSourceRanged(tok: JsonTokenizer): i32 {
    const src: u8[] = tok.src
    const start: i32 = tok.tokStart
    const stop: i32 = tok.tokEnd
    // The token lies in the text, `start <= stop`, so its length and the
    // store's end are found; `-1` as `storeString` has it.
    const n: i32 = jsonValueSpan(start, stop)
    const at: i32 = this.byteTop
    const end: i32 = jsonValueEnd(at, n)
    if (end < 0) {
      return -1
    }
    const buf: u8[] = jsonValueRoom(this.bytes, end)
    this.bytes = buf
    let o: i32 = at
    for (
      let i: i32 = start;
      i < stop && i >= 0 && i < toI32(src.length) && o >= 0 && o < toI32(buf.length);
      i += 1
    ) {
      buf[o] = src[i]
      o += 1
    }
    this.byteTop = end
    return n
  }

  /**
   * A new value of `kind` with its two words, in no container, and
   * its index; `JSON_VALUE_ERR_VALUES` when the document already holds
   * `maxValues`.
   */
  private newNode(kind: i32, first: i32, count: i32): i32 {
    const v: i32 = this.top
    const cap: i32 = this.maxValues < JSON_VALUE_MAX_VALUES ? this.maxValues : JSON_VALUE_MAX_VALUES
    if (v >= cap) {
      return JSON_VALUE_ERR_VALUES
    }
    // `top` only grows, by one here, so every column is `v` long when a
    // value is added and longer when a cleared document reuses its slots. A
    // column of any other length would leave the handle naming a slot nobody
    // wrote, so it answers `JSON_VALUE_ERR_VALUES` instead of a made-up value.
    const kinds: u8[] = this.kinds
    const firsts: i32[] = this.first
    const counts: i32[] = this.count
    const rooms: i32[] = this.room
    const parents: i32[] = this.parent
    if (
      v === toI32(kinds.length) &&
      v === toI32(firsts.length) &&
      v === toI32(counts.length) &&
      v === toI32(rooms.length) &&
      v === toI32(parents.length)
    ) {
      kinds.push(toU8(kind))
      firsts.push(first)
      counts.push(count)
      rooms.push(0)
      parents.push(-1)
    } else if (
      v >= 0 &&
      v < toI32(kinds.length) &&
      v < toI32(firsts.length) &&
      v < toI32(counts.length) &&
      v < toI32(rooms.length) &&
      v < toI32(parents.length)
    ) {
      kinds[v] = toU8(kind)
      firsts[v] = first
      counts[v] = count
      rooms[v] = 0
      parents[v] = -1
    } else {
      return JSON_VALUE_ERR_VALUES
    }
    this.top = v + 1
    return v
  }

  // ---- Handles ----------------------------------------------------------------

  /**
   * The index handle `v` names in this document, or `-1` when it
   * names nothing here.
   *
   * @internal Read by std/yaml-json.ts, which builds a document from YAML
   *   through it.
   */
  index(v: JsonValue): i32 {
    if (v < 0 || v >> JSON_VALUE_INDEX_BITS !== this.generation) {
      return -1
    }
    const x: i32 = v & JSON_VALUE_INDEX_MASK
    return x < this.top ? x : -1
  }

  /** The handle of index `x` in this document's generation; a negative `x` is answered as it is. */
  private handle(x: i32): JsonValue {
    return x < 0 ? x : (this.generation << JSON_VALUE_INDEX_BITS) | x
  }

  // ---- Reading ----------------------------------------------------------------

  /**
   * `v`'s `JSON_VALUE_*` kind, or `JSON_VALUE_NONE` when `v` names no value of
   * this document's current contents.
   *
   * @param v - any handle.
   * @returns a `JSON_VALUE_*` kind.
   */
  kind(v: JsonValue): i32 {
    return this.kindAt(this.index(v))
  }

  /** The kind of index `x`, or `JSON_VALUE_NONE`. */
  private kindAt(x: i32): i32 {
    const kinds: u8[] = this.kinds
    if (x < 0 || x >= this.top || x >= toI32(kinds.length)) {
      return JSON_VALUE_NONE
    }
    return toI32(kinds[x])
  }

  /**
   * A boolean's value; `false` for any other value.
   *
   * @param v - a handle from this document; one from an earlier parse names
   *   nothing.
   * @returns true only for a `true` value.
   */
  boolean(v: JsonValue): boolean {
    const x: i32 = this.index(v)
    return this.kindAt(x) === JSON_VALUE_BOOLEAN && jsonValueGet(this.first, x) === JSON_VALUE_TRUE_WORD
  }

  /**
   * How many elements an array has, or members an object has; `-1` for any
   * other value.
   *
   * @param v - a handle from this document; one from an earlier parse names
   *   nothing.
   * @returns the element or member count, or `-1`.
   */
  length(v: JsonValue): i32 {
    return this.lengthAt(this.index(v))
  }

  /** `length` of index `x`. */
  private lengthAt(x: i32): i32 {
    const k: i32 = this.kindAt(x)
    return k === JSON_VALUE_ARRAY || k === JSON_VALUE_OBJECT ? jsonValueGet(this.count, x) : -1
  }

  /** The slot of member or element `i` of the container at index `x`, or `-1`. */
  private slotAt(x: i32, i: i32): i32 {
    if (i < 0 || i >= this.lengthAt(x)) {
      return -1
    }
    // A container's run of slots lies inside the slot arrays, whose length is
    // an `i32`, so the slot of a member it has is found.
    return jsonValueEnd(jsonValueGet(this.first, x), i)
  }

  /**
   * Element `i` of an array, or the value of member `i` of an object, in order;
   * `-1` when there is none.
   *
   * @param v - an array or object handle.
   * @param i - the position, from 0.
   * @returns the element or member value, or `-1`.
   */
  at(v: JsonValue, i: i32): JsonValue {
    const x: i32 = this.index(v)
    if (i < 0 || i >= this.lengthAt(x)) {
      return -1
    }
    return this.handle(jsonValueGetAt(this.slotValue, jsonValueGet(this.first, x), i))
  }

  /**
   * The key of member `i` of an object, decoded; `""` when `v` is not an object
   * or has no member `i`.
   *
   * @param v - an object handle.
   * @param i - the member position, from 0.
   * @returns the key, a new string, or `""`.
   */
  keyAt(v: JsonValue, i: i32): string {
    const x: i32 = this.index(v)
    if (this.kindAt(x) !== JSON_VALUE_OBJECT) {
      return ""
    }
    const s: i32 = this.slotAt(x, i)
    if (s < 0) {
      return ""
    }
    return this.textOf(jsonValueGet(this.slotKeyAt, s), jsonValueGet(this.slotKeyLength, s))
  }

  /**
   * Every key of an object, decoded, in member order: `keyAt` for each position
   * in one pass. Empty when `v` is not an object.
   *
   * @param v - an object handle.
   * @returns the keys, a new array of new strings.
   */
  keys(v: JsonValue): string[] {
    const out: string[] = []
    const x: i32 = this.index(v)
    if (this.kindAt(x) !== JSON_VALUE_OBJECT) {
      return out
    }
    const start: i32 = jsonValueGet(this.first, x)
    const end: i32 = jsonValueEnd(start, jsonValueGet(this.count, x))
    const keyAt: i32[] = this.slotKeyAt
    const keyLength: i32[] = this.slotKeyLength
    // The object's run of slots lies inside both slot arrays, as `slotAt`
    // says, so the loop's last three tests never end it; they are what proves
    // the two reads. A `-1` end reads no key.
    for (
      let s: i32 = start;
      s < end && s >= 0 && s < toI32(keyAt.length) && s < toI32(keyLength.length);
      s += 1
    ) {
      out.push(this.textOf(keyAt[s], keyLength[s]))
    }
    return out
  }

  /**
   * The value of the member of object `v` whose key is `key`'s bytes; `-1` when
   * there is none.
   *
   * @param v - an object handle.
   * @param key - the key to look for, compared byte by byte.
   * @returns the member value, or `-1`.
   */
  get(v: JsonValue, key: string): JsonValue {
    const x: i32 = this.index(v)
    if (this.kindAt(x) !== JSON_VALUE_OBJECT) {
      return -1
    }
    const s: i32 = this.findKey(x, key)
    return s < 0 ? -1 : this.handle(jsonValueGet(this.slotValue, s))
  }

  /** The slot of the member of the object at index `x` whose key is `key`'s bytes, or `-1`. */
  private findKey(x: i32, key: string): i32 {
    const start: i32 = jsonValueGet(this.first, x)
    // The object's run of slots lies inside the slot arrays, as `slotAt` says;
    // a `-1` end would scan nothing.
    const end: i32 = jsonValueEnd(start, jsonValueGet(this.count, x))
    for (let s: i32 = start; s < end; s += 1) {
      if (this.bytesEqual(jsonValueGet(this.slotKeyAt, s), jsonValueGet(this.slotKeyLength, s), key)) {
        return s
      }
    }
    return -1
  }

  /**
   * A string's decoded bytes as a string; `""` for any other value.
   *
   * @param v - a handle from this document; one from an earlier parse names
   *   nothing.
   * @returns the string, a new one each call, or `""`.
   */
  string(v: JsonValue): string {
    const x: i32 = this.index(v)
    if (this.kindAt(x) !== JSON_VALUE_STRING) {
      return ""
    }
    return this.textOf(jsonValueGet(this.first, x), jsonValueGet(this.count, x))
  }

  /**
   * Whether `v` is a string whose decoded bytes are `s`'s. Allocates nothing.
   *
   * @param v - a handle from this document; one from an earlier parse names
   *   nothing.
   * @param s - the text to compare against.
   * @returns true when the bytes match exactly.
   */
  stringEquals(v: JsonValue, s: string): boolean {
    const x: i32 = this.index(v)
    return (
      this.kindAt(x) === JSON_VALUE_STRING &&
      this.bytesEqual(jsonValueGet(this.first, x), jsonValueGet(this.count, x), s)
    )
  }

  /**
   * A number's text, exactly as it was written or built; `""` for any other
   * value. `.inf`, `-.inf` or `.nan`, which are not JSON, for a number
   * `isFinite` is `false` for.
   *
   * @param v - a handle from this document; one from an earlier parse names
   *   nothing.
   * @returns the number text, or `""`.
   */
  numberText(v: JsonValue): string {
    const x: i32 = this.index(v)
    if (this.kindAt(x) !== JSON_VALUE_NUMBER) {
      return ""
    }
    return this.textOf(jsonValueGet(this.first, x), jsonValueGet(this.count, x))
  }

  /**
   * Whether `v` is a number written without a fraction or an exponent whose
   * value fits an `i64`: the spelling, so `1.0` is not one. `isIntegral(v)`
   * asks whether the value is whole. `false` for an infinity and NaN.
   *
   * @param v - a handle from this document; one from an earlier parse names
   *   nothing.
   * @returns true when `i64(v)` gives the exact value.
   */
  isI64(v: JsonValue): boolean {
    return this.readNumber(this.index(v)) && this.numbers.isInteger()
  }

  /**
   * A number's value as an `i64` when `isI64(v)` holds, and `0` otherwise.
   *
   * @param v - a handle from this document; one from an earlier parse names
   *   nothing.
   * @returns the integer, or `0`.
   */
  i64(v: JsonValue): i64 {
    // `numberI64` is already `0` for a number that is not an `i64`.
    return this.readNumber(this.index(v)) ? this.numbers.numberI64() : toI64(0)
  }

  /**
   * Whether `v` is a number written without a sign, a fraction or an exponent
   * whose value fits a `u64`: the spelling, as `isI64(v)` is.
   *
   * @param v - a handle from this document; one from an earlier parse names
   *   nothing.
   * @returns true when `u64(v)` gives the exact value.
   */
  isU64(v: JsonValue): boolean {
    this.unsigned(this.index(v))
    return this.unsignedFits
  }

  /**
   * A number's value as a `u64` when `isU64(v)` holds, and `0` otherwise.
   *
   * @param v - a handle from this document; one from an earlier parse names
   *   nothing.
   * @returns the integer, or `0`.
   */
  u64(v: JsonValue): u64 {
    return this.unsigned(this.index(v))
  }

  /**
   * The digits of the number at index `x` as a `u64`, setting
   * `unsignedFits` to whether it is a `u64` at all: no sign, no fraction or
   * exponent, and at most 2^64 - 1. Every `u64` comes from `toU64`, which is
   * a BigInt under Node, and nothing here wraps, so it means the same there.
   */
  private unsigned(x: i32): u64 {
    this.unsignedFits = false
    if (!this.readNumber(x) || !this.numbers.integral) {
      return toU64(0)
    }
    const bytes: u8[] = this.bytes
    const start: i32 = jsonValueGet(this.first, x)
    // A number's text lies inside `bytes`, whose length is an `i32`, so its end is found.
    const end: i32 = jsonValueEnd(start, jsonValueGet(this.count, x))
    if (end < 0 || start < 0 || start >= toI32(bytes.length) || toI32(bytes[start]) === JSON_VALUE_MINUS) {
      return toU64(0)
    }
    const ten: u64 = toU64(10)
    // 2^64 - 1, built from 2^16 - 1 widened twice (it predates wide literals).
    const quarter: u64 = toU64(65535)
    const half: u64 = (quarter << toU64(16)) | quarter
    const max: u64 = (half << toU64(32)) | half
    let acc: u64 = toU64(0)
    for (let i: i32 = start; i < end && i < toI32(bytes.length); i += 1) {
      const digit: u64 = toU64(toI32(bytes[i]) - JSON_VALUE_DIGIT_0)
      if (acc > (max - digit) / ten) {
        return toU64(0)
      }
      acc = acc * ten + digit
    }
    this.unsignedFits = true
    return acc
  }

  /**
   * Whether `v` is a number whose value is whole, however it is written:
   * JSON Schema 2020-12's "integer", the tokenizer's `isIntegral`. `1.0`,
   * `1e2` and `1e400` are, where `isI64(v)` and `isU64(v)` go by spelling and
   * by range and answer `false` for all three. `false` for an infinity and
   * NaN, for any other kind and for a handle from an earlier parse.
   *
   * @param v - a handle from this document; one from an earlier parse names
   *   nothing.
   * @returns true when the value is a whole number.
   */
  isIntegral(v: JsonValue): boolean {
    return this.readNumber(this.index(v)) && this.numbers.isIntegral()
  }

  /**
   * Whether `v` is a number other than YAML's `.inf`, `-.inf` and `.nan`,
   * which only `nish/yaml-json`'s `nonFinite` option puts in a document: so
   * `true` for every number JSON can write, `1e400` too, whose value is finite
   * though its nearest `f64` is not. `false` for any other kind and for a
   * handle from an earlier parse.
   *
   * @param v - a handle from this document; one from an earlier parse names
   *   nothing.
   * @returns true when the value is a finite number.
   */
  isFinite(v: JsonValue): boolean {
    const x: i32 = this.index(v)
    return this.kindAt(x) === JSON_VALUE_NUMBER && !this.nonFiniteAt(x)
  }

  /**
   * A number's nearest `f64`, ties to even, as `JSON.parse` reads it; the
   * infinity or NaN itself for YAML's `.inf`, `-.inf` and `.nan`; `0` for any
   * other value.
   *
   * @param v - a handle from this document; one from an earlier parse names
   *   nothing.
   * @returns the nearest double, or `0`.
   */
  f64(v: JsonValue): f64 {
    const x: i32 = this.index(v)
    if (!this.readNumber(x)) {
      return this.kindAt(x) === JSON_VALUE_NUMBER ? this.nonFiniteF64(x) : 0
    }
    return this.numbers.numberF64()
  }

  /**
   * Whether the number at index `x` is `.inf`, `-.inf` or `.nan`: the texts
   * that end in a letter, where a JSON number ends in a digit.
   */
  private nonFiniteAt(x: i32): boolean {
    const bytes: u8[] = this.bytes
    const last: i32 = jsonValueEnd(jsonValueGet(this.first, x), jsonValueGet(this.count, x)) - 1
    return last >= 0 && last < toI32(bytes.length) && toI32(bytes[last]) > JSON_VALUE_DIGIT_9
  }

  /** The `f64` of the number at index `x`, one `nonFiniteAt` holds for. */
  private nonFiniteF64(x: i32): f64 {
    const text: string = this.textOf(jsonValueGet(this.first, x), jsonValueGet(this.count, x))
    if (text === ".nan") {
      return parseFloat("NaN")
    }
    return parseFloat(text === "-.inf" ? "-Infinity" : "Infinity")
  }

  /** Points the number tokenizer at index `x`'s text and reads its one token; `false` when it is not a number. */
  private readNumber(x: i32): boolean {
    if (this.kindAt(x) !== JSON_VALUE_NUMBER) {
      return false
    }
    const numbers: JsonTokenizer = this.numbers
    numbers.reset(this.bytes, jsonValueGet(this.first, x), jsonValueGet(this.count, x))
    return numbers.next() === JSON_TOK_NUMBER
  }

  /** `bytes[at, at + n)` as a string, in one allocation. */
  private textOf(at: i32, n: i32): string {
    const bytes: u8[] = this.bytes
    // Summed in `i64`, exact; an end past `bytes` is `-1` and names no text.
    const sum: i64 = toI64(at) + toI64(n)
    const end: i32 = sum > toI64(toI32(bytes.length)) ? -1 : toI32(sum)
    if (at < 0 || n <= 0 || end < at || end > toI32(bytes.length)) {
      return ""
    }
    return String.fromBytes(bytes, at, end)
  }

  /** Whether `bytes[at, at + length)` are exactly `s`'s bytes. */
  private bytesEqual(at: i32, length: i32, s: string): boolean {
    const bytes: u8[] = this.bytes
    const n: i32 = toI32(s.length)
    if (length !== n || at < 0 || at > toI32(bytes.length) - n) {
      return false
    }
    let b: i32 = at
    for (let i: i32 = 0; i < n && b < toI32(bytes.length); i += 1) {
      if (toI32(bytes[b]) !== toI32(s.charCodeAt(i))) {
        return false
      }
      b += 1
    }
    return true
  }

  // ---- Ranges -----------------------------------------------------------------
  // Each reader answers `-1` for a handle that names nothing, for a member
  // that is not there, for a value or key a builder made and no setter gave a
  // range, and for every value and key after a `parse` or `parseText`.

  /**
   * The offset of `v`'s first byte in the bytes the document parsed.
   *
   * @param v - a handle from this document; one from an earlier parse names
   *   nothing.
   * @returns the byte offset, or `-1`.
   */
  start(v: JsonValue): i32 {
    const x: i32 = this.index(v)
    return this.hasValueRange(x) ? jsonValueGet(this.rangeArrays().valueStart, x) : -1
  }

  /**
   * One past the offset of `v`'s last byte: `v` is `src[start(v), end(v))`.
   *
   * @param v - a handle from this document; one from an earlier parse names
   *   nothing.
   * @returns the byte offset, or `-1`.
   */
  end(v: JsonValue): i32 {
    const x: i32 = this.index(v)
    return this.hasValueRange(x) ? jsonValueGet(this.rangeArrays().valueEnd, x) : -1
  }

  /**
   * The offset of the first byte of the key of member `i` of object `o`, its
   * opening quote.
   *
   * @param o - an object handle.
   * @param i - the member position, from 0.
   * @returns the byte offset, or `-1`.
   */
  keyStart(o: JsonValue, i: i32): i32 {
    const s: i32 = this.keySlot(this.index(o), i)
    return this.hasKeyRange(s) ? jsonValueGet(this.rangeArrays().slotKeyStart, s) : -1
  }

  /**
   * One past the offset of the last byte of the key of member `i` of object
   * `o`, its closing quote.
   *
   * @param o - an object handle.
   * @param i - the member position, from 0.
   * @returns the byte offset, or `-1`.
   */
  keyEnd(o: JsonValue, i: i32): i32 {
    const s: i32 = this.keySlot(this.index(o), i)
    return this.hasKeyRange(s) ? jsonValueGet(this.rangeArrays().slotKeyEnd, s) : -1
  }

  /** Whether value `x` has a current range: below `rangeTop`, and written in this generation. */
  private hasValueRange(x: i32): boolean {
    return x >= 0 && x < this.rangeTop && this.rangeGeneration === this.generation
  }

  /** Whether slot `s` has a current key range: below `slotRangeTop`, and written in this generation. */
  private hasKeyRange(s: i32): boolean {
    return s >= 0 && s < this.slotRangeTop && this.rangeGeneration === this.generation
  }

  /** The range arrays, made the first time a parse or setter writes a range. */
  private rangeArrays(): JsonValueRanges {
    const had: JsonValueRanges | null = this.ranges
    if (had !== null) {
      return had
    }
    const made: JsonValueRanges = new JsonValueRanges()
    this.ranges = made
    return made
  }

  /** Before a setter writes a range, forgets an earlier generation's, so that none of them reads as this one's. */
  private ownRanges(): void {
    if (this.rangeGeneration !== this.generation) {
      this.rangeTop = 0
      this.slotRangeTop = 0
      this.rangeGeneration = this.generation
    }
  }

  /**
   * Gives `v` the range `[start, end)`, for a loader that builds a document
   * from another text with the `new*` methods and keeps where each value
   * came from. `JSON_VALUE_OK`, `JSON_VALUE_ERR_HANDLE`, or
   * `JSON_VALUE_ERR_RANGE` when `0 <= start <= end` does not hold.
   *
   * @param v - the value to give the range to.
   * @param start - the offset of its first byte in the other text.
   * @param end - one past the offset of its last byte.
   * @returns `JSON_VALUE_OK` or the error code.
   */
  setRange(v: JsonValue, start: i32, end: i32): i32 {
    const x: i32 = this.index(v)
    if (this.kindAt(x) === JSON_VALUE_NONE) {
      return JSON_VALUE_ERR_HANDLE
    }
    if (start < 0 || end < start) {
      return JSON_VALUE_ERR_RANGE
    }
    this.rangeAt(x, start, end)
    return JSON_VALUE_OK
  }

  /**
   * `setRange` for index `x`, a value of this document, with
   * `0 <= start <= end` checked by the caller.
   *
   * @internal Read by std/yaml-json.ts, which holds the index of each value
   *   it makes.
   */
  rangeAt(x: i32, start: i32, end: i32): void {
    this.ownRanges()
    const r: JsonValueRanges = this.rangeArrays()
    // Values between the last current one and `x` have no range yet.
    for (let y: i32 = this.rangeTop; y < x; y += 1) {
      jsonValuePut(r.valueStart, y, -1)
      jsonValuePut(r.valueEnd, y, -1)
    }
    jsonValuePut(r.valueStart, x, start)
    jsonValuePut(r.valueEnd, x, end)
    // `x` is a value, so below `top`, and the second test never fails.
    const top: i32 = this.top
    if (x >= this.rangeTop && x < top) {
      this.rangeTop = x + 1
    }
  }

  /**
   * Gives the key of member `i` of object `o` the range `[start, end)`, as
   * `setRange` does a value's. `JSON_VALUE_ERR_HANDLE` when `o` is not an
   * object or has no member `i`.
   *
   * @param o - an object handle.
   * @param i - the member position, from 0.
   * @param start - the offset of the key's first byte in the other text.
   * @param end - one past the offset of its last byte.
   * @returns `JSON_VALUE_OK` or the error code.
   */
  setKeyRange(o: JsonValue, i: i32, start: i32, end: i32): i32 {
    const s: i32 = this.keySlot(this.index(o), i)
    if (s < 0) {
      return JSON_VALUE_ERR_HANDLE
    }
    if (start < 0 || end < start) {
      return JSON_VALUE_ERR_RANGE
    }
    this.keyRangeAt(s, start, end)
    return JSON_VALUE_OK
  }

  /**
   * `setKeyRange` for slot `s`, a member's as `append` answers it, with
   * `0 <= start <= end` checked by the caller.
   *
   * @internal Read by std/yaml-json.ts, which holds the slot of each member
   *   it adds.
   */
  keyRangeAt(s: i32, start: i32, end: i32): void {
    this.ownRanges()
    const r: JsonValueRanges = this.rangeArrays()
    for (let t: i32 = this.slotRangeTop; t < s; t += 1) {
      jsonValuePut(r.slotKeyStart, t, -1)
      jsonValuePut(r.slotKeyEnd, t, -1)
    }
    jsonValuePut(r.slotKeyStart, s, start)
    jsonValuePut(r.slotKeyEnd, s, end)
    // `s` is a member's slot, so below `slotTop`, and the second test never fails.
    const top: i32 = this.slotTop
    if (s >= this.slotRangeTop && s < top) {
      this.slotRangeTop = s + 1
    }
  }

  /** The slot of member `i` of the object at index `x`, or `-1` when `x` is not an object or has no member `i`. */
  private keySlot(x: i32, i: i32): i32 {
    return this.kindAt(x) === JSON_VALUE_OBJECT ? this.slotAt(x, i) : -1
  }

  // ---- Building ---------------------------------------------------------------
  // Each `new*` answers a handle, or `JSON_VALUE_ERR_VALUES` when the document
  // already holds `maxValues`.

  /**
   * A new `null`.
   *
   * @returns the new value's handle, in no container yet, or
   *   `JSON_VALUE_ERR_VALUES` when the document already holds `maxValues`.
   */
  newNull(): JsonValue {
    return this.handle(this.newNode(JSON_VALUE_NULL, JSON_VALUE_NO_WORD, JSON_VALUE_NO_WORD))
  }

  /**
   * A new boolean.
   *
   * @param b - the value it holds.
   * @returns the new value's handle, in no container yet, or
   *   `JSON_VALUE_ERR_VALUES` when the document already holds `maxValues`.
   */
  newBoolean(b: boolean): JsonValue {
    return this.handle(
      this.newNode(JSON_VALUE_BOOLEAN, b ? JSON_VALUE_TRUE_WORD : JSON_VALUE_NO_WORD, JSON_VALUE_NO_WORD)
    )
  }

  /**
   * A string holding `s`'s bytes.
   *
   * @param s - the text, copied into the document.
   * @returns the new value's handle, in no container yet, or
   *   `JSON_VALUE_ERR_VALUES` when the document already holds `maxValues`.
   */
  newString(s: string): JsonValue {
    return this.newStored(JSON_VALUE_STRING, s)
  }

  /**
   * A number holding `x`'s digits.
   *
   * @param x - the value, written in decimal.
   * @returns the new value's handle, in no container yet, or
   *   `JSON_VALUE_ERR_VALUES` when the document already holds `maxValues`.
   */
  newI64(x: i64): JsonValue {
    return this.newStored(JSON_VALUE_NUMBER, `${x}`)
  }

  /**
   * A number holding `x`'s digits.
   *
   * @param x - the value, written in decimal.
   * @returns the new value's handle, in no container yet, or
   *   `JSON_VALUE_ERR_VALUES` when the document already holds `maxValues`.
   */
  newU64(x: u64): JsonValue {
    return this.newStored(JSON_VALUE_NUMBER, `${x}`)
  }

  /**
   * A number holding `x` as `String(x)` spells it, the shortest digits that
   * read back as `x`, with `-0` as `0`: what `JsonWriter.f64` writes.
   * `JSON_VALUE_ERR_NUMBER` for NaN and both infinities, which JSON cannot
   * spell.
   *
   * @param x - the value; it must be finite.
   * @returns the new value's handle, in no container yet, or
   *   `JSON_VALUE_ERR_VALUES` when the document already holds `maxValues`.
   *   `JSON_VALUE_ERR_NUMBER` for a value that is not finite.
   */
  newF64(x: f64): JsonValue {
    // `x - x` is `0` for every finite `x`, and NaN for NaN and both infinities.
    if (x - x !== toF64(0)) {
      return JSON_VALUE_ERR_NUMBER
    }
    return this.newStored(JSON_VALUE_NUMBER, `${x}`)
  }

  /**
   * A number holding `text` exactly, which must be one JSON number and
   * nothing else (RFC 8259 §6); `JSON_VALUE_ERR_NUMBER` otherwise. This is how
   * a program writes a number no integer or float type holds.
   *
   * @param text - the number text, such as `"1e400"`.
   * @returns the new value's handle, in no container yet, or
   *   `JSON_VALUE_ERR_VALUES` when the document already holds `maxValues`.
   *   `JSON_VALUE_ERR_NUMBER` for text that is not one number.
   */
  newNumber(text: string): JsonValue {
    const at: i32 = this.byteTop
    const n: i32 = this.storeText(text)
    if (n < 0) {
      return JSON_VALUE_ERR_VALUES
    }
    const numbers: JsonTokenizer = this.numbers
    numbers.reset(this.bytes, at, n)
    // The tokenizer allows blanks around a value, and a number here is the
    // text alone, which ends where the store now does.
    const isNumber: boolean =
      numbers.next() === JSON_TOK_NUMBER && numbers.tokStart === at && numbers.tokEnd === this.byteTop
    if (!isNumber || numbers.next() !== JSON_TOK_END) {
      this.byteTop = at
      return JSON_VALUE_ERR_NUMBER
    }
    return this.handle(this.newNode(JSON_VALUE_NUMBER, at, n))
  }

  /**
   * A new empty array, which `push` fills.
   *
   * @returns the new value's handle, in no container yet, or
   *   `JSON_VALUE_ERR_VALUES` when the document already holds `maxValues`.
   */
  newArray(): JsonValue {
    return this.handle(this.newNode(JSON_VALUE_ARRAY, this.slotTop, JSON_VALUE_NO_WORD))
  }

  /**
   * A new empty object, which `set` fills.
   *
   * @returns the new value's handle, in no container yet, or
   *   `JSON_VALUE_ERR_VALUES` when the document already holds `maxValues`.
   */
  newObject(): JsonValue {
    return this.handle(this.newNode(JSON_VALUE_OBJECT, this.slotTop, JSON_VALUE_NO_WORD))
  }

  /**
   * Appends `v` to array `a`. `JSON_VALUE_OK`, or `JSON_VALUE_ERR_HANDLE` or
   * `JSON_VALUE_ERR_ATTACHED`.
   *
   * @param a - the array to append to.
   * @param v - the value to append, which must be in no container.
   * @returns `JSON_VALUE_OK` or the error code.
   */
  push(a: JsonValue, v: JsonValue): i32 {
    const ax: i32 = this.index(a)
    const vx: i32 = this.index(v)
    if (this.kindAt(ax) !== JSON_VALUE_ARRAY) {
      return JSON_VALUE_ERR_HANDLE
    }
    const code: i32 = this.adoptable(ax, vx)
    if (code < 0) {
      return code
    }
    const slot: i32 = this.append(ax, vx, JSON_VALUE_NO_WORD, JSON_VALUE_NO_WORD)
    return slot < 0 ? slot : JSON_VALUE_OK
  }

  /**
   * Sets member `key` of object `o` to `v`: in place, keeping its position,
   * when `o` has the key, and appended last when it does not, as assigning a
   * property of a JavaScript object does. The value it replaces leaves the
   * object and is in no container afterwards. `JSON_VALUE_OK`, or
   * `JSON_VALUE_ERR_HANDLE` or `JSON_VALUE_ERR_ATTACHED`, or
   * `JSON_VALUE_ERR_VALUES` for a new key the stored bytes have no room for.
   *
   * @param o - the object to change.
   * @param key - the member key.
   * @param v - the value, which must be in no container.
   * @returns `JSON_VALUE_OK` or the error code.
   */
  set(o: JsonValue, key: string, v: JsonValue): i32 {
    const ox: i32 = this.index(o)
    const vx: i32 = this.index(v)
    if (this.kindAt(ox) !== JSON_VALUE_OBJECT) {
      return JSON_VALUE_ERR_HANDLE
    }
    const code: i32 = this.adoptable(ox, vx)
    if (code < 0) {
      return code
    }
    const s: i32 = this.findKey(ox, key)
    if (s >= 0) {
      jsonValuePut(this.parent, jsonValueGet(this.slotValue, s), -1)
      jsonValuePut(this.slotValue, s, vx)
      jsonValuePut(this.parent, vx, ox)
      return JSON_VALUE_OK
    }
    const keyAt: i32 = this.byteTop
    const keyLength: i32 = this.storeText(key)
    if (keyLength < 0) {
      return JSON_VALUE_ERR_VALUES
    }
    const slot: i32 = this.append(ox, vx, keyAt, keyLength)
    return slot < 0 ? slot : JSON_VALUE_OK
  }

  /**
   * Whether the value at index `v` may go into the container at
   * index `c`: it is a value, it is in no container, and it is not `c` or a
   * container `c` is inside. Through `push` and `set`, that is what keeps
   * every tree finite.
   */
  private adoptable(c: i32, v: i32): i32 {
    if (this.kindAt(v) === JSON_VALUE_NONE) {
      return JSON_VALUE_ERR_HANDLE
    }
    if (jsonValueGet(this.parent, v) >= 0) {
      return JSON_VALUE_ERR_ATTACHED
    }
    let p: i32 = c
    while (p >= 0) {
      if (p === v) {
        return JSON_VALUE_ERR_ATTACHED
      }
      p = jsonValueGet(this.parent, p)
    }
    return JSON_VALUE_OK
  }

  /**
   * Adds index `v`, with the key `bytes[keyAt, keyAt + keyLength)`,
   * after the last member of index `c`, unchecked: `push` and `set` check
   * first. A container whose slots are full moves them to the end of the slot
   * arrays with twice the room, unless they are at the end already, where they
   * grow in place; the slots it leaves are not reused until `clear`.
   * Answers the new member's slot, or `JSON_VALUE_ERR_VALUES`, adding
   * nothing, when a slot or count would pass 2^31 - 1, which the bound below
   * keeps from happening.
   *
   * @internal Read by std/yaml-json.ts, which builds a document from YAML
   *   through it.
   */
  append(c: i32, v: i32, keyAt: i32, keyLength: i32): i32 {
    // No sum here reaches 2^31, because the slots stay under 2^30 + 5 * 2^22:
    // `reserve` holds its rooms under 2^30, a parse puts each value in at
    // most one slot, and growth by doubling takes at most 4 slots per member
    // appended. Each append takes a value in no container, and `set` frees
    // one only by taking another, so appends are at most the 2^22 values a
    // document can hold. The `-1` checks are that bound, never reached.
    let start: i32 = jsonValueGet(this.first, c)
    const n: i32 = jsonValueGet(this.count, c)
    const capacity: i32 = jsonValueGet(this.room, c)
    const after: i32 = jsonValueEnd(n, 1)
    if (after < 0) {
      return JSON_VALUE_ERR_VALUES
    }
    if (n === capacity) {
      const grown: i32 =
        capacity < JSON_VALUE_FIRST_SLOTS ? JSON_VALUE_FIRST_SLOTS : jsonValueEnd(capacity, capacity)
      const top: i32 = this.slotTop
      const inPlace: boolean = jsonValueEnd(start, capacity) === top
      const grownTop: i32 = jsonValueEnd(inPlace ? start : top, grown)
      if (grown < 0 || grownTop < 0) {
        return JSON_VALUE_ERR_VALUES
      }
      if (!inPlace) {
        start = this.moveSlots(start, n)
        jsonValuePut(this.first, c, start)
      }
      this.slotTop = grownTop
      this.slotValue = jsonValueRoomI32(this.slotValue, this.slotTop)
      this.slotKeyAt = jsonValueRoomI32(this.slotKeyAt, this.slotTop)
      this.slotKeyLength = jsonValueRoomI32(this.slotKeyLength, this.slotTop)
      jsonValuePut(this.room, c, grown)
    }
    const s: i32 = jsonValueEnd(start, n)
    if (s < 0) {
      return JSON_VALUE_ERR_VALUES
    }
    jsonValuePut(this.slotValue, s, v)
    jsonValuePut(this.slotKeyAt, s, keyAt)
    jsonValuePut(this.slotKeyLength, s, keyLength)
    jsonValuePut(this.count, c, after)
    jsonValuePut(this.parent, v, c)
    return s
  }

  /**
   * Gives the empty container at index `c`, made last, room for `n`
   * members at the end of the slot arrays, so that `n` appends fill it
   * without moving it. Nothing for a container that is not empty and last,
   * or when the slots would pass 2^30, which bounds what `append` sums.
   *
   * @internal Read by std/yaml-json.ts, which knows each container's size
   *   before it builds the members.
   */
  reserve(c: i32, n: i32): void {
    const top: i32 = this.slotTop
    if (n <= 0 || top < 0 || jsonValueGet(this.first, c) !== top || jsonValueGet(this.room, c) !== 0) {
      return
    }
    const reserved: i32 = jsonValueEnd(top, n)
    if (reserved < 0 || reserved > JSON_VALUE_RESERVE_LIMIT) {
      return
    }
    this.slotTop = reserved
    this.slotValue = jsonValueRoomI32(this.slotValue, this.slotTop)
    this.slotKeyAt = jsonValueRoomI32(this.slotKeyAt, this.slotTop)
    this.slotKeyLength = jsonValueRoomI32(this.slotKeyLength, this.slotTop)
    jsonValuePut(this.room, c, n)
  }

  /**
   * Appends the bytes of `text[from, to)` to the end of `bytes`, unless a
   * line break or the byte `stop` comes first: then nothing is kept.
   *
   * @param text - the text the bytes are copied from.
   * @param from - the offset of the first byte.
   * @param to - one past the offset of the last byte.
   * @param stop - a byte that refuses the copy, or `-1` for none.
   * @returns how many bytes were stored, or `-1` when the copy was refused,
   *   or would take the stored bytes past 2^31 - 1.
   *
   * @internal Read by std/yaml-json.ts, which stores a scalar with nothing
   *   to decode straight from its source.
   */
  storeSpan(text: string, from: i32, to: i32, stop: i32): i32 {
    const at: i32 = this.byteTop
    if (from < 0 || to < from || to > toI32(text.length) || at < 0) {
      return -1
    }
    // `from <= to`, so the span is found; an end past 2^31 - 1 is `-1`, and the store is full.
    const n: i32 = jsonValueSpan(from, to)
    const end: i32 = jsonValueEnd(at, n)
    if (end < 0) {
      return -1
    }
    const buf: u8[] = jsonValueRoom(this.bytes, end)
    this.bytes = buf
    if (end > toI32(buf.length)) {
      return -1
    }
    let k: i32 = at
    for (let j: i32 = from; j < to && k < end; j += 1) {
      const code: i32 = toI32(text.charCodeAt(j))
      // Both breaks are below 14, so one compare passes almost every byte.
      if (code === stop || (code <= JSON_VALUE_CR && (code === JSON_VALUE_LF || code === JSON_VALUE_CR))) {
        return -1
      }
      // `k` runs `at` to `end` as `j` runs `from` to `to`: in `buf`.
      buf[k] = toU8(code)
      k += 1
    }
    this.byteTop = end
    return n
  }

  /**
   * Appends the bytes of `text[from, to)` to the end of `bytes`, as
   * `storeSpan` does with nothing to refuse: for a caller that knows the span
   * holds no line break.
   *
   * @param text - the text the bytes are copied from.
   * @param from - the offset of the first byte.
   * @param to - one past the offset of the last byte.
   * @returns how many bytes were stored, or `-1` when the span is not in
   *   `text` or would take the stored bytes past 2^31 - 1.
   *
   * @internal Read by std/yaml-json.ts, for a scalar the parser found to be
   *   its own body.
   */
  copySpan(text: string, from: i32, to: i32): i32 {
    const at: i32 = this.byteTop
    if (from < 0 || to < from || to > toI32(text.length) || at < 0) {
      return -1
    }
    // As in `storeSpan`: the span is found, and a `-1` end is past 2^31 - 1.
    const n: i32 = jsonValueSpan(from, to)
    const end: i32 = jsonValueEnd(at, n)
    if (end < 0) {
      return -1
    }
    const buf: u8[] = jsonValueRoom(this.bytes, end)
    this.bytes = buf
    if (end > toI32(buf.length)) {
      return -1
    }
    let k: i32 = at
    for (let j: i32 = from; j < to && k < end; j += 1) {
      // `k` runs `at` to `end` as `j` runs `from` to `to`: in `buf`.
      buf[k] = toU8(text.charCodeAt(j))
      k += 1
    }
    this.byteTop = end
    return n
  }

  /**
   * A new string of the `n` bytes stored from `at`, as a handle.
   *
   * @internal Read by std/yaml-json.ts, after `storeSpan`.
   */
  newStoredString(at: i32, n: i32): JsonValue {
    return this.handle(this.newNode(JSON_VALUE_STRING, at, n))
  }

  /**
   * A new number of the `n` bytes stored from `at`, as a handle; the caller
   * has checked they are one RFC 8259 number, which `newNumber` would check,
   * or `.inf`, `-.inf` or `.nan`, which it would refuse.
   *
   * @internal Read by std/yaml-json.ts, after `storeSpan`.
   */
  newStoredNumber(at: i32, n: i32): JsonValue {
    return this.handle(this.newNode(JSON_VALUE_NUMBER, at, n))
  }

  /** A new value of `kind` holding `s`'s bytes, as a handle. */
  private newStored(kind: i32, s: string): JsonValue {
    const at: i32 = this.byteTop
    const n: i32 = this.storeText(s)
    if (n < 0) {
      return JSON_VALUE_ERR_VALUES
    }
    return this.handle(this.newNode(kind, at, n))
  }

  /**
   * Copies the `n` slots from `start` to the end of the slot arrays,
   * key ranges with them, and answers where they now start. Key ranges move
   * only when the slots are below `slotRangeTop` and of this generation, the
   * test that comes first: a document that never keeps ranges, or a builder's
   * own slots, skip the copy without leaving `append`'s loop.
   */
  private moveSlots(start: i32, n: i32): i32 {
    const moved: i32 = this.slotTop
    for (let i: i32 = 0; i < n; i += 1) {
      // `append` has found the grown run's end past `moved + n`, so neither is `-1`.
      const from: i32 = jsonValueEnd(start, i)
      const to: i32 = jsonValueEnd(moved, i)
      jsonValuePut(this.slotValue, to, jsonValueGet(this.slotValue, from))
      jsonValuePut(this.slotKeyAt, to, jsonValueGet(this.slotKeyAt, from))
      jsonValuePut(this.slotKeyLength, to, jsonValueGet(this.slotKeyLength, from))
    }
    if (start < this.slotRangeTop && this.rangeGeneration === this.generation) {
      this.moveKeyRanges(start, moved, n)
    }
    return moved
  }

  /**
   * `append` moving the `n` slots from `from`, some of them below
   * `slotRangeTop`, to `to`, the end of the slots: their key ranges move with
   * them, and the slots between keep none. `moveSlots` has checked the
   * generation, and a slot below `slotRangeTop` means the arrays were made;
   * reading them here, not through `rangeArrays`, keeps `append` small.
   */
  private moveKeyRanges(from: i32, to: i32, n: i32): void {
    const r: JsonValueRanges | null = this.ranges
    const top: i32 = this.slotRangeTop
    if (r !== null) {
      for (let t: i32 = top; t < to; t += 1) {
        jsonValuePut(r.slotKeyStart, t, -1)
        jsonValuePut(r.slotKeyEnd, t, -1)
      }
      // `append` has found the grown run's end past `to + n`, so no sum here is `-1`.
      for (let i: i32 = 0; i < n; i += 1) {
        const a: i32 = jsonValueEnd(from, i)
        const b: i32 = jsonValueEnd(to, i)
        const has: boolean = a < top
        jsonValuePut(r.slotKeyStart, b, has ? jsonValueGet(r.slotKeyStart, a) : -1)
        jsonValuePut(r.slotKeyEnd, b, has ? jsonValueGet(r.slotKeyEnd, a) : -1)
      }
      this.slotRangeTop = jsonValueEnd(to, n)
    }
  }

  /**
   * Appends `s`'s bytes to the end of `bytes`.
   *
   * @param s - the text whose bytes are stored.
   * @returns how many bytes were stored, or `-1`, storing none, when they
   *   would take the stored bytes past 2^31 - 1.
   *
   * @internal Read by std/yaml-json.ts, which builds a document from YAML
   *   through it.
   */
  storeText(s: string): i32 {
    const n: i32 = toI32(s.length)
    const at: i32 = this.byteTop
    // Past 2^31 - 1 the end is `-1`, and the store is full.
    const end: i32 = jsonValueEnd(at, n)
    if (end < 0) {
      return -1
    }
    const buf: u8[] = jsonValueRoom(this.bytes, end)
    this.bytes = buf
    let k: i32 = at
    for (let i: i32 = 0; i < n && k >= 0 && k < toI32(buf.length); i += 1) {
      buf[k] = toU8(s.charCodeAt(i))
      k += 1
    }
    this.byteTop = end
    return n
  }

  // ---- Writing ----------------------------------------------------------------

  /**
   * Writes `v` into `w` as one value, members in order and numbers as their
   * text; the outcome is the writer's, in `w.failed`. A value that names
   * nothing writes nothing and fails nothing. A parsed tree is never deeper
   * than the writer nests; a built one deeper than `JSON_WRITER_MAX_DEPTH`
   * ends at `JSON_WRITE_TOO_DEEP`, where the recursion stops. A number
   * `isFinite` is `false` for is written as `w.f64` writes it: `null`, or
   * `JSON_WRITE_NON_FINITE` when `w` is strict.
   *
   * @param v - a handle from this document; one from an earlier parse names
   *   nothing.
   * @param w - the writer, where a value is due.
   */
  write(v: JsonValue, w: JsonWriter): void {
    this.writeAt(this.index(v), w)
  }

  /** `write` of index `x`. */
  private writeAt(x: i32, w: JsonWriter): void {
    const k: i32 = this.kindAt(x)
    if (k === JSON_VALUE_NONE || w.failed !== JSON_WRITE_OK) {
      return
    }
    if (k === JSON_VALUE_NULL) {
      w.nullValue()
    } else if (k === JSON_VALUE_BOOLEAN) {
      w.boolean(jsonValueGet(this.first, x) === JSON_VALUE_TRUE_WORD)
    } else if (k === JSON_VALUE_NUMBER && this.nonFiniteAt(x)) {
      w.f64(this.nonFiniteF64(x))
    } else if (k === JSON_VALUE_NUMBER) {
      w.raw(this.bytes, jsonValueGet(this.first, x), jsonValueGet(this.count, x))
    } else if (k === JSON_VALUE_STRING) {
      w.stringBytes(this.bytes, jsonValueGet(this.first, x), jsonValueGet(this.count, x))
    } else {
      // A container: its members are the slots from `first`, read directly.
      const object: boolean = k === JSON_VALUE_OBJECT
      const start: i32 = jsonValueGet(this.first, x)
      // The run lies inside the slot arrays, as `slotAt` says; a `-1` end would write no member.
      const end: i32 = jsonValueEnd(start, jsonValueGet(this.count, x))
      if (object) {
        w.beginObject()
      } else {
        w.beginArray()
      }
      for (let s: i32 = start; s < end && w.failed === JSON_WRITE_OK; s += 1) {
        if (object) {
          w.keyBytes(this.bytes, jsonValueGet(this.slotKeyAt, s), jsonValueGet(this.slotKeyLength, s))
        }
        this.writeAt(jsonValueGet(this.slotValue, s), w)
      }
      if (object) {
        w.endObject()
      } else {
        w.endArray()
      }
    }
  }

  /**
   * `v` as minified JSON text, a number `isFinite` is `false` for as `null`:
   * written into a buffer that doubles until it fits, then made into one
   * string. `""` when `v` names nothing or the writer refuses it, which only
   * a built tree deeper than `JSON_WRITER_MAX_DEPTH` makes it do; `write`
   * gives the code.
   *
   * @param v - a handle from this document; one from an earlier parse names
   *   nothing.
   * @returns the minified text, or `""`.
   */
  stringify(v: JsonValue): string {
    // Every byte stored and a few of punctuation per value: one pass fits most
    // documents, and a text with many escapes doubles from there.
    // In `i64`, where the sum of three `i32`s fits; a guess past the
    // longest array asks for the longest.
    const guess: i64 = toI64(this.byteTop) + toI64(8) * toI64(this.top) + toI64(64)
    let size: i32 = guess < toI64(JSON_VALUE_I32_MAX) ? toI32(guess) : JSON_VALUE_I32_MAX
    // Never false at the start, as the counts are never below zero, and
    // never false after a doubling; it states the length is a length.
    while (size >= 0) {
      const buf: u8[] = new Array<u8>(size)
      const w: JsonWriter = new JsonWriter(buf, 0)
      this.write(v, w)
      // Past half of `JSON_VALUE_I32_MAX`, a doubling would not fit. A literal,
      // because the prover reads a literal's value and not a constant's here.
      if (w.failed !== JSON_WRITE_FULL || size > 1073741823) {
        const end: i32 = w.end
        return w.complete() && end >= 0 && end <= toI32(buf.length) ? String.fromBytes(buf, 0, end) : ""
      }
      size = size * 2
    }
    return ""
  }
}

/** `a[i]`, or `-1` when `i` is outside `a`. */
const jsonValueGet = (a: i32[], i: i32): i32 => (i >= 0 && i < toI32(a.length) ? a[i] : -1)

/**
 * `a[at + i]`, or `-1` when `at` or `i` is negative or the sum is outside `a`;
 * the sum is in `i64`, so it cannot overflow.
 */
const jsonValueGetAt = (a: i32[], at: i32, i: i32): i32 => {
  const s: i64 = toI64(at) + toI64(i)
  return at >= 0 && i >= 0 && s < toI64(toI32(a.length)) ? jsonValueGet(a, toI32(s)) : -1
}

/** `a[i] = x`, growing `a` by one when `i` is its length; an `i` further out writes nothing. */
const jsonValuePut = (a: i32[], i: i32, x: i32): void => {
  if (i >= 0 && i < toI32(a.length)) {
    a[i] = x
  } else if (i === toI32(a.length)) {
    a.push(x)
  }
}

/**
 * `at + n`, the end of `n` items from `at`, or `-1` when either is negative
 * or the end is past 2^31 - 1, which no array of the document reaches.
 */
const jsonValueEnd = (at: i32, n: i32): i32 => {
  const end: i64 = toI64(at) + toI64(n)
  return at < 0 || n < 0 || end > 2147483647 ? -1 : toI32(end)
}

/** `to - from`, the items in `[from, to)`, or `-1` when either is negative or `to < from`. */
const jsonValueSpan = (from: i32, to: i32): i32 => (from < 0 || to < from ? -1 : to - from)

/**
 * `a` when it holds at least `n` elements, and otherwise a copy of it at
 * least twice as long, for the caller to keep in `a`'s place. Doubling is
 * what keeps a run of appends linear, and the old array is left in the arena.
 * The copy is one zeroed allocation and one bulk `set`, not a `push` per
 * element. `jsonValueGrownLength` answers at most `JSON_VALUE_I32_MAX`, so
 * clearing its top bit (`<< 1 >>> 1`), which is what proves the
 * allocation's length non-negative, changes nothing.
 */
const jsonValueRoom = (a: u8[], n: i32): u8[] => {
  const have: i32 = toI32(a.length)
  if (n <= have) {
    return a
  }
  const target: i32 = toI32((jsonValueGrownLength(have, n) << toU32(1)) >>> toU32(1))
  const grown: u8[] = new Array<u8>(target)
  // Always true (`target` > `have`); the prover does not carry `grown.length === target` from `new Array`.
  if (toI32(a.length) <= toI32(grown.length)) {
    grown.set(a, 0)
  }
  return grown
}

/** `jsonValueRoom` for an `i32[]`. */
const jsonValueRoomI32 = (a: i32[], n: i32): i32[] => {
  const have: i32 = toI32(a.length)
  if (n <= have) {
    return a
  }
  const target: i32 = toI32((jsonValueGrownLength(have, n) << toU32(1)) >>> toU32(1))
  const grown: i32[] = new Array<i32>(target)
  // Always true (`target` > `have`); the prover does not carry `grown.length === target` from `new Array`.
  if (toI32(a.length) <= toI32(grown.length)) {
    grown.set(a, 0)
  }
  return grown
}

/**
 * The length an array of `have` elements grows to, for `n > have`: `n` or
 * twice `have`, whichever is more, but no more than the longest array. In
 * `u32`, where doubling an `i32` length cannot wrap.
 */
const jsonValueGrownLength = (have: i32, n: i32): u32 => {
  const doubled: u32 = toU32(have) * 2
  if (doubled <= toU32(n)) {
    return toU32(n)
  }
  return doubled < toU32(JSON_VALUE_I32_MAX) ? doubled : toU32(JSON_VALUE_I32_MAX)
}

/** `bytes[a, a + an)` and `bytes[b, b + bn)` compared byte by byte, a shorter prefix first: negative, `0` or positive. */
const jsonValueCompareBytes = (bytes: u8[], a: i32, an: i32, b: i32, bn: i32): i32 => {
  const n: i32 = an < bn ? an : bn
  const len: i32 = toI32(bytes.length)
  // Keys are stored in `bytes`, so the loop ends on `n`, never on a bound.
  let p: i32 = a
  let q: i32 = b
  for (let i: i32 = 0; i < n && p >= 0 && p < len && q >= 0 && q < len; i += 1) {
    const x: i32 = toI32(bytes[p])
    const y: i32 = toI32(bytes[q])
    if (x !== y) {
      return x - y
    }
    p += 1
    q += 1
  }
  if (an === bn) {
    return 0
  }
  return an < bn ? -1 : 1
}
