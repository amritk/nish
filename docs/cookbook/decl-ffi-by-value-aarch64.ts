declare class Quad {
  x: f32
  y: f32
  z: f32
  w: f32
}
declare class Wide {
  a: i64
  b: i64
  c: f64
}
declare function quadEcho(q: ByValue<Quad>): ByValue<Quad>
declare function wideTotal(w: ByValue<Wide>): f64

export const first = (q: Quad): f32 => quadEcho(q).x
export const total = (w: Wide): f64 => wideTotal(w)
