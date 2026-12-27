class Node {
  value: i32 = 1
}

export const fromNested = (): i32 => new Node().value
