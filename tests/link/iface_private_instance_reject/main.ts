// Two private generic interfaces of one name, both instantiated at `i32`: a
// class that implements this module's `I<i32>` is not `./lib`'s `I<i32>`, whose
// first field is a string. Comparing the instantiations by name accepted it and
// read `value` at the wrong offset (WP57 S3d).
import { own, read } from "./lib"

interface I<T> {
  value: T
}

class Holder implements I<i32> {
  value: i32 = 4
}

const mine = (it: I<i32>): i32 => it.value

export const main = (): i32 => {
  const holder = new Holder()
  return own() + mine(holder) + read(holder)
}
