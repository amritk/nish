import { awaitAll, cancelled, sleep } from "nish:async"

export type Answer = Result<string, string>

export const say = (r: Answer): string => (r.isOk() ? `ok ${r.value}` : `err ${r.error}`)

/** Waits `ms`, then answers: `Err` when the wait was cancelled. */
export async function waits(name: string, ms: i32): Promise<Answer> {
  const before = cancelled()
  const slept = await sleep(ms)
  return slept ? Ok(name) : Err(`${name} cancelled, ${before ? "before" : "after"} it started`)
}

/** Errs after `ms`. */
export async function fails(ms: i32): Promise<Answer> {
  await sleep(ms)
  return Err("refused")
}

/** Errs in its first stretch, before the wait it has. */
export async function failsAtOnce(now: boolean): Promise<Answer> {
  if (now) {
    return Err("refused at once")
  }
  await sleep(1)
  return Ok("waited")
}

/** Never waits, so the join calls it plainly. */
export async function neverWaits(good: boolean): Promise<Answer> {
  return good ? Ok("no wait") : Err("refused without a wait")
}

/** Never waits, and answers what it reads; `argument` was read outside the lane. */
export async function peeks(argument: boolean): Promise<Answer> {
  return Ok(`lane ${cancelled()}, argument ${argument}`)
}

/** Whether its wait ran out, and whether it reads as cancelled after it. */
async function nap(ms: i32): Promise<string> {
  const slept = await sleep(ms)
  return `${slept ? "slept" : "woken"}, cancelled() ${cancelled()}`
}

/** A lane that joins two calls answering no `Result`: a plain join, in this lane. */
export async function nested(ms: i32): Promise<Answer> {
  const [a, b] = await awaitAll(nap(ms), nap(ms))
  return cancelled() ? Err(`${a}; ${b}`) : Ok(`${a}; ${b}`)
}
