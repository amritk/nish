// WP103 S4: `cancelAfter` is the task's, not the lane's. `arms` sets the
// caller's deadline from inside a lane, and that lane is then cancelled. The
// deadline must neither fire with the lane's waits, which would cancel the
// whole task at once, nor be lost with them: the caller sleeps on, and is
// cancelled when its time comes.
import { awaitAll, cancelAfter, cancelled, sleep, spawn, taskId } from "nish:async"

import { fails } from "./lib"

async function arms(): Promise<Result<i32, string>> {
  cancelAfter(taskId(), 60)
  const slept = await sleep(60000)
  return slept ? Ok(1) : Err("lane cancelled")
}

async function caller(): Promise<void> {
  const [a, b] = await awaitAll(arms(), fails())
  console.log(`join: ${a.isErr() ? a.error : "ok"}, ${b.isErr() ? b.error : "ok"}`)
  const short = await sleep(5)
  console.log(`after the join: cancelled() ${cancelled()}, sleeps ${short}`)
  const long = await sleep(60000)
  console.log(`at the deadline: sleeps ${long}, cancelled() ${cancelled()}`)
}

export async function main(): Promise<i32> {
  spawn(caller())
  const slept = await sleep(150)
  console.log(`main: sleeps ${slept}`)
  return 0
}
