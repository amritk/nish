// The lanes of `awaitAll` interleave as spawned tasks do.
import { awaitAll, sleep } from "nish:async"
import { builder } from "nish:string"

const work = async (ms: i32): Promise<i32> => {
  const b = builder()
  b.append("a")
  await sleep(ms)
  return b.length
}

export const main = async (): Promise<i32> => {
  const [p, q] = await awaitAll(work(5), work(1))
  return p + q
}
