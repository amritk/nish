// A `new` of the class itself loops whatever its arguments: each object would
// build another before its own constructor ran.
const DEPTH: i32 = 3;

class Node {
  value: i32;
  next: Node | null = new Node(DEPTH);

  constructor(value: i32) {
    this.value = value;
  }
}

export const main = (): i32 => new Node(1).value;
