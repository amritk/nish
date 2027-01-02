// #4383: the refused field is in `engine.ts`, but what lets a host reach it is
// `format.ts`'s `useEngine`, since the command names `format.ts`. NL2733 names
// `useEngine` and `format.ts`: leaving `engine.ts` alone out of the command would
// leave the field refused.
import { format } from "./format"

export const run = (n: i32): i32 => format(n)

export const main = (): void => {
  console.log("built")
}
