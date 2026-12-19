// WP93 S3: `--emit-header` still refuses `Stage`'s function-typed field although no signature a host sees reaches it: a header lists every class's layout, and it has no C spelling for a reference (an `i32` tag), so NL2733 refuses it there as before.
import { pipeline, swapped } from "../fnref_sidecar_wasm32/stages"

export const main = (): void => {
  console.log(`${pipeline(21)}`)
  console.log(`${swapped(5)}`)
}
