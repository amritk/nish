// WP51 §2.2 and WP93 S4: a nested function that captures a parameter is a
// closure, which carries its captures only in a body that is not generic, nor
// a generic class's method. In a generic body it stays a plain function reference.
type F = (x: i32) => i32

const make = <T>(n: i32, _tag: T): F => {
  const add = (x: i32): i32 => x + n
  return add
}

export const main = (): i32 => make(1, true)(2)
