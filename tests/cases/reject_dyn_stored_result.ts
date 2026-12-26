// WP60 S2: a `Result` arm of `Dyn<I>` is a stored place, which stage 3 admits; refused until then.
import { Dyn } from "nish:dyn"

interface Shape {
  id(k: i32): i32
}

class A implements Shape {
  id(k: i32): i32 {
    return 100 + k
  }
}

class B implements Shape {
  id(k: i32): i32 {
    return 200 + k
  }
}

const pick = (n: i32): Result<Dyn<Shape>, string> => {
  if (n > 1) {
    return Ok(new B())
  }
  return Ok(new A())
}

export const test = (): number => {
  const r = pick(1)
  return r.isOk() ? r.value.id(1) : 0
}
