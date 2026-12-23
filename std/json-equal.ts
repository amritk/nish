/**
 * `nish/json-equal` — whether two JSON values are equal by JSON Schema's
 * rule, a canonical text and a hash that agree with it, and the first
 * repeated element of an array, which is what `const`, `enum` and
 * `uniqueItems` ask.
 *
 *     import { jsonEqual, jsonEqualFirstDuplicate } from "nish/json-equal"
 *
 *     const doc = new JsonDocument(new JsonLimits())
 *     const a = doc.parseText('[{"x":1,"y":[true]},{"y":[true],"x":1.0}]')
 *     jsonEqual(doc, doc.at(a, 0), doc, doc.at(a, 1))   // true
 *     jsonEqualFirstDuplicate(doc, a)                    // 1
 *
 * **The rule.** Two values are equal when they are the same kind and: two
 * numbers have the same mathematical value (`1`, `1.0` and `1e0` are equal;
 * `nish/json-number` decides, never through `f64`), two strings have the
 * same string, two booleans the same value, two arrays the same length and
 * equal elements in order, and two objects the same keys with equal values,
 * in whatever order the members are written. `null` equals only `null`, and
 * `true` is not `1`. A number whose exponent is past
 * `JSON_NUMBER_MAX_EXPONENT` cannot be read exactly, and equals only a number
 * written with the same text. Of the numbers `nish/yaml-json`'s `nonFinite`
 * option loads, an infinity equals itself and NaN equals nothing, itself
 * included, so no value that holds a NaN equals any value.
 *
 * **No depth limit.** Every walk keeps its own stack in an array, so a tree
 * built with `push` and `set` deeper than any parser allows compares as well
 * as a flat one, and nothing recurses.
 *
 * **What a call costs.** `jsonEqual` stops at the first difference. Up to there
 * it is linear in the values' size, except that each pair of objects reads
 * every key (one string each) and sorts them, `n log n` for `n` members; it
 * also allocates one string per string value, its stack, and whatever
 * `jsonNumberCompare` allocates per number pair. `jsonEqualCanonical` builds
 * the canonical text, about the size of the value written as JSON, and sorts
 * keys the same way. `jsonEqualHash` is FNV-1a of that text's units: its bytes
 * natively, its code units under Node.
 *
 * Every order and length below is in those units too.
 * `jsonEqualFirstDuplicate` makes the canonical text of every element up to
 * the first repeat and keeps them in a `Map`.
 *
 * **The hash is not keyed.** FNV-1a (public domain) is the same in every
 * process, so an attacker can make many values that share a hash, and a
 * table keyed by `jsonEqualHash` alone degrades to a list. It is for a
 * filter or a fingerprint; `jsonEqualFirstDuplicate` keys its `Map` by the
 * canonical text, which the `Map`'s own keyed hash spreads.
 */

import { JSON_NUMBER_ERR_NAN, jsonNumberCanonical, jsonNumberCompare } from "nish/json-number"
import {
  JSON_VALUE_ARRAY,
  JSON_VALUE_BOOLEAN,
  JSON_VALUE_NONE,
  JSON_VALUE_NULL,
  JSON_VALUE_NUMBER,
  JSON_VALUE_OBJECT,
  JSON_VALUE_STRING,
  JsonDocument,
} from "nish/json-value"

/** On the canonical walk's stack, in place of a value: write the next key on the key stack. */
const JSON_EQUAL_KEY_TASK: i32 = -1

/** Whether `a` sorts before `b`, unit by unit (byte or code unit) and a prefix first. */
const jsonEqualBefore = (a: string, b: string): boolean => {
  for (let k: i32 = 0; k < toI32(a.length) && k < toI32(b.length); k++) {
    const x: i32 = toI32(a.charCodeAt(k))
    const y: i32 = toI32(b.charCodeAt(k))
    if (x !== y) {
      return x < y
    }
  }
  return toI32(a.length) < toI32(b.length)
}

// Guarded reads and writes for indexes that stay inside their arrays by the
// algorithm's reasoning rather than by a test the compiler can see.

/** `a[i]`, or `0` outside `a`. */
const jsonEqualAt = (a: i32[], i: i32): i32 => (i >= 0 && i < toI32(a.length) ? a[i] : 0)

/** `keys[i]`, or `""` outside `keys`. */
const jsonEqualKeyAt = (keys: string[], i: i32): string => (i >= 0 && i < toI32(keys.length) ? keys[i] : "")

