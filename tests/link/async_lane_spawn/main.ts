// WP103 S4: a task spawned inside a lane runs its first stretch at once, while
// that lane is running, and belongs to no lane. `child` is parked when the join
// cancels the lane that spawned it, sleeps its time out, and waits again after
// the join, its record and its caller's frame are gone. If it had taken the
// lane with it, its first sleep would answer false, and its second would read a
// record in a frame that was freed.
import { awaitAll, cancelled, sleep, spawn } from "nish:async"

import { fails } from "./lib"

async function child(): Promise<void> {
  const first = await sleep(30)
  const second = await sleep(30)
  console.log(`child: slept ${first} and ${second}, cancelled() ${cancelled()}`)
}

/** Spawns, then waits in its own lane, which the spawn must have given back. */
async function spawns(): Promise<Result<i32, string>> {
  spawn(child())
  const slept = await sleep(60000)
  return slept ? Ok(1) : Err("spawner cancelled")
}

/** A task of its own, so the frame holding the join's records is freed. */
async function joins(): Promise<void> {
  const [a, b] = await awaitAll(spawns(), fails())
  console.log(`join: ${a.isErr() ? a.error : "ok"}, ${b.isErr() ? b.error : "ok"}`)
}

export async function main(): Promise<i32> {
  spawn(joins())
  await sleep(10)
  // Takes the freed frame's node, so a read of the old record finds this.
  spawn(joins())
  const slept = await sleep(120)
  console.log(`main: slept ${slept}`)
  return 0
}
