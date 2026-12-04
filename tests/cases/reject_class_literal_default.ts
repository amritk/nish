// A class field's initializer without `?` is the constructor's: a class
// literal still names every field but an optional one.
class Opts {
  unit: string = "day"
  name: string = ""
}

export const main = (): void => {
  const o: Opts = { name: "a" }
  console.log(o.unit)
}
