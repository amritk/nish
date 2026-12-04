// The queries live in their own module, so the report is read across an
// import as well as through `std/failure.ts`.
export enum AppCode {
  Load = "LOAD",
}

export class DbError implements Error {
  readonly name: string = "DbError"
  readonly message: string = "query failed"
  readonly cause: Error | null = null
}

export const annotate = (e: Error): Failure<AppCode> =>
  Failure.from(e, AppCode.Load, "cannot load").withContext("table", "users")

export const holds = (top: Failure<AppCode>): boolean => {
  const db: DbError | null = findCause(top)
  return top.hasCode("LOAD") && db !== null && !top.timed
}
