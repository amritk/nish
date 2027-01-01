// WP56: an exported function that answers a string has no arena scope, so its
// builders wait for its caller's. A C host has no such scope: with
// `--emit-header` the function frees them itself (`settleBuilderScopes` in
// src/analysis/attributes.ts), which `builder_runtime` in tests/run.js pins.
// `opened` is described too, being in the header's module, and must not free the
// builder it answers: the second builder would take its bytes.
import { Builder, builder } from "nish:string"

const opened = (name: string): Builder => {
  const out = builder()
  out.append("hello, ")
  out.append(name)
  return out
}

export const greeting = (name: string): string => {
  const out = opened(name)
  const other = builder()
  other.append("overwritten!")
  out.append(other.toString())
  return out.toString()
}
