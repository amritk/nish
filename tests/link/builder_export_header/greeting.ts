// WP56: an exported function that answers a string has no arena scope, so its
// builders wait for its caller's. A C host has no such scope: with
// `--emit-header` the function frees them itself (`settleBuilderScopes` in
// src/analysis/attributes.ts), which `builder_runtime` in tests/run.js pins.
import { builder } from "nish:string"

export const greeting = (name: string): string => {
  const out = builder()
  out.append("hello, ")
  out.append(name)
  return out.toString()
}
