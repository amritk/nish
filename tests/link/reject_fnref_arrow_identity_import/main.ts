// WP51 stage 3 (NL2875): the arrow `make` returns is lifted once, in ops.ts,
// so `a` and `b` would be one reference where Node holds two functions.
import { make } from "./ops.ts"

export const main = (): void => {
  const a = make()
  const b = make()
  console.log(a !== b)
};
