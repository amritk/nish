import { scope } from "nish/threads"

class Note {
  n: i32 = 1
}

export const runA = (): i32 => {
  const out: i32[] = [0]
  {
    using s = scope()
    s.spawn((note: Note): i32 => note.n, new Note(), out, 0)
  }
  return out[0]
}
