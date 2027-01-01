// WP66 S6: a function reference held in a variable is a tag this program's
// dispatchers read, never an address, so a forwarder given one is refused at
// its C call: the parameter it passes on is that variable.
declare function cb_each(n: i32, f: (i: i32) => i32): i32

const each = (n: i32, f: (i: i32) => i32): i32 => cb_each(n, f)

const twice = (i: i32): i32 => i * 2

export const main = (): i32 => {
  const g = twice
  return each(3, g)
}
