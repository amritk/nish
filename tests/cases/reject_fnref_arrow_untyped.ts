// WP51 stage 3: a lifted arrow is a top-level function, so each parameter
// needs a type. Stored in a local with no function type written, an
// unannotated parameter has none to take.
export const main = (): void => {
  const f = (x) => 1
  console.log(f(2))
};
