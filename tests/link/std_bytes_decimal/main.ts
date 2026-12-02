// `putDecimalI32` and `putDecimalI64` from `nish/bytes`: 0 and ±1, every
// digit count of both signs at each power of ten and its neighbours, each
// type's minimum and maximum, and a seeded sweep, each held to `${v}` and to
// what `JsonWriter` writes for the same value; then the refusals, a negative
// cursor, a destination one byte short, a cursor at or past the end, an empty
// destination and a cursor near `i32`'s maximum, which answer -1 and leave
// every byte as it was, and `JsonWriter` with no room, which fails and keeps
// its state, for `i32`, `i64` and `u32` alike.
import { putDecimalI32, putDecimalI64 } from "nish/bytes"
import { JSON_WRITE_FULL, JsonWriter } from "nish/json"

/** The byte every destination starts filled with, so a stray write shows. */
const FILL: i32 = 170

/** `n` bytes of `FILL`. */
const filled = (n: i32): u8[] => {
  const out: u8[] = []
  for (let i: i32 = 0; i < n; i += 1) {
    out.push(toU8(FILL))
  }
  return out
}

/** The bytes of `b` from `from` up to `to`, as text. */
const textOf = (b: u8[], from: i32, to: i32): string => {
  let out: string = ""
  for (let i: i32 = from; i < to; i += 1) {
    out = `${out}${String.fromCharCode(toI32(b[i]))}`
  }
  return out
}

/** Whether every byte of `b` outside `from` up to `to` is still `FILL`. */
const untouched = (b: u8[], from: i32, to: i32): boolean => {
  for (let i: i32 = 0; i < toI32(b.length); i += 1) {
    if ((i < from || i >= to) && toI32(b[i]) !== FILL) {
      return false
    }
  }
  return true
}

/** The cursors with no room for a value in a filled 8-byte destination: at its end, past it, and near `i32`'s maximum, where a sum with the width would overflow. */
const NO_ROOM: readonly i32[] = [8, 9, 1000, 2147483620, 2147483640, 2147483646, 2147483647]

/**
 * `v` at each `NO_ROOM` cursor of a filled 8-byte destination and at 0 of an
 * empty one: whether every write answered -1 and left every byte as it was.
 */
const refusedI32 = (v: i32): boolean => {
  for (const at of NO_ROOM) {
    const b: u8[] = filled(8)
    if (putDecimalI32(b, at, v) !== -1 || !untouched(b, 0, 0)) {
      return false
    }
  }
  const empty: u8[] = []
  return putDecimalI32(empty, 0, v) === -1 && empty.length === 0
}

/** `refusedI32` for `putDecimalI64`. */
const refusedI64 = (v: i64): boolean => {
  for (const at of NO_ROOM) {
    const b: u8[] = filled(8)
    if (putDecimalI64(b, at, v) !== -1 || !untouched(b, 0, 0)) {
      return false
    }
  }
  const empty: u8[] = []
  return putDecimalI64(empty, 0, v) === -1 && empty.length === 0
}

/** What `JsonWriter.i32` writes for `v`. */
const jsonI32 = (v: i32): string => {
  const w = new JsonWriter(new Array<u8>(32), 0)
  w.i32(v)
  return w.text()
}

/** What `JsonWriter.i64` writes for `v`. */
const jsonI64 = (v: i64): string => {
  const w = new JsonWriter(new Array<u8>(32), 0)
  w.i64(v)
  return w.text()
}

/** What `JsonWriter.u32` writes for `v`. */
const jsonU32 = (v: u32): string => {
  const w = new JsonWriter(new Array<u8>(32), 0)
  w.u32(v)
  return w.text()
}

/** Tallies of values held and of mismatches, printed at the end. */
class Tally {
  values: i32 = 0
  bad: i32 = 0
  refusals: i32 = 0
}

/**
 * `v` written at 3 in a filled 32-byte destination, held to `${v}` and to
 * `JsonWriter`; then into a destination that fits it exactly from 2, which
 * takes it, and one a byte short, which answers -1 and keeps every byte; then
 * at a cursor of -1, which does the same.
 */
