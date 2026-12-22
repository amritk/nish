// A handle knows the type of its value: where one kind is wanted, another is
// a compile error, never a wrong read.
import { Ref, Rt, signal } from 'nish/signals'

const twice = (r: Ref<i32>): i32 => (r.get() < 1000 ? 2 : 0)

export const main = (): i32 => {
  const rt = new Rt()
  const open = signal(rt, true)
  return twice(open.ref)
}
