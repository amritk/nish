// Each table here hashes its key: the string and `i32` ones with the
// process's secret, a `map-seed` site in `hashKey`; the `f64` one without it.

/** The value `one` maps to, through a string-keyed table. */
export const named = (): i32 => {
  const names = new Map<string, i32>()
  names.set("one", 1)
  return names.get("one") ?? 0
}

/** Whether a set of `i32` holds the 7 it was given. */
export const counted = (): boolean => {
  const ids = new Set<i32>()
  ids.add(7)
  return ids.has(7)
}

/** The value a `f64` key maps to, a key hashed without the secret. */
export const scaled = (): i32 => {
  const table = new Map<f64, i32>()
  const key = toF64(5) / toF64(10)
  table.set(key, 2)
  return table.get(key) ?? 0
}
