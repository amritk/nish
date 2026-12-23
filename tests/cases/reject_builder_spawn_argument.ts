// A builder handed to a task outlives the call that made it.
import { sleep, spawn } from "nish:async"
import { Builder, builder } from "nish:string"

const work = async (b: Builder, ms: i32): Promise<void> => {
  await sleep(ms)
  b.append("a")
}

export const main = async (): Promise<i32> => {
  const b = builder()
  spawn(work(b, 5))
  await sleep(10)
  return b.length
}
