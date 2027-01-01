// Each class's only code is an evaluated initializer that reads nothing and
// allocates nothing. The constructor it gets still writes `this`, so it is not
// `readonly`: marked so, `opt` drops the store and the field reads as garbage.

const two = (): i32 => 2

class Sum {
  total: i32 = two() + 5
}

class Pair {
  left: i32 = two() * 3
  right: i32 = two() - 9
}

class Box<T> {
  size: i32 = two() + 1
  items: T[] = []
}

export const main = (): void => {
  const pair = new Pair()
  console.log(`${new Sum().total} ${pair.left} ${pair.right}`)
  console.log(`${new Box<i32>().size} ${new Box<string>().size}`)
}
