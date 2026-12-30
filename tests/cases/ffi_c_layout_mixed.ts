// WP99 S6: fields C places by rule beside ones that state their place, and
// the assignments that read a bitfield before they write it. `low` follows a
// field with a `CAt`, so its own unit is the four bytes after that one.
declare class Mixed {
  first: i64
  count: CAt<i32, 8>
  low: CBits<u32, 3>
  high: CBits<i32, 6>
  last: CBits<u32, 23>
}

declare class Holder {
  tag: u8
  inner: Mixed
}

// A natural bitfield goes on in the bits a placed one leaves of its byte.
declare class After {
  a: CBits<u32, 3, 0>
  b: CBits<u32, 5>
}

// Only the second half of the eight bytes is a field, and C still passes them
// all in one floating-point register.
declare class UpperHalf {
  f: CAt<f32, 4>
}

declare function after_total(a: After): i32
declare function upper_half(u: ByValue<UpperHalf>): f32
declare function mixed_total(m: Mixed): i64
declare function holder_total(h: Holder): i64

const show = (m: Mixed): void => {
  console.log(`${m.first} ${m.count} ${m.low} ${m.high} ${m.last}`)
}

export const run = (): i32 => {
  const m = new Mixed()
  m.first = 100
  m.count = 20
  m.low = 5
  m.high = -30
  m.last = 1
  // Each reads its own bits, and writes back no more than those.
  m.low += 6
  m.high -= 1
  m.last <<= 22
  m.last |= 9
  show(m)
  m.low += 1
  m.high -= 1
  console.log(m.low)
  console.log(mixed_total(m))
  const h = new Holder()
  h.tag = 1
  h.inner.high = 3
  h.inner.high *= -4
  h.inner.last = 2
  h.inner.last -= 1
  console.log(holder_total(h))
  const after = new After()
  after.a = 5
  after.b = 19
  console.log(after_total(after))
  const upper = new UpperHalf()
  upper.f = 2.5
  console.log(upper_half(upper))
  return 0
}
