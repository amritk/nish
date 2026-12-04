// An optional field's default is held to its type as a parameter's default
// is: `2.0` is no u64. A required field's literal is not, and stores 20.
class Opts {
  step?: u64 = 2.0
}

export const main = (): void => {
  const o: Opts = {}
  console.log(`${o.step!}`)
}
