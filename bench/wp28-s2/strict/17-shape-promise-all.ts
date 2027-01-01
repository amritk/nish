// biome-ignore-all lint/suspicious/useAwait: an `async` function with no wait is the shape measured
// Shape: calls gathered by `Promise.all`.
const next = async (x: i32): Promise<i32> => x + 1

export const main = async (): Promise<i32> => {
  const both = await Promise.all([next(1), next(2)])
  console.log(both[0] + both[1])
  return 0
}
