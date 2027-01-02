// The exports of `napi_async_export`: `async` functions that really wait, which
// an addon build gives a plain C entry that runs them to their end (WP97 S15).
// `main.ts` awaits them from Nish, and `tests/suite/cli.js` builds this file
// into an addon and calls each from Node as `<name>` and as `<name>Async`.
import { awaitAll, readable, sleep, spawn } from "nish:async"
import { NET_UNIX_STREAM, netClose, netRead, netWrite, unixSocketPair } from "nish:net"

/** Bytes both ways across a wait, the argument itself as the answer. */
export const later = async (input: u8[]): Promise<u8[]> => {
  await sleep(1)
  return input
}

/** No answer at all, only the time it takes. */
export const rest = async (ms: i32): Promise<void> => {
  await sleep(ms)
}

/** A number that stays apart from every other call's while they wait together. */
export const tagged = async (n: f64, ms: i32): Promise<f64> => {
  let sum: f64 = 0
  for (let i = 0; i < 4; i++) {
    await sleep(ms)
    sum = sum + n
  }
  return sum
}

/** A string built before, between and after the waits, so a mix-up of two calls' memory shows in it. */
export const trail = async (name: string, ms: i32): Promise<string> => {
  const parts: string[] = []
  for (let i = 0; i < 3; i++) {
    parts.push(`${name}${i}`)
    await sleep(ms)
  }
  parts.push("end")
  return parts.join(" ")
}

/** Both arms of a `Result`, each after a wait. */
export const half = async (n: i32): Promise<Result<i32, string>> => {
  await sleep(1)
  if (n % 2 !== 0) {
    return Err(`${n} is odd`)
  }
  return Ok(n / 2)
}

/** `async`, and never waits. */
export const quick = async (n: f64): Promise<f64> => n + 1

const mark = async (into: u8[], at: i32, ms: i32): Promise<void> => {
  await sleep(ms)
  if (at >= 0 && at < into.length) {
    into[at] = 7
  }
}

/** Spawns tasks and waits for none: the answer holds what they wrote, so they ended first. */
export const drained = async (ms: i32): Promise<u8[]> => {
  const into: u8[] = [0, 0, 0]
  spawn(mark(into, 0, ms))
  spawn(mark(into, 1, 0))
  spawn(mark(into, 2, 1))
  return into
}

/** Awaits an export that spawns, from inside a task: only the addon's entry drains. */
export const nested = async (ms: i32): Promise<u8[]> => {
  const into = await drained(ms)
  const copy: u8[] = [1]
  for (const x of into) {
    copy.push(x)
  }
  return copy
}

/** Two lanes at once, so the tables hold more than one waiting task. */
export const both = async (ms: i32): Promise<f64> => {
  const [a, b] = await awaitAll(tagged(1, ms), tagged(10, ms))
  return a + b
}

/** So many tasks at once that they fill several of the executor's blocks: how many of them ran. */
export const crowd = async (count: i32): Promise<f64> => {
  const into: u8[] = []
  for (let i = 0; i < count; i++) {
    into.push(0)
  }
  for (let i = 0; i < count; i++) {
    spawn(mark(into, i, 1))
  }
  await sleep(20)
  let ran: f64 = 0
  for (const x of into) {
    ran = ran + (x === 7 ? 1 : 0)
  }
  return ran
}

const put = async (fd: i32, byte: u8, ms: i32): Promise<void> => {
  await sleep(ms)
  const one: u8[] = [byte]
  netWrite(fd, one, 0, 1)
  netClose(fd)
}

/** Waits on a socket with the kernel's poller and not a timer: what a spawned task wrote to the other end. */
export const received = async (byte: u8, ms: i32): Promise<i32> => {
  const fds: i32[] = [0, 0]
  if (unixSocketPair(NET_UNIX_STREAM, fds) < 0 || fds.length < 2) {
    return -1
  }
  const near = fds[0]
  spawn(put(fds[1], byte, ms))
  const ready = await readable(near)
  const got: u8[] = [0]
  const n = netRead(near, got, 0, 1)
  netClose(near)
  return ready && n === 1 && got.length > 0 ? toI32(got[0]) : -2
}
