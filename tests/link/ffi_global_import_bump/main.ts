// WP99 S8: `++` writes an imported C variable as `=` does.
import { level } from "./c";

export const main = (): i32 => {
  level++;
  return level;
};
