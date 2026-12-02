// A class field's initializer is the constructor's: a class literal still
// names every field.
class Opts {
  unit: string = "day"
  name: string = ""
}

export const main = (): void => {
  const o: Opts = { name: "a" }
  console.log(o.unit)
}
