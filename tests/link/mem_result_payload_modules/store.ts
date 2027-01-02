// The constructors are the last thing in this file on purpose: the file is
// longer than `main.ts`, so a node id of theirs is past the end of `main.ts`'s
// tables, and a walk that looks one up there fails instead of guessing.

export const digits = (text: string): i32 => {
  let count = 0
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i)
    if (c >= 48 && c <= 57) {
      count++
    }
  }
  return count
}

export const spaces = (text: string): i32 => {
  let count = 0
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i)
    if (c === 32 || c === 9 || c === 10 || c === 13) {
      count++
    }
  }
  return count
}

export const capitals = (text: string): i32 => {
  let count = 0
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i)
    if (c >= 65 && c <= 90) {
      count++
    }
  }
  return count
}

export const overwrite = (): i32 => {
  const junk: string[] = []
  for (let i = 0; i < 64; i++) {
    junk.push(`overwrite the rewound arena ${i}`)
  }
  return junk.length
}

export class Shelf {
  last: string
  constructor() {
    this.last = ""
  }
}

/** Holds the text in itself and nowhere else. */
export class Request {
  body: string
  size: i32
  constructor(size: i32, body: string) {
    this.size = size + body.length
    this.body = body
  }
}

/** Also leaves the text on a shelf that outlives it. */
export class Filed {
  body: string
  constructor(shelf: Shelf, body: string) {
    this.body = body
    shelf.last = body
  }
}
