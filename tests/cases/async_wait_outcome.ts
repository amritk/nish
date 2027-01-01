// WP103 S2: a bounded wait says which of four things ended it. Nothing writes
// to the UDP socket `fd`, so it is always writable and never readable:
// `writableWithin` answers `Ready` and `readableWithin` answers `TimedOut`.
// `parked` waits a second for a socket of its own and is cancelled at once:
// `Cancelled`, and so is a wait it makes afterwards. Descriptor -1 is one no
// poller takes: `Failed`, even in the cancelled task, because the wait is tried
// before the cancellation is asked about. A closed descriptor is `Failed` too,
// but `Cancelled` in the cancelled task, which reads only the sign of its `fd`.
import { WaitOutcome, cancel, readableWithin, spawn, taskId, writableWithin } from "nish:async"
import { netClose, udpBind } from "nish:net"

class Slot {
  id: i64 = 0
}

const nameOf = (outcome: WaitOutcome): string => {
  switch (outcome) {
    case WaitOutcome.Ready:
      return "ready"
    case WaitOutcome.TimedOut:
      return "timed out"
    case WaitOutcome.Cancelled:
      return "cancelled"
    default:
      return "failed"
  }
}

const parked = async (fd: i32, slot: Slot): Promise<void> => {
  slot.id = taskId()
  const first = await readableWithin(fd, 1000)
  const again = await readableWithin(fd, 1000)
  const refused = await readableWithin(-1, 1000)
  console.log(`parked: ${nameOf(first)}, again ${nameOf(again)}, refused ${nameOf(refused)}`)
  netClose(fd)
  const closed = await readableWithin(fd, 1000)
  console.log(`parked: closed ${nameOf(closed)}`)
};

export const main = async (): Promise<i32> => {
  const fd = udpBind("127.0.0.1", 0, 0)
  const other = udpBind("127.0.0.1", 0, 0)
  if (fd < 0 || other < 0) {
    return 1
  }
  const slot = new Slot()
  spawn(parked(other, slot))
  cancel(slot.id)
  const write = await writableWithin(fd, 1000)
  const read = await readableWithin(fd, 5)
  const refused = await writableWithin(-1, 1000)
  console.log(`main: ${nameOf(write)}, ${nameOf(read)}, ${nameOf(refused)}`)
  netClose(fd)
  const closed = await readableWithin(fd, 1000)
  console.log(`main: closed ${nameOf(closed)}`)
  return 0
};
