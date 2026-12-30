// `Math.min` and `Math.max` give a literal the other operand's type whichever
// side it is on (#4504), so each line prints one answer twice. The operand may
// be any shape: a parameter, a call, a sum or a field.
interface Span {
  end: i64;
}

const half = (x: f64): f64 => x / 2.0;

const up = (x: f64): string => `${Math.max(0, x)} ${Math.max(x, 0)}`;
const down = (x: f64): string => `${Math.min(0.5, x)} ${Math.min(x, 0.5)}`;
const signed = (x: f64): string => `${Math.max(-(1), x)} ${Math.max(x, -(1))}`;
const nested = (x: f64): string => `${Math.min(1, Math.max(0, x))} ${Math.min(Math.max(x, 0), 1)}`;
const sums = (x: f64): string => `${Math.max(1 + 0.5, half(x) + x)} ${Math.max(half(x) + x, 1 + 0.5)}`;
const wide = (s: Span): string => `${Math.min(5000000000, s.end)} ${Math.min(s.end, 5000000000)}`;
const byte = (b: u8): string => `${Math.max(200, b)} ${Math.max(b, 200)}`;
const whole = (n: i32): string => `${Math.max(0, n)} ${Math.max(n, 0)}`;

export const main = (): i32 => {
  console.log(up(-1.5));
  console.log(down(0.75));
  console.log(signed(-1.5));
  console.log(nested(2.5));
  console.log(sums(0.25));
  const span: Span = { end: 6000000000 };
  console.log(wide(span));
  console.log(byte(9));
  console.log(whole(-4));
  return 0;
};
