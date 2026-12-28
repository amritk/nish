class Node {
  value: i32
  next: Node | null = null

  constructor(value: i32) {
    this.value = value
  }
}

const valueOr = (n: Node | null, fallback: i32): i32 => (n !== null ? n.value : fallback)

const sum = (head: Node | null): i32 => {
  let total = 0
  let cur: Node | null = head
  while (cur !== null) {
    total += cur.value
    cur = cur.next
  }
  return total
}

// `(Node | null)[]`, which is where a type needs its parentheses: `Node |
// null[]` would group the other way. The element loads as a nullable and
// narrows like any local once it is bound to one.
const firstValue = (slots: (Node | null)[]): i32 => {
  const head = slots[0]
  return head !== null ? head.value : 0
}
