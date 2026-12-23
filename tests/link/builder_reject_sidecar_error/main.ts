// An exported `Error` whose class holds a `Builder` has no host type either.
import { Builder, builder } from "nish:string"

class Failure implements Error {
  readonly name: string = "Failure"
  readonly message: string = "failed"
  readonly cause: Error | null = null
  readonly text: Builder
  constructor(text: Builder) {
    this.text = text
  }
}

export const failed = (): Error => new Failure(builder())

export const main = (): i32 => 0
