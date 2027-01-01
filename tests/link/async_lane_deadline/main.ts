// WP103 S4: `cancelAfter` is the task's, not the lane's. `arms` sets the
// caller's deadline from inside a lane, and that lane is then cancelled. The
// deadline must neither fire with the lane's waits, which would cancel the
// whole task at once, nor be lost with them: the caller sleeps on, and is
// cancelled when its time comes. The first sleep parks the task, so that the
// deadline takes a place in the wait table, which the lane's cancel reads.
import { awaitAll, cancelAfter, cancelled, sleep, spawn, taskId } from "nish:async"

import { fails } from "./lib"

const arms = async (): Promise<Result<i32, string>> => {
  cancelAfter(taskId(), 300)
  const slept = await sleep(60000)
  return slept ? Ok(1) : Err("lane cancelled")
};

const caller = async (): Promise<void> => {
  await sleep(1)
  const [a, b] = await awaitAll(arms(), fails())
  console.log(`join: ${a.isErr() ? a.error : "ok"}, ${b.isErr() ? b.error : "ok"}`)
  const short = await sleep(5)
  console.log(`after the join: cancelled() ${cancelled()}, sleeps ${short}`)
  const long = await sleep(60000)
  console.log(`at the deadline: sleeps ${long}, cancelled() ${cancelled()}`)
};

export const main = async (): Promise<i32> => {
  spawn(caller())
  const slept = await sleep(1000)
  console.log(`main: sleeps ${slept}`)
  return 0
};
