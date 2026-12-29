// WP103 S5: the calls of `raceAll` interleave as `awaitAll`'s do.
import { raceAll, sleep } from "nish:async"
import { builder } from "nish:string"

const work = async (ms: i32): Promise<i32> => {
  const b = builder()
  b.append("a")
  await sleep(ms)
  return b.length
}

export const main = async (): Promise<i32> => {
  const [i, p, q] = await raceAll(work(5), work(1))
  return i + p + q
}
