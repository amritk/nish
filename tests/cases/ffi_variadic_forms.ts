// WP99 S7: what decides the type of a variadic argument. A whole literal is
// C's `int` even under `--number-mode f64`, where a `number` is a `double`, and
// a literal with a fraction or a power, and what an operator computes, is the
// `double` it is anywhere else. A conversion of a literal format decides it
// instead: `%llu` reads a literal as 64 bits and `%f` reads one as a `double`.
// `logged` writes the flags, letters and lengths a format may hold, and its
// `CFormat` is in single quotes.
declare function show(kinds: string, ...args: CVarArg[]): i32
declare function logged(level: i32, format: CFormat<'printf'>, ...args: CVarArg[]): i32
declare function filled(text: string, format: CFormat<'scanf'>, ...args: CVarArg[]): i32
declare function cell(): CPtr
declare function cell_value(): i32

const literals = (yes: boolean, x: f64): i32 => {
  const whole = show("iiiii", (1), 0x1e, -1, yes ? 1 : 2, ~4)
  const split = show("ddddd", 1.5, 1e3, 6 * 7, 1 + x, yes ? 1.5 : 2)
  return whole + split
}

const narrow = (percent: integer<0, 100>, a: u8, b: u16, yes: boolean): void => {
  show("i", percent)
  logged(1, "%d", percent)
  logged(2, "%u %x %u", a, b, yes)
  logged(3, "%hd %hhd %hu %hhx", 7, 8, 9, 10)
}

const letters = (n: u32, x: f64): void => {
  logged(4, "%+d|% d|%#x|%05d|%-5d|%'d|%i", 1, 2, 255, 42, 3, 5, 4)
  logged(5, "%X|%o|%llu", n, n, 18)
  logged(6, "%F|%e|%E|%g|%G|%a|%A", x, x, x, x, x, x, x)
  logged(7, "%s %f %c %%", "text", 2, 65)
  logged(8, ("%d %s"), 1, "in parentheses")
  // The flag `0` comes before another flag, a `*` and a width alike.
  logged(9, "%0*d|%0#10x|%0-5d|%0+d|%0 d|%-0*d|%00005d|%0*.*f", 5, 42, 255, 3, 4, 5, 4, 6, 7, 8, 2, x)
}

export const run = (): i32 => {
  console.log(`read ${literals(true, 0.5)}`)
  narrow(40, 250, 65000, true)
  letters(3000000000, 0.5)
  console.log(`filled ${filled("x=91", "x=%d", cell())} ${cell_value()}`)
  return 0
}