/** `a[i] = x`, nothing outside `a`. */
const jsonEqualSetAt = (a: i32[], i: i32, x: i32): void => {
  if (i >= 0 && i < toI32(a.length)) {
    a[i] = x
  }
}

/**
 * The member positions of an object in key order, given its `keys` by
 * position. A bottom-up merge sort: `n log n` comparisons and no recursion.
 * Keys in one object are distinct, so the order is total.
 */
const jsonEqualSortedMembers = (keys: string[]): i32[] => {
  const n: i32 = toI32(keys.length)
  let order: i32[] = []
  let spare: i32[] = []
  for (let i: i32 = 0; i < n; i++) {
    order.push(i)
    spare.push(i)
  }
  // `lo`, `mid` and `width` all lie in `0..n` with `n` an `i32`, so each sum
  // and double below is under 2^32 and cannot wrap in `u32`; past `n` it is
  // clamped to `n`, as the merge needs.
  let width: i32 = 1
  while (width < n) {
    let lo: i32 = 0
    while (lo < n) {
      const midWide: u32 = toU32(lo) + toU32(width)
      const mid: i32 = midWide < toU32(n) ? toI32(midWide) : n
      const hiWide: u32 = toU32(mid) + toU32(width)
      const hi: i32 = hiWide < toU32(n) ? toI32(hiWide) : n
      let i: i32 = lo
      let j: i32 = mid
      for (let k: i32 = lo; k < hi; k++) {
        const left: i32 = jsonEqualAt(order, i)
        const right: i32 = jsonEqualAt(order, j)
        if (
          i < mid &&
          (j >= hi || !jsonEqualBefore(jsonEqualKeyAt(keys, right), jsonEqualKeyAt(keys, left)))
        ) {
          jsonEqualSetAt(spare, k, left)
          i += 1
        } else if (j < hi) {
          // Always true here: `k - lo` members are taken, `(i - lo) + (j - mid)`
          // of them, and `k < hi`, so a run whose left half is spent has a right
          // member left.
          jsonEqualSetAt(spare, k, right)
          j += 1
        }
      }
      lo = hi
    }
    const done: i32[] = spare
    spare = order
    order = done
    const doubled: u32 = toU32(width) * 2
    width = doubled < toU32(n) ? toI32(doubled) : n
  }
  return order
}

/** Whether two number texts are equal by value, or by text when either is past the exponent bound; never for `.nan`. */
const jsonEqualNumbers = (a: string, b: string): boolean => {
  const c: i32 = jsonNumberCompare(a, b)
  return c < -1 ? c !== JSON_NUMBER_ERR_NAN && a === b : c === 0
}

/** Handles `x` and `y` as one `i64`: `x` in the high half, `y`'s 32 bits in the low. */
const jsonEqualPair = (x: i32, y: i32): i64 => (toI64(x) << 32) | (toI64(y) & 4294967295)

/** The `x` of a `jsonEqualPair`: the high half, shifted down with its sign. */
const jsonEqualLeft = (pair: i64): i32 => toI32(pair >> 32)

/** The `y` of a `jsonEqualPair`: the low half, shifted up and back down with its sign. */
const jsonEqualRight = (pair: i64): i32 => toI32((pair << 32) >> 32)

/**
 * Whether value `a` of document `da` equals value `b` of document `db` by
 * JSON Schema's rule (the module header): numbers by value, objects whatever
 * their member order. The two may be one document. `false` when either
 * handle names no value. Iterative, so any depth compares.
 *
 * @param da - the document that holds `a`.
 * @param a - a value handle from `da`.
 * @param db - the document that holds `b`, which may be `da` itself.
 * @param b - a value handle from `db`.
 * @returns true when the two values are equal as JSON Schema compares them.
 */
