// `--deny-panics` accepts a descriptor wait: when the system cannot make the
// poller or wait on it, the wait answers `false` rather than ending the
// program (docs/security/async.md, ASYNC-21), so the call is no panic site.
// A closed descriptor answers `false` too.
import { isReadable } from "./lib"

export const main = async (): Promise<i32> => {
  const r = await isReadable(-1)
  console.log(`${r}`)
  return 0
};
