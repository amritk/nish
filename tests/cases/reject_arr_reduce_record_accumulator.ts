// The same rule for a first value that is a name: its type decides.
interface Range {
  low: i32
  high: i32
}

export const main = (): number => {
  const xs: i32[] = [3, 1, 2]
  const start: Range = { low: 9, high: 0 }
  const range = xs.reduce((out, x) => out, start)
  return range.low
}
