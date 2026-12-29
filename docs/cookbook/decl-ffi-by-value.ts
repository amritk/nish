declare class Mixed {
  id: i64
  x: f64
}
declare class Wide {
  a: i64
  b: i64
  c: f64
}
declare function mixedScale(m: ByValue<Mixed>, by: f64): ByValue<Mixed>
declare function wideTotal(w: ByValue<Wide>): f64

export const scaled = (m: Mixed): f64 => mixedScale(m, 2).x
export const total = (w: Wide): f64 => wideTotal(w)
