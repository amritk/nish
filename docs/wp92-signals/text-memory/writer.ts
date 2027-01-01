// A string computed that hands its derivation the node's own buffer to write into.
import { TextBuf } from '../lib/text'

type Write<C> = (ctx: C, out: TextBuf) => void
class Todo { n: i32 = 0 }
class Store<C> {
  ctx: C[] = []
  fns: Write<C>[] = []
  val: TextBuf[] = []
  computedStr(c: C, f: Write<C>): i32 {
    this.ctx.push(c)
    this.fns.push(f)
    this.val.push(new TextBuf())
    return this.ctx.length - 1
  }
  update(i: i32): boolean {
    if (i < 0 || i >= this.ctx.length || i >= this.fns.length || i >= this.val.length) { return false }
    const t = this.val[i]
    const f = this.fns[i]
    const c = this.ctx[i]
    t.begin()
    f(c, t)
    return t.end()
  }
}
const label = (t: Todo, out: TextBuf): void => {
  out.str('item ')
  out.i32(t.n)
}
export const main = (): i32 => {
  const args = process.argv
  const n = args.length > 1 ? parseInt(args[1]) : 1000
  const s = new Store<Todo>()
  const t = new Todo()
  const i = s.computedStr(t, label)
  let changed = 0
  for (let k = 0; k < n; k = k + 1) {
    t.n = k
    if (s.update(i) && changed < 2000000000) { changed = changed + 1 }
  }
  console.log(`changed ${changed}`)
  return 0
}
