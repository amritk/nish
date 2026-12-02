class DbError implements Error {
  readonly name: string = "DbError"
  readonly message: string
  readonly cause: Error | null = null

  constructor(message: string) {
    this.message = message
  }
}

const tableOf = (e: Error): string => {
  const db: DbError | null = findCause(e)
  return db === null ? "none" : db.message
}
