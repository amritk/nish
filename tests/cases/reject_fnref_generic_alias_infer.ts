// WP93 S1: a type parameter is inferred from a reference argument through
// the alias's body. `Tagged`'s body never names `T`, so nothing the call
// passes binds it, and the refusal names `T` as unused by the function type.
type Tagged<C, T> = (ctx: C) => i32

class Todo {
  title: string
  constructor(title: string) {
    this.title = title
  }
}

const tagged = <C, T>(ctx: C, fn: Tagged<C, T>): i32 => fn(ctx)

const size = (t: Todo): i32 => t.title.length

export const main = (): i32 => {
  return tagged(new Todo("x"), size)
}
