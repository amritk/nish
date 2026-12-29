import { raceAll, sleep } from "nish:async"

const answer = async (ms: i32): Promise<i32> => {
  const slept = await sleep(ms)
  return slept ? 42 : -1
}

const expires = async (ms: i32): Promise<boolean> => await sleep(ms)

export const main = async (): Promise<i32> => {
  const [first, value, expired] = await raceAll(answer(60000), expires(1))
  console.log(`${first} ${value} ${expired}`)
  return 0
}
