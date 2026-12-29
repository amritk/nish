// NL3013: this module and `nl3_generic/lib.ts` each export a generic class
// `Box` and instantiate it. An instantiation is named after its template, and an
// exported template keeps its bare name, so the two would share `Box$i32`.
import { unbox } from "./nl3_generic/lib";

export class Box<T> {
  value: T;

  constructor(value: T) {
    this.value = value;
  }
}

export const main = (): i32 => new Box<i32>(1).value + unbox();
