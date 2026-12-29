// WP97 S10: a page passes a string to a wasm export. `main` is the native
// round trip of the same functions; tests/suite/wasm.js (`wasm-string-param`)
// builds this module, format.ts and page.ts for wasm32 and drives each through
// its loader with drive.mjs.
import { byteAt, bytes, format, same, stamp } from "./format"
import { echo } from "./page"

/** A string the module keeps between calls (root storage, WP55). */
class Note {
  text: string
  constructor(text: string) {
    this.text = text
  }
}

const notes = new Array<Note | null>(1)

export const keep = (text: string): void => {
  notes[0] = new Note(text)
}

export const kept = (): string => {
  const note = notes[0]
  return note === null ? "" : note.text
}

export const main = (): i32 => {
  console.log(format("a.ts", "let x = 1  \n\n"))
  console.log(format("a.md", "text  "))
  console.log(`${bytes("")} ${bytes("é\u{1D11E}")} ${byteAt("abc", 2)} ${byteAt("abc", 3)}`)
  const out = [toU8(0)]
  console.log(`${stamp(out, "name", true, 7)} ${out[0]}`)
  keep("first")
  keep(same("second"))
  console.log(echo(kept()))
  return 0
}
