// The root grants the C source to the package it links as `mul`, and the grant
// covers it under the name `pkg_app` imports it by.
import { product } from "pkg_app"

export const main = (): i32 => {
  console.log(product(6, 7))
  return 0
}
