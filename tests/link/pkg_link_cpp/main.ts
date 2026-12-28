// WP99 S19: `nish.link.sources` takes C++ beside C. `half.cpp` throws and catches,
// so the program works only if the C++ standard library is linked and the sources
// keep their unwind tables; `greet.cc` shows the other suffix, and `plain.c` that a
// C file in the same list is still compiled as C (`class` is a name in it).
import { greetingLength, half, plain } from "./half"

export const main = (): i32 => {
  console.log(half(8))
  console.log(half(7))
  console.log(greetingLength(4))
  console.log(plain(5))
  return 0
}
