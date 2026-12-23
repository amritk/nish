// A loop that keeps a wrap's answer, or an error it read back out of one, past
// the pass: in an outer `let`, an array, a field, or through a function that
// answers it. The error stays with its holder, and reads the same after later
// passes made their own. `arr_sort_loop_answer_kept.ts` is the same for a sort.
enum AppCode { Load = "LOAD" }

class DbError implements Error {
  readonly name: string = "DbError"
  readonly message: string
  readonly cause: Error | null = null
  readonly code: i32
  constructor(message: string, code: i32) {
    this.message = message
    this.code = code
  }
}

/** The code of the `DbError` in the chain of `e`, or -1. */
const codeOf = (e: Error): i32 => {
  const found: DbError | null = findCause(e)
  return found === null ? -1 : found.code
}

const load = (e: DbError): Error => {
  return e.wrap(AppCode.Load, "load")
}

const inOuter = (passes: i32): i32 => {
  let first: Error | null = null
  for (let i = 0; i < passes; i++) {
    const e = new DbError("row", i + 7)
    const wrapped = e.wrap(AppCode.Load, "load")
    if (first === null) {
      first = wrapped
    }
  }
  return first === null ? -2 : codeOf(first)
}

const inArray = (passes: i32): i32 => {
  const all: Error[] = []
  for (let i = 0; i < passes; i++) {
    const e = new DbError("row", i + 1)
    all.push(load(e))
  }
  let sum = 0
  for (const e of all) {
    sum = (sum + codeOf(e)) & 1023
  }
  return sum
}

class Holder {
  held: Error | null = null
}
const inField = (passes: i32): i32 => {
  const holder = new Holder()
  for (let i = 0; i < passes; i++) {
    const e = new DbError("row", i + 5)
    if (i === 1) {
      holder.held = load(e)
    }
  }
  const held = holder.held
  return held === null ? -2 : codeOf(held)
}

/** Answers the error it was handed, found again through the wrap. */
const through = (e: DbError): DbError | null => {
  const wrapped = e.wrap(AppCode.Load, "load")
  const found: DbError | null = findCause(wrapped)
  return found
}
const foundAgain = (passes: i32): i32 => {
  let first: DbError | null = null
  for (let i = 0; i < passes; i++) {
    const e = new DbError("row", i + 9)
    const found = through(e)
    if (first === null) {
      first = found
    }
  }
  return first === null ? -2 : first.code
}

export const main = (): i32 => {
  console.log(`${inOuter(3000)} ${inArray(3000)} ${inField(3000)} ${foundAgain(3000)}`)
  return 0
}
