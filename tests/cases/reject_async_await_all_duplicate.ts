// A name `awaitAll` declares is a `const` like any other: it may not repeat a
// name already in its scope.
import { awaitAll } from "nish:async"

const f = async (x: number): Promise<number> => {
  return x
};

const run = async (x: number): Promise<void> => {
  const [x, b] = await awaitAll(f(1), f(2))
  console.log(b)
};

const main = (): void => {};
