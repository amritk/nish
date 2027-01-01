// WP103 S4: in an `awaitAll` whose every call answers a `Result`, the first
// `Err` cancels the other lanes, whatever they are doing, and nothing outside
// the join. Each part below prints what every lane answered. A wait that is
// not cancelled lasts a minute, so a cancel that does not arrive times out.
import { awaitAll, cancelAfter, cancelled, sleep, spawn, taskId } from "nish:async"

import { Answer, fails, failsAtOnce, neverWaits, nested, peeks, reads, say, waits } from "./lib"

/** A lane's own lanes are cancelled with it; the caller is not. */
const reach = async (): Promise<void> => {
  const [inner, bad] = await awaitAll(nested(60000), fails(1))
  console.log(`nested: ${say(inner)}`)
  console.log(`        ${say(bad)}`)
  const slept = await sleep(1)
  console.log(`caller: cancelled() ${cancelled()}, sleeps ${slept}`)
};

/** A wait on a descriptor made after the cancel answers at once too. */
const waitsAgain = async (): Promise<void> => {
  const [a, b] = await awaitAll(reads(), fails(1))
  console.log(`waits again: ${say(a)}, ${say(b)}`)
};

/** One join of `Result`s in a lane of a plain join: its cancel stays inside. */
const failing = async (): Promise<i32> => {
  const [a, b] = await awaitAll(waits("left", 60000), fails(1))
  console.log(`failing join: ${say(a)}, ${say(b)}, then cancelled() ${cancelled()}`)
  return 1
};

/** Its sibling, whose waits are pending while `failing` cancels. */
const passing = async (): Promise<i32> => {
  const [a, b] = await awaitAll(waits("a", 200), waits("b", 200))
  console.log(`sibling join: ${say(a)}, ${say(b)}, then cancelled() ${cancelled()}`)
  return 1
};

/** An `Err` from a call's first stretch reaches the lanes on both sides. */
const atOnce = async (): Promise<void> => {
  const [a, b, c] = await awaitAll(waits("before", 60000), failsAtOnce(true), waits("after", 60000))
  console.log(`first stretch: ${say(a)}; ${say(b)}; ${say(c)}`)
};

/** So does one from a call that never waits, which starts no lane function. */
const withoutAWait = async (): Promise<void> => {
  const [a, b, c] = await awaitAll(waits("before", 60000), neverWaits(false), waits("after", 60000))
  console.log(`no wait: ${say(a)}; ${say(b)}; ${say(c)}`)
};

/** A call that never waits still reads its own lane, cancelled before it starts. */
const readsItsLane = async (): Promise<void> => {
  const [a, b] = await awaitAll(neverWaits(false), peeks(cancelled()))
  console.log(`reads its lane: ${say(a)}; ${say(b)}; caller cancelled() ${cancelled()}`)
};

/** An answer already given is kept, and `Ok` cancels nothing. */
const kept = async (): Promise<void> => {
  const [a, b, c] = await awaitAll(neverWaits(true), waits("quick", 1), fails(200))
  console.log(`kept: ${say(a)}; ${say(b)}; ${say(c)}`)
  const [d, e] = await awaitAll(neverWaits(true), waits("slow", 5))
  console.log(`all ok: ${say(d)}; ${say(e)}`)
};

/** The caller's own deadline still reaches every lane of both joins. */
const deadline = async (): Promise<void> => {
  cancelAfter(taskId(), 5)
  const [a, b] = await awaitAll(waits("one", 60000), nested(60000))
  console.log(`deadline: ${say(a)}`)
  console.log(`          ${say(b)}`)
  console.log(`          caller cancelled() ${cancelled()}`)
};

/** The first `Err` of a lane inside a lane cancels only its own join. */
const inside = async (): Promise<Answer> => {
  const [a, b] = await awaitAll(waits("inner", 60000), fails(1))
  return Ok(`[${say(a)}, ${say(b)}, cancelled() ${cancelled()}]`)
};

const innerJoin = async (): Promise<void> => {
  const [a, b] = await awaitAll(inside(), waits("outer", 10))
  console.log(`inner join: ${say(a)}; ${say(b)}`)
};

export const main = async (): Promise<i32> => {
  await reach()
  await waitsAgain()
  const [bad, good] = await awaitAll(failing(), passing())
  console.log(`both joins ended: ${bad + good}`)
  await atOnce()
  await withoutAWait()
  await readsItsLane()
  await kept()
  await innerJoin()
  spawn(deadline())
  const slept = await sleep(1000)
  console.log(`main: sleeps ${slept}`)
  return 0
};
