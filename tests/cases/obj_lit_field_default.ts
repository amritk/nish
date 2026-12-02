// An optional class field with an initializer may be left out of an object
// literal and takes its default; a field set by name or copied by a spread
// keeps the value it was given.
class Opts {
  scale?: f64 = -0.5
  note?: string | null = null
  unit?: string = "day"
  name: string = ""
  step?: i32 = 1
  strict?: boolean = false
}

const show = (o: Opts): string => `${o.name} ${o.unit} ${o.step} ${o.scale} ${o.note ?? "-"} ${o.strict}`

export const main = (): void => {
  const a: Opts = { name: "a" }
  const b: Opts = { name: "b", unit: "year", step: 3 }
  const c: Opts = { ...b, name: "c" }
  console.log(show(a))
  console.log(show(b))
  console.log(show(c))
  console.log(show({ name: "d", strict: true, note: "n" }))
  console.log(show(new Opts()))
}
