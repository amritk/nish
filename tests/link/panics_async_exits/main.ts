// A descriptor wait reaches two runtime exits: the poller's creation
// (`async-poller`) and the scheduler's wait on it (`async-wait`), so each
// `readable` or `writable` call in `lib.ts` is a site of both. `sleep` waits
// without the poller and is neither. `deny_panics_async` is the same wait
// under `--deny-panics`.
import { sleep } from "nish:async"
import { bothClosed } from "./lib"

export async function main(): Promise<i32> {
  await sleep(1)
  const closed = await bothClosed(-1)
  console.log(`${closed}`)
  return 0
}
