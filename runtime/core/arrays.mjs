import { panicIndex, panicSlice, toIndex } from "./checks.mjs";

// The native check compares the index as an unsigned 64-bit number, so a
// negative one fails, and prints, as that number: `-1` is 18446744073709551615.
// A NaN or infinite `number` has no such number and prints as it is.
function outOfRange(i, len) {
  const n = toIndex(i);
  if (typeof i !== "bigint" && !Number.isFinite(n)) panicIndex(n, len);
  const k = typeof i === "bigint" ? i : BigInt(n);
  panicIndex(k < 0n ? BigInt.asUintN(64, k) : k, len);
}

/** `a[i]` read with the WP4 bounds check (negative indices fail like the unsigned compare does). */
export function idx(a, i) {
  const k = toIndex(i);
  if (!(k >= 0 && k < a.length)) outOfRange(i, a.length);
  return a[k];
}

/** `a.pop()`: the last element, or the bounds panic — Nish has no `undefined` to return. */
export function pop(a) {
  if (a.length === 0) panicIndex(0, 0);
  return a.pop();
}

/** `a[i] = v`: evaluates `a`, `i`, `v`, then checks and stores; yields `v`. */
export function setIdx(a, i, v) {
  const k = toIndex(i);
  if (!(k >= 0 && k < a.length)) outOfRange(i, a.length);
  a[k] = v;
  return v;
}

/**
 * `a[i] op= v`: evaluates `a`, `i`, checks, loads, then `f(old)` computes the
 * new element, and checks again before the store, as `f` can shrink `a`.
 */
export function updIdx(a, i, f) {
  const k = toIndex(i);
  if (!(k >= 0 && k < a.length)) outOfRange(i, a.length);
  const v = f(a[k]);
  if (!(k < a.length)) outOfRange(i, a.length);
  a[k] = v;
  return v;
}

/** `nish:unsafe`'s `uncheckedGet(a, i)`: the element with no bounds check, as the native load is. */
export function uncheckedGet(a, i) {
  return a[i];
}

/** `nish:unsafe`'s `uncheckedSet(a, i, v)`: the store with no bounds check. */
export function uncheckedSet(a, i, v) {
  a[i] = v;
}

// A record an array holds inline is an object literal here, and nothing else
// is a plain object: a class instance has its class's prototype, and an array
// has Array's.
function isRecord(v) {
  return v !== null && typeof v === "object" && Object.getPrototypeOf(v) === Object.prototype;
}

/** A value put into an array slot from a generic body: a copy when it is a record, as a slot holds it inline. */
export function copyIn(v) {
  return isRecord(v) ? { ...v } : v;
}

/**
 * `xs.slice(start, end)` as `nish --emit-ts` writes it: the native rule, where
 * the range must satisfy `0 <= start <= end <= xs.length` and anything else
 * panics, not JavaScript's, which counts a negative bound from the end and
 * clamps the rest.
 */
export function sliceArray(a, start, end) {
  const from = start === undefined ? 0n : sliceBound(start);
  const to = end === undefined ? BigInt(a.length) : sliceBound(end);
  if (!(from >= 0n && from <= to && to <= BigInt(a.length))) panicSlice(from, to, a.length);
  return a.slice(Number(from), Number(to));
}

/**
 * The `slice` of `xs` as a link of a `?.` chain, `sliceOf(h?.xs)?.(1).length`:
 * `undefined` where the chain stopped, so the call after it is skipped with
 * its arguments, and `sliceArray` over `xs` otherwise.
 */
export function sliceOf(a) {
  return a === undefined || a === null ? undefined : (start, end) => sliceArray(a, start, end);
}

// A `slice` bound as the native template converts it to `i64`: a `number` is
// truncated toward zero and saturates, NaN to 0 and an infinity to the i64
// limit, so a panic prints the same offsets natively and here.
function sliceBound(i) {
  if (typeof i === "bigint") return i;
  if (Number.isNaN(i)) return 0n;
  if (i >= 2 ** 63) return (1n << 63n) - 1n;
  if (i <= -(2 ** 63)) return -(1n << 63n);
  return BigInt(Math.trunc(i));
}

/**
 * The array `xs.map`, `xs.filter` or `xs.slice` answers, as the native one
 * holds it: each record a fresh copy, as an array holds a record inline.
 */
