// NL2731: an arrow in a value position that reads a parameter of a generic
// function around it. Only a body that is not generic, nor a generic class's
// method, stores its captures, so here the reference is a tag with nowhere to keep `n`.
const pick = <T>(n: i32, _tag: T): i32 => {
  const f = (x: i32): i32 => x + n;
  return f(1);
};

export const main = (): i32 => pick(3, true);
