// A default has the field's type.
interface Opts {
  step: i32 = "one"
}

export const main = (): void => {
  const o: Opts = {}
  console.log(`${o.step}`)
}
