// A generic class named `ByValue` takes the global's place, so `ByValue<i32>`
// is an object of that class, which C cannot be handed.
class ByValue<T> {
  held: T
  constructor(held: T) {
    this.held = held
  }
}

declare function take(box: ByValue<i32>): i32

export const main = (): i32 => take(new ByValue<i32>(4))
