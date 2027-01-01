// biome-ignore-all lint/suspicious/useAwait: an `async` function with no wait is the shape measured
// Shape: `return await f()`, the commonest spelling of a forwarded call.
const next = async (x: i32): Promise<i32> => x + 1

const forward = async (x: i32): Promise<i32> => await next(x)

export const main = async (): Promise<i32> => {
  const answer = await forward(1)
  console.log(answer)
  return 0
}
