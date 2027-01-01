// A string computed whose derivation runs in an `arena()` block, its answer copied
// to a slot the node keeps. Only a derivation that stores nothing compiles so.
type Derive<C, T> = (ctx: C) => T
class Todo { n: i32 = 0 }
class Slot {
  bytes: u8[]
  len: i32 = 0
  constructor() { this.bytes = new Array<u8>(16) }
  /** Copies `s` over the old text when it fits: -1 unchanged, 0 changed, else the bytes it needs. */
  assign(s: string): i32 {
    const n = s.length
    const b = this.bytes
    if (n > b.length) {
      return n
    }
    let same = n === this.len
    for (let i = 0; i < n && i < b.length; i = i + 1) {
      const c = toU8(s.charCodeAt(i))
      if (b[i] !== c) {
        same = false
        b[i] = c
      }
    }
    this.len = n
    return same ? -1 : 0
  }
  grow(n: i32): void {
    if (n > 0 && n < 1000000000) {
      const m = n * 2
      if (m >= 0) {
        this.bytes = new Array<u8>(m)
      }
    }
  }
}
class Store<C> {
  ctx: C[] = []
  fns: Derive<C, string>[] = []
  val: Slot[] = []
  computedStr(c: C, f: Derive<C, string>): i32 {
    this.ctx.push(c)
    this.fns.push(f)
    this.val.push(new Slot())
    return this.ctx.length - 1
  }
  update(i: i32): boolean {
    if (i < 0 || i >= this.ctx.length || i >= this.fns.length || i >= this.val.length) { return false }
    const need = this.derive(i)
    if (need <= 0) { return need === 0 }
    if (i < this.val.length) { this.val[i].grow(need) }
    return this.derive(i) === 0
  }
  derive(i: i32): i32 {
    let r = -1
    {
      using a = arena()
      if (i >= 0 && i < this.ctx.length && i < this.fns.length) {
        const s = this.fns[i](this.ctx[i])
        if (i < this.val.length) { r = this.val[i].assign(s) }
      }
    }
    return r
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
