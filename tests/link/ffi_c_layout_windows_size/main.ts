// WP99 S6: Microsoft's compilers start a new unit where a bitfield's declared
// type changes, so a class that holds everywhere else can outgrow the size it
// states, or reach a pointer. The build for Windows says so.
declare class Grows implements CSized<8> {
  a: CBits<u8, 4>
  b: CBits<u32, 4>
  c: u32
}

declare class Reaches {
  a: CBits<u8, 4>
  b: CBits<u32, 4>
  link: CAt<CPtr | null, 4>
}

// It holds a struct that grows, and states the size it has elsewhere.
declare class Inner {
  a: CBits<u8, 4>
  b: CBits<u32, 4>
}
declare class Outer implements CSized<4> {
  inner: Inner
}

// The same bitfields, with nothing stated that Windows breaks.
declare class Holds {
  a: CBits<u8, 4>
  b: CBits<u32, 4>
  c: u32
}

export const main = (): i32 => {
  const grows = new Grows()
  const reaches = new Reaches()
  const outer = new Outer()
  const holds = new Holds()
  return toI32(grows.c | reaches.b | outer.inner.b | holds.c)
}
