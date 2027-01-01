// A bare `declare class` result is the pointer C returned to memory C keeps,
// so it is refused; the message names `ByValue<Point>`, which is how a C
// function that returns the struct itself is declared.
declare class Point {
  x: f64
  y: f64
}

declare function origin(): Point

export const main = (): i32 => (origin().x === 0 ? 0 : 1)
