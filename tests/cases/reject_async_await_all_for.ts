// `awaitAll`, like `await`, stands at the top of a statement: a `for`
// initializer is not one.
import { awaitAll } from "nish:async"

const f = async (x: number): Promise<number> => {
  return x
};

const run = async (): Promise<void> => {
  for (const [a, b] = await awaitAll(f(1), f(2)); a < b; ) {
    return
  }
};

const main = (): void => {};
