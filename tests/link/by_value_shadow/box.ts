// A generic class named `ByValue`, exported: an importer's `ByValue` is this one.
export class ByValue<T> {
  held: T
  constructor(held: T) {
    this.held = held
  }
}

export const unbox = (box: ByValue<i32>): i32 => box.held
