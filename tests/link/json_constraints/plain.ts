// A class with no `constraints`: its decode is the code it had before the
// option existed, which this module's golden pins.

/** No constraints, so nothing is checked past the type. */
export class Plain {
  static readonly json = { optional: ["a", "s"] };
  a: i32 = 0;
  s: string = "";
}
