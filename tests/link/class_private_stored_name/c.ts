export class Box<T> {
  items: T[]

  constructor(first: T) {
    this.items = [first]
  }

  peek(at: i32): T {
    return this.items[at]
  }
}
