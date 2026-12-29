// What an export can answer when it may have no string: `string | null` and
// `Result<string, E>`, for each `E` that is itself a result the loader carries.
// tests/suite/wasm.js drives it over one memory and over two and holds both to
// the same answers. Nothing here has storage or a host module, so the loader is
// the plain one; fallible-page.ts is the guarded one's program.

/** `n` bytes of text, at least one, by doubling: 1 MiB is twenty concatenations. */
const long = (n: i32): string => {
  let text = "x"
  while (text.length < n) {
    text = text + text
  }
  return text
}

/** The strings a decode can get wrong: the empty one, a leading U+FEFF, two- to four-byte characters, and 1 MiB. */
const sample = (which: i32): string => {
  if (which === 0) {
    return ""
  }
  if (which === 1) {
    return "\u{FEFF}é€\u{1D11E}"
  }
  if (which === 2) {
    return long(1048576)
  }
  return `built ${which}`
}

// Errors past what a signed read, or a JS number, would give back.
const U32_TOP: u32 = 4294967295
const I64_WIDE: i64 = -9007199254740993
const U64_WIDE: u64 = 18446744073709551615
const TENTH: f64 = 0.1

const bytes = (): u8[] => {
  const out = new Array<u8>(3)
  out.fill(255)
  return out
}

/** A negative `which` is `null`; 0 is the empty string, which is not. */
export const maybe = (which: i32): string | null => (which < 0 ? null : sample(which))

export const fallible = (which: i32): Result<string, i32> => (which < 0 ? Err(which) : Ok(sample(which)))

/** The error is a string too, so either arm can hold any sample. */
export const either = (ok: boolean, which: i32): Result<string, string> =>
  ok ? Ok(sample(which)) : Err(sample(which))

export const asI8 = (ok: boolean): Result<string, i8> => (ok ? Ok("i8") : Err(toI8(-128)))
export const asU8 = (ok: boolean): Result<string, u8> => (ok ? Ok("u8") : Err(toU8(255)))
export const asI16 = (ok: boolean): Result<string, i16> => (ok ? Ok("i16") : Err(toI16(-32768)))
export const asU16 = (ok: boolean): Result<string, u16> => (ok ? Ok("u16") : Err(toU16(65535)))
export const asU32 = (ok: boolean): Result<string, u32> => (ok ? Ok("u32") : Err(U32_TOP))
export const asI64 = (ok: boolean): Result<string, i64> => (ok ? Ok("i64") : Err(I64_WIDE))
export const asU64 = (ok: boolean): Result<string, u64> => (ok ? Ok("u64") : Err(U64_WIDE))
export const asF32 = (ok: boolean): Result<string, f32> => (ok ? Ok("f32") : Err(toF32(1.5)))
export const asF64 = (ok: boolean): Result<string, f64> => (ok ? Ok("f64") : Err(TENTH))
export const asBool = (ok: boolean, error: boolean): Result<string, boolean> =>
  ok ? Ok("boolean") : Err(error)
export const asRanged = (ok: boolean): Result<string, integer<1, 7>> => (ok ? Ok("ranged") : Err(7))
export const asBytes = (ok: boolean): Result<string, u8[]> => (ok ? Ok("bytes") : Err(bytes()))
export const asFloats = (ok: boolean): Result<string, Float64Array> =>
  ok ? Ok("floats") : Err(new Float64Array(2))

/** `orReturn()` writes a `ret` of its own for the error arm. */
export const propagated = (which: i32): Result<string, i32> => {
  const text = fallible(which).orReturn()
  return Ok(`[${text}]`)
}

/** Another export's answer handed straight on. */
export const forwarded = (which: i32): Result<string, i32> => fallible(which)

/** An array crosses in, is written back, and the answer is text. */
export const drain = (xs: Int32Array): Result<string, i32> => {
  let n: i32 = 0
  for (let i = 0; i < xs.length; i++) {
    if (xs[i] === 0) {
      return Err(i)
    }
    xs[i] = 0
    n = i
  }
  return Ok(`last ${n}`)
}

/** Parameters named as the loader names its own readers. */
export const shadowed = (armsOut: i32, stringOut: i32): Result<string, i32> =>
  armsOut < 0 ? Err(stringOut) : Ok(`${armsOut}`)
export const shadowedNull = (nullableOut: i32): string | null => (nullableOut < 0 ? null : `${nullableOut}`)

/** A string crosses in and the answer is that same string, in whichever arm. */
export const checked = (text: string): Result<string, string> => (text.startsWith("bad") ? Err(text) : Ok(text))
export const found = (text: string, part: string): string | null => (text.includes(part) ? text : null)

/** String parameters named as the loader's readers, beside the `$` locals each one gets. */
export const shadowedText = (armsOut: string, stringIn: string): Result<string, string> =>
  armsOut.length > 0 ? Ok(armsOut) : Err(stringIn)
