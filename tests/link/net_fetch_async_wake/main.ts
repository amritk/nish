// Many tasks wait for their own frames on one shared socket, and whichever task reads the socket wakes the
// rest: the wake a pooled HTTP/2 connection of `std/net/fetch.ts` needs, on `nish:async` as it is.
//
// One task at a time holds the reader's role and waits on the shared socket. The others wait on one socket
// pair. A reader that leaves, for any reason, puts the role down and writes one byte to the pair; a woken
// task looks for its answer and otherwise takes the role if it is free. The byte is read back once every
// task that was waiting when it was written has run, so a level-triggered wait cannot miss it.
//
// Each trial ends the first reader another way. The last one leaves out the byte, and must strand the rest.
import { awaitAll, cancel, readableWithin, sleep, spawn, taskId, WaitOutcome } from "nish:async"
import { NET_UNIX_STREAM, netClose, netRead, netWrite, unixSocketPair } from "nish:net"
import { park, ring, TASKS, Wire } from "./wake.ts"

/** How long a task waits before it gives up. */
const PATIENCE_MS: i32 = 5000

const FIRST_FINISHES: i32 = 0
const FIRST_CANCELLED: i32 = 1
const FIRST_TIMES_OUT: i32 = 2
const HALF_CANCELLED: i32 = 3
const CANCELLED_WHILE_RINGING: i32 = 4
const LANES_CANCELLED: i32 = 5
const NO_HAND_OFF: i32 = 6

/** Waits until task `me` has its frame, reading the socket for everyone while nobody else does. */
const waiter = async (w: Wire, me: i32, ms: i32): Promise<boolean> => {
  w.ids[me] = taskId()
  while (w.got[me] === 0) {
    w.passes += 1
    let ok: boolean = true
    if (w.reading) {
      ok = await park(w, ms)
    } else {
      w.reading = true
      const outcome: WaitOutcome = await readableWithin(w.near, ms)
      ok = outcome === WaitOutcome.Ready
      if (ok && netRead(w.near, w.scratch, 0, 2) === 2) {
        w.got[toI32(w.scratch[0]) + toI32(w.scratch[1]) * 256] = 1
      }
      w.reading = false
      ring(w)
    }
    if (!ok && w.got[me] === 0) {
      w.left[me] = 1
      w.gone += 1
      return false
    }
  }
  w.answered += 1
  return true
};

/** `waiter` as a task of its own, which answers nothing. */
const alone = async (w: Wire, me: i32, ms: i32): Promise<void> => {
  await waiter(w, me, ms)
};

/** Tasks 0 to 3 as the lanes of one `awaitAll`. */
const lanes = async (w: Wire): Promise<void> => {
  w.group = taskId()
  const [a, b, c, d] = await awaitAll(
    waiter(w, 0, PATIENCE_MS),
    waiter(w, 1, PATIENCE_MS),
    waiter(w, 2, PATIENCE_MS),
    waiter(w, 3, PATIENCE_MS),
  )
  w.lanesLeft = !a && !b && !c && !d
};

/** The peer sends task `id` its frame, waiting for room: a socket holds fewer than `TASKS` unread ones. */
const send = async (w: Wire, id: i32): Promise<void> => {
  const frame: u8[] = [toU8(id % 256), toU8(id / 256)]
  while (netWrite(w.far, frame, 0, 2) !== 2 && w.answered + w.gone < TASKS) {
    await sleep(1)
  }
};

const trial = async (name: string, mode: i32): Promise<void> => {
  const w: Wire = new Wire()
  const pair: i32[] = [-1, -1]
  unixSocketPair(NET_UNIX_STREAM, pair)
  w.near = pair[0]
  w.far = pair[1]
  unixSocketPair(NET_UNIX_STREAM, pair)
  w.wakeRead = pair[0]
  w.wakeWrite = pair[1]
  w.handOff = mode !== NO_HAND_OFF

  const patience: i32 = mode === NO_HAND_OFF ? 500 : PATIENCE_MS
  let first: i32 = 0
  if (mode === LANES_CANCELLED) {
    spawn(lanes(w))
    first = 4
  }
  for (let i: i32 = first; i < TASKS; i += 1) {
    spawn(alone(w, i, mode === FIRST_TIMES_OUT && i === 0 ? 500 : patience))
  }
  // Every task has parked. Nothing arrives for a while, and no task may run in it.
  await sleep(20)
  const before: i32 = w.passes
  await sleep(20)
  const idle: i32 = w.passes - before

  if (mode === FIRST_CANCELLED) {
    cancel(w.ids[0])
  }
  if (mode === FIRST_TIMES_OUT) {
    await sleep(500)
  }
  if (mode === HALF_CANCELLED) {
    for (let i: i32 = 0; i < TASKS / 2; i += 1) {
      cancel(w.ids[i])
    }
  }
  if (mode === CANCELLED_WHILE_RINGING) {
    ring(w)
    cancel(w.ids[0])
    cancel(w.ids[7])
  }
  if (mode === LANES_CANCELLED) {
    cancel(w.group)
  }
  await sleep(5)
  for (let i: i32 = 0; i < TASKS; i += 1) {
    if (w.left[i] === 0) {
      await send(w, i)
    }
    if (i % 25 === 24) {
      await sleep(1)
    }
  }
  for (let turns: i32 = 0; w.answered + w.gone < TASKS && turns < 3000; turns += 1) {
    await sleep(1)
  }
  const settled: boolean = w.waiters === 0 && !w.reading && !w.pending
  console.log(`${name}: answered ${w.answered}, gone ${w.gone}, ran while idle ${idle}, settled ${settled}`)
  if (mode === LANES_CANCELLED) {
    console.log(`  and all four lanes gave up: ${w.lanesLeft}`)
  }
  netClose(w.near)
  netClose(w.far)
  netClose(w.wakeRead)
  netClose(w.wakeWrite)
};

export const main = async (): Promise<i32> => {
  await trial("the reader is answered first", FIRST_FINISHES)
  await trial("the reader is cancelled", FIRST_CANCELLED)
  await trial("the reader times out", FIRST_TIMES_OUT)
  await trial("the reader and half the rest are cancelled", HALF_CANCELLED)
  await trial("two are cancelled as the wake goes out", CANCELLED_WHILE_RINGING)
  await trial("four are lanes of a cancelled awaitAll", LANES_CANCELLED)
  await trial("no wake at all", NO_HAND_OFF)
  return 0
};
