// expect: NL2424
// `using arena()` cannot take back a helper's working memory once the helper grows an array field, though only a number comes out.
class Scope {
  names: string[] = []
}

const count = (n: i32): i32 => {
  const scope = new Scope()
  for (let k: i32 = 0; k < n; k++) {
    scope.names.push("x")
  }
  return scope.names.length
}

export const main = (): i32 => {
  using _scratch = arena()
  return count(process.argv.length) - 1
}
