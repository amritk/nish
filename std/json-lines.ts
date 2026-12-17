/**
 * `nish/json-lines` — NDJSON (JSON Lines): one JSON value per line of a
 * buffer, the records found serially and checked in parallel.
 *
 *     import { jsonLineSpans, jsonLinesCheck } from "nish/json-lines"
 *
 *     // src holds the 20 bytes of '{"a":1}\r\n\n{"a":}\n[2]'
 *     const spans = jsonLineSpans(src) // [0, 7, 10, 6, 17, 3]
 *     const codes = jsonLinesCheck(src, spans) // [0, JSON_TOK_ERR_SYNTAX, 0]
 *
 * **A record is a line.** `jsonLineSpans` reads the buffer once, finding each
 * newline (`\n`, byte 10) with `indexOfByte` from `nish/bytes`, and answers
 * an offset and a length for each record, two numbers a record: record `r`
 * is `src[spans[2 * r], spans[2 * r] + spans[2 * r + 1])`. A carriage return
 * just before a newline is not part of the record, a line holding only JSON's
 * blanks (space, tab, carriage return) is skipped and has no span, and a last
 * line with no newline after it is a record like any other. The search is
 * serial: it is one lane-wise pass over the bytes, a small share of the cost
 * of tokenizing them.
 *
 * **Each record is checked on its own.** `jsonLinesCheck` cuts the records
 * into groups of 32 and hands each group to a `parallelFrom` element
 * (`nish/threads`), whose one `JsonTokenizer`, under the default `JsonLimits`,
 * is `reset` to each record of the group in turn. It answers one code per
 * record: `0` for a well-formed JSON value, or the record's negative
 * `JSON_TOK_ERR_*` code (`nish/json-tokenizer`). A malformed record answers
 * its code and never stops the others, and the answer is the same at any
 * thread count, `wasm32`'s serial chunks included. A group, not a record, is
 * the element so that a record costs no allocation of its own and the map's
 * grain, which the compiler reads off the body's syntax, counts a group's
 * loop. A body writes nothing the caller can see, so the checker's proof that
 * the region is safe covers it: the module adds no `unsafe` and no builtin.
 *
 * **To decode the records in parallel, write the `parallelFrom` yourself.** A
 * `parallelFrom` arrow may not call a function parameter of the function it
 * is written in (NL2587), so this module has no generic map: a caller names
 * its own top-level decode function, which builds a `JsonDecoder` over the
 * record's span and answers a number,
 *
 *     const total = (src: u8[], spans: i32[], r: i32): i64 => {
 *       const d = new JsonDecoder(src, spans[2 * r], spans[2 * r + 1], new JsonLimits())
 *       const o = new Order()
 *       return jsonDecode(d, o) === 0 ? o.total : -1
 *     }
 *     const totals = parallelFrom(toI32(spans.length) / 2, (r) => total(src, spans, r))
 *
 * as docs/guide/using-nish/json-lines.md shows in full.
 *
 * **Panics.** `jsonLineSpans` keeps no unproven panic site, so a
 * `--deny-panics` caller of it alone builds (tests/link/std_json_lines_deny_panics).
 * `jsonLinesCheck` runs on `nish/threads`, whose own panic sites mean its
 * callers build with `--allow-panics`, as every `nish/threads` caller does.
 *
 * **What a call costs.** `jsonLineSpans` allocates the answer, two `i32`s a
 * record. `jsonLinesCheck` allocates the answer, one `i32` a record, and each
 * group's codes, which the join copies out and the answer copies again; a
 * group's tokenizer and limits are released after the group.
 */

import { indexOfByte, skipBlank } from "nish/bytes"
import { JsonLimits, JsonTokenizer } from "nish/json-tokenizer"
import { parallelMap } from "nish/threads"

/** The newline that ends a record, `\n`. */
const JSON_LINES_NEWLINE: u8 = 10
/** The carriage return a CRLF ending puts before the newline. */
const JSON_LINES_CARRIAGE_RETURN: u8 = 13

