// WP51 stage 3 (NL2874): a lifted arrow is a top-level function, and with
// no function type written where it is stored its result needs a type.
export const main = (): void => {
  const f = (x: i32) => {
    return x + 1
  }
  console.log(f(2))
};
