// `for...of` over a `Map` is refused whatever its head, a destructuring one
// included: `forEach((value, key) => ...)` visits each key with its value.
export const main = (): void => {
  const m = new Map<string, number>()
  m.set("a", 1)
  for (const [k, v] of m) {
    console.log(`${k} ${v}`)
  }
}
