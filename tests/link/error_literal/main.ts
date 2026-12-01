// An object literal or spread typed as `Error` or an implementer is refused
// (NL2840): under Node it would be a plain object, not an `Error`.
class DbError implements Error {
  readonly name: string = "DbError"
  readonly message: string
  readonly cause: Error | null = null

  constructor(message: string) {
    this.message = message
  }
}

export const main = (): void => {
  const a: Error = { name: "Error", message: "read failed", cause: null }
  const db = new DbError("db down")
  const b: DbError = { ...db }
  console.log(a.message + b.message)
}
