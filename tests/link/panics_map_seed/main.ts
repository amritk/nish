// A string or integer key is hashed with a secret the program draws from the
// system's entropy source before `main`, which exits when the source fails:
// each such `Map` or `Set` reaches a `map-seed` site in `hashKey`, allowed
// like `oom` and counted by `tests/std-panics.json`. A `f64` key hashes
// without the secret and reaches none.
export const main = (): i32 => {
  const names = new Map<string, i32>()
  names.set("one", 1)
  const ids = new Set<i32>()
  ids.add(7)
  const scaled = new Map<f64, i32>()
  scaled.set(0.5, 2)
  console.log(`${names.get("one") ?? 0} ${ids.has(7)} ${scaled.get(0.5) ?? 0}`)
  return 0
}
