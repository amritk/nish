// A `!` after a `?.` link asserts that the chain did not skip, which nothing
// proves: the receiver may be `null`.
class Opts {
  unit?: string = "day"
}

const find = (all: Opts[]): Opts | null => (all.length > 0 ? all[0] : null)

export const main = (): void => {
  const o = find([])
  console.log(o?.unit! ?? "none")
}
