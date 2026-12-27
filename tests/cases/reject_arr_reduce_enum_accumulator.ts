// An enum is a number to run with and a type of its own to check, and a fold
// that answers one is a loop.
enum Colour {
  Red,
  Green,
}

export const main = (): number => {
  const xs: i32[] = [3, 1, 2]
  const start: Colour = Colour.Red
  const last = xs.reduce((out, x) => out, start)
  return last === Colour.Red ? 0 : 1
}
