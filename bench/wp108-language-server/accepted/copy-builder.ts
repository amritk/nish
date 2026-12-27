// The same copy with no loop: a helper that answers a builder's text.
import { enter, regionWith } from "nish:region"
import { builder } from "nish:string"

class Doc {
  text: string
  constructor(text: string) {
    this.text = text
  }
}

const copy = (s: string): string => {
  const out = builder()
  out.append(s)
  return out.toString()
}

export const main = (): i32 => {
  const typed = `let ${process.argv.length}`
  const r = regionWith(typed, (s) => new Doc(copy(s)))
  return enter(r, (doc) => doc.text.length) - typed.length
}
