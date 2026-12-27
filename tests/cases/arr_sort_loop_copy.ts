// A function that copies its parameter and sorts, writes or wipes the copy
// writes nothing of its caller's: the answer of `copyOf` is not the array it
// was handed, where the sort's is. `exposeWith` asks, and refuses a function
// that writes the argument it is handed.
import { exposeWith, secret, wipe } from "nish:secret"

const copyOf = (xs: i32[]): i32[] => {
  const out: i32[] = []
  for (const x of xs) {
    out.push(x)
  }
  return out
}

const clear = (xs: i32[]): void => {
  for (let i = 0; i < xs.length; i++) {
    xs[i] = 0
  }
}

/** The copy is named, handed on under its name, and written. */
const named = (key: i32[], xs: i32[]): i32 => {
  const ys = copyOf(xs)
  const least = ys.sort((a, b) => a - b)[0] + key[0]
  clear(ys)
  return least
}

/** The copy is an argument where it is made, and what its sort answers is another. */
const direct = (key: i32[], xs: i32[]): i32 => {
  clear(copyOf(xs))
  clear(copyOf(xs).sort((a, b) => a - b))
  return xs[0] + key[0]
}

export const main = (): i32 => {
  const key = secret([100])
  const xs = [7, 3, 5]
  const least = exposeWith(key, xs, named)
  const first = exposeWith(key, xs, direct)
  wipe(key)
  console.log(`${least} ${first} ${xs[0]} ${xs[1]} ${xs[2]}`)
  return 0
}
