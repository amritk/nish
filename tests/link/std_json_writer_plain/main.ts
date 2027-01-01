// The word paths of `JsonWriter`: `string`, `key` and `keyQuoted` at every
// length from 0 to 36, which is each way a string divides into the writer's
// steps of eight and of four, with up to three of the eights, and the integers
// around each digit count. Every length is written plain, and
// with one quote, backslash, control byte, DEL or high byte at every position,
// so a word that misses an escape, or finds one that is not there, moves the
// hash of its line.
//
// Each text is written into a buffer it fills exactly, then into every buffer
// up to eight bytes shorter, where the writer must fail with `JSON_WRITE_FULL`
// at the end of the last piece that fits: a string or key that fails must not
// move the cursor.
//
// generate.mjs writes expected.out from `JSON.stringify` of the same values,
// read a byte a character:
//
//   node tests/link/std_json_writer_plain/generate.mjs
//
// The writes that copy in overlapping words, a quoted key of 0 to 80 bytes and
// `true`, `false` and `null`, also go into every buffer from one that ends where
// the text starts to one nine bytes over, each byte of it compared: nothing may
// be written outside the text. The three are written at offset 0 as well, where
// the first of those buffers is empty.
//
// `tests/run.js` also runs this file under Node, where a `u32` is a number.
import { JSON_WRITE_FULL, JSON_WRITE_OK, JsonWriter } from "nish/json"

/** Where every write starts, so a cursor of 0 is not the only one tried. */
const START: i32 = 3

/** The running hash, how many texts went into it, and how many went wrong. */
class Tally {
  hash: u32 = 2166136261
  cases: i32 = 0
  wrong: i32 = 0
}

/** The bytes that need care: each control byte, the quote, the backslash, and the bytes beside them. */
const kinds = (): i32[] => {
  const k: i32[] = []
  for (let c: i32 = 0; c < 36; c += 1) {
    k.push(c)
  }
  for (const c of [91, 92, 93, 127, 128, 162, 220, 255]) {
    k.push(c)
  }
  return k
}

/** `n` letters, with byte `code` at `p` when `p` is one of them. */
const text = (n: i32, p: i32, code: i32): string => {
  const bytes: u8[] = []
  for (let i: i32 = 0; i < n; i += 1) {
    bytes.push(toU8(i === p ? code : 97 + (i % 26)))
  }
  return String.fromBytes(bytes, 0, n)
}

/** What `write` writes: a string, an object with `s` as its second key, or one with it as a quoted key. */
const AS_STRING: i32 = 0
const AS_KEY: i32 = 1
const AS_QUOTED: i32 = 2

const write = (w: JsonWriter, shape: i32, s: string): void => {
  if (shape === AS_STRING) {
    w.string(s)
    return
  }
  w.beginObject()
  w.key("a")
  w.boolean(true)
  if (shape === AS_KEY) {
    w.key(s)
  } else {
    w.keyQuoted(`"${s}":`)
  }
  w.boolean(false)
  w.endObject()
}

/**
 * Where a refused write of `size` bytes leaves the cursor in a buffer of `cap`:
 * after the last piece that fits, because each piece is written whole or not at
 * all. The pieces of an object are `{"a":true`, the comma, the key, the colon,
 * `false` and the brace.
 */
const refusedAt = (shape: i32, size: i32, cap: i32): i32 => {
  let at: i32 = START
  if (shape !== AS_STRING) {
    for (const end of [START + 9, START + 10, size - 7, size - 6, size - 1]) {
      at = end <= cap ? end : at
    }
  }
  return at
}

const check = (t: Tally, shape: i32, s: string): void => {
  const wide = new JsonWriter(new Array<u8>(256), START)
  write(wide, shape, s)
  const size: i32 = wide.end
  t.cases += 1
  for (let short: i32 = 0; short <= 8 && size - short >= START; short += 1) {
    const buf = new Array<u8>(size - short)
    const w = new JsonWriter(buf, START)
    write(w, shape, s)
    if (short > 0) {
      if (w.failed !== JSON_WRITE_FULL || w.end !== refusedAt(shape, size, size - short)) {
        t.wrong += 1
      }
      continue
    }
    if (w.failed !== JSON_WRITE_OK || w.end !== size) {
      t.wrong += 1
    }
    for (let i: i32 = START; i < size && i < toI32(buf.length); i += 1) {
      t.hash = wrap(t.hash, buf[i])
    }
  }
}

/** One FNV-1a step in 16-bit halves, so that the product is exact under Node too. */
const wrap = (hash: u32, b: u8): u32 => {
  const x: u32 = (hash ^ toU32(b)) >>> 0
  const half: u32 = 65535
  const low: u32 = (x & half) * 403
  const high: u32 = (x >>> 16) * 403 + (x & half) * 256 + (low >>> 16)
  return (((high & half) << 16) | (low & half)) >>> 0
}

