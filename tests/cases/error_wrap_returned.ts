// An `Error` or `Failure` method answered by a template is a call that takes
// its receiver as an argument, and so are `new Error`, `findCause`,
// `errorChain` and `errorText` with the error they read. Each function here
// makes that error itself and returns the answer, which can hold the error as
// its `cause`, or be it. `main` allocates after every call and before it reads.
// `Result.context` is in `error_wrap_returned_context.ts`.
enum AppCode { Load = "LOAD" }

class DbError implements Error {
  readonly name: string = "DbError"
  readonly message: string
  readonly cause: Error | null = null
  constructor(message: string) {
    this.message = message
  }
}

const wrapped = (n: i32): Failure<AppCode> => {
  const e = new DbError(`row ${n} missing`)
  return e.wrap(AppCode.Load, `wrap ${n}`)
}

const wrappedPublic = (n: i32): Failure<AppCode> => {
  const e = new DbError(`row ${n} missing`)
  return e.wrapPublic(AppCode.Load, `wrapPublic ${n}`)
}

const wrappedText = (n: i32): Failure<AppCode> => {
  const e = `text ${n}`
  return e.wrap(AppCode.Load, `wrapText ${n}`)
}

const from = (n: i32): Failure<AppCode> => {
  const e = new DbError(`row ${n} missing`)
  return Failure.from(e, AppCode.Load, `from ${n}`)
}

const newError = (n: i32): Error => {
  const e = new DbError(`row ${n} missing`)
  return new Error(`new ${n}`, { cause: e })
}

const newErrorPlain = (n: i32): Error => {
  const m = `newplain ${n}`
  return new Error(m)
}

const queried = (n: i32): Failure<AppCode> => {
  const f = Failure.internal(AppCode.Load, `made ${n}`)
  return f.withContext("key", `value ${n}`)
}

const timed = (n: i32): Failure<AppCode> => {
  const f = Failure.internal(AppCode.Load, `made ${n}`)
  return f.withTime()
}

const hasIt = (n: i32): boolean => {
  const f = Failure.internal(AppCode.Load, `made ${n}`)
  return f.hasCode("LOAD")
}

const found = (n: i32): DbError | null => {
  const e = new DbError(`row ${n} missing`)
  return findCause(e)
}

const foundLocal = (n: i32): DbError | null => {
  const e = new DbError(`row ${n} missing`)
  const f: DbError | null = findCause(e)
  return f
}

const chain = (n: i32): string[] => {
  const e = new DbError(`row ${n} missing`)
  return errorChain(e)
}

const chainText = (n: i32): string[] => {
  const e = `chain text ${n}`
  return errorChain(e)
}

const text = (n: i32): string => {
  const e = `render text ${n}`
  return errorText(e)
}

const textObj = (n: i32): string => {
  const e = new DbError(`row ${n} missing`)
  return errorText(e)
}

const log = (n: i32): string => {
  const f = Failure.internal(AppCode.Load, `made ${n}`)
  return f.toLogJson()
}

const pubJson = (n: i32): string => {
  const f = Failure.internal(AppCode.Load, `made ${n}`)
  return f.toPublicJson()
}

/** Allocates and fills many short arrays, so a block given back early is written over. */
const churn = (): i32 => {
  let kept = 0
  for (let i = 0; i < 64; i++) {
    const over: i32[] = []
    for (let k = 0; k < 64; k++) {
      over.push(1886417008)
    }
    kept += over.length
  }
  return kept
}

/** Reads the error and every cause it holds, through `errorChain`: `tsc` has `cause` as `unknown`. */
const shown = (e: Error): string => errorChain(e).join(" <- ")

export const main = (): i32 => {
  const madeWrapped = wrapped(5)
  const madeWrappedPublic = wrappedPublic(5)
  const madeWrappedText = wrappedText(5)
  const madeFrom = from(5)
  const madeNewError = newError(5)
  const madeNewErrorPlain = newErrorPlain(5)
  const madeQueried = queried(5)
  const madeTimed = timed(5)
  const madeChain = chain(5)
  const madeChainText = chainText(5)
  const madeText = text(5)
  const madeTextObj = textObj(5)
  const madeLog = log(5)
  const madePubJson = pubJson(5)
  const madeHasIt = hasIt(5)
  const madeFound = found(5)
  const madeFoundLocal = foundLocal(5)
  churn()
  console.log(`wrapped ${shown(madeWrapped)}`)
  console.log(`wrappedPublic ${shown(madeWrappedPublic)}`)
  console.log(`wrappedText ${shown(madeWrappedText)}`)
  console.log(`from ${shown(madeFrom)}`)
  console.log(`newError ${shown(madeNewError)}`)
  console.log(`newErrorPlain ${shown(madeNewErrorPlain)}`)
  console.log(`queried ${shown(madeQueried)}`)
  console.log(`timed ${shown(madeTimed)}`)
  console.log(`chain ${madeChain.join("|")}`)
  console.log(`chainText ${madeChainText.join("|")}`)
  console.log(`hasIt ${madeHasIt}`)
  console.log(`text ${madeText}`)
  console.log(`textObj ${madeTextObj}`)
  console.log(`log ${madeLog}`)
  console.log(`pubJson ${madePubJson}`)
  console.log(madeFound === null ? "none" : `found ${madeFound.message}`)
  console.log(madeFoundLocal === null ? "none" : `foundLocal ${madeFoundLocal.message}`)
  return 0
}
