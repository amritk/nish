// WP99 S8: under `--no-strict-exports` a function nobody exported is public, so
// one of a C variable's name is a second symbol of it.
import { most } from "./c";

const limit = (by: i32): i32 => by * 2;

export const main = (): i32 => {
  return limit(4) + most();
};
