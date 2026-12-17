// A capture-free arrow in value position: it is lifted to a generated
// top-level function, `pick$arrow0`, and stands for that function's tag, so
// it shares one dispatcher with `double` in the place both are stored in.
type Op = (x: i32) => i32

const double = (x: i32): i32 => x * 2

const pick = (big: boolean): Op => (big ? double : (x) => x + 1)

export const apply = (big: boolean, x: i32): i32 => {
  const f = pick(big)
  return f(x)
}
