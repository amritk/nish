// As ../builder_export_header, for the two answers whose type does not name the
// builder they hold: an `Error`, whose class has one as a field, and a closure
// that captures one. `failed` and `shouter` must not free it, or the next
// builder takes its bytes.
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

const failed = (name: string): Error => {
  const text = builder()
  text.append("hello, ")
  text.append(name)
  return new Failure(text)
}

const shouter = (name: string): (() => string) => {
  const text = builder()
  text.append("again, ")
  text.append(name)
  return (): string => {
    text.append("!")
    return text.toString()
  }
}

export const report = (name: string): string => {
  const error = failed(name)
  const other = builder()
  other.append("overwritten!")
  const failure: Failure | null = findCause(error)
  if (failure === null) {
    return "no failure"
  }
  failure.text.append(other.toString())
  return failure.text.toString()
}

export const shouted = (name: string): string => {
  const next = shouter(name)
  const other = builder()
  other.append("overwritten!")
  return next() + other.toString()
}
