// A key given to `JsonWriter.key` as a string literal is quoted and escaped by
// the compiler, colon included, and written by `JsonWriter.keyQuoted` as one
// copy; any other key is scanned at run time. This program writes each key of
// one table both ways, `names[i]` and the same literal in `literal`, and counts
// the writes that differ: in `failed`, in the cursor or in any byte of the
// buffer, those past the cursor included.
//
// Each key is written in every state a key can meet (first and second in an
// object, in an array, after a key, outside any value, after the root value
// ended, after an error), minified and indented, into every buffer from empty
// to one with room to spare.
//
// The last lines come from a class of this file that is also named `JsonWriter`
// (own.ts): its literal keys reach its own `key`.
import { JsonWriter } from "nish/json"
import { ownKeys } from "./own"

/** The states a key is written in. */
const FIRST: i32 = 0
const SECOND: i32 = 1
const IN_ARRAY: i32 = 2
const AFTER_KEY: i32 = 3
const AT_ROOT: i32 = 4
const AFTER_ROOT: i32 = 5
const AFTER_ERROR: i32 = 6
const STATES: i32 = 7

const prepare = (w: JsonWriter, state: i32): void => {
  if (state === AT_ROOT) {
    return
  }
  if (state === IN_ARRAY) {
    w.beginArray()
    return
  }
  if (state === AFTER_ERROR) {
    w.endArray()
    return
  }
  w.beginObject()
  if (state === SECOND) {
    w.key("k")
    w.boolean(true)
  } else if (state === AFTER_KEY) {
    w.key("k")
  } else if (state === AFTER_ROOT) {
    w.endObject()
  }
}

/**
 * How many of `names` are printed: the two after them hold an unpaired
 * surrogate, whose bytes are no UTF-8 text, so they are only compared.
 */
const PRINTED: i32 = 23

/** `w.key(names[i])`, with the name as a literal at the call. */
const literal = (w: JsonWriter, i: i32): void => {
  if (i === 0) {
    w.key("")
  } else if (i === 1) {
    w.key("a")
  } else if (i === 2) {
    w.key("id")
  } else if (i === 3) {
    w.key(("name"))
  } else if (i === 4) {
    w.key("country")
  } else if (i === 5) {
    w.key("abcdefghijklmnopqrstuvwxyz")
  } else if (i === 6) {
    w.key("a\"b")
  } else if (i === 7) {
    w.key("c\\d")
  } else if (i === 8) {
    w.key("\"")
  } else if (i === 9) {
    w.key("\\\\")
  } else if (i === 10) {
    w.key("e\nf")
  } else if (i === 11) {
    w.key("\b\t\f\r")
  } else if (i === 12) {
    w.key("x\x00y")
  } else if (i === 13) {
    w.key("\x01\x1f")
  } else if (i === 14) {
    w.key("\x7f")
  } else if (i === 15) {
    w.key("é")
  } else if (i === 16) {
    w.key("日本語")
  } else if (i === 17) {
    w.key("🙂")
  } else if (i === 18) {
    w.key("\u2028")
  } else if (i === 19) {
    w.key("\u2029")
  } else if (i === 20) {
    w.key("</script>")
  } else if (i === 21) {
    w.key("/")
  } else if (i === 22) {
    w.key(" ")
  } else if (i === 23) {
    w.key("\ud800")
  } else if (i === 24) {
    w.key("a\udc00b")
  }
}

/** What is left in `w` once the value after the key is written and the object closed. */
const finish = (w: JsonWriter): string => {
  const afterKey = `${w.failed}/${w.end}`
  w.boolean(true)
  w.endObject()
  return `${afterKey} ${w.failed}/${w.end} ${w.complete() ? w.text() : "-"}`
}

/** Whether two buffers hold the same bytes, those past the cursor too. */
const sameBytes = (a: u8[], b: u8[]): boolean => {
  if (a.length !== b.length) {
    return false
  }
  for (let i: i32 = 0; i < toI32(a.length) && i < toI32(b.length); i += 1) {
    if (a[i] !== b[i]) {
      return false
    }
  }
  return true
}

const writer = (capacity: i32, indent: i32): JsonWriter => {
  const w = new JsonWriter(new Array<u8>(capacity), 0)
  if (indent > 0) {
    w.setIndent(indent)
  }
  return w
}

export const main = (): i32 => {
  const names: string[] = [
    "",
    "a",
    "id",
    "name",
    "country",
    "abcdefghijklmnopqrstuvwxyz",
    "a\"b",
    "c\\d",
    "\"",
    "\\\\",
    "e\nf",
    "\b\t\f\r",
    "x\x00y",
    "\x01\x1f",
    "\x7f",
    "é",
    "日本語",
    "🙂",
    "\u2028",
    "\u2029",
    "</script>",
    "/",
    " ",
    "\ud800",
    "a\udc00b",
  ]
  let cases: i32 = 0
  let different: i32 = 0
  for (let i: i32 = 0; i < toI32(names.length); i += 1) {
    for (let state: i32 = 0; state < STATES; state += 1) {
      for (let indent: i32 = 0; indent <= 2; indent += 2) {
        for (let capacity: i32 = 0; capacity <= 80; capacity += 1) {
          const scanned = writer(capacity, indent)
          prepare(scanned, state)
          scanned.key(names[i])
          const quoted = writer(capacity, indent)
          prepare(quoted, state)
          literal(quoted, i)
          cases += 1
          const same = sameBytes(scanned.buf, quoted.buf)
          if (finish(scanned) !== finish(quoted) || !same) {
            different += 1
          }
        }
      }
    }
  }
  console.log(`${cases} cases, ${different} different`)
  for (let i: i32 = 0; i < PRINTED; i += 1) {
    const w = writer(256, 0)
    w.beginObject()
    literal(w, i)
    w.boolean(true)
    w.endObject()
    console.log(w.text())
  }
  console.log(ownKeys())
  return 0
}