/** `v` through `i32`, `u32` when it is not negative, and `i64`, each at the exact size and one byte short. */
const checkInteger = (t: Tally, v: i32): void => {
  const size: i32 = START + toI32(`${v}`.length)
  for (let width: i32 = v < 0 ? 1 : 0; width < 3; width += 1) {
    for (let short: i32 = 0; short < 2; short += 1) {
      const buf = new Array<u8>(size - short)
      const w = new JsonWriter(buf, START)
      if (width === 0) {
        w.u32(toU32(v))
      } else if (width === 1) {
        w.i32(v)
      } else {
        w.i64(toI64(v))
      }
      t.cases += 1
      if (short === 0) {
        if (w.failed !== JSON_WRITE_OK || w.end !== size) {
          t.wrong += 1
        }
        for (let i: i32 = START; i < size && i < toI32(buf.length); i += 1) {
          t.hash = wrap(t.hash, buf[i])
        }
      } else if (w.failed !== JSON_WRITE_FULL || w.end !== START) {
        t.wrong += 1
      }
    }
  }
}

/** What no write leaves behind, so a byte that changed shows. */
const UNTOUCHED: i32 = 165

/**
 * `want` written at `start` by `which` (`true`, `false`, `null`, or `want` as a
 * quoted key) into every buffer from one that ends where `want` starts to one
 * with nine bytes more than it needs: whole, or refused with the cursor after
 * the last piece that fits, and no byte outside the text changed.
 */
const checkRoom = (t: Tally, which: i32, want: string, start: i32): void => {
  const first: i32 = which === 3 ? start + 1 : start
  const size: i32 = first + toI32(want.length)
  for (let cap: i32 = first; cap <= size + 9; cap += 1) {
    const buf = new Array<u8>(cap)
    for (let i: i32 = 0; i < toI32(buf.length); i += 1) {
      buf[i] = toU8(UNTOUCHED)
    }
    const w = new JsonWriter(buf, start)
    if (which === 3) {
      w.beginObject()
      w.keyQuoted(want)
    } else if (which === 2) {
      w.nullValue()
    } else {
      w.boolean(which === 0)
    }
    const fits: boolean = cap >= size
    // The colon is a piece of its own, so a key that has room for all but that stays.
    const refused: i32 = which === 3 && cap === size - 1 ? cap : first
    let right: boolean = w.end === (fits ? size : refused) && w.failed === (fits ? JSON_WRITE_OK : JSON_WRITE_FULL)
    for (let i: i32 = 0; i < toI32(buf.length); i += 1) {
      const k: i32 = i - first
      const b: i32 = toI32(buf[i])
      if (which === 3 && i === start) {
        right = right && b === 123
      } else if (k >= 0 && k < toI32(want.length) && (fits || which === 3)) {
        // A refused key may leave some of its own bytes past the cursor.
        right = right && (b === toI32(want.charCodeAt(k)) || (!fits && b === UNTOUCHED))
      } else {
        right = right && b === UNTOUCHED
      }
    }
    t.cases += 1
    t.wrong += right ? 0 : 1
  }
}

export const main = (): i32 => {
  const codes: i32[] = kinds()
  let wrong: i32 = 0
  for (let n: i32 = 0; n <= 36; n += 1) {
    const t = new Tally()
    for (let shape: i32 = AS_STRING; shape <= AS_KEY; shape += 1) {
      check(t, shape, text(n, -1, 0))
      for (const code of codes) {
        for (let p: i32 = 0; p < n; p += 1) {
          check(t, shape, text(n, p, code))
        }
      }
    }
    check(t, AS_QUOTED, text(n, -1, 0))
    console.log(`${n}: ${t.cases} texts, hash ${t.hash}`)
    wrong += t.wrong
  }
  const t = new Tally()
  for (let v: i32 = -1100; v <= 1100; v += 1) {
    checkInteger(t, v)
  }
  for (const v of [9999, 10000, 99999, 100000, 2147483647, -2147483648]) {
    checkInteger(t, v)
  }
  console.log(`integers: ${t.cases} writes, hash ${t.hash}`)
  const room = new Tally()
  for (const start of [0, START]) {
    checkRoom(room, 0, "true", start)
    checkRoom(room, 1, "false", start)
    checkRoom(room, 2, "null", start)
  }
  for (let n: i32 = 0; n <= 80; n += 1) {
    checkRoom(room, 3, text(n, -1, 0), START)
  }
  console.log(`room: ${room.cases} writes`)
  console.log(`${wrong + t.wrong + room.wrong} wrong`)
  return 0
}
