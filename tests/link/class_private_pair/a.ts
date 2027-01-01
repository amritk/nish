// One half of the pair: a private `Node`, `Box<T>` and `Shape`.
class Node {
  value: i32
  next: Node | null = null

  constructor(value: i32) {
    this.value = value
  }

  sum(): i32 {
    const next = this.next
    return next === null ? this.value : this.value + next.sum()
  }
}

class Box<T> {
  item: T

  constructor(item: T) {
    this.item = item
  }
}

interface Shape {
  side: i32
}

const area = (shape: Shape): i32 => shape.side * shape.side

export const listed = (): Node => {
  const head = new Node(40)
  head.next = new Node(2)
  return head
}

export const fromA = (): i32 => {
  const shape: Shape = { side: 3 }
  return listed().sum() + new Box<i32>(5).item + area(shape)
}
