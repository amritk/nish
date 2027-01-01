// A descriptor wait is no panic site: when the system cannot make the poller
// or wait on it, the wait answers `false` (docs/security/async.md, ASYNC-21),
// so `lib.ts`'s `bothClosed` lists none, and `sleep` is none either.
// `deny_panics_async` is the same wait under `--deny-panics`.
import { sleep } from "nish:async"
import { bothClosed } from "./lib"

export const main = async (): Promise<i32> => {
  await sleep(1)
  const closed = await bothClosed(-1)
  console.log(`${closed}`)
  return 0
};
