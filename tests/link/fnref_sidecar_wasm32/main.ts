// WP93 S3: `stages.ts`'s `Stage` keeps a function-typed field, built for a plain wasm32 module, the baseline a sidecar build matches.
import { pipeline, swapped } from "./stages"

export const main = (): void => {
  console.log(`${pipeline(21)}`)
  console.log(`${swapped(5)}`)
}
