// WP51 stage 3: a generic function's body is checked once per instantiation,
// so an arrow in it would be a different function for each, and a reference
// names one. The arrow is refused, and a top-level function is named instead.
const show = <T>(v: T): string => {
  const f = (a: T): string => `${a}`
  return f(v)
};
export const main = (): void => {
  console.log(show(true))
  console.log(show(7))
};
