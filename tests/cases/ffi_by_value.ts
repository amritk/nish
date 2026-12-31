// WP99 S5: `ByValue<T>` passes a C struct itself, not a pointer to it, the way
// clang passes it on the target: `Small` in one integer register, `Mixed` in
// one integer and one SSE register, `Wide` on the stack and back through a
// pointer the caller gives. C gets a copy, so what it writes to its parameter
// is not seen here, and a result is a new object of the program's own.
declare function small_swap(s: ByValue<Small>): ByValue<Small>
declare function mixed_scale(m: ByValue<Mixed>, by: f64): ByValue<Mixed>
declare function wide_bump(w: ByValue<Wide>): ByValue<Wide>
declare function wide_total(w: ByValue<Wide>, m: ByValue<Mixed>): f64
declare function small_calls(): i32

// Declared after the functions that take them.
declare class Small {
  a: i32
  b: i32
}

declare class Mixed {
  id: i64
  x: f64
}

declare class Wide {
  first: Mixed
  bytes: Record<integer<0, 2>, u8>
  last: f32
}

const makeSmall = (a: i32, b: i32): Small => {
  const s = new Small()
  s.a = a
  s.b = b
  return s
}

/** A result outlives the call and the function that made it. */
const swapped = (a: i32, b: i32): Small => small_swap(makeSmall(a, b))

export const run = (): i32 => {
  const s = makeSmall(3, 4)
  const t = small_swap(s)
  // C wrote to its own copy: `s` is as it was, and writing `t` leaves it so.
  t.a = 14
  console.log(`${s.a} ${s.b} ${t.a} ${t.b}`)

  let last = swapped(0, 0)
  for (let i = 1; i < 3; i++) {
    const before = last
    last = swapped(i, i * 10)
    console.log(`${before.a} ${before.b} then ${last.a} ${last.b}`)
  }

  const m = new Mixed()
  m.id = 7
  m.x = 1.5
  const scaled = mixed_scale(m, 4)
  console.log(`${m.id} ${m.x} ${scaled.id} ${scaled.x}`)

  const w = new Wide()
  w.first.id = 100
  w.first.x = 0.25
  w.bytes[0] = 1
  w.bytes[1] = 2
  w.bytes[2] = 3
  w.last = 8
  const bumped = wide_bump(w)
  console.log(`${w.first.id} ${w.bytes[2]} ${w.last}`)
  console.log(`${bumped.first.id} ${bumped.first.x} ${bumped.bytes[2]} ${bumped.last}`)
  // A field that is a struct is passed as one too.
  console.log(wide_total(bumped, w.first))

  // A result nobody reads still makes the call.
  const before = small_calls()
  small_swap(s)
  console.log(`${before} then ${small_calls()}`)
  return 0
}
