// The holders and the callees of `mem_result_payload_holder` and
// `mem_result_payload_old`, declared in another module: `sized` lets the payload
// go back with the pass and `find` and `at` answer text older than it, while
// what `body` and `fresh` answer, and what `file` shelves, has to outlive it.
import { readFileSync } from "nish:fs"
import { Book, body, file, find, fresh, overwrite, Req, Shelf, sized } from "./store"

const local = (read: Result<string, i32>): i32 => (read.isOk() ? new Req(read.value).body.length : 0)

export const main = (): void => {
  const path = "tests/link/mem_result_payload_holder_modules/payload.txt"
  const names = [`alpha ${path.length}`]
  const book = new Book(names)
  const shelf = new Shelf()
  let total = 0
  let found = ""
  let kept = ""
  let made = ""
  for (let i = 0; i < 3; i++) {
    using _scope = arena()
    total = total + sized(readFileSync(path)) + local(readFileSync(path))
    const r = i === 1 ? find(names, 0) : book.at(0)
    if (r.isOk()) {
      found = r.value
    }
  }
  for (let i = 0; i < 3; i++) {
    kept = body(readFileSync(path))
    total = total + file(readFileSync(path), shelf)
    const r = fresh(names, 0)
    if (r.isOk()) {
      made = r.value
    }
  }
  console.log(`${total} ${overwrite()}`)
  console.log(`${found} ${made}`)
  console.log(kept)
  console.log(shelf.last)
}
