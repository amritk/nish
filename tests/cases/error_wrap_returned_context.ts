// `Result.context` hands an `ok` receiver back as its answer and holds a failed
// one's error as the new failure's `cause`. Each function here makes the
// `Result` itself and returns that answer. `main` allocates after both calls
// and before it reads. It is a program of its own, apart from the other
// methods in `error_wrap_returned.ts`, because one rewrite that has the parent
// links taken again has them taken again for the whole program.
enum AppCode { Load = "LOAD" }

class DbError implements Error {
  readonly name: string = "DbError"
  readonly message: string
  readonly cause: Error | null = null
  constructor(message: string) {
    this.message = message
  }
}

const failed = (n: i32): Result<i32[], Failure<AppCode>> => {
  const r: Result<i32[], DbError> = Err(new DbError(`row ${n} missing`))
  return r.context(AppCode.Load, `load ${n}`)
}

const loaded = (n: i32): Result<i32[], Failure<AppCode>> => {
  const r: Result<i32[], DbError> = Ok([n, n + 1])
  return r.context(AppCode.Load, `load ${n}`)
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

export const main = (): i32 => {
  const bad = failed(5)
  const good = loaded(5)
  churn()
  if (bad.ok || !good.ok) {
    return 1
  }
  const cause = bad.error.cause
  console.log(`${bad.error.message} <- ${cause === null ? "none" : cause.message}`)
  console.log(`${good.value[0]} ${good.value[1]}`)
  return 0
}
