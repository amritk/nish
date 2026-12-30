// #4383: the entry's own `run` hands `Pair`, and through it `Engine`, to a host,
// so neither dropping `helper`'s export nor moving `engine.ts` would help.
// NL2733 names neither, though `helper` is the one that spells `Engine`.
import { Pair, helper } from "./engine"

export const run = (p: Pair, n: i32): i32 => helper(p.engine, n)

export const main = (): void => {
  console.log("built")
}
