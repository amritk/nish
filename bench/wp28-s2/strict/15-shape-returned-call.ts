// biome-ignore-all lint/suspicious/useAwait: an `async` function with no wait is the shape measured
// Shape: a call to an `async` function is returned without an await.
const next = async (x: i32): Promise<i32> => x + 1

const forward = async (x: i32): Promise<i32> => next(x)

export const main = async (): Promise<i32> => {
  const answer = await forward(1)
  console.log(answer)
  return 0
}
