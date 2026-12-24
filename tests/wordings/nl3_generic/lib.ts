// The other module of the NL3013 case. It is not a case itself.
export class Box<T> {
  held: T;

  constructor(held: T) {
    this.held = held;
  }
}

export const unbox = (): i32 => new Box<i32>(2).held;
