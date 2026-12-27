// `find` takes its callback and no start index.
export const main = (): i32 => {
  const xs: i32[] = [1]
  return xs.find((x) => x > 0, 1) ?? 0
}
