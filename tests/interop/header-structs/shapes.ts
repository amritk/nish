// The struct an importing module names only through the functions it calls.
declare class Inner {
  a: i16
  b: f64
}

declare class Packet {
  tag: u8
  inner: Inner
  bytes: Record<integer<0, 3>, u8>
  int: i32
  next: CPtr | null
}

export const makePacket = (tag: i32, b: f64): Packet => {
  const p = new Packet()
  p.tag = toU8(tag)
  p.inner.a = -2
  p.inner.b = b
  p.bytes[3] = 9
  p.int = 77
  return p
}

export const packetSum = (p: Packet): f64 =>
  toF64(p.tag) + toF64(p.inner.a) + p.inner.b + toF64(p.bytes[3]) + toF64(p.int)

// lib.ts has an unreached `declare class` of this name, which takes no name in the header.
enum Hidden {
  Off,
  On,
}

export const dial = (h: Hidden): i32 => (h === Hidden.On ? 1 : 0)
