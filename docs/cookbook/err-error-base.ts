class NotFound implements Error {
  readonly name: string = "NotFound"
  readonly message: string
  readonly cause: Error | null = null
  readonly id: i32

  constructor(id: i32) {
    this.message = "no such row"
    this.id = id
  }
}

const describe = (e: Error): string => `${e.name}: ${e.message}`

const report = (id: i32): string => describe(new NotFound(id))

const wrapped = (id: i32): Failure => Failure.from(new NotFound(id), FailureCode.Internal, "cannot load")
