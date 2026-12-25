// WP99 S8: a C variable its module does not export is not imported.
import { level, now } from "./c";

export const main = (): i32 => {
  console.log(`${now()}`);
  return level;
};
