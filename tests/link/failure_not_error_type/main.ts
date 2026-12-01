// An error builtin or `Failure` conversion on a type that is not an error type
// is refused (NL2831): a cause, a wrapped error and a `Result`'s error.
enum Code {
  Bad = "BAD",
}

const count = (): Result<i32, i32> => Err(4)

export const main = (): void => {
  const a = new Error("read failed", { cause: 4 })
  const b = Failure.from(4, Code.Bad, "read failed")
  const c = count().context("count failed")
  console.log(a.message + b.message)
  if (!c.ok) {
    console.log(c.error.message)
  }
}
