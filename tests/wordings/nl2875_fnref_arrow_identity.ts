// WP51 stage 3: every evaluation of an arrow is a new function object in
// JavaScript, so `mk() === mk()` is false under Node. A lifted arrow is one
// top-level function and its two references would compare equal, so a
// comparison whose two sides may both hold one lifted arrow is refused.
const mk = (): ((x: i32) => i32) => (x: i32): i32 => x + 1

export const main = (): void => {
  const a = mk()
  const b = mk()
  console.log(a === b)
};
