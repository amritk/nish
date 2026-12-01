// A negative of arr_bounds_exit_fact: `orReturn()` is a return no `return`
// statement shows. `check` reads `xs[i]` before its one `return`, but
// `mayFail(n).orReturn()` may return before that read, so `use`'s `xs[i]`
// after the call keeps its bounds check. `nested` returns early from inside
// its `return` expression, before `xs[i]`, and `pick`'s `xs[i]` keeps its
// check too. Without `orReturn()` refusing the gathering, both are proven.
const mayFail = (n: i32): Result<i32, string> => {
  if (n > 0) {
    return Err("bad")
  }
  return Ok(n)
}

const check = (xs: i32[], i: i32, n: i32): Result<i32, string> => {
  const a = mayFail(n).orReturn()
  const v = xs[i]
  return Ok(a + v)
}

const use = (xs: i32[], i: i32, n: i32): i32 => {
  const r = check(xs, i, n)
  return xs[i] + r.unwrapOr(0)
}

const nested = (xs: i32[], i: i32, n: i32): Result<i32, string> => {
  return Ok(mayFail(n).orReturn() + xs[i])
}

const pick = (xs: i32[], i: i32, n: i32): i32 => {
  const r = nested(xs, i, n)
  return xs[i] + r.unwrapOr(0)
}

export const main = (): number => {
  const xs: i32[] = [10, 20, 30]
  const i: i32 = process.argv.length > 99 ? 2 : 0
  console.log(use(xs, i, 0) + use(xs, i, 1))
  console.log(pick(xs, i, 0) + pick(xs, i, 1))
  return 0
}
