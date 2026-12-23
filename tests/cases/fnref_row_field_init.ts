// WP51 stage 1, §2.3 store row "a field initializer": a function name there is
// the store `this.f = u3` at the top of the constructor, so `u3` is in the
// field's set beside `u1`, stored by a method, and `u2`, called through a local
// of its own, stays out of it.
type F = (x: i32) => i32

const u1 = (x: i32): i32 => x + 1
const u2 = (x: i32): i32 => x * 2
const u3 = (x: i32): i32 => x + 3

class Box {
  f: F = u3
  set(f: F): void {
    this.f = f
  }
}

export const main = (): void => {
  const other: F = u2
  const b = new Box()
  const first = b.f(10)
  b.set(u1)
  console.log(`${first} ${b.f(10)} ${other(10)}`)
}
