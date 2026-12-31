// Structs by value on AArch64 Android, which passes them as AAPCS64 says:
// `Pair` in one integer register, the four floats of `Quad` in four vector
// registers both ways, and `Big` through a pointer to a copy.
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

declare function pair_echo(p: ByValue<Pair>): ByValue<Pair>
declare function quad_echo(q: ByValue<Quad>): ByValue<Quad>
declare function big_echo(b: ByValue<Big>): ByValue<Big>

export const pair = (): i32 => pair_echo(new Pair()).a
export const quad = (): f32 => quad_echo(new Quad()).x
export const big = (): i64 => big_echo(new Big()).a
