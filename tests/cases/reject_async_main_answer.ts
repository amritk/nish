// WP49: an async `main` is the program's entry, so its answer is the exit code
// as a plain `main`'s is: `Promise<void>` or `Promise<i32>`, never a string.
const name = async (): Promise<string> => {
  return "nish"
};

export const main = async (): Promise<string> => {
  const n = await name()
  return n
};
