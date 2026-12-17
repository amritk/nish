// WP51 stage 3 (NL2876): an arrow in a value position inside a generic
// function is refused, even with one instantiation: each would lift its own
// function, and the reference table holds one per arrow.
const show = <T>(v: T): string => {
  const f = (a: T): string => `${a}`
  return f(v)
};
export const main = (): void => {
  console.log(show(true))
};