const checkI32 = (t: Tally, v: i32): void => {
  const want: string = `${v}`
  const n: i32 = toI32(want.length)
  t.values += 1
  const b: u8[] = filled(32)
  const end: i32 = putDecimalI32(b, 3, v)
  if (end !== 3 + n || textOf(b, 3, end) !== want || !untouched(b, 3, end) || jsonI32(v) !== want) {
    console.log(`i32 ${want}: end ${end}, wrote "${textOf(b, 3, end < 3 ? 3 : end)}", json "${jsonI32(v)}"`)
    t.bad += 1
  }
  const exact: u8[] = filled(2 + n)
  if (putDecimalI32(exact, 2, v) !== 2 + n || textOf(exact, 2, 2 + n) !== want) {
    console.log(`i32 ${want}: an exact fit was refused`)
    t.bad += 1
  }
  const short: u8[] = filled(1 + n)
  const negative: u8[] = filled(32)
  if (putDecimalI32(short, 2, v) !== -1 || !untouched(short, 0, 0)) {
    console.log(`i32 ${want}: one byte short was not refused cleanly`)
    t.bad += 1
  }
  if (putDecimalI32(negative, -1, v) !== -1 || !untouched(negative, 0, 0)) {
    console.log(`i32 ${want}: a cursor of -1 was not refused cleanly`)
    t.bad += 1
  }
  if (!refusedI32(v)) {
    console.log(`i32 ${want}: a cursor with no room was not refused cleanly`)
    t.bad += 1
  }
  const w = new JsonWriter(filled(n - 1), 0)
  w.i32(v)
  if (w.failed !== JSON_WRITE_FULL || w.end !== 0 || !untouched(w.buf, 0, 0)) {
    console.log(`i32 ${want}: JsonWriter one byte short did not fail cleanly`)
    t.bad += 1
  }
  t.refusals += 4
}

/** `checkI32` for `putDecimalI64` and `JsonWriter.i64`. */
const checkI64 = (t: Tally, v: i64): void => {
  const want: string = `${v}`
  const n: i32 = toI32(want.length)
  t.values += 1
  const b: u8[] = filled(32)
  const end: i32 = putDecimalI64(b, 3, v)
  if (end !== 3 + n || textOf(b, 3, end) !== want || !untouched(b, 3, end) || jsonI64(v) !== want) {
    console.log(`i64 ${want}: end ${end}, wrote "${textOf(b, 3, end < 3 ? 3 : end)}", json "${jsonI64(v)}"`)
    t.bad += 1
  }
  const exact: u8[] = filled(2 + n)
  if (putDecimalI64(exact, 2, v) !== 2 + n || textOf(exact, 2, 2 + n) !== want) {
    console.log(`i64 ${want}: an exact fit was refused`)
    t.bad += 1
  }
  const short: u8[] = filled(1 + n)
  const negative: u8[] = filled(32)
  if (putDecimalI64(short, 2, v) !== -1 || !untouched(short, 0, 0)) {
    console.log(`i64 ${want}: one byte short was not refused cleanly`)
    t.bad += 1
  }
  if (putDecimalI64(negative, -1, v) !== -1 || !untouched(negative, 0, 0)) {
    console.log(`i64 ${want}: a cursor of -1 was not refused cleanly`)
    t.bad += 1
  }
  if (!refusedI64(v)) {
    console.log(`i64 ${want}: a cursor with no room was not refused cleanly`)
    t.bad += 1
  }
  const w = new JsonWriter(filled(n - 1), 0)
  w.i64(v)
  if (w.failed !== JSON_WRITE_FULL || w.end !== 0 || !untouched(w.buf, 0, 0)) {
    console.log(`i64 ${want}: JsonWriter one byte short did not fail cleanly`)
    t.bad += 1
  }
  t.refusals += 4
}

