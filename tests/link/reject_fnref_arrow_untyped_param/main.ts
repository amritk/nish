// WP51 stage 3 (NL2874): a lifted arrow is a top-level function, and with no
// function type written where it is stored each parameter needs a type.
export const main = (): void => {
  const f = (x) => x + 1
  console.log(f(2))
};
