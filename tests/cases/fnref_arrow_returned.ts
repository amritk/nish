// WP51 stage 3: a capture-free arrow returned from a function, and one passed
// as an argument for a reference-typed parameter. Each is lifted to a
// generated top-level function; the return and the parameter are places like
// any other, so the call through each goes through its dispatcher.
type F = (x: i32) => i32;

const make = (big: boolean): F => {
  if (big) {
    return (x) => x * 100;
  }
  return (x: i32): i32 => x + 1;
};

const twice = (f: F, x: i32): i32 => f(f(x));

// An arrow that returns an arrow: the inner one is lifted too.
const maker = (): (() => F) => () => (x) => x - 3;

export const main = (): void => {
  console.log(make(true)(2));
  console.log(make(false)(2));
  const g = make(false);
  console.log(twice(g, 5));
  console.log(twice((x) => x * 2, 5));
  console.log(maker()()(10));
};
