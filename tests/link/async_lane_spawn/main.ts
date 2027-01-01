// WP103 S4: a task that waits, spawned inside a lane, belongs to no lane, even
// when that lane is already cancelled. `late` is spawned by a call its sibling's
// `Err` has just woken: its sleep runs its time out and `cancelled()` is false
// in it. `early`, spawned before the cancel, sleeps on through it, and the call
// that spawned it is still in its own lane, or its wait would last a minute. A
// spawned function with no `await` in it is not a task: it runs in the caller's
// lane, as a plain call does, and reads as cancelled there. One that holds an
// `await` it does not reach is a task, and is not cancelled.
import { awaitAll, cancelled, sleep, spawn } from "nish:async"

import { fails } from "./lib"

const child = async (name: string, ms: i32): Promise<void> => {
  const before = cancelled()
  const slept = await sleep(ms)
  console.log(`${name}: slept ${slept}, cancelled() ${before} then ${cancelled()}`)
};

const hasNoAwait = async (): Promise<void> => {
  console.log(`no await: cancelled() ${cancelled()}`)
};

const returnsFirst = async (early: boolean): Promise<void> => {
  if (early) {
    console.log(`returns before its await: cancelled() ${cancelled()}`)
    return
  }
  await sleep(1)
};

const spawns = async (): Promise<Result<i32, string>> => {
  spawn(child("early", 100))
  const slept = await sleep(60000)
  spawn(child("late", 400))
  spawn(hasNoAwait())
  spawn(returnsFirst(true))
  return slept ? Ok(1) : Err("spawner cancelled")
};

const joins = async (): Promise<void> => {
  const [a, b] = await awaitAll(spawns(), fails())
  console.log(`join: ${a.isErr() ? a.error : "ok"}, ${b.isErr() ? b.error : "ok"}`)
};

export const main = async (): Promise<i32> => {
  await joins()
  const slept = await sleep(1000)
  console.log(`main: slept ${slept}`)
  return 0
};
