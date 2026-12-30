// WP99 S7: variadic calls under wasm32, which passes the variable arguments in
// memory by one pointer, as the `(…, ...)` type of the call asks for.
declare class Pair {
  a: i64
  b: i64
}

declare function printf(format: string, ...args: CVarArg[]): i32
declare function show(kinds: string, ...args: CVarArg[]): i32
declare function take(pair: ByValue<Pair>, ...args: CVarArg[]): i32
declare function make(count: i32, ...args: CVarArg[]): ByValue<Pair>

const each = (pair: Pair, narrow: u8, flag: boolean, wide: i32, part: integer<0, 100>, x: f64, name: string): i32 => {
  const made = make(2, x, name)
  printf("%d %zd %.3f %s\n", narrow, wide, x, name)
  printf("%zd\n", part)
  return show("none") + show("iid", narrow, flag, x) + take(pair, wide) + toI32(made.a)
}

export const main = (): i32 => each(new Pair(), 3, true, 4, 50, 0.5, "five")
