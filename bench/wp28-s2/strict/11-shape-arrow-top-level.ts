// biome-ignore-all lint/suspicious/useAwait: an `async` function with no wait is the shape measured
// Shape: a top-level `async` arrow function bound to a const.
const next = async (x: i32): Promise<i32> => x + 1

export const main = async (): Promise<i32> => {
  const answer = await next(1)
  console.log(answer)
  return 0
}
