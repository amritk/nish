// `--deny-misuse` with `--allow-panics` and a `noPanic` list refuses a
// `misuse` only inside that list: `held.ts` is refused, `free.ts` and this
// unlisted entry are not.
import { pickFree } from "./free";
import { pickHeld } from "./held";

export const main = (): i32 => pickHeld(0) + pickFree(0);
