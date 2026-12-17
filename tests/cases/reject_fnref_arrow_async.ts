// WP51 stage 3: a lifted arrow becomes a reference, and a reference cannot
// hold an async function, whose call is a promise.
export const main = (): void => {
  const f = async (x: i32): Promise<i32> => x + 1
  console.log(1)
};
