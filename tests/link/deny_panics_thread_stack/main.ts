// `--deny-panics` takes a `scopeWithStack` scope: its join answers a thread
// that cannot be started as an `Err` (#2592) rather than exiting, so the call
// is no panic site. Before, the call was a `thread-stack` site, and this
// program was refused.
import { scopeWithStack } from "nish/threads"

export const main = (): i32 => {
  {
    using s = scopeWithStack(1024 * 1024)
    const joined = s.join()
    if (joined.isErr()) {
      return 1
    }
  }
  console.log("joined")
  return 0
}
