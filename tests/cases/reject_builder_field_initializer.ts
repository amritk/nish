// A field initializer is the one place `new` is checked without an expression
// around it, and it refuses the builder's class as every other `new` does.
import { Builder } from "nish:string"

class Page {
  body: Builder = new Builder()
}

export const main = (): i32 => new Page().body.length
