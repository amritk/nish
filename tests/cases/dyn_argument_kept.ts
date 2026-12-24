// WP60 S2: `rename` keeps its argument, so the string each round of the loop
// builds outlives `set`. A dispatcher is a method of its interface: the call's
// first written argument is parameter 1, after `this`, and an escape proof that
// took it for the receiver would free the string while `p` and `q` hold it.
import { Dyn } from "nish:dyn"
interface Named {
  name(): string
  rename(s: string): void
}
class P implements Named {
  s: string = "p"
  name(): string {
    return this.s
  }
  rename(s: string): void {
    this.s = s
  }
}
class Q implements Named {
  t: string = "q"
  n: i32 = 0
  name(): string {
    return `${this.t}${this.n}`
  }
  rename(s: string): void {
    this.t = s
    this.n = 1
  }
}
const set = (d: Dyn<Named>, k: i32): void => {
  d.rename(`name-${k}`)
}
const pick = (a: Dyn<Named>, b: Dyn<Named>, k: i32): Dyn<Named> => (k === 0 ? a : b)
export const main = (): i32 => {
  const p = new P()
  const q = new Q()
  const before = p.s
  for (let i: i32 = 0; i < 3; i++) {
    set(p, i)
    set(q, i * 10)
  }
  const junk = `${before}-junk-junk`
  console.log(`${p.name()} ${q.name()} ${pick(p, q, 0).name()} ${pick(p, q, 1).name()} ${junk} ${p.s}`)
  return 0
}
