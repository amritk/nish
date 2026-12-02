// A class that implements `Error` starts with `name`, `message` and `cause`,
// in that order, so it widens to `Error` with no copy.
class DbError implements Error {
  readonly message: string = "db down"
  readonly name: string = "DbError"
  readonly cause: Error | null = null
}

export const main = (): void => {
  const e: Error = new DbError()
  console.log(e.message)
}
