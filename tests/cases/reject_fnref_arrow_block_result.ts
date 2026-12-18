// WP51 stage 3: an arrow whose body is a block and whose return type is not
// written has no result type to lift it with unless the place it is stored
// in writes a function type.
export const main = (): void => {
  const f = (x: i32) => {
    return x + 1
  }
  console.log(f(2))
};
