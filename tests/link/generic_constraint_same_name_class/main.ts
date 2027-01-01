// #161 with a class constraint: this module's private `Base` shares `./lib`'s
// name and is a different class. A class constraint is met by that class
// alone, so the call is refused.
import { f } from "./lib";

class Base {
  y: i32 = 0;
}

export const main = (): i32 => f(new Base());
