// AArch64 Linux has whoever reads a narrow value extend it, so C leaves the
// high bits of a result and of a callback's argument undefined. Nish claims no
// `signext` or `zeroext` on either there, and widens them itself; it still
// extends what it hands to C. ffi_narrow_windows is the same for Win64.
declare function byte_of(x: i32): i8
declare function short_of(x: i32): i16
declare function ubyte_of(x: i32): u8
declare function ushort_of(x: i32): u16
declare function flag_of(x: i32): boolean
declare function each_narrow(f: (a: i8, b: i16, c: u8, d: u16, e: boolean) => i8): i32
declare function take_narrow(a: i8, b: i16, c: u8, d: u16, e: boolean): void

const first = (a: i8, b: i16, c: u8, d: u16, e: boolean): i8 => {
  take_narrow(a, b, c, d, e)
  return a
}

export const signed = (x: i32): i32 => toI32(byte_of(x)) ^ toI32(short_of(x))

export const unsigned = (x: i32): i32 => toI32(ubyte_of(x)) ^ toI32(ushort_of(x)) ^ (flag_of(x) ? 1 : 0)

export const run = (): i32 => each_narrow(first)
