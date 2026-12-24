// WP95 S1 pair: `?.` in the three places wp95_optional_chain_old.ts guards with
// `!== null`: a field read, a method call and a chain of two links. Both files
// print the same line; docs/wp95-adoption.md (S1) compares their code at
// --profile speed.
class Node {
  id: i32
  next: Node | null
  constructor(id: i32, next: Node | null) {
    this.id = id
    this.next = next
  }
  weight(): i32 {
    return this.id * 3
  }
}

const idOf = (n: Node | null): i32 => n?.id ?? -1

const weightOf = (n: Node | null): i32 => n?.weight() ?? 0

const nextId = (n: Node | null): i32 => n?.next?.id ?? -1

export const main = (): i32 => {
  const c = new Node(3, null)
  const b = new Node(2, c)
  const a = new Node(1, b)
  let total: i32 = 0
  for (let k: i32 = 0; k < 2000; k++) {
    const r = k % 4
    const n: Node | null = r === 0 ? a : r === 1 ? b : r === 2 ? c : null
    total += idOf(n) + weightOf(n) + nextId(n)
  }
  console.log(`${total}`)
  return 0
}
