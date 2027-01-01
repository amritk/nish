// WP67 S5: a failed `fetch` keeps the `HttpClientFault` the failing step
// recorded as its `FetchError`'s cause, so `findCause` reaches the fault's
// own code and sentence after a caller wraps the error, and `errorChain`
// prints both links. An `ftp:` URL fails before any connection.
import { FetchError, HTTP_E_URL, HttpClientFault, fetch } from "nish/net/fetch"

enum AppCode { Sync = "SYNC" }

export const main = async (): Promise<i32> => {
  const r = await fetch("ftp://127.0.0.1/file")
  if (r.isOk()) {
    return 1
  }
  const f = Failure.from(r.error, AppCode.Sync, "sync failed")
  const fetchError: FetchError | null = findCause(f)
  const fault: HttpClientFault | null = findCause(f)
  if (fetchError === null || fault === null) {
    return 2
  }
  console.log(`fetch: ${fetchError.code === HTTP_E_URL} ${fetchError.message === fetchError.text}`)
  console.log(`fault: ${fault.code === HTTP_E_URL} ${fault.message}`)
  // The head names this file's path, which the harness spells its own way.
  const lines = errorChain(f)
  for (let i = 1; i < lines.length; i++) {
    console.log(lines[i])
  }
  return 0
};
