// A predicate answers a boolean: there is no truthiness.
export const main = (): i32 => {
  const xs: i32[] = [1]
  return xs.find((x) => x) ?? 0
}
