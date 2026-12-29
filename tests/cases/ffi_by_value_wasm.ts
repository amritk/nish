// WP99 S5: structs by value under wasm32: `Lone` is one `f64`, so it crosses as
// that number; every other struct crosses through memory.
declare class Lone {
  v: f64
}

declare class Pair {
  a: i32
  b: i32
}

declare class Quad {
  x: f32
  y: f32
  z: f32
  w: f32
}

declare class Big {
  a: i64
  b: i64
  c: i64
}

declare function lone_echo(l: ByValue<Lone>): ByValue<Lone>
declare function pair_echo(p: ByValue<Pair>): ByValue<Pair>
declare function quad_echo(q: ByValue<Quad>): ByValue<Quad>
declare function big_echo(b: ByValue<Big>): ByValue<Big>

export const lone = (): f64 => lone_echo(new Lone()).v
export const pair = (): i32 => pair_echo(new Pair()).a
export const quad = (): f32 => quad_echo(new Quad()).x
export const big = (): i64 => big_echo(new Big()).a
