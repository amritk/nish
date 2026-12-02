// Each wait here is an `async-poller` and an `async-wait` site.
import { readable, writable } from "nish:async"

/** Whether `fd` is neither readable nor writable: `true` for a closed one. */
export async function bothClosed(fd: i32): Promise<boolean> {
  const r = await readable(fd)
  const w = await writable(fd)
  return !r && !w
}
