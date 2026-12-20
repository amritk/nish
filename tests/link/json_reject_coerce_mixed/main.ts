// NL2903: a coerced decode repairs every value it reads, so a `coerce` class
// does not hold a class that refuses what it cannot read.
import { jsonDecode } from "nish/json-typed";

class Address {
  city: string = "";
}

class User {
  static readonly json = { coerce: true };
  id: i32 = 0;
  home: Address = new Address();
}

export const main = (): i32 => {
  const u = new User();
  return jsonDecode("{\"id\":\"7\"}", u).ok ? 0 : 1;
};
