// A descriptor wait answers `false` when the system cannot make the poller or
// the poller's wait fails, and the timers keep running (docs/security/async.md,
// ASYNC-21). Run plainly, both waits answer `true`. tests/run.js runs it again
// under a seccomp filter that refuses the poller's create, and under one that
// refuses its wait: both waits answer `false`, `sleeper` still wakes, and the
// program exits 0.
import { spawn, writable, readable } from "nish:async"
import { NET_UNIX_STREAM, unixSocketPair } from "nish:net"
import { feeder, sleeper } from "./lib"

export const main = async (): Promise<i32> => {
  const fds: i32[] = [0, 0]
  if (unixSocketPair(NET_UNIX_STREAM, fds) < 0) {
    return 1
  }
  spawn(sleeper())
  const w = await writable(fds[0])
  console.log(`writable ${w}`)
  spawn(feeder(fds[0]))
  const r = await readable(fds[1])
  console.log(`readable ${r}`)
  return 0
};
