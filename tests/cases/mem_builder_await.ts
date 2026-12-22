// A builder outlives an `await` in the function that made it: nothing else runs
// between the two halves that could free what it made, because no task and no
// `awaitAll` lane may make a builder. Each call's builder is freed on its way
// out, so the loop holds one at a time.
import { sleep } from "nish:async"
import { builder } from "nish:string"

const word = async (i: i32): Promise<string> => {
  await sleep(1)
  return `word ${i}`
}

const pageOf = async (n: i32): Promise<i32> => {
  const page = builder()
  for (let i = 0; i < n; i++) {
    const text = await word(i)
    page.append(`${text};`)
  }
  return page.length
}

export const main = async (): Promise<i32> => {
  const all = builder()
  for (let i = 1; i < 4; i++) {
    const size = await pageOf(i)
    all.append(`${size} `)
  }
  console.log(all.toString())
  return 0
}
