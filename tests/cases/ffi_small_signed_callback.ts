// WP99 S2: a function handed to C takes its `i8` and `i16` parameters with
// `signext` and answers with it, so C's extended registers read back right.
declare function sb_bytes(f: (x: i8) => i8): i32
declare function sb_shorts(f: (x: i16, y: i8) => i16): i32

const halve = (x: i8): i8 => x / 2

const add = (x: i16, y: i8): i16 => x + toI16(y)

export const run = (): i32 => {
  console.log(`${sb_bytes(halve)} ${sb_shorts(add)}`)
  return 0
}
