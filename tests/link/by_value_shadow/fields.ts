// C's `struct ByValue`, with fields: the bare name is the class, passed by
// pointer. `modf` writes the whole part of its argument through one.
declare class ByValue {
  whole: f64
}

declare function modf(x: f64, whole: ByValue): f64

export const wholePart = (x: f64): f64 => {
  const parts = new ByValue()
  const rest = modf(x, parts)
  return rest === 0 ? x : parts.whole
}
