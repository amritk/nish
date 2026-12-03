// A generic class that implements `Error` is refused (NL2844): its tag names
// one class, and only std's `Failure<C>` is a generic error class.
class Boxed<T> implements Error {
  readonly name: string = "Boxed"
  readonly message: string = "boxed"
  readonly cause: Error | null = null
  value: T
  constructor(value: T) {
    this.value = value
  }
}

export const main = (): void => {
  const b = new Boxed<i32>(1)
  console.log(b.name)
}
