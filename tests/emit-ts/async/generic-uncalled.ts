// An async generic that nothing instantiates still makes the program async:
// the launcher reads the declarations, not the instances the native build
// compiles, so it awaits `main` and the spawned tasks here too.
import { awaitAll } from "nish:async"

const echo = async <T>(x: T): Promise<T> => {
  return x
};

// Whether its join is one of `Result`s, which has no Node form, is not known
// where nothing instantiates it: the body is a stub that throws.
const joins = async <T>(x: T): Promise<void> => {
  const [a, b] = await awaitAll(echo(x), echo(x))
  console.log("joined")
};

export const main = (): i32 => {
  console.log("plain")
  return 0
}
