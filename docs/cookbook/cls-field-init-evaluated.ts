const nextId = (): i32 => 41 + 1

class Index {
  id: i32 = nextId()
  seen: Map<string, i32> = new Map<string, i32>()
  slots: i32[] = new Array<i32>(4)
}

const make = (): Index => new Index()
