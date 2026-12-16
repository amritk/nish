// WP93 S1: a type parameter only a generic function-type alias names is
// inferred from the reference argument; a `null` argument gives nothing to
// infer `T` from, so the call is refused and the message names the explicit
// form.
type Derive<C, T> = (ctx: C) => T

class Todo {
  title: string
  constructor(title: string) {
    this.title = title
  }
}

const computed = <C, T>(ctx: C, fn: Derive<C, T> | null): i32 => {
  if (fn === null) {
    return 0
  }
  return 1
}

export const main = (): i32 => {
  return computed(new Todo("x"), null)
}
