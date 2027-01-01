// WP99 S6: Microsoft's compilers give a bitfield a whole unit of its declared
// type, so `inner` is at byte 16 everywhere else and at byte 19 on Windows,
// where C may not be lent its address. The build for Windows says so.
declare class V implements CAligned<16> {
  v: Record<integer<0, 3>, f32>
}

declare class Outer implements CPacked, CAligned<16> {
  flag: CBits<u32, 1>
  pad: Record<integer<0, 14>, u8>
  inner: V
}

// The bitfield's unit is what Windows gives it, so `inner` is at 16 there too.
declare class Even implements CPacked, CAligned<16> {
  flag: CBits<u32, 1>
  pad: Record<integer<0, 11>, u8>
  inner: CAt<V, 16>
}

declare function show(v: V): void

// Each instantiation of a template has types of its own.
const lend = <T>(o: Outer, count: T): T => {
  show(o.inner)
  return count
}

export const main = (): i32 => {
  const outer = new Outer()
  show(outer.inner)
  show(new Even().inner)
  return lend(outer, toI32(0))
}
