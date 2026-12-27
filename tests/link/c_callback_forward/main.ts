// WP66 S6: a function parameter passed on to C, across modules. `each` is
// `./lib`'s and `cube` is private to this module, so the instance of `each`
// compiled for it names a function of another object: `cube` keeps a symbol the
// linker can see, and hides it. `other`'s `cube` is a second function with the
// same name, so each instance has to reach its own.
import { each, eachOrNone } from "./lib"
import { sumOfOther } from "./other"

const cube = (i: i32): i32 => i * i * i

export const main = (): i32 => {
  console.log(`cube ${each(4, cube)}`)
  console.log(`other ${sumOfOther(4)}`)
  console.log(`nullable ${eachOrNone(4, cube)}`)
  return 0
}
