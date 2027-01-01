// WP60 S1: a generic interface's signature takes its type argument, so
// `Box implements Container<i32>` must define `get(): i32`.
interface Container<T> {
  get(): T;
}

class Box implements Container<i32> {
  value: i32;

  constructor(value: i32) {
    this.value = value;
  }

  get(): i32 {
    return this.value;
  }
}

const read = <C extends Container<i32>>(c: C): i32 => c.get();

export const test = (): number => read(new Box(42));
