// A string computed that keeps the string its derivation answers: every update
// leaves the string before it in the arena.
type Derive<C, T> = (ctx: C) => T
class Todo { n: i32 = -1 }
class Store<C> {
  ctx: C[] = []
  fns: Derive<C, string>[] = []
  val: string[] = []
  computedStr(c: C, f: Derive<C, string>): i32 {
    this.ctx.push(c)
    this.fns.push(f)
    this.val.push(f(c))
    return this.ctx.length - 1
  }
  update(i: i32): boolean {
    if (i < 0 || i >= this.ctx.length || i >= this.fns.length || i >= this.val.length) { return false }
    const s = this.fns[i](this.ctx[i])
    if (i >= this.val.length || s === this.val[i]) { return false }
    this.val[i] = s
    return true
  }
}
const label = (t: Todo): string => `item ${t.n}`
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