export const jsonEqual = (da: JsonDocument, a: i32, db: JsonDocument, b: i32): boolean => {
  // One stack of pairs, so the two handles of a pair leave it together.
  const pairs: i64[] = [jsonEqualPair(a, b)]
  while (pairs.length > 0) {
    // Never taken, as the loop's test says; the spelling is what proves the index and the pop.
    const top: i32 = toI32(pairs.length) - 1
    if (top < 0) {
      break
    }
    const pair: i64 = pairs[top]
    pairs.pop()
    const x: i32 = jsonEqualLeft(pair)
    const y: i32 = jsonEqualRight(pair)
    const kind: i32 = da.kind(x)
    if (kind === JSON_VALUE_NONE || kind !== db.kind(y)) {
      return false
    }
    if (kind === JSON_VALUE_BOOLEAN) {
      if (da.boolean(x) !== db.boolean(y)) {
        return false
      }
    } else if (kind === JSON_VALUE_NUMBER) {
      if (!jsonEqualNumbers(da.numberText(x), db.numberText(y))) {
        return false
      }
    } else if (kind === JSON_VALUE_STRING) {
      if (!db.stringEquals(y, da.string(x))) {
        return false
      }
    } else if (kind === JSON_VALUE_ARRAY || kind === JSON_VALUE_OBJECT) {
      const n: i32 = da.length(x)
      if (n !== db.length(y)) {
        return false
      }
      if (kind === JSON_VALUE_ARRAY) {
        for (let i: i32 = 0; i < n; i++) {
          pairs.push(jsonEqualPair(da.at(x, i), db.at(y, i)))
        }
      } else {
        const keysX: string[] = da.keys(x)
        const keysY: string[] = db.keys(y)
        const orderX: i32[] = jsonEqualSortedMembers(keysX)
        const orderY: i32[] = jsonEqualSortedMembers(keysY)
        for (let i: i32 = 0; i < n; i++) {
          const mx: i32 = jsonEqualAt(orderX, i)
          const my: i32 = jsonEqualAt(orderY, i)
          if (jsonEqualKeyAt(keysX, mx) !== jsonEqualKeyAt(keysY, my)) {
            return false
          }
          pairs.push(jsonEqualPair(da.at(x, mx), db.at(y, my)))
        }
      }
    }
  }
  return true
}

/** Appends `s` to `out` whole, so every unit of it is kept. */
const jsonEqualPut = (out: string[], s: string): void => {
  out.push(s)
}

/** Appends `s` as the canonical form writes a string or a key: its length, `:`, the string. */
const jsonEqualPutText = (out: string[], s: string): void => {
  jsonEqualPut(out, `${toI32(s.length)}:`)
  jsonEqualPut(out, s)
}

/**
 * Appends number `x`'s canonical form. Past the exponent bound, and for an
 * infinity or NaN, a number is its own text, tagged apart so that it never
 * meets a canonical one, which is `jsonEqual`'s fallback too. A function of
 * its own so that the texts it makes are released when it returns rather than
 * at the end of the walk.
 */
const jsonEqualPutNumber = (out: string[], doc: JsonDocument, x: i32): void => {
  const text: string = doc.numberText(x)
  const canonical: string = jsonNumberCanonical(text)
  jsonEqualPut(out, canonical === "" ? `x${text};` : `n${canonical};`)
}

/** The canonical text of value `v` (`jsonEqualCanonical`), or `""` for a handle that names no value. */
const jsonEqualCanonicalText = (doc: JsonDocument, v: i32): string => {
  const out: string[] = []
  if (doc.kind(v) === JSON_VALUE_NONE) {
    return ""
  }
  const tasks: i32[] = [v]
  const keyStack: string[] = []
  while (tasks.length > 0) {
    // Never taken, as the loop's test says; the spelling is what proves the index and the pop.
    const top: i32 = toI32(tasks.length) - 1
    if (top < 0) {
      break
    }
    const x: i32 = tasks[top]
    tasks.pop()
    if (x === JSON_EQUAL_KEY_TASK) {
      // Each key task is pushed with its key, so the key stack holds one here.
      const keyTop: i32 = toI32(keyStack.length) - 1
      if (keyTop >= 0 && keyStack.length > 0) {
        const key: string = keyStack[keyTop]
        keyStack.pop()
        jsonEqualPutText(out, key)
      }
      continue
    }
    const kind: i32 = doc.kind(x)
    if (kind === JSON_VALUE_NULL) {
      jsonEqualPut(out, "z")
    } else if (kind === JSON_VALUE_BOOLEAN) {
      jsonEqualPut(out, doc.boolean(x) ? "t" : "f")
    } else if (kind === JSON_VALUE_NUMBER) {
      jsonEqualPutNumber(out, doc, x)
    } else if (kind === JSON_VALUE_STRING) {
      jsonEqualPut(out, "s")
      jsonEqualPutText(out, doc.string(x))
    } else if (kind === JSON_VALUE_ARRAY) {
      const n: i32 = doc.length(x)
      jsonEqualPut(out, `a${n}:`)
      for (let i: i32 = n; i > 0; i--) {
        tasks.push(doc.at(x, i - 1))
      }
    } else {
      const n: i32 = doc.length(x)
      jsonEqualPut(out, `o${n}:`)
      const keys: string[] = doc.keys(x)
      const order: i32[] = jsonEqualSortedMembers(keys)
      // Pushed last member first, each value before its key, so the key pops first.
      for (let i: i32 = n; i > 0; i--) {
        const m: i32 = jsonEqualAt(order, i - 1)
        tasks.push(doc.at(x, m))
        tasks.push(JSON_EQUAL_KEY_TASK)
        keyStack.push(jsonEqualKeyAt(keys, m))
      }
    }
  }
  return out.join("")
}

