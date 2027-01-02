export class Req {
  body: string
  constructor(body: string) {
    this.body = body
  }
}

export class Shelf {
  last: string
  constructor() {
    this.last = ""
  }
}

export class Book {
  names: string[]
  constructor(names: string[]) {
    this.names = names
  }
  at(i: i32): Result<string, i32> {
    return i >= 0 && i < this.names.length ? Ok(this.names[i]) : Err(1)
  }
}

export const find = (names: string[], i: i32): Result<string, i32> =>
  i >= 0 && i < names.length ? Ok(names[i]) : Err(1)

export const fresh = (names: string[], i: i32): Result<string, i32> =>
  i >= 0 && i < names.length ? Ok(`${names[i]}!`) : Err(1)

export const sized = (read: Result<string, i32>): i32 => {
  if (read.isErr()) {
    return 0
  }
  const parts: string[] = []
  parts.push(read.value)
  return parts[0].length
}

export const body = (read: Result<string, i32>): string => {
  if (read.isErr()) {
    return ""
  }
  const request = new Req(read.value)
  return request.body
}

export const file = (read: Result<string, i32>, shelf: Shelf): i32 => {
  if (read.isErr()) {
    return 0
  }
  const parts = [read.value]
  shelf.last = parts[0]
  return parts.length
}

export const overwrite = (): i32 => {
  const junk: string[] = []
  for (let i = 0; i < 64; i++) {
    junk.push(`overwrite the rewound arena ${i}`)
  }
  return junk.length
}
