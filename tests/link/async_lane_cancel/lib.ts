import { awaitAll, cancelled, readableWithin, sleep, WaitOutcome } from "nish:async"
import { NET_UNIX_STREAM, unixSocketPair } from "nish:net"

export type Answer = Result<string, string>

export const say = (r: Answer): string => (r.isOk() ? `ok ${r.value}` : `err ${r.error}`)

/** Waits `ms`, then answers: `Err` when the wait was cancelled. */
export const waits = async (name: string, ms: i32): Promise<Answer> => {
  const before = cancelled()
  const slept = await sleep(ms)
  return slept ? Ok(name) : Err(`${name} cancelled, ${before ? "before" : "after"} it started`)
};

/** Sleeps until it is cancelled, then waits for a socket nobody writes to. */
export const reads = async (): Promise<Answer> => {
  const fds: i32[] = [0, 0]
  if (unixSocketPair(NET_UNIX_STREAM, fds) < 0) {
    return Err("no socket pair")
  }
  const slept = await sleep(60000)
  const why = await readableWithin(fds[0], 100)
  return Ok(`slept ${slept}, the read ${why === WaitOutcome.Cancelled ? "cancelled" : "not cancelled"}`)
};

/** Errs after `ms`. */
export const fails = async (ms: i32): Promise<Answer> => {
  await sleep(ms)
  return Err("refused")
};

/** Errs in its first stretch, before the wait it has. */
export const failsAtOnce = async (now: boolean): Promise<Answer> => {
  if (now) {
    return Err("refused at once")
  }
  await sleep(1)
  return Ok("waited")
};

/** Never waits, so the join calls it plainly. */
export const neverWaits = async (good: boolean): Promise<Answer> => {
  return good ? Ok("no wait") : Err("refused without a wait")
};

/** Never waits, and answers what it reads; `argument` was read outside the lane. */
export const peeks = async (argument: boolean): Promise<Answer> => {
  return Ok(`lane ${cancelled()}, argument ${argument}`)
};

/** Whether its wait ran out, and whether it reads as cancelled after it. */
const nap = async (ms: i32): Promise<string> => {
  const slept = await sleep(ms)
  return `${slept ? "slept" : "woken"}, cancelled() ${cancelled()}`
};

/** A lane that joins two calls answering no `Result`: a plain join, in this lane. */
export const nested = async (ms: i32): Promise<Answer> => {
  const [a, b] = await awaitAll(nap(ms), nap(ms))
  return cancelled() ? Err(`${a}; ${b}`) : Ok(`${a}; ${b}`)
};
