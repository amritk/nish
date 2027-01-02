// biome-ignore-all lint/suspicious/useAwait: an `async` function with no wait is the shape measured
// Shape: the await is on a value that holds a promise, not on a call.
const next = async (x: i32): Promise<i32> => x + 1

export const main = async (): Promise<i32> => {
  const pending = next(1)
  const answer = await pending
  console.log(answer)
  return 0
}
