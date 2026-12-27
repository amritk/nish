// WP99 S8: the C library's own variables are not its functions, so their names link.
import { bothSet } from "./sys";

export const main = (): i32 => {
  if (!bothSet()) {
    return 1;
  }
  console.log("both set");
  return 0;
};
