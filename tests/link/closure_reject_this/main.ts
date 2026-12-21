// WP93 S4: a closure captures only `const` locals and parameters, and `this` is
// neither (NL2891).
type F = (x: i32) => i32

class Scale {
  k: i32 = 3
  make(): F {
    return (x: i32): i32 => (x > this.k ? x : this.k)
  }
}

export const main = (): i32 => {
  const f = new Scale().make()
  return f(1)
}
