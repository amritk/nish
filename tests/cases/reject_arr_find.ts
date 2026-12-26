// `find` answers `T | undefined`, never `null`: `r !== null` would be true
// under Node for an element that is not there, so the comparison is refused.
export const main = (): number => {
  const xs: number[] = [3, 1, 2]
  const r = xs.find((x) => x > 5)
  return r !== null ? 1 : 0
}