/**
 * `JsonWriter.u32` held to `${v}`, below and past `i32`'s range; then into a
 * buffer a byte short, where it fails with `JSON_WRITE_FULL`, its cursor where
 * it was and every byte as it was.
 */
const checkU32 = (t: Tally, v: u32): void => {
  const want: string = `${v}`
  t.values += 1
  if (jsonU32(v) !== want) {
    console.log(`u32 ${v}: json "${jsonU32(v)}"`)
    t.bad += 1
  }
  const w = new JsonWriter(filled(toI32(want.length) - 1), 0)
  w.u32(v)
  if (w.failed !== JSON_WRITE_FULL || w.end !== 0 || !untouched(w.buf, 0, 0)) {
    console.log(`u32 ${want}: JsonWriter one byte short did not fail cleanly`)
    t.bad += 1
  }
  t.refusals += 1
}

/** The next draw of the Park-Miller generator, from 1 to 2147483646. */
const draw = (seed: i64): i64 => (seed * 48271) % 2147483647

export const main = (): i32 => {
  const t = new Tally()
  // 0, ±1, and each power of ten with its neighbours, both signs.
  checkI32(t, 0)
  checkI64(t, 0)
  let p32: i32 = 1
  for (let d: i32 = 1; d <= 10; d += 1) {
    checkI32(t, p32)
    checkI32(t, -p32)
    checkI32(t, p32 - 1)
    checkI32(t, 1 - p32)
    if (p32 < 2147483647) {
      checkI32(t, p32 + 1)
      checkI32(t, -p32 - 1)
    }
    if (d < 10) {
      p32 = p32 * 10
    }
  }
  let p64: i64 = 1
  for (let d: i32 = 1; d <= 19; d += 1) {
    checkI64(t, p64)
    checkI64(t, -p64)
    checkI64(t, p64 - 1)
    checkI64(t, 1 - p64)
    checkI64(t, p64 + 1)
    checkI64(t, -p64 - 1)
    if (d < 19) {
      p64 = p64 * 10
    }
  }
  // The four ends.
  const i32Min: i32 = -2147483647 - 1
  // 2^62, built by multiplying: the literal is past what a number spells exactly.
  const half: i64 = toI64(1073741824) * 1073741824 * 4
  const i64Max: i64 = half - 1 + half
  const i64Min: i64 = -i64Max - 1
  checkI32(t, 2147483647)
  checkI32(t, i32Min)
  checkI32(t, i32Min + 1)
  checkI64(t, i64Max)
  checkI64(t, i64Min)
  checkI64(t, i64Min + 1)
  checkI64(t, 2147483648)
  checkI64(t, -2147483649)
  // `JsonWriter.u32` on each side of `i32`'s range.
  const u32Edges: u32[] = [0, 9, 10, 999999999, 1000000000, 2147483647, 2147483648, 2147483649, 4294967295]
  for (const u of u32Edges) {
    checkU32(t, u)
  }
  // A seeded sweep: a digit count, then a value of about that many digits and a sign.
  let seed: i64 = 20261202
  for (let i: i32 = 0; i < 2000; i += 1) {
    seed = draw(seed)
    const digits: i64 = (seed % 19) + 1
    seed = draw(seed)
    const hi: i64 = seed
    seed = draw(seed)
    let mag: i64 = hi * 2147483647 + seed
    if (digits < 19) {
      let cap: i64 = 1
      for (let d: i64 = 0; d < digits; d += 1) {
        cap = cap * 10
      }
      mag = mag % cap
    }
    const negative: boolean = seed % 2 === 0
    checkI64(t, negative ? -mag : mag)
    const small: i32 = toI32(mag % 2147483647)
    checkI32(t, negative ? -small : small)
    checkU32(t, toU32(small) + toU32(toI32(seed % 2147483647)))
  }
  console.log(`edges: ${i32Min} ${2147483647} ${i64Min} ${i64Max}`)
  console.log(`values ${t.values}, refusals ${t.refusals}, mismatches ${t.bad}`)
  return t.bad === 0 ? 0 : 1
}
