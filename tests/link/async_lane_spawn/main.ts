// WP103 S4: a task that waits, spawned inside a lane, belongs to no lane, even
// when that lane is already cancelled. `late` is spawned by a call its sibling's
// `Err` has just woken: its sleep runs its time out and `cancelled()` is false
// in it. `early`, spawned before the cancel, sleeps on through it, and the call
// that spawned it is still in its own lane, or its wait would last a minute. A
// spawned call that never waits is not a task: it runs in the caller's lane, as
// a plain call does, and reads as cancelled there.
import { awaitAll, cancelled, sleep, spawn } from "nish:async"

import { fails } from "./lib"

async function child(name: string, ms: i32): Promise<void> {
  const before = cancelled()
  const slept = await sleep(ms)
  console.log(`${name}: slept ${slept}, cancelled() ${before} then ${cancelled()}`)
}

async function neverWaits(): Promise<void> {
  console.log(`never waits: cancelled() ${cancelled()}`)
}

async function spawns(): Promise<Result<i32, string>> {
  spawn(child("early", 100))
  const slept = await sleep(60000)
  spawn(child("late", 400))
  spawn(neverWaits())
  return slept ? Ok(1) : Err("spawner cancelled")
}

async function joins(): Promise<void> {
  const [a, b] = await awaitAll(spawns(), fails())
  console.log(`join: ${a.isErr() ? a.error : "ok"}, ${b.isErr() ? b.error : "ok"}`)
}

export async function main(): Promise<i32> {
  await joins()
  const slept = await sleep(1000)
  console.log(`main: slept ${slept}`)
  return 0
}
