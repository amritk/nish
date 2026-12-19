// WP93 S3: `stages.ts`'s `Stage` keeps a function-typed field, built with `--emit-header`: the header lists `Stage`'s layout with the field as the `int32_t` tag the dispatcher switches on, but no exported signature hands C a `Stage`, so NL2733 does not refuse it.
import { pipeline, swapped } from "../fnref_sidecar_wasm32/stages"

export const main = (): void => {
  console.log(`${pipeline(21)}`)
  console.log(`${swapped(5)}`)
}
