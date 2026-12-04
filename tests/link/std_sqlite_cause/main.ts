// WP67 S5: `SqliteError` implements `Error`, so a caller that wraps it keeps
// it as a cause: `findCause` reaches the SQLite result code and `errorChain`
// prints its message. A read-only open of a file that is not there fails
// with SQLITE_CANTOPEN (14).
import { OPEN_READONLY, SqliteError, openDatabase } from "nish/sqlite"

enum AppCode { Store = "STORE" }

export const main = (): i32 => {
  const r = openDatabase("/nonexistent/nish/missing.db", OPEN_READONLY)
  if (r.isOk()) {
    return 1
  }
  const f = Failure.from(r.error, AppCode.Store, "store unavailable")
  const e: SqliteError | null = findCause(f)
  if (e === null) {
    return 2
  }
  console.log(`${e.name} ${e.code} ${e.cause === null}`)
  // The head names this file's path, which the harness spells its own way.
  const lines = errorChain(f)
  for (let i = 1; i < lines.length; i++) {
    console.log(lines[i])
  }
  return 0
}
