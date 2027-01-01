// A payload handed to a constructor another module declares. `sized` builds a
// `Request` that dies with the call, so the payload can go back with the arena
// scope; `filed` builds one whose constructor puts the text on a shelf, so the
// payload has to outlive the pass that read it.
import { readFileSync } from "nish:fs"
import { Filed, overwrite, Request, Shelf } from "./store"

const sized = (read: Result<string, i32>): i32 => {
  if (read.isOk()) {
    const request = new Request(1, read.value)
    return request.size + request.body.length
  }
  return 0
}

const filed = (read: Result<string, i32>, shelf: Shelf): i32 => {
  if (read.isOk()) {
    const request = new Filed(shelf, read.value)
    return request.body.length
  }
  return 0
}

export const main = (): void => {
  const path = "tests/link/mem_result_payload_modules/payload.txt"
  let total = 0
  for (let i = 0; i < 3; i++) {
    using _scope = arena()
    total = total + sized(readFileSync(path))
  }
  const shelf = new Shelf()
  for (let i = 0; i < 3; i++) {
    total = total + filed(readFileSync(path), shelf)
  }
  console.log(`${total} ${overwrite()} ${shelf.last}`)
}
