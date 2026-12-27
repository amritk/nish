// The first instantiation holds strings, where the store is allowed. The second
// holds records inline, and is checked for itself.
interface P {
  x: i32
}

const first = <T>(xs: T[], none: T, other: T): T => {
  const hit = xs.find((x) => {
    xs[0] = other
    return true
  })
  return hit ?? none
}

export const main = (): i32 => {
  const words: string[] = ["a"]
  console.log(first(words, "", "z"))
  const ps: P[] = [{ x: 1 }]
  const other: P = { x: 9 }
  return first(ps, other, other).x
}
