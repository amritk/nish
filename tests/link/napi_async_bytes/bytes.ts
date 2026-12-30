// The exports of `napi_async_bytes`: every way a string or a byte array crosses
// a `<name>Async` addon export (WP97 S3). `main.ts` runs them from Nish, and
// `tests/suite/cli.js` builds this file into an addon and awaits the same calls
// from Node, with `probe.c` in the shim's place.

/** Bytes both ways, the answer built in the worker's arena. */
export const reverse = (xs: u8[]): u8[] => {
  const out: u8[] = []
  let i = xs.length - 1
  while (i >= 0 && i < xs.length) {
    out.push(xs[i])
    i = i - 1
  }
  return out
}

/** The argument itself as the answer: the result is copied from the argument's copy. */
export const same = (xs: u8[]): u8[] => xs

/** A string both ways. */
export const shout = (text: string): string => `${text}!`

/** A string argument given straight back, so the empty string and an embedded NUL reach the result. */
export const echo = (text: string): string => text

/** A string, an array and a number together, and parameter names the work item uses for itself. */
export const describe = (work: string, deferred: u8[], n: i32): string =>
  `${work}:${deferred.length}:${n}`

/** Eight-byte elements, which need the copy aligned. */
export const halves = (xs: f64[]): f64[] => {
  const out: f64[] = []
  for (const x of xs) {
    out.push(x / 2)
  }
  return out
}

/** A string or an array in either arm of a `Result`. */
export const head = (xs: u8[], n: i32): Result<u8[], string> => {
  if (n < 0 || n > xs.length) {
    return Err(`no ${n} bytes in ${xs.length}`)
  }
  const out: u8[] = []
  let i = 0
  while (i < n && i < xs.length) {
    out.push(xs[i])
    i = i + 1
  }
  return Ok(out)
}

/** A `Result` with no value in its success arm. */
export const check = (text: string): Result<void, string> =>
  text.length === 0 ? Err("empty") : Ok()

/** A `Result` of two numbers, which comes back in a register. */
export const count = (xs: u8[], least: i32): Result<i32, i32> =>
  xs.length < least ? Err(least - xs.length) : Ok(xs.length)

/** A `Result` argument is read through a getter, beside an array and a string that must outlive it. */
export const pick = (xs: u8[], text: string, by: Result<i32, i32>): string => {
  let sum = 0
  for (const x of xs) {
    sum = sum ^ toI32(x)
  }
  return by.ok ? `${text}:${sum}:${by.value}` : `${text}:${sum}:-${by.error}`
}

/** Writes its argument: into the caller's array when it is called, into the copy as `fillAsync`. */
export const fill = (xs: u8[], value: i32): void => {
  let i = 0
  while (i < xs.length) {
    xs[i] = toU8(value)
    i = i + 1
  }
}

/** Numbers alone: this one's wrapper owns nothing and is what it was. */
export const twice = (n: i32): i32 => n ^ (n << 1)

// Named as the shim names its own helpers, which must not be taken for these.
export const string_copy = (n: i32): i32 => n
export const string_own = (n: i32): i32 => n
export const array_copy = (n: i32): i32 => n
export const drop_reverse = (n: i32): i32 => n
export const work_reverse = (n: i32): i32 => n
export const exec_reverse = (n: i32): i32 => n
export const done_reverse = (n: i32): i32 => n
export const async_reverse = (n: i32): i32 => n
