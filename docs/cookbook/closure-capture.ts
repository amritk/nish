// A capturing arrow in value position: it is lifted to a generated top-level
// function, `make$arrow0`, that takes its capture `k` after its own
// parameters, and a value of `Op` is that function's tag beside one 8-byte
// slot, which `make` fills with `k` when the arrow is made.
type Op = (x: i32) => i32

const make =
  (k: i32): Op =>
  (x: i32): i32 =>
    x > k ? x : k

export const apply = (k: i32, x: i32): i32 => {
  const f = make(k)
  return f(x)
}
