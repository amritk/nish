// WP103 S5: `raceAll` answers the position of the first call to end, cancels
// the others and binds every answer once all have ended. Each part below
// prints the position and what every call answered. A wait that is not
// cancelled lasts a minute, so a cancel that does not arrive times out.
import { awaitAll, cancel, cancelled, raceAll, sleep, spawn, taskId } from "nish:async"

import { eitherOf, endsAtOnce, expires, fails, late, neverWaits, spins, waits } from "./lib"

/** The winner is neither the first nor the last, and the caller is not cancelled. */
const middle = async (): Promise<void> => {
  const [i, a, b, c] = await raceAll(waits("a", 60000), waits("b", 1), waits("c", 60000))
  console.log(`middle: ${i}; ${a}; ${b}; ${c}`)
  const slept = await sleep(1)
  console.log(`caller: cancelled() ${cancelled()}, sleeps ${slept}`)
};

/** A call that ends without waiting wins before a later one starts, which still starts. */
const withoutAWait = async (): Promise<void> => {
  const [i, a, b] = await raceAll(endsAtOnce(true), waits("b", 60000))
  console.log(`first stretch: ${i}; ${a}; ${b}`)
  const [j, c, d] = await raceAll(neverWaits(cancelled()), waits("d", 60000))
  console.log(`no wait: ${j}; ${c}; ${d}`)
  const [k, e, f] = await raceAll(endsAtOnce(true), neverWaits(cancelled()))
  console.log(`later one never waits: ${k}; ${e}; ${f}`)
  const [l, g, h] = await raceAll(neverWaits(false), neverWaits(false))
  console.log(`neither waits: ${l}; ${g}; ${h}`)
  const [m, n, o] = await raceAll(waits("n", 60000), endsAtOnce(true))
  console.log(`later one ends at once: ${m}; ${n}; ${o}`)
};

/**
 * Two calls that end in the same poll: the lower position wins. The second
 * call's timer is the shorter one, and both have passed by the time the third
 * call stops spinning, so a race won by the timer that fired first says 1.
 */
const tie = async (): Promise<void> => {
  const [i, a, b, c] = await raceAll(waits("a", 2), waits("b", 1), spins(20))
  console.log(`tie: ${i}; ${a}; ${b}; ${c}`)
};

/** Cancels `task` once it is parked. */
const cancels = async (task: i64): Promise<void> => {
  await sleep(1)
  cancel(task)
};

/** A cancel of the whole task ends both waiting calls in one poll: the lower position wins. */
const cancelledTask = async (): Promise<void> => {
  spawn(cancels(taskId()))
  const [i, a, b] = await raceAll(waits("a", 60000), waits("b", 60000))
  console.log(`cancelled task: ${i}; ${a}; ${b}; cancelled() ${cancelled()}`)
  const [j, c, d] = await raceAll(waits("c", 60000), waits("d", 60000))
  console.log(`already cancelled: ${j}; ${c}; ${d}`)
};

/** A race against a sleep is a timeout. */
const timeout = async (): Promise<void> => {
  const [i, answer, expired] = await raceAll(waits("answer", 60000), expires(5))
  console.log(`timeout: ${i === 1 ? "timed out" : "answered"}; ${answer}; ${expired}`)
  const [j, soon, over] = await raceAll(waits("answer", 1), expires(60000))
  console.log(`in time: ${j === 1 ? "timed out" : "answered"}; ${soon}; ${over}`)
};

/** Ending first is what wins, whatever the answer: an `Err` does. */
const failure = async (): Promise<void> => {
  const [i, a, b] = await raceAll(fails(1), waits("b", 60000))
  console.log(`failure: ${i}; ${a.isErr() ? a.error : "ok"}; ${b}`)
};

const parse = (text: string): Result<i32, string> => (text === "1" ? Ok(1) : Err("not one"))

/**
 * `orReturn()` is kept in the first call's arguments, which run before any call
 * starts: `"2"` returns from here with neither call made.
 */
const firstArgument = async (text: string): Promise<Result<string, string>> => {
  const [i, a, b] = await raceAll(late(parse(text).orReturn(), 60000), late(2, 1))
  return Ok(`${i}; ${a}; ${b}`)
};

/** Each turn of a loop is a race of its own, with a winner of its own. */
const loops = async (): Promise<void> => {
  for (let turn = 0; turn < 3; turn++) {
    const [i, a, b] = await raceAll(late(10, turn === 1 ? 60000 : 1), late(20, turn === 1 ? 1 : 60000))
    console.log(`turn ${turn}: ${i}; ${a}; ${b}`)
  }
};

/** A race inside a call that loses is cancelled with it, and its own first call wins. */
const nested = async (): Promise<void> => {
  const [i, a, b] = await raceAll(eitherOf("x", "y", 60000, 60000), waits("outer", 1))
  console.log(`nested: ${i}; ${a}; ${b}`)
};

/** A race that ends inside one call of a join leaves the other call alone. */
const sibling = async (): Promise<void> => {
  const [a, b] = await awaitAll(eitherOf(1, 2, 60000, 1), waits("sibling", 10))
  console.log(`sibling: ${a}; ${b}`)
};

/** Eight calls, the most a race takes; the last one wins. */
const eight = async (): Promise<void> => {
  const [i, a, b, c, d, e, f, g, h] = await raceAll(
    late(toI32(1), 60000),
    late(toI64(2), 60000),
    late(toF64(1) / toF64(2), 60000),
    late(true, 60000),
    late("five", 60000),
    late(6, 60000),
    fails(60000),
    late(8, 1)
  )
  console.log(`eight: ${i}; ${a} ${b} ${c} ${d} ${e} ${f} ${g.isErr() ? g.error : "ok"} ${h}`)
};

export const main = async (): Promise<i32> => {
  await middle()
  await withoutAWait()
  await tie()
  await timeout()
  await failure()
  const kept = await firstArgument("1")
  const left = await firstArgument("2")
  console.log(`first argument: ${kept.unwrapOr("returned")}, then ${left.isErr() ? left.error : "raced"}`)
  await loops()
  await nested()
  await sibling()
  await eight()
  const numbers = await eitherOf(toF64(3) / toF64(2), toF64(5) / toF64(2), 60000, 1)
  const texts = await eitherOf("p", "q", 1, 60000)
  console.log(`generic: ${numbers}; ${texts}`)
  spawn(cancelledTask())
  const slept = await sleep(200)
  console.log(`main: sleeps ${slept}`)
  return 0
};
