// Tasks interleave on one thread, so a scope's exit in one would free the
// builders another made after it opened.
import { sleep, spawn } from "nish:async"
import { builder } from "nish:string"

const work = async (ms: i32): Promise<void> => {
  const b = builder()
  b.append("a")
  await sleep(ms)
  console.log(b.toString())
}

export const main = async (): Promise<i32> => {
  spawn(work(5))
  await sleep(10)
  return 0
}
