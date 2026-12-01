// The factories, `wrap` and `context` take their own argument lists (NL2836,
// NL2837, NL2839), and `Failure` has no other static (NL2838).
enum Code {
  Bad = "BAD",
}

const read = (): Result<i32, string> => Err("disk")

export const main = (): void => {
  const a = Failure.internal(Code.Bad)
  const b = Failure.from("disk", "read failed")
  const c = Failure.create(Code.Bad, "read failed")
  const d = "disk".wrap(Code.Bad)
  const e = read().context()
  console.log(a.message + b.message + c.message + d.message)
  if (!e.ok) {
    console.log(e.error.message)
  }
}
