// A `Failure`'s code is a string enum member or a `string` (NL2832).
export const main = (): void => {
  const f = Failure.internal(404, "not found")
  console.log(f.message)
}
