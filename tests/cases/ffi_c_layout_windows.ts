// WP99 S6: a C struct's layout under Windows x64, where the bitfields follow
// Microsoft's rule: `flag` is a `u8`, so it opens a unit of its own instead of
// using the bits the `u32` before it left, and `kind` keeps its whole four
// bytes. The packed struct and the stated offsets are the same everywhere.
declare class Bits {
  kind: CBits<u32, 5>
  flag: CBits<u8, 1>
  after: i16
}

declare class Tight implements CPacked {
  tag: u8
  id: i32
}

declare class Placed implements CSized<16> {
  a: CAt<i32, 0>
  b: CAt<f32, 0>
}

declare function bits_echo(b: ByValue<Bits>): ByValue<Bits>
declare function tight_use(t: ByValue<Tight>): i32

export const flag = (): u8 => bits_echo(new Bits()).flag
export const tight = (): i32 => {
  const t = new Tight()
  t.id = 7
  return tight_use(t)
}
export const bitsOf = (x: f32): i32 => {
  const p = new Placed()
  p.b = x
  return p.a
}
