class Leaf {
  value: i32

  constructor(value: i32) {
    this.value = value
  }
}

class Tree {
  kids: i32[] = []
  left: Leaf = new Leaf(7)
}

const make = (): Tree => new Tree()
