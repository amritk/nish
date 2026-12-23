// A builder behind an `Error`: the type names no field, but `findCause` gives a
// thread the class back, so an interface holds what its classes hold.
import { Builder, builder } from "nish:string"
import { parallelMap, scope } from "nish/threads"

class Failure implements Error {
  readonly name: string = "Failure"
  readonly message: string = "failed"
  readonly cause: Error | null = null
  readonly text: Builder
  constructor(text: Builder) {
    this.text = text
  }
}

const grow = (error: Error): i32 => {
  const failure: Failure | null = findCause(error)
  if (failure === null) {
    return 0
  }
  failure.text.append("x")
  return failure.text.length
}

export const main = (): i32 => {
  const error: Error = new Failure(builder())
  const out: i32[] = [0]
  {
    using s = scope()
    s.spawn(grow, error, out, 0)
  }
  const errors: Error[] = [error, error]
  return out[0] + parallelMap(errors, grow).length
}
