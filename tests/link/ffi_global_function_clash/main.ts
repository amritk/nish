// WP99 S8: a function this program defines is a symbol too, and the linker has
// one of a name, so a variable of that name would read its code.
import { limit } from "./c";
import { level } from "./d";

export const main = (): i32 => {
  return limit() + level();
};
