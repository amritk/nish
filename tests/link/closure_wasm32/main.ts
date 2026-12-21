// WP93 S4: a capturing arrow stored as a value, built for wasm32: the closure's slots travel in the reference on that target too.
// WP93 S8: the third line reads one back out of a Map value.
import { sumOps, shifted, fromMap } from "./ops.ts"

export const main = (): void => {
  console.log(`${sumOps(7)}`)
  console.log(`${shifted(0.5, 2.0)}`)
  console.log(`${fromMap("scale", 6, 7)}`)
}
