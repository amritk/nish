// WP99 S18: strings, buffers, enums, structs and results through the C++
// header, called by host.cpp.

export enum Shade {
  Dark = 1,
  Light = 5,
}

export interface Point {
  x: f64
  y: f64
}

/** Its length and its bytes: a NUL inside counts like any other byte. */
export const byteSum = (text: string): i32 => {
  let sum = 0
  for (let i = 0; i < text.length; i++) {
    sum = sum + text.charCodeAt(i)
  }
  return sum * 1000 + text.length
}
export const same = (text: string): string => text
export const joined = (a: string, b: string): string => a + b
export const maybeText = (text: string | null): string | null => text

export const total = (items: readonly i32[]): i64 => {
  let sum: i64 = 0
  for (const item of items) {
    sum = sum + toI64(item)
  }
  return sum
}
export const twice = (items: f64[]): void => {
  for (let i = 0; i < items.length; i++) {
    items[i] = items[i] * 2
  }
}
export const countUp = (n: i32): i32[] => {
  const out: i32[] = []
  for (let i = 0; i < n; i++) {
    out.push(i)
  }
  return out
}
/** Through a `| null` too, the elements written are the caller's. */
export const twiceIfAny = (items: f64[] | null): void => {
  if (items !== null) {
    twice(items)
  }
}
export const lengthOr = (items: readonly u8[] | null, none: i32): i32 => (items === null ? none : items.length)

export const flip = (s: Shade): Shade => (s === Shade.Dark ? Shade.Light : Shade.Dark)
export const negate = (on: boolean): boolean => !on
export const makePoint = (x: f64, y: f64): Point => ({ x, y })
export const lengthSquared = (p: Point): f64 => p.x * p.x + p.y * p.y

export const half = (n: i32): Result<i32, string> => {
  if (n % 2 !== 0) {
    return Err(`${n} is odd`)
  }
  return Ok(n / 2)
}
export const firstWord = (text: string): Result<string, i32> => {
  const end = text.indexOf(" ")
  return end < 0 ? Err(text.length) : Ok(text.substring(0, end))
}
export const checkPositive = (n: i32): Result<void, string> => {
  if (n <= 0) {
    return Err("not positive")
  }
  return Ok()
}
export const evens = (n: i32): Result<i32[], Shade> => {
  if (n < 0) {
    return Err(Shade.Light)
  }
  const out: i32[] = []
  for (let i = 0; i < n; i++) {
    out.push(i * 2)
  }
  return Ok(out)
}

/** A range inside an array has no C spelling, so neither header declares this. */
export const countDigits = (digits: integer<0, 9>[]): i32 => digits.length
