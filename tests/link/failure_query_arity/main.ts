// The queries take their own argument lists (NL2847).
export const main = (): void => {
  const e = Failure.internal("BAD", "read failed")
  const a = e.withContext("user")
  const b = e.withTime(1.0)
  const c = e.hasCode()
  const d: Failure<string> | null = findCause(e, e)
  console.log(`${a.message} ${b.message} ${c} ${d === null}`)
}
