// The wake `main.ts` proves: one socket pair that every waiting task waits on.
import { readableWithin, WaitOutcome } from "nish:async"
import { netRead, netWrite } from "nish:net"

/** Tasks waiting on the one socket. */
export const TASKS: i32 = 300

/** The shared socket, its wake pair, and each task's answer. Only numbers, since a spawned task may store no more. */
export class Wire {
  near: i32 = -1
  far: i32 = -1
  wakeRead: i32 = -1
  wakeWrite: i32 = -1
  reading: boolean = false
  handOff: boolean = true
  waiters: i32 = 0
  rings: i32 = 0
  unseen: i32 = 0
  pending: boolean = false
  passes: i32 = 0
  answered: i32 = 0
  gone: i32 = 0
  group: i64 = 0
  lanesLeft: boolean = false
  scratch: u8[] = new Array<u8>(8)
  got: i32[] = new Array<i32>(TASKS)
  left: i32[] = new Array<i32>(TASKS)
  ids: i64[] = new Array<i64>(TASKS)
}

/** Wakes every task parked on the pair. */
export const ring = (w: Wire): void => {
  if (w.waiters <= 0 || !w.handOff) {
    return
  }
  if (!w.pending) {
    w.scratch[0] = 1
    if (netWrite(w.wakeWrite, w.scratch, 0, 1) !== 1) {
      return
    }
  }
  w.pending = true
  w.unseen = w.waiters
  w.rings += 1
}

/** Waits for a ring, and reads the byte back when this is the last task it was written for. */
export const park = async (w: Wire, ms: i32): Promise<boolean> => {
  const rings: i32 = w.rings
  w.waiters += 1
  const woken: WaitOutcome = await readableWithin(w.wakeRead, ms)
  w.waiters -= 1
  if (w.rings !== rings) {
    w.unseen -= 1
    if (w.unseen <= 0 && w.pending) {
      w.pending = false
      netRead(w.wakeRead, w.scratch, 0, 8)
    }
  }
  return woken === WaitOutcome.Ready
};
