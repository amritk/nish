// `a<T>` is a generic class named like the module, so `a<Node>` is `%struct.a$$Node`
// while the module's private `Node` is `%struct.a$.Node`.
export class a<T> {
  held: T

  constructor(held: T) {
    this.held = held
  }
}

class Node {
  value: i32 = 3
}

export const nodeOfA = (): Node => new Node()
