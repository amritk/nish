// An `i8` or `i16` crosses to C as `signed char` and `short`, extended as the
// C ABI asks: `signext` on the parameter, the argument and the result. C reads
// the whole register, so a negative value whose upper bits were left alone
// would arrive as another number. `out` cells and fields hold them at C's size.
declare class OutI16 {
  value: i16
}

declare class Pair {
  small: i8
  wide: i16
}

declare function widen_i8(x: i8): i32
declare function widen_i16(x: i16): i32
declare function negate_i8(x: i8): i8
declare function halve_i16(x: i16): i16
declare function store_i16(out: OutI16, x: i16): void
declare function pair_sum(p: Pair): i32
declare function is_negative(x: i16): boolean

export const run = (n: i32): i32 => {
  const small = toI8(n)
  const wide = toI16(n * 100)
  const out = new OutI16()
  store_i16(out, wide)
  const p = new Pair()
  p.small = negate_i8(small)
  p.wide = halve_i16(wide)
  if (!is_negative(wide)) {
    return 0
  }
  return widen_i8(small) + widen_i16(wide) + toI32(out.value) + pair_sum(p)
}
