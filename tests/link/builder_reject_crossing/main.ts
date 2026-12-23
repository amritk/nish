// A builder a parallel body reads: its header is in the caller's arena and its
// bytes are freed by the caller's thread.
import { Builder, builder } from "nish:string"
import { scope } from "nish/threads"

class Page {
  text: Builder
  constructor(text: Builder) {
    this.text = text
  }
}

const size = (p: Page): i32 => p.text.length

export const main = (): i32 => {
  const page = new Page(builder())
  const out: i32[] = [0]
  {
    using s = scope()
    s.spawn(size, page, out, 0)
  }
  return out[0]
}
