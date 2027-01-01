// biome-ignore-all lint/suspicious/useAwait: an `async` function with no wait is the shape measured
// Shape: the await stands inside a larger expression, not at the top of its
// statement.
const next = async (x: i32): Promise<i32> => x + 1

export const main = async (): Promise<i32> => {
  const answer = (await next(1)) + (await next(2))
  console.log(answer)
  return 0
}
