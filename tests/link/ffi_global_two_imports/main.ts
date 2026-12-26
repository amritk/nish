// WP99 S8: a constant and a C variable imported under one name clash.
import { limit } from "./c";
import { limit } from "./d";

export const main = (): i32 => {
  return limit;
};
