// WP99 S8: a compound assignment writes too, and a renamed import is still one.
import { level as height } from "./c";

export const main = (): i32 => {
  height += 3;
  return height;
};
