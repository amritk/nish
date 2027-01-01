// biome-ignore-all lint/suspicious/useAwait: an `async` function with no wait is the shape measured
// Class contagion: every await is a direct call to another `async` function of
// the program. `outer` and `middle` are coloured only because `inner` is.
const inner = async (x: i32): Promise<i32> => x + 1

const middle = async (x: i32): Promise<i32> => {
  const y = await inner(x)
  return y * 2
}

const outer = async (x: i32): Promise<i32> => {
  const y = await middle(x)
  return y + 1
}

export const main = async (): Promise<i32> => {
  const answer = await outer(1)
  console.log(answer)
  return 0
}
