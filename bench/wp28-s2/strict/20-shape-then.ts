// biome-ignore-all lint/suspicious/useAwait: an `async` function with no wait is the shape measured
// Shape: a chained `.then` on an `async` call.
const next = async (x: i32): Promise<i32> => x + 1

export const main = async (): Promise<i32> => {
  const answer = await next(1).then((y: i32): i32 => y * 2)
  console.log(answer)
  return 0
}
