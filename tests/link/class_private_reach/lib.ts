export class Node {
  first: string
  value: i32

  constructor(value: i32) {
    this.first = "lib"
    this.value = value
  }

  get(): i32 {
    return this.value
  }
}

export const makeNode = (value: i32): Node => new Node(value)
