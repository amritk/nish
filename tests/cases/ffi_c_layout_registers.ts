// WP99 S6: structs whose first eight bytes are padding, passed where every
// floating-point register is taken. x86-64 Linux counts none for a float in
// the second eight, so the struct is not copied to the stack whole, and each
// argument after it is where C reads it.
declare class PadFirst {
  d: CAt<f64, 8>
}

declare class PadFloat {
  f: CAt<f32, 8>
}

declare class HoldsPad {
  inner: PadFirst
}

// An integer there does take a register.
declare class PadInteger {
  n: CAt<i64, 8>
}

declare function pad_first(
  a: f64,
  b: f64,
  c: f64,
  d: f64,
  e: f64,
  f: f64,
  g: f64,
  h: f64,
  s: ByValue<PadFirst>,
  t: ByValue<HoldsPad>,
  last: f64
): f64
declare function pad_float(
  a: f64,
  b: f64,
  c: f64,
  d: f64,
  e: f64,
  f: f64,
  g: f64,
  s: ByValue<PadFloat>,
  last: f64,
  t: ByValue<PadFloat>,
  n: i32
): f64
declare function pad_integer(
  a: i64,
  b: i64,
  c: i64,
  d: i64,
  e: i64,
  s: ByValue<PadInteger>,
  t: ByValue<PadInteger>,
  last: i64
): i64

export const run = (): i32 => {
  const s = new PadFirst()
  s.d = 42.5
  const t = new HoldsPad()
  t.inner.d = 7.25
  console.log(pad_first(1, 2, 3, 4, 5, 6, 7, 8, s, t, 99))
  const f = new PadFloat()
  f.f = 1.5
  const g = new PadFloat()
  g.f = 2.5
  console.log(pad_float(1, 2, 3, 4, 5, 6, 7, f, 8, g, 9))
  const n = new PadInteger()
  n.n = 6
  const m = new PadInteger()
  m.n = 7
  console.log(pad_integer(1, 2, 3, 4, 5, n, m, 8))
  return 0
}
