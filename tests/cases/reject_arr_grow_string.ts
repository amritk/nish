// `grow` fills its new slots with the zero value of `T` (WP65 S2), and a
// `string` has none: `grow<string>` meets the refusal `new Array<string>(n)`
// gets, at the `new Array<T>(k)` in std/array.ts's `grow`.
import { grow } from "nish/array"

export const main = (): void => {
  const names: string[] = ["a"]
  grow(names, 3)
  console.log(names.length)
}
