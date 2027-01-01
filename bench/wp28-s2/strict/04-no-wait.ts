// biome-ignore-all lint/suspicious/useAwait: an `async` function with no wait is the shape measured
// Class no-wait: `async` with no await at all.
const label = async (x: i32): Promise<i32> => x + 1

export const main = async (): Promise<i32> => {
  const answer = await label(1)
  console.log(answer)
  return 0
}
