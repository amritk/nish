// WP93 S1: a generic alias of a function type, instantiated at each use. A
// generic factory takes `Derive<C, T>` and stores it as a reference in a
// generic class's field; `computed(rt, t, rowLabel)` infers `C` from `t` and
// `T` from what `rowLabel` returns; a reference declared `Derive<Todo, i32>`
// passes the same way.
type Derive<C, T> = (ctx: C) => T

class Rt {
  made: i32 = 0
}

class Todo {
  title: string
  done: boolean
  constructor(title: string, done: boolean) {
    this.title = title
    this.done = done
  }
}

class Computed<C, T> {
  ctx: C
  fn: Derive<C, T> | null = null
  constructor(rt: Rt, ctx: C) {
    rt.made = rt.made + 1
    this.ctx = ctx
  }
}

const computed = <C, T>(rt: Rt, ctx: C, fn: Derive<C, T>): Computed<C, T> => {
  const c = new Computed<C, T>(rt, ctx)
  c.fn = fn
  return c
}

const read = <C, T>(c: Computed<C, T>, fallback: T): T => {
  const fn = c.fn
  if (fn !== null) {
    return fn(c.ctx)
  }
  return fallback
}

const rowLabel = (t: Todo): string => (t.done ? `[x] ${t.title}` : `[ ] ${t.title}`)
const titleLength = (t: Todo): i32 => t.title.length
const twice = (n: i32): i32 => n * 2

export const main = (): void => {
  const rt = new Rt()
  const t = new Todo("write tests", false)
  const label = computed(rt, t, rowLabel)
  const length: Derive<Todo, i32> = titleLength
  const size = computed(rt, t, length)
  const doubled = computed(rt, 21, twice)
  console.log(read(label, ""))
  t.done = true
  console.log(read(label, ""))
  console.log(`${read(size, 0)} ${read(doubled, 0)} ${rt.made}`)
  const direct: Derive<Todo, string> = rowLabel
  console.log(direct(t))
}
