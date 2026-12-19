// WP51: a top-level function is a value (`const alias = double` is a function
// reference), and WP93 S4 lets an arrow written in a function body carry the
// `const` locals and parameters it reads. A `let` it reads is not carried: the
// closure would keep a copy that a later write leaves stale. The refused
// `const` is one diagnostic; the call through it afterwards stays silent.
const double = (n: i32): i32 => n * 2

export const main = (): number => {
  let k = double(1)
  const alias = (n: i32): i32 => n + k
  k = 3
  return alias(1)
};
