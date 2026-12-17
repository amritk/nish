// WP66 S6: a method is never a C callback: C calls the pointer with its own
// arguments, and none of them is a receiver.
declare function cb_each(n: i32, f: (i: i32) => void): void

class Counter {
  total: i32 = 0
  add(i: i32): void {
    this.total = this.total + i
  }
}

export const main = (): i32 => {
  const c = new Counter()
  cb_each(3, c.add)
  return c.total
}
