class Node {
  first: f64 = 1.5
  value: i32 = 2
}

export const fromFlat = (): i32 => new Node().value
