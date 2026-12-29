import { Builder, builder } from "nish:string"
import { scope } from "nish/threads"

class Note {
  text: Builder

  constructor(text: Builder) {
    this.text = text
  }
}

const grow = (note: Note): i32 => {
  note.text.append("x")
  return note.text.length
}

export const runB = (): i32 => {
  const out: i32[] = [0]
  {
    using s = scope()
    s.spawn(grow, new Note(builder()), out, 0)
  }
  return out[0]
}
