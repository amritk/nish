export class Box<T> {
  v: T

  constructor(v: T) {
    this.v = v
  }

  get(): T {
    return this.v
  }
}
