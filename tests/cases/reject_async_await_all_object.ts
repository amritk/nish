// An object pattern over `awaitAll` is named for what it is, not as a non-`awaitAll` await.
import { awaitAll } from "nish:async"

const load = async (x: i32): Promise<i32> => {
  return x
};

const run = async (): Promise<i32> => {
  const { a, b } = await awaitAll(load(1), load(2))
  return a + b
};

export const main = (): i32 => 0
