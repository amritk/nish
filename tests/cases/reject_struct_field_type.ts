// A field's type reaches a literal and converts nothing: an `f64` value in an
// `i32` field is refused, and `toI32(x)` is the way to write it.
interface IoError {
  code: i32;
  path: string;
}

const fail = (x: f64): IoError => ({ code: x, path: "/tmp" });

export const main = (): i32 => fail(2).code;
