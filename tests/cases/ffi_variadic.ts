// WP99 S7: a variadic C function ends in `...args: CVarArg[]`, and a call of
// one is emitted against its `(…, ...)` type, which is what puts the variable
// arguments where Apple's arm64 ABI reads them. C's default argument
// promotions widen a `boolean` and an 8- or 16-bit integer to `int`; a literal
// is an `int`; a `string` is lent NUL-terminated as a fixed one is.
// `total(0)` has no variable argument, and its call is of the same type.

declare function show(kinds: string, ...args: CVarArg[]): i32;
declare function total(count: i32, ...args: CVarArg[]): i32;
declare function logged(level: i32, format: CFormat<"printf">, ...args: CVarArg[]): i32;
declare function sscanf(text: string, format: string, ...args: CVarArg[]): i32;
declare function cell(): CPtr;
declare function cell_value(): i32;

const promoted = (a: i8, b: u8, c: i16, d: u16, e: boolean): i32 => {
  return show("iiiii", a, b, c, d, e);
};

const wide = (a: i64, b: u32, c: f64, name: string): i32 => {
  return show("ludsp", a, b, c, name, cell());
};

/** More arguments than any ABI passes in registers. */
const many = (x: f64): i32 => {
  return show("didididididididididi", x, 1, x, 2, x, 3, x, 4, x, 5, x, 6, x, 7, x, 8, x, 9, x, 10);
};

export const run = (): i32 => {
  console.log(`read ${promoted(-5, 250, -30000, 65000, true)}`);
  console.log(`read ${wide(-5000000000, 4000000000, 2.5, "héllo")}`);
  console.log(`read ${many(0.125)}`);
  console.log(`total ${total(0)} ${total(3, 1, -2, 40)}`);
  console.log(`wrote ${logged(2, "%s is %d of %5.1f%% (%u, %lld, %x)", "it", 3, 99.5, 7, 1234567890123, 255)}`);
  console.log(`wrote ${logged(1, "nothing to read")}`);
  console.log(`wrote ${logged(1, `%*d|%-*.*f|%c`, 6, 42, 8, 2, 3.14159, 65)}`);
  console.log(`scanned ${sscanf("x=91", "x=%d", cell())} ${cell_value()}`);
  return 0;
};
