// A `!` on a later link of a `?.` chain asserts that the chain did not skip,
// which nothing proves: `o?.inner.unit` is `undefined` when `o` is null,
// though the `.unit` link itself is written with a plain `.`.
class Inner {
  unit?: string = "day"
}

class Outer {
  inner: Inner = new Inner()
}

const find = (all: Outer[]): Outer | null => (all.length > 0 ? all[0] : null)

export const main = (): void => {
  const o = find([])
  console.log(o?.inner.unit! ?? "none")
}
