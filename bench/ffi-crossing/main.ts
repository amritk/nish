// The Nish side of bench/ffi-crossing: each shape a `declare function` takes,
// called `calls` times into lib.c, the library twin.c calls the same way.
//
//   main <shape> <calls>
//
// prints `sum N`, which twin.c prints for the same shape and count, so
// run.mjs can check that both made the same calls. The string arguments:
//   str-literal  a literal, which the compiler reads as NUL-free: no test
//   str-proven   a local of 16 bytes made at run time, which one
//                `indexOf("\u0000") < 0` before the loop proves NUL-free: no
//                test in the loop
//   str-16       the same local, unproven: one NUL test for the whole loop
//   str-1024     a local of 1,024 bytes, unproven: one NUL test for the loop
//   str-16-each, str-1024-each
//                two such strings, the other one each call, so every call
//                tests the string it hands over
// `result` and `result-or-null` copy C's 16-byte answer into a string of the
// program's own each call (docs/wp27-ffi.md §8d); twin.c reads it where C
// keeps it, with `strlen`, as a C caller that wants its length does.
//
// Built with `--allow-panics`: an unproven string argument and a `string`
// result each carry a test that the default refuses, and those tests are what
// the string rows measure.

declare class Handle {}

// biome-ignore lint/style/useNamingConvention: the C symbol lib.c exports
declare function ffi_i32(x: i32): i32
// biome-ignore lint/style/useNamingConvention: the C symbol lib.c exports
declare function ffi_f64(x: f64): f64
// biome-ignore lint/style/useNamingConvention: the C symbol lib.c exports
declare function ffi_u8(x: u8): u8
// biome-ignore lint/style/useNamingConvention: the C symbol lib.c exports
declare function ffi_ptr_new(): CPtr
// biome-ignore lint/style/useNamingConvention: the C symbol lib.c exports
declare function ffi_ptr(p: CPtr): CPtr
// biome-ignore lint/style/useNamingConvention: the C symbol lib.c exports
declare function ffi_handle_open(): Handle | null
// biome-ignore lint/style/useNamingConvention: the C symbol lib.c exports
declare function ffi_handle_use(h: Handle): i32
// biome-ignore lint/style/useNamingConvention: the C symbol lib.c exports
declare function ffi_str(s: string): i32
// biome-ignore lint/style/useNamingConvention: the C symbol lib.c exports
declare function ffi_name(): string
// biome-ignore lint/style/useNamingConvention: the C symbol lib.c exports
declare function ffi_name_or_null(): string | null
// biome-ignore lint/style/useNamingConvention: the C symbol lib.c exports
declare function ffi_buf(b: readonly u8[], n: u64): i32

/** `n` bytes of `x`, made at run time, so nothing proves them NUL-free. */
const text = (n: i32): string => {
  const parts: string[] = []
  for (let i = 0; i < n; i++) {
    parts.push("x")
  }
  return parts.join("")
}

/** `calls` calls of each shape's function; the shape's sum, or -1 for no such shape. */
const crossings = (shape: string, calls: i32): i64 => {
  let sum: i64 = 0
  if (shape === "i32") {
    let x: i32 = 0
    for (let i = 0; i < calls; i++) {
      x = ffi_i32(x)
    }
    sum = toI64(x)
  } else if (shape === "f64") {
    let x: f64 = 0
    for (let i = 0; i < calls; i++) {
      x = ffi_f64(x)
    }
    sum = toI64(x)
  } else if (shape === "u8") {
    let x: u8 = 0
    for (let i = 0; i < calls; i++) {
      x = ffi_u8(x)
    }
    sum = toI64(x)
  } else if (shape === "cptr") {
    let p = ffi_ptr_new()
    for (let i = 0; i < calls; i++) {
      p = ffi_ptr(p)
    }
    sum = toI64(calls)
  } else if (shape === "handle") {
    const h = ffi_handle_open()
    if (h === null) {
      return -1
    }
    for (let i = 0; i < calls; i++) {
      sum = sum + toI64(ffi_handle_use(h))
    }
  } else if (shape === "str-literal") {
    for (let i = 0; i < calls; i++) {
      sum = sum + toI64(ffi_str("a literal string"))
    }
  } else if (shape === "str-proven") {
    const s = text(16)
    if (s.indexOf("\u0000") < 0) {
      for (let i = 0; i < calls; i++) {
        sum = sum + toI64(ffi_str(s))
      }
    }
  } else if (shape === "str-16" || shape === "str-1024") {
    const s = text(shape === "str-16" ? 16 : 1024)
    for (let i = 0; i < calls; i++) {
      sum = sum + toI64(ffi_str(s))
    }
  } else if (shape === "result") {
    for (let i = 0; i < calls; i++) {
      sum = sum + toI64(ffi_name().length)
    }
  } else if (shape === "result-or-null") {
    for (let i = 0; i < calls; i++) {
      const s = ffi_name_or_null()
      sum = sum + (s === null ? 0 : toI64(s.length))
    }
  } else if (shape === "buffer") {
    const buf: u8[] = []
    for (let i = 0; i < 64; i++) {
      buf.push(toU8(i))
    }
    for (let i = 0; i < calls; i++) {
      sum = sum + toI64(ffi_buf(buf, toU64(buf.length)))
    }
  } else {
    return -1
  }
  return sum
}

/**
 * `calls` calls that each hand C another string than the last. Its own function,
 * because two more loops in `crossings` cost its `result` loops ten
 * instructions a call in registers saved to the stack.
 */
const crossingsEach = (bytes: i32, calls: i32): i64 => {
  let sum: i64 = 0
  let s = text(bytes)
  let other = text(bytes)
  for (let i = 0; i < calls; i++) {
    sum = sum + toI64(ffi_str(s))
    const t = s
    s = other
    other = t
  }
  return sum
}

export const main = (): i32 => {
  const shape: string = process.argv.length > 1 ? process.argv[1] : "i32"
  const calls: i32 = process.argv.length > 2 ? parseInt(process.argv[2]) : 1
  const each = shape === "str-16-each" || shape === "str-1024-each"
  const sum = each ? crossingsEach(shape === "str-16-each" ? 16 : 1024, calls) : crossings(shape, calls)
  if (sum < 0) {
    console.log(`main: no shape ${shape}`)
    return 2
  }
  console.log(`sum ${sum}`)
  return 0
}
