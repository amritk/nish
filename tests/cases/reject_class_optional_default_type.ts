// An optional field's default has the field's type.
class Opts {
  step?: i32 = "one"
}

export const main = (): void => {
  const o: Opts = {}
  console.log(`${o.step}`)
}
