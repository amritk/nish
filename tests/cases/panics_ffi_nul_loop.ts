// A string handed to C on every pass of a loop is tested for a NUL once
// (`src/codegen/checked-strings.ts`), so each shape here runs clean and then
// with a NUL where a test left out would hand C a string cut short: in a
// string the loop only reads, in one it takes on after its first pass, in one
// line of many, and in a loop inside a loop. A loop that makes no pass makes
// no test. `panics_ffi_nul_loop.c` runs each in a child and prints its message
// and its exit status.
declare function strlen(s: string): i64
declare function atoi(s: string): i32

/** One slot: `s` is never assigned here. */
const kept = (s: string, n: i32): i64 => {
  let sum: i64 = 0
  for (let i = 0; i < n; i++) {
    sum = sum + strlen(s)
  }
  return sum
}

/** `t` is assigned in the loop: tested on every pass. */
const moved = (a: string, b: string): i64 => {
  let t = a
  let sum: i64 = 0
  for (let i = 0; i < 2; i++) {
    sum = sum + strlen(t)
    t = b
  }
  return sum
}

/** `line` is a new string on every pass. */
const lines = (all: readonly string[]): i64 => {
  let sum: i64 = 0
  for (const line of all) {
    sum = sum + strlen(line)
  }
  return sum
}

/** `s` keeps the outer loop's slot; `u`, assigned between them, has one the inner loop clears. */
const nested = (s: string, b: string): i64 => {
  let u = s
  let sum: i64 = 0
  let i: i32 = 0
  while (i < 2) {
    let j: i32 = 0
    do {
      sum = sum + strlen(s) + strlen(u)
      j = j + 1
    } while (j < 2)
    u = b
    i = i + 1
  }
  return sum
}

/** The first call proves the string for the second. */
const twice = (s: string): i64 => strlen(s) + toI64(atoi(s))

const withNul = (head: string): string => head + String.fromCharCode(0) + "2"

const good = (): string => withNul("12345").slice(0, 5)

export const clean = (): i64 => {
  const s = good()
  return kept(s, 3) + moved(s, s) + lines([s, "ab"]) + nested(s, s) + twice(s)
}

export const noPass = (): i64 => kept(withNul("1"), 0)

export const keptNul = (): i64 => kept(withNul("1"), 2)

export const movedNul = (): i64 => moved(good(), withNul("1"))

export const linesNul = (): i64 => lines([good(), withNul("1")])

export const nestedNul = (): i64 => nested(good(), withNul("1"))

export const twiceNul = (): i64 => twice(withNul("1"))
