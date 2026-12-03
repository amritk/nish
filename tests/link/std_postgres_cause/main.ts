// WP67 S5: `PgError` implements `Error`, so a caller that wraps a server's
// error keeps it as a cause: `findCause` reaches its SQLSTATE and fields,
// and `errorChain` prints its primary message.
import { PgError } from "nish/net/postgres"

enum AppCode { Signup = "SIGNUP" }

export const main = (): i32 => {
  const server = new PgError("ERROR", "23505", "duplicate key value violates unique constraint", "Key (email)=(a@b) already exists.", "", "users_email_key", "")
  const f = Failure.from(server, AppCode.Signup, "that email is taken")
  const e: PgError | null = findCause(f)
  if (e === null) {
    return 2
  }
  console.log(`${e.name} ${e.code} ${e.constraint} ${e.cause === null}`)
  // The head names this file's path, which the harness spells its own way.
  const lines = errorChain(f)
  for (let i = 1; i < lines.length; i++) {
    console.log(lines[i])
  }
  return 0
}
