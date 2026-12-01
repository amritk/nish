// A `Failure`'s code is a string enum member or a `string` (NL2833).
export const main = (): void => {
  const f = Failure.internal(404, "not found")
  console.log(f.message)
}
