import { awaitAll, sleep } from "nish:async"

const load = async (ms: i32): Promise<Result<i32, string>> => {
  const slept = await sleep(ms)
  return slept ? Ok(ms) : Err("cancelled")
}

const fail = async (): Promise<Result<i32, string>> => {
  await sleep(1)
  return Err("refused")
}

export const main = async (): Promise<i32> => {
  const [a, b] = await awaitAll(load(60000), fail())
  if (a.isErr()) {
    console.log(a.error)
  }
  if (b.isErr()) {
    console.log(b.error)
  }
  return 0
}
