// A length checked before an `await` says nothing after it: while this task is
// suspended, another holding the same array may pop it (`isAwait` in
// `src/analysis/bounds.ts`). `sum` reads in a loop that suspends, and must reload the
// length and the elements after the `await`, so it stops at the three the
// popper leaves. `store` and `add` each check `i` against the length and then
// suspend before the store; each keeps its bounds check (`expected.panics`),
// and `add`'s, run below, panics where the popper left one element.
import { awaitAll, sleep } from "nish:async"
import { Box, nine, popTo } from "./lib"

const fill = (b: Box): void => {
  while (b.xs.length < 8) {
    b.xs.push(b.xs.length)
  }
}

const sum = async (b: Box): Promise<i32> => {
  let s = 0
  const xs = b.xs
  for (let i = 0; i < xs.length; i++) {
    s = s + xs[i]
    if (i === 2) {
      await sleep(1)
    }
  }
  return s
}

const store = async (b: Box): Promise<i32> => {
  const xs = b.xs
  const i = 5
  if (i < xs.length) {
    xs[i] = await nine()
  }
  return 0
}

const add = async (b: Box): Promise<i32> => {
  const xs = b.xs
  const i = 5
  if (i < xs.length) {
    const v = await nine()
    xs[i] += v
  }
  return 0
}

export const main = async (): Promise<i32> => {
  const b = new Box()
  fill(b)
  const [s, left] = await awaitAll(sum(b), popTo(b, 3))
  console.log(`${s} ${left}`)
  fill(b)
  if (b.xs.length > 100) {
    await store(b)
  }
  const [added, last] = await awaitAll(add(b), popTo(b, 1))
  console.log(`${added} ${last}`)
  return 0
};
