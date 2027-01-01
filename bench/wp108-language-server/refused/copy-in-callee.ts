// expect: NL2615
// The copy that works, in a helper that is handed the root too and runs a parser: refused, as if the bytes could grow.
import { enterWith, region } from "nish:region"

class Doc {
  text: string = ""
  words: string[] = []
}

class Parser {
  doc: Doc
  constructor(doc: Doc) {
    this.doc = doc
  }

  file(): void {
    this.doc.words.push(this.doc.text.slice(0, 1))
  }
}

const received = (b: u8[]): string => String.fromBytes(b, 0, b.length)

const load = (doc: Doc, b: u8[]): void => {
  doc.text = received(b)
  new Parser(doc).file()
}

export const main = (): i32 => {
  const typed: u8[] = [108, 101, 116]
  const r = region(() => new Doc())
  return enterWith(r, typed, (doc, b): i32 => {
    load(doc, b)
    return 0
  })
}
