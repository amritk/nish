// An interface field's default is not TypeScript (TS1246): the interface is
// written without it and each literal with the defaults it leaves out.
interface Opts {
  total: i64 = 7
  ratio: f32 = 0.1
  unit: string = "day"
  mode: string = `half`
  step: i32 = -2
  strict: boolean = true
}

const show = (o: Opts): string => `${o.total} ${o.ratio} ${o.unit} ${o.mode} ${o.step} ${o.strict}`

export const main = (): void => {
  const all: Opts = {}
  const some: Opts = {
    unit: "year",
    step: 3,
  }
  console.log(show(all))
  console.log(show(some))
  console.log(show({ ...some, strict: false }))
}
