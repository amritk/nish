// WP99 S8: an import is read-only, as every TypeScript import is, a C variable
// included. The module that declares it writes it.
import { level } from "./c";

export const main = (): i32 => {
  level = 3;
  return level;
};
