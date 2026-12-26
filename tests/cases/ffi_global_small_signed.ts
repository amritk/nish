// WP99 S2 and S8: C variables of the small signed types. Each is loaded and
// stored at C's own width: the driver keeps a guard byte after each one, in
// one C struct, and fails when a store a byte too wide changes it. A read keeps the
// sign. A `_Bool` is a `boolean`, held as the byte 0 or 1.
declare let small: i8
declare let wide: i16
declare let muted: boolean
declare const floor_of: i16

declare function smallInC(): i32
declare function wideInC(): i32
declare function mutedInC(): i32
declare function dip(): void

export const run = (): i32 => {
  console.log(`read ${small} ${wide} ${muted} ${floor_of}`)
  small = toI8(-128)
  wide = floor_of
  muted = !muted
  console.log(`in C ${smallInC()} ${wideInC()} ${mutedInC()}`)
  dip()
  console.log(`after C ${small} ${wide} ${muted}`)
  small += 100
  wide -= 300
  small++
  --wide
  console.log(`arithmetic ${small} ${wide}, in C ${smallInC()} ${wideInC()}`)
  small &= 0x7e
  wide |= 1
  small <<= 1
  wide >>= 4
  console.log(`bits ${small} ${wide}, in C ${smallInC()} ${wideInC()}`)
  return 0
}
