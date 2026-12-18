// WP66 S6: a Nish function as SQLite's row callback. `sqlite3_exec` (vendored
// SQLite, linked by scripts/build.sh for the `sqlite3_` declare in `db.ts`)
// calls `row` once per result row with the row's `char **` values and names.
import { listRows } from "./db"

export const main = (): i32 => {
  const rc = listRows()
  console.log(`rc ${rc}`)
  return rc
}
