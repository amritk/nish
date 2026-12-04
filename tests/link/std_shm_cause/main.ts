// WP67 S5: `ShmError` implements `Error`, so a caller that wraps it keeps it
// as a cause: `findCause` reaches the code, and `errorChain` prints the
// system's sentence under the caller's link. A name with a `/` breaks
// `openRegion`'s rules, so it is
// `SHM_INVALID` before any system call.
import { SHM_INVALID, ShmError, openRegion } from "nish/sync/shm"

enum AppCode { Map = "MAP" }

export const main = (): i32 => {
  const r = openRegion("bad/name")
  if (r.isOk()) {
    return 1
  }
  const f = Failure.from(r.error, AppCode.Map, "no shared ring")
  const e: ShmError | null = findCause(f)
  if (e === null) {
    return 2
  }
  console.log(`${e.name} ${e.code === SHM_INVALID} ${e.cause === null}`)
  const lines = errorChain(f)
  for (let i = 0; i < lines.length; i++) {
    console.log(lines[i])
  }
  return 0
}
