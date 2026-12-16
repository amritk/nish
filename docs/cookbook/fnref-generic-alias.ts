// A generic function-type alias taken by a generic function. `Derive<C, T>`
// is the function type with `C` and `T` put in, so `keep` is instantiated
// for `Todo` and `string` (both inferred from the call) and stores the `i32`
// tag of `label` in the generic class's field.
type Derive<C, T> = (ctx: C) => T

class Todo {
  title: string
  constructor(title: string) {
    this.title = title
  }
}

class Computed<C, T> {
  ctx: C
  fn: Derive<C, T>
  constructor(ctx: C, fn: Derive<C, T>) {
    this.ctx = ctx
    this.fn = fn
  }
}

const keep = <C, T>(ctx: C, fn: Derive<C, T>): Computed<C, T> =>
  new Computed<C, T>(ctx, fn)

const label = (t: Todo): string => t.title

export const run = (t: Todo): string => {
  const c = keep(t, label)
  const f = c.fn
  return f(c.ctx)
}
