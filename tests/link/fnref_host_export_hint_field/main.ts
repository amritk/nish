// #4383: the refused field is in `engine.ts`, but what lets a host reach it is
// `format.ts`'s `useEngine`. NL2733 names `useEngine` and `format.ts`: moving
// `engine.ts` alone into a package would leave the field refused.
import { format } from "./format"

export const run = (n: i32): i32 => format(n)

export const main = (): void => {
  console.log("built")
}