/**
 * The canonical text of value `v`: the same text for exactly the values
 * `jsonEqual` calls equal, so it is a key for a `Map` or `Set` of values,
 * except that two NaNs share a text though they are not equal. It
 * is not JSON: each value is a tag and what it holds, `z`, `t` and `f` for
 * null, true and false, `n` and a `jsonNumberCanonical` text and `;` for a
 * number, `s`, a length, `:` and the string itself, `a` and a count and `:`
 * before an array's elements, and `o` and a count and `:` before an object's
 * members in key order, each key a length, `:` and the key (orders and lengths
 * as the module header says).
 * `""` for a handle that names no value.
 *
 * @param doc - the document that holds `v`.
 * @param v - the value to write out.
 * @returns the canonical text, which two values without a NaN share exactly
 *   when `jsonEqual` calls them equal.
 */
export const jsonEqualCanonical = (doc: JsonDocument, v: i32): string => jsonEqualCanonicalText(doc, v)

/**
 * A 64-bit hash of value `v` that agrees with `jsonEqual`: equal values hash
 * the same. FNV-1a of the canonical text's units (its code units under
 * Node, so a string past U+00FF hashes differently there), unkeyed (the
 * module header says what that means for a table). The offset basis for a handle that names no
 * value.
 *
 * @param doc - the document that holds `v`.
 * @param v - the value to hash.
 * @returns the hash, the same for any two values `jsonEqual` calls equal.
 */
export const jsonEqualHash = (doc: JsonDocument, v: i32): u64 => {
  const text: string = jsonEqualCanonicalText(doc, v)
  // FNV-1a's 64-bit prime and offset basis (0xcbf29ce484222325, past what a
  // literal writes exactly), public domain. A module constant cannot be a
  // `u64`, so they are made here from 16-bit pieces, every one through
  // `toU64`: under Node a `u64` is a BigInt, which no plain number may meet
  // and which does not wrap, so the product is masked to 64 bits (a no-op
  // natively).
  const quarter: u64 = toU64(65535)
  const half: u64 = (quarter << toU64(16)) | quarter
  const all: u64 = (half << toU64(32)) | half
  const prime: u64 = (toU64(256) << toU64(32)) | toU64(435)
  const upper: u64 = (toU64(52210) << toU64(16)) | toU64(40164)
  const lower: u64 = (toU64(33826) << toU64(16)) | toU64(8997)
  let h: u64 = (upper << toU64(32)) | lower
  for (let i: i32 = 0; i < toI32(text.length); i++) {
    h = ((h ^ toU64(toI32(text.charCodeAt(i)))) * prime) & all
  }
  return h
}

/**
 * The position of the first element of array `v` equal (`jsonEqual`) to an
 * earlier one, or `-1` when every element is distinct or `v` is not an array:
 * JSON Schema's `uniqueItems` holds exactly when this is `-1`. Linear in the
 * elements read, through a `Map` of their canonical texts.
 *
 * @param doc - the document that holds `v`.
 * @param v - the array to search.
 * @returns the index of the first repeated element, or `-1` when there is none.
 */
export const jsonEqualFirstDuplicate = (doc: JsonDocument, v: i32): i32 => {
  if (doc.kind(v) !== JSON_VALUE_ARRAY) {
    return -1
  }
  const seen = new Map<string, i32>()
  const n: i32 = doc.length(v)
  for (let i: i32 = 0; i < n; i++) {
    const text: string = jsonEqualCanonical(doc, doc.at(v, i))
    // Two values with one text are equal unless they hold a NaN, which equals nothing.
    if (seen.has(text)) {
      if (jsonEqual(doc, doc.at(v, i), doc, doc.at(v, i))) {
        return i
      }
    } else {
      seen.set(text, i)
    }
  }
  return -1
}
