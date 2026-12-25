// WP57 S3e: the local name of a renamed class or interface in each place a type
// or a class name is written: a constraint, an `implements` of a generic class, a
// type argument, a field, an array, a nullable, a `Map` value and the target of a
// typed JSON decode.
import { JsonLimits } from "nish/json-tokenizer"
import { JSON_DECODE_OK, JsonDecoder, jsonDecode } from "nish/json-typed"
import { Box as Cell, Named as Keyed, Row as Entry } from "./shapes"

class Tagged<T> implements Keyed {
  id: i32
  extra: T

  constructor(id: i32, extra: T) {
    this.id = id
    this.extra = extra
  }
}

class Page {
  first: Entry = new Entry()
  rest: Entry[] = []
  last: Entry | null = null
}

const idOf = <T extends Keyed>(value: T): i32 => value.id

const decoderOf = (text: string): JsonDecoder => {
  const out = new Array<u8>(toI32(text.length))
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(text.length); i += 1) {
    out[i] = toU8(text.charCodeAt(i))
  }
  return new JsonDecoder(out, 0, toI32(out.length), new JsonLimits())
}

export const main = (): i32 => {
  const entry = new Entry()
  const decoder = decoderOf("{\"id\":7,\"tag\":\"seven\"}")
  jsonDecode(decoder, entry)
  console.log(decoder.failed === JSON_DECODE_OK ? `${entry.id} ${entry.tag}` : "failed")

  const page = new Page()
  page.rest.push(entry)
  page.last = entry
  const last = page.last
  console.log(`${page.first.tag} ${page.rest[0].id} ${last !== null ? last.tag : "null"}`)

  const byName = new Map<string, Entry>()
  byName.set("seven", entry)
  const found = byName.get("seven")
  console.log(found !== undefined ? `${found.id}` : "missing")

  const cell = new Cell<Entry>(entry)
  console.log(`${cell.value.tag} ${idOf(new Tagged<string>(5, "x"))}`)
  return 0
}