/**
 * The records of an NDJSON buffer, as offset and length pairs: record `r`
 * starts at `spans[2 * r]` and is `spans[2 * r + 1]` bytes long. Each newline
 * ends a record, and the carriage return of a CRLF ending is dropped from it;
 * a line of only blanks (space, tab, carriage return) is skipped; a last line
 * with no newline is kept. Nothing is tokenized here.
 *
 * @param src the NDJSON bytes; they are not changed
 * @returns two numbers per record, its offset in `src` and its length
 */
export const jsonLineSpans = (src: u8[]): i32[] => {
  const spans: i32[] = []
  const len: i32 = toI32(src.length)
  let at: i32 = 0
  while (at >= 0 && at < len) {
    const nl: i32 = indexOfByte(src, JSON_LINES_NEWLINE, at, len)
    let end: i32 = len
    let next: i32 = len
    if (nl >= at && nl < len) {
      end = nl
      next = nl + 1
      // The carriage return of a CRLF ending, dropped from the record.
      const cr: i32 = nl > 0 ? nl - 1 : 0
      if (cr >= at && cr >= 0 && cr < toI32(src.length) && src[cr] === JSON_LINES_CARRIAGE_RETURN) {
        end = cr
      }
    }
    // A line of only blanks is no record.
    if (at >= 0 && end >= at && skipBlank(src, at, end) < end) {
      spans.push(at)
      spans.push(end - at)
    }
    at = next
  }
  return spans
}

/**
 * How many records one `parallelFrom` element checks. The `for` in
 * `jsonLinesCheck` spells it as the literal `32`, because the grain the
 * compiler picks for the map is read off the body's syntax (`mapGrain` in
 * src/parallel.ts) and counts only a literal bound's trips.
 */
const JSON_LINES_GROUP: i32 = 32

/**
 * Check every record `jsonLineSpans` found, in parallel: the records are cut
 * into groups of `JSON_LINES_GROUP`, and each group is a `parallelFrom` element
 * whose one `JsonTokenizer`, under the default `JsonLimits`, checks its
 * records in turn, `reset` to each record's window. A malformed record answers
 * its code and the others are still checked; the answer is the same at any
 * thread count.
 *
 * @param src the NDJSON bytes the spans index; they are not changed
 * @param spans offset and length pairs, as `jsonLineSpans` answers them; a
 *   pair whose window does not lie in `src` answers `JSON_TOK_ERR_WINDOW`,
 *   and an odd last number is ignored
 * @returns one code per record: `0` for a well-formed JSON value, or its
 *   negative `JSON_TOK_ERR_*` code
 */
export const jsonLinesCheck = (src: u8[], spans: i32[]): i32[] => {
  const records: i32 = toI32(spans.length) / 2
  const groups: i32 = records / JSON_LINES_GROUP + (records % JSON_LINES_GROUP > 0 ? 1 : 0)
  // The group numbers, mapped rather than counted out with `parallelFrom`:
  // its array's length is a parameter the prover cannot bound below.
  const ids: i32[] = []
  for (let g: i32 = 0; g < groups; g++) {
    ids.push(g)
  }
  const parts: i32[][] = parallelMap(ids, (g: i32): i32[] => {
    const codes: i32[] = []
    const t = new JsonTokenizer(src, 0, 0, new JsonLimits())
    const pairs: i32 = toI32(spans.length) / 2
    // A group past the last starts at `pairs` and checks nothing; the bound
    // below `2 ** 26` proves `g * 32` fits `i32`.
    let r: i32 = g >= 0 && g < 67108864 && g <= pairs / JSON_LINES_GROUP ? g * JSON_LINES_GROUP : pairs
    for (let i = 0; i < 32; i++) {
      if (r >= 0 && r < pairs) {
        const j: i32 = r * 2
        if (j >= 0 && j + 1 < toI32(spans.length)) {
          t.reset(src, spans[j], spans[j + 1])
          // `next` answers a positive token, `JSON_TOK_END` (0) once the
          // value is complete, or a negative error that every later call
          // repeats.
          let k: i32 = t.next()
          while (k > 0) {
            k = t.next()
          }
          codes.push(t.failed)
        }
        r = r + 1
      }
    }
    return codes
  })
  const codes: i32[] = []
  for (const part of parts) {
    for (const code of part) {
      codes.push(code)
    }
  }
  return codes
}
