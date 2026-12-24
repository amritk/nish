// `class_clash_after_package` with the program's own `Base` declared first and
// `pa`'s two modules each declaring one. All three are private and every
// package counts, so all three are qualified (WP57 S3d).
import { p } from "./node_modules/pa/index";
import { q } from "./node_modules/pa/other";

class Base {
  x: i32 = 7;
}

export const main = (): i32 => new Base().x + p() + q();
