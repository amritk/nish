// WP93 S3: `stages.ts`'s `Stage` keeps a function-typed field, built with `--emit-napi`: the N-API shim describes only what an exported signature reaches, and none reaches `Stage`, so NL2733 does not refuse it.
import { pipeline, swapped } from "../fnref_sidecar_wasm32/stages"

export const main = (): void => {
  console.log(`${pipeline(21)}`)
  console.log(`${swapped(5)}`)
}
