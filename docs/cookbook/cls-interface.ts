interface Pair {
  first: i32
  second: i32
}

class Ordered implements Pair {
  first: i32
  second: i32

  constructor(a: i32, b: i32) {
    this.first = a
    this.second = b
  }
}

const swap = (p: Pair): Pair => ({ first: p.second, second: p.first })

const asPair = (o: Ordered): Pair => o
