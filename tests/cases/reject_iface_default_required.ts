// Only a field with a default may be left out.
interface Opts {
  unit: string = "day"
  name: string
}

export const main = (): void => {
  const o: Opts = { unit: "year" }
  console.log(o.name)
}
