// nish/json-lines under an instruction count: `n` rounds over 64 KiB of
// generated NDJSON, each finding every record's span with jsonLineSpans and
// tokenizing every record with jsonLinesCheck. The text mixes CRLF endings,
// blank lines and a malformed record, so both functions' branches run. The
// count is taken with NISH_NUM_THREADS pinned to 1 (bench/run.mjs), so it
// counts the work, not the workers. It prints a sum of the spans and codes.
import { jsonLineSpans, jsonLinesCheck } from "nish/json-lines"

/** The bytes of text each round reads. */
const TEXT_BYTES: i32 = 65536

/** Writes the ASCII `s` into `out` from `at`, as far as `out` reaches. */
const put = (out: u8[], at: i32, s: string): i32 => {
  let i: i32 = at
  for (let k: i32 = 0; k < s.length; k++) {
    if (i >= 0 && i < out.length) {
      out[i] = toU8(s.charCodeAt(k))
      i += 1
    }
  }
  return i
}

/**
 * `n` bytes of records like `{"id":12,"tag":"abc","v":[1,2,3]}`, one in
 * sixteen ended by CRLF, one in thirty-two followed by a blank line and one
 * in sixty-four cut short, picked by a 32-bit LCG.
 */
const text = (n: i32): u8[] => {
  const out: u8[] = new Array<u8>(n)
  let x: u32 = toU32(20261217)
  let i: i32 = 0
  let id: i32 = 0
  while (i < n) {
    x = x * toU32(1103515245) + toU32(12345)
    const pick: i32 = toI32((x >>> 16) % toU32(64))
    i = put(out, i, `{"id":${id},"tag":"t${pick}","v":[${pick},${id % 7},true,null,1.5e3]`)
    // A record cut short, a CRLF ending, or a plain one.
    let end = "}\n"
    if (pick === 0) {
      end = "\n"
    } else if (pick % 16 === 1) {
      end = "}\r\n"
    }
    i = put(out, i, end)
    if (pick % 32 === 2) {
      i = put(out, i, "\n")
    }
    id += 1
  }
  return out
}

export const main = (): i32 => {
  const n: i32 = 40 // bench:n
  const buf: u8[] = text(TEXT_BYTES)
  let sum: i64 = 0
  for (let round: i32 = 0; round < n; round++) {
    const spans: i32[] = jsonLineSpans(buf)
    const codes: i32[] = jsonLinesCheck(buf, spans)
    for (const s of spans) {
      sum += toI64(s)
    }
    for (const c of codes) {
      sum += toI64(c)
    }
  }
  console.log(sum)
  return 0
}
