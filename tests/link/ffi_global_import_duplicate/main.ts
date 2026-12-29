// WP99 S8: an imported C variable takes its local name like any import.
import { limit } from "./c";
declare const limit: i32;

export const main = (): i32 => {
  return limit;
};
