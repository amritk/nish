// `new` with a module constant, a generic class, and a class that reads a
// top-level function: each runs in the constructor, so each was refused when
// an initializer had to be a literal.
const START: i32 = 3;

class Leaf {
  value: i32;

  constructor(value: i32) {
    this.value = value;
  }
}

class Box<T> {
  value: T;

  constructor(value: T) {
    this.value = value;
  }
}

export class Tree {
  left: Leaf = new Leaf(START);
  box: Box<i32> = new Box<i32>(1);
  xs: i32[] = [1];
}

export const main = (): i32 => {
  const t = new Tree();
  console.log(t.left.value + t.box.value);
  console.log(t.xs.length);
  return 0;
};
