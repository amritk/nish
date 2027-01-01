// WP99 S6: the layouts a system header uses that a list of fields alone does
// not state. `CPacked` drops the padding, `CAligned` and `CSized` raise the
// alignment and the size, `CAt` puts a field at a byte (two at the same one
// are members of a C union), and `CBits` is a bitfield, read and written by
// shifting and masking. C reads and writes every struct the program lays out.
declare class Packed implements CPacked {
  tag: u8
  id: i32
  weight: f64
  marks: Record<integer<0, 2>, i16>
}

declare class Flags {
  ready: CBits<u32, 1>
  level: CBits<i32, 5>
  code: CBits<u32, 20>
  // Eight more bits do not fit the unit, so C opens the next one.
  extra: CBits<u32, 12>
  after: u8
}

declare class Overlay implements CAligned<8> {
  word: CAt<u32, 0>
  bytes: CAt<Record<integer<0, 3>, u8>, 0>
  real: CAt<f32, 0>
}

declare class Wide implements CAligned<32>, CSized<64> {
  first: i32
  inner: CAt<Packed, 9>
}

/** The bitfields of `Flags` stated by position, as c-import writes one the plain rule misses. */
declare class Placed implements CSized<4>, CAligned<4> {
  low: CBits<u16, 3, 2>
  high: CBits<u16, 9, 13>
}

declare function packed_bump(p: Packed): f64
declare function packed_pass(p: ByValue<Packed>): ByValue<Packed>
declare function flags_flip(f: Flags): i32
declare function flags_pass(f: ByValue<Flags>): ByValue<Flags>
declare function overlay_pass(o: ByValue<Overlay>): ByValue<Overlay>
declare function wide_total(w: Wide): i32
declare function placed_swap(p: Placed): void

const showPacked = (p: Packed): void => {
  console.log(`${p.tag} ${p.id} ${p.weight} ${p.marks[0]} ${p.marks[2]}`)
}

const showFlags = (f: Flags): void => {
  console.log(`${f.ready} ${f.level} ${f.code} ${f.extra} ${f.after}`)
}

export const run = (): i32 => {
  const p = new Packed()
  p.tag = 200
  p.id = -5
  p.weight = 2.5
  p.marks[0] = -7
  p.marks[2] = 300
  console.log(packed_bump(p))
  showPacked(p)
  showPacked(packed_pass(p))

  const f = new Flags()
  f.ready = 1
  f.level = -9
  f.code = 1000000
  f.extra = 4000
  f.after = 77
  showFlags(f)
  console.log(flags_flip(f))
  showFlags(f)
  showFlags(flags_pass(f))
  // A store keeps the low bits, and leaves the neighbours as they were.
  f.level = 31
  f.ready = 6
  showFlags(f)

  const o = new Overlay()
  o.real = 1
  console.log(`${o.word} ${o.bytes[3]} ${o.bytes[2]}`)
  o.bytes[0] = 5
  const back = overlay_pass(o)
  console.log(`${back.word} ${back.bytes[0]}`)

  const w = new Wide()
  w.first = 40
  w.inner.id = 2
  w.inner.marks[1] = 100
  console.log(wide_total(w))

  const s = new Placed()
  s.low = 5
  s.high = 400
  placed_swap(s)
  console.log(`${s.low} ${s.high}`)
  return 0
}
