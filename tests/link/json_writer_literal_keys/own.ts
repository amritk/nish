// A program's own `JsonWriter`, which has the two methods of the library's
// class. `key` is what its callers wrote, so `key` is what must run.
class JsonWriter {
  text: string = ""

  key(name: string): void {
    this.text = `${this.text}${name};`
  }

  keyQuoted(quoted: string): void {
    this.text = `${this.text}quoted ${quoted};`
  }
}

export const ownKeys = (): string => {
  const w = new JsonWriter()
  w.key("id")
  w.key("name")
  return w.text
}
