// `!` is accepted only on a read of an optional field with a default: a
// required field is never `undefined` in TypeScript either, so the `!` proves
// nothing the checker needs.
class Opts {
  name: string = ""
}

export const main = (): void => {
  const o: Opts = { name: "a" }
  console.log(o.name!)
}
