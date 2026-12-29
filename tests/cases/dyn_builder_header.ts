// WP60 S2: `make`'s answer holds the builder it made, behind a `Dyn<Sink>`.
// `--emit-header` gives a described function that makes builders a scope that
// frees them on return, and `make` must have none: `run` appends to that
// builder afterwards.
import { Dyn } from "nish:dyn"
import { Builder, builder } from "nish:string"

interface Sink {
  add(s: string): i32
}

class Text implements Sink {
  out: Builder
  constructor(s: string) {
    this.out = builder()
    this.out.append(s)
  }
  add(s: string): i32 {
    this.out.append(s)
    return this.out.length
  }
}

class Count implements Sink {
  n: i32 = 0
  add(s: string): i32 {
    this.n = s.length
    return this.n
  }
}

const make = (s: string, counting: boolean): Dyn<Sink> => {
  if (counting) {
    return new Count()
  }
  return new Text(s)
}

export const run = (s: string): i32 => {
  const sink = make(s, false)
  let total = 0
  for (let i = 0; i < 40; i++) {
    total = sink.add(s)
  }
  return total
}

export const test = (): i32 => run("abc")
