// An optional class field with an initializer may be left out of an object
// literal and takes its default; a field set by name or copied by a spread
// keeps the value it was given. Nish reads such a field as its type, with no
// `undefined`; `tsc --strict` reads it as `T | undefined`, so each arithmetic
// or member read below carries a `@ts-expect-error` that the emit-ts corpus
// check holds to a real error (TS18048, or TS2345 where the emitted read is
// a runtime helper's argument); an unused one is TS2578. `--emit-ts` writes
// every literal with the defaults it left out, multi-line and commented ones
// included, so Node prints what the native build does.
class Opts {
  scale?: f64 = -0.5
  note?: string | null = null
  unit?: string = "day"
  name: string = ""
  step?: i32 = 1
  strict?: boolean = false
}

class Outer {
  label?: string = "outer"
  inner: Opts = new Opts()
}

const show = (o: Opts): string => `${o.name} ${o.unit} ${o.step} ${o.scale} ${o.note ?? "-"} ${o.strict}`

// Arithmetic and member reads of the defaulted fields, no narrowing.
// @ts-expect-error tsc reads `step`, `unit` and `scale` as possibly undefined
const weigh = (o: Opts): f64 => toF64(o.step * 2 + o.unit.length) + o.scale

const made = (): Opts => {
  return { name: "r" }
}

export const main = (): void => {
  const a: Opts = { name: "a" }
  const b: Opts = { name: "b", unit: "year", step: 3 }
  const c: Opts = { ...b, name: "c" }
  console.log(show(a))
  console.log(show(b))
  console.log(show(c))
  console.log(show({ name: "d", strict: true, note: "n" }))
  console.log(show(new Opts()))
  console.log(`${weigh(a)} ${weigh(b)}`)

  // Nested: the outer literal and the inner one each take their own defaults.
  const o: Outer = { inner: { name: "n" } }
  // @ts-expect-error tsc reads `label` as possibly undefined
  console.log(`${o.label.length} ${show(o.inner)}`)

  // In an array and from a return.
  const list: Opts[] = [{ name: "x" }, { name: "y", step: 7 }]
  for (const item of list) {
    console.log(show(item))
  }
  console.log(show(made()))

  // Multi-line, with a comment after the last entry and on its own line.
  const f: Opts = {
    name: "f", // the only field set
    // the rest take their defaults
  }
  const g: Opts = {
    name: "g",
    unit: "week" // no trailing comma
  }
  console.log(show(f))
  console.log(show(g))
  // @ts-expect-error tsc reads `step` and `unit` as possibly undefined
  console.log(`${f.step + g.step} ${g.unit.length}`)
}
