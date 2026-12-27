// WP99 S8: C has one variable of a name, so two modules agree on its type.
import { level } from "./c";
declare const limit: i64;

export const main = (): i32 => {
  return limit > 3 ? level() : 0;
};