export function copyRecords(a) {
  for (let i = 0; i < a.length; i++) a[i] = copyIn(a[i]);
  return a;
}

/**
 * `a[i] = v` from a generic body: as `setIdx`, but a record is written field
 * by field into the record already in the slot, as an inline element is.
 */
export function storeIdx(a, i, v) {
  const k = toIndex(i);
  if (!(k >= 0 && k < a.length)) outOfRange(i, a.length);
  const old = a[k];
  if (isRecord(old) && isRecord(v)) Object.assign(old, v);
  else a[k] = v;
  return v;
}

/**
 * `dst.set(src, offset)` as `nish --emit-ts` writes it: an `i64` or `u64`
 * offset, a bigint here, is compared as one, so a value past 2^53 fails with
 * the native panic rather than being rounded into range, and one in range is
 * the number `arraySet` takes. `runtime/nish.mjs` keeps `arraySet`, whose
 * bigint offset throws as `docs/LANGUAGE.md` says.
 */
export function arraySetAt(dst, src, offset) {
  if (typeof offset === "bigint") {
    const end = offset + BigInt(src.length);
    if (offset < 0n || end > BigInt(dst.length)) panicSlice(offset, end, dst.length);
    offset = Number(offset);
  }
  arraySet(dst, src, offset);
}

/**
 * `dst.set(src, offset)` (WP34 N2): `TypedArray.prototype.set`'s copy on the
 * plain array a `u8[]` is here. The source is copied first, so a self-copy or
 * an overlapping one reads what was there before, as `memmove` does natively;
 * a range past the end fails with the native panic and its words, where a
 * typed array would throw a `RangeError` for the same offsets.
 */
export function arraySet(dst, src, offset) {
  // `ToIntegerOrInfinity`: NaN is 0, as `llvm.fptosi.sat` makes it natively.
  // `Math.trunc` rather than `toIndex`, which converts a bigint: an `i64` or
  // `u64` offset is a bigint here, and it throws the `TypeError` the typed
  // array and `Array.prototype.fill` throw for one, instead of being rounded
  // to the nearest double past 2^53 (docs/RUN_UNDER_NODE.md).
  const at = offset === undefined ? 0 : Math.trunc(offset) || 0;
  const end = at + src.length;
  if (!(at >= 0 && end <= dst.length)) panicSlice(...saturatedRange(at, src.length), dst.length);
  // Two plain arrays overlap only when they are one array, which is the one
  // case that must read the source before writing it.
  const from = src === dst ? src.slice() : src;
  for (let i = 0; i < from.length; i++) dst[at + i] = from[i];
}

/**
 * `[at, at + n)` as the native panic spells it: the offset saturated into an
 * `i64`, as `llvm.fptosi.sat` leaves it, and the end wrapped, so `1e300` is
 * `9223372036854775807` and its end `-9223372036854775808`.
 */
function saturatedRange(at, n) {
  if (Number.isSafeInteger(at + n)) return [at, at + n];
  const max = 2n ** 63n - 1n;
  const start = at === Infinity || at >= 2 ** 63 ? max : at <= -(2 ** 63) ? -max - 1n : BigInt(at);
  return [start, BigInt.asIntN(64, start + BigInt(n))];
}

/** `new Array<T>(n)`: `n` zero-filled elements (`0`, `0n`, or `false`). */
export function newArray(n, zero) {
  return new Array(toIndex(n)).fill(zero);
}

// Arena introspection has no JS counterpart: the stubs keep programs that only
// compare `Arena.used()` before/after (a "stayed flat" check) in agreement, while
// programs that print raw byte counts are listed as known differences.
//
// `nish --threads` makes the native arena thread-local (WP20 T0) and nothing
// here moves with it: a rewritten program runs on the one thread Node gives it,
// so "the arena of the calling thread" and "the arena" are the same object, and
// these stubs answer for both. If T1 ever lands a spawn the rewrite can reach,
// that is when this file grows a second arena to keep count of.
export function arenaUsed() { return 0n; }
export function arenaMark() { return 0n; }
/** `using a = arena()`: a disposable whose disposal does nothing, because there is no arena to release. */
export function arena() {
  return { [Symbol.dispose]() {} };
}
