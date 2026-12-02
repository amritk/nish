// A union of `Error` implementers is refused (NL2523): an implementer's first
// field is `name`, not an enum tag. One class with a kind enum field is the
// route (WP67 P12).
class NotFound implements Error {
  readonly name: string = "NotFound"
  readonly message: string = "not found"
  readonly cause: Error | null = null
}

class Denied implements Error {
  readonly name: string = "Denied"
  readonly message: string = "denied"
  readonly cause: Error | null = null
}

const find = (): Result<i32, NotFound | Denied> => Err(new NotFound())

export const main = (): i32 => {
  const r = find()
  if (r.isErr()) {
    return 1
  }
  return r.value
}
