// A class that implements `Error` and another interface whose `name` is not
// `readonly` is refused (NL2845): through that interface the tag could be
// rewritten. Plain, wider (the other interface first, with more fields) and
// generic interfaces are each refused.
interface Named {
  name: string
}

interface Labelled {
  name: string
  id: i32
}

interface Tagged<T> {
  name: string
  tag: T
}

class Plain implements Error, Named {
  readonly name: string = "Plain"
  readonly message: string = "plain"
  readonly cause: Error | null = null
}

class Wider implements Labelled, Error {
  readonly name: string = "Wider"
  readonly message: string = "wider"
  readonly cause: Error | null = null
  id: i32 = 0
}

class Generic implements Error, Tagged<i32> {
  readonly name: string = "Generic"
  readonly message: string = "generic"
  readonly cause: Error | null = null
  tag: i32 = 0
}

export const main = (): void => {
  console.log(new Plain().name + new Wider().name + new Generic().name)
}
