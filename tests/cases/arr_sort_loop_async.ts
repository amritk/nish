// A loop that hands an array to an async function which returns it, and keeps
// the answer past the pass. An async function answers with a promise, so what
// its caller awaits is not read as the array coming straight back, and the
// loop's passes keep their memory. `arr_sort_loop_kept.ts` has the same shapes
// around plain functions.
class Shelf {
  last: i32[] = []
}

const same = async (xs: i32[]): Promise<i32[]> => {
  return xs
};

/** The awaited answer goes into a field through a name. */
const stored = async (shelf: Shelf): Promise<i32> => {
  let sum = 0
  for (let i = 0; i < 4; i++) {
    const xs = [i + 5, i]
    const got = await same(xs)
    if (i === 1) shelf.last = got
    sum += got[0]
  }
  return shelf.last[0] * 1000 + shelf.last[1] * 100 + sum
};

/** The awaited answer goes straight into the field. */
const storedDirectly = async (shelf: Shelf): Promise<i32> => {
  let sum = 0
  for (let i = 0; i < 4; i++) {
    const xs = [i + 5, i]
    if (i === 1) shelf.last = await same(xs)
    sum += xs[0]
  }
  return shelf.last[0] * 1000 + shelf.last[1] * 100 + sum
};

/** The awaited answer is returned. */
const pick = async (want: i32): Promise<i32[]> => {
  for (let i = 0; i < 4; i++) {
    const xs = [i + 5, i]
    if (i === want) return await same(xs)
  }
  return [0, 0]
};

export const main = async (): Promise<i32> => {
  const named = await stored(new Shelf())
  console.log(named)
  const direct = await storedDirectly(new Shelf())
  console.log(direct)
  const first = await pick(1)
  const second = await pick(2)
  console.log(first[0] * 1000 + first[1] * 100 + second[0] * 10 + second[1])
  return 0
};
