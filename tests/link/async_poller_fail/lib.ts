// The tasks `main.ts` spawns (async_poller_fail in tests/run.js's link section).
import { sleep } from "nish:async"
import { netWrite } from "nish:net"

/** Sleeps 20 ms, a timer the poller's failure leaves to run, then says so. */
export async function sleeper(): Promise<void> {
  await sleep(20)
  console.log("slept")
}

/** Writes one byte to `fd` after 5 ms, which makes its peer readable. */
export async function feeder(fd: i32): Promise<void> {
  await sleep(5)
  const msg: u8[] = [1]
  netWrite(fd, msg, 0, 1)
}
