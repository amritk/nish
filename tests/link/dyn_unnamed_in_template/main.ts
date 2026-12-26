// A `Dyn<I>` written only in a generic function and a generic class, called
// from a module that imports neither `Dyn` nor what `I`'s methods return.
import { moved, opened, Reader } from "./generic"
import { Fresh, Kept } from "./holders"

export const main = (): void => {
  console.log(opened(1, new Fresh(3)))
  console.log(opened("a", new Kept(8)))
  console.log(moved(1, new Fresh(3)))
  console.log(moved("a", new Kept(8)))
  const reader = new Reader<i32>(1)
  console.log(reader.size(new Fresh(3)))
  console.log(reader.size(new Kept(8)))
}
