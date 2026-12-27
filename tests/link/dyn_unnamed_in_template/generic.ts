// Every `Dyn` of this program is inside a template, so none is resolved before
// the first instance is made. This module still reads the layout of `Crate`,
// which it never imports.
import { Dyn } from "nish:dyn"
import { Holder } from "./holders"

export const opened = <T>(value: T, holder: Dyn<Holder>): i32 => holder.held().lid.open()

export const moved = <T>(value: T, holder: Dyn<Holder>): i32 => holder.put(holder.held())

export class Reader<T> {
  value: T
  constructor(value: T) {
    this.value = value
  }
  size(holder: Dyn<Holder>): i32 {
    return holder.held().size
  }
}
