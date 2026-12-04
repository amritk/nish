// Only an optional field with a default may be left out: `name` has neither.
class Opts {
  unit?: string = "day"
  name: string = ""
}

export const main = (): void => {
  const o: Opts = { unit: "year" }
  console.log(o.name)
}
