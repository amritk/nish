// biome-ignore-all lint/suspicious/useAwait: an `async` function with no wait is the shape measured
// Class mixed: one await on the outside, one on a program function.
import { sleep } from "nish:async"

const double = async (x: i32): Promise<i32> => x * 2

const paced = async (x: i32): Promise<i32> => {
  await sleep(1)
  const y = await double(x)
  return y
}

export const main = async (): Promise<i32> => {
  const answer = await paced(2)
  console.log(answer)
  return 0
}
