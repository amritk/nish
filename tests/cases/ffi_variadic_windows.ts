// WP99 S7: variadic calls on Windows x64, where a double goes in an integer
// register as well, which the `(…, ...)` type of the call asks for.
declare class Pair {
  a: i64
  b: i64
}

declare function printf(format: string, ...args: CVarArg[]): i32
declare function show(kinds: string, ...args: CVarArg[]): i32
declare function take(pair: ByValue<Pair>, ...args: CVarArg[]): i32
declare function make(count: i32, ...args: CVarArg[]): ByValue<Pair>

const each = (pair: Pair, narrow: u8, flag: boolean, wide: i64, x: f64, name: string): i32 => {
  const made = make(2, x, name)
  printf("%d %lld %.3f %s\n", narrow, wide, x, name)
  return show("none") + show("iid", narrow, flag, x) + take(pair, wide) + toI32(made.a)
}

// A literal takes the width the target reads, 32 bits for `%ld` and 64 for `%zu`.
const literals = (yes: boolean): void => {
  printf("%ld %zu %lu %td %zd %ld\n", 5, 6, (7), -8, yes ? 9 : (-10), ~11)
  printf("%lx %ld %zd %ld\n", 4294967295, -2147483648, -(3), 1e3)
}

// Every instance of a generic has types of its own.
const tagged = <T>(value: T): T => {
  printf("%lu %ld\n", 12, -13)
  return value
}

export const main = (): i32 => {
  literals(tagged(true))
  return each(new Pair(), 3, true, 4, 0.5, "five") + tagged(0)
}
