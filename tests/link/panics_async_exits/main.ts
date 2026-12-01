// A descriptor wait reaches two runtime exits: the poller's creation
// (`async-poller`) and the scheduler's wait on it (`async-wait`), so each
// `readable` or `writable` call is a site of both. `sleep` waits without the
// poller and is neither. `deny_panics_async` is the same wait under
// `--deny-panics`.
import { readable, sleep, writable } from "nish:async"

export async function main(): Promise<i32> {
  await sleep(1)
  const r = await readable(-1)
  const w = await writable(-1)
  console.log(`${r} ${w}`)
  return 0
}
