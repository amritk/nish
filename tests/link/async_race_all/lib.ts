import { cancelled, raceAll, sleep } from "nish:async"

/** Waits `ms`, then answers its name, and what became of the wait. */
export async function waits(name: string, ms: i32): Promise<string> {
  const before = cancelled()
  const slept = await sleep(ms)
  return slept ? name : `${name} cancelled ${before ? "before" : "after"} it started`
}

/** Never waits: the race calls it plainly. It reads the lane it runs in. */
export async function neverWaits(argument: boolean): Promise<string> {
  return `lane ${cancelled()}, argument ${argument}`
}

/** Has a wait, and ends before it. */
export async function endsAtOnce(now: boolean): Promise<string> {
  if (now) {
    return "at once"
  }
  await sleep(1)
  return "waited"
}

/** Errs after `ms`. */
export async function fails(ms: i32): Promise<Result<i32, string>> {
  await sleep(ms)
  return Err("refused")
}

/** The other side of a timeout: answers whether `ms` passed. */
export async function expires(ms: i32): Promise<boolean> {
  return await sleep(ms)
}

/** Spins for `ms` without giving the thread up, then waits a minute. */
export async function spins(ms: i32): Promise<i32> {
  const end = toF64(monotonicNanos()) + toF64(ms) * toF64(1000000)
  let turns = 0
  while (toF64(monotonicNanos()) < end) {
    turns = (turns + 1) & 1023
  }
  const slept = await sleep(60000)
  return slept ? turns : -1
}

/** Answers `value` once `ms` have passed, or once it is cancelled. */
export async function late<T>(value: T, ms: i32): Promise<T> {
  await sleep(ms)
  return value
}

/** A race of two calls at one type, inside a generic function. */
export async function eitherOf<T>(a: T, b: T, first: i32, second: i32): Promise<string> {
  const [i, x, y] = await raceAll(late(a, first), late(b, second))
  return `${i} of ${x} and ${y}`
}
