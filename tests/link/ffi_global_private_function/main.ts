// WP99 S8: a private function is `internal`, so one that shares a C variable's
// name with another module's declaration never meets it at the linker.
import { most } from "./c";

const limit = (by: i32): i32 => by * 2;

export const main = (): i32 => {
  console.log(`function ${limit(4)}, variable ${most()}`);
  return 0;
};
