// `withCapacity` fills nothing (WP65 S2), so unlike `grow` it has no zero to
// refuse: a `string[]` copy with room ahead compiles, keeps its elements and
// pushes past them, called from another module.
import { roomy } from "./names"

export const main = (): void => {
  const names: string[] = ["a", "b"]
  const more = roomy(names, 4)
  more.push("c")
  more.push("d")
  console.log(more.length)
  console.log(names.length)
  console.log(more.join(","))
}
