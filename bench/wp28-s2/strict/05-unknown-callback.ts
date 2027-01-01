// biome-ignore-all lint/suspicious/useAwait: an `async` function with no wait is the shape measured
// Class unknown, its commonest decidable form: the await is on a function
// value the function was handed, so what it waits on is the caller's choice.
const one = async (): Promise<i32> => 1

const run = async (task: () => Promise<i32>): Promise<i32> => {
  const answer = await task()
  return answer
}

export const main = async (): Promise<i32> => {
  const answer = await run(one)
  console.log(answer)
  return 0
}
