// The other half: the same three names, each with other fields.
class Node {
  label: string
  weight: f64

  constructor(label: string, weight: f64) {
    this.label = label
    this.weight = weight
  }

  text(): string {
    return `${this.label}=${this.weight}`
  }
}

class Box<T> {
  count: i32
  items: T[]

  constructor(item: T) {
    this.count = 2
    this.items = [item, item]
  }
}

interface Shape {
  name: string
  corners: i32
}

const named = (shape: Shape): string => `${shape.name}:${shape.corners}`

export const labelled = (): Node => new Node("w", 1.5)

export const fromB = (): string => {
  const shape: Shape = { name: "square", corners: 4 }
  const box = new Box<i32>(7)
  let total: i32 = box.count
  for (const item of box.items) {
    total += item
  }
  return `${labelled().text()} ${total} ${named(shape)}`
}
