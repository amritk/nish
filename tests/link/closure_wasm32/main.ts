// WP93 S4: a capturing arrow stored as a value, built for wasm32: the closure's slots travel in the reference on that target too.
import { sumOps, shifted } from "./ops.ts"

export const main = (): void => {
  console.log(`${sumOps(7)}`)
  console.log(`${shifted(0.5, 2.0)}`)
}
