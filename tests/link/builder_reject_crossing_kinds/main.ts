// Each kind of value that can hold a builder is refused as a class field is:
// an array, a nullable, a `Result`, a union and a map.
import { Builder, builder } from "nish:string"
import { scope } from "nish/threads"

enum Kind {
  Text = 0,
  Count = 1,
}
class Text {
  readonly kind: Kind.Text = Kind.Text
  text: Builder
  constructor(text: Builder) {
    this.text = text
  }
}
class Count {
  readonly kind: Kind.Count = Kind.Count
  count: i32 = 0
}
type Part = Text | Count

const many = (all: Builder[]): i32 => all.length
const maybe = (one: Builder | null): i32 => (one === null ? 0 : one.length)
const either = (one: Result<Builder, string>): i32 => (one.ok ? 1 : 0)
const part = (one: Part): i32 => (one.kind === Kind.Count ? one.count : 0)
const named = (all: Map<string, Builder>): i32 => all.size

const picked = (count: boolean): Part => (count ? new Count() : new Text(builder()))

export const main = (): i32 => {
  const all: Builder[] = [builder()]
  const one: Builder | null = builder()
  const answer: Result<Builder, string> = Ok(builder())
  const text = picked(false)
  const names = new Map<string, Builder>()
  const out: i32[] = [0, 0, 0, 0, 0]
  {
    using s = scope()
    s.spawn(many, all, out, 0)
    s.spawn(maybe, one, out, 1)
    s.spawn(either, answer, out, 2)
    s.spawn(part, text, out, 3)
    s.spawn(named, names, out, 4)
  }
  return out[0]
}
